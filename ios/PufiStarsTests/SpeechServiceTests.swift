import AVFoundation
import XCTest
@testable import PufiStars

@MainActor
final class SpeechServiceTests: XCTestCase {
    private let key = NSAttributedString.Key(AVSpeechSynthesisIPANotationAttribute)

    func testParisGetsExactlyOneIPAAttribute() throws {
        let phrase = try XCTUnwrap(SpeechService.withPronunciation("din Paris", lang: "ro", ipa: ["Paris": "paˈris"]))
        XCTAssertEqual(phrase.string, "din Paris")
        var range = NSRange()
        XCTAssertNil(phrase.attribute(key, at: 3, effectiveRange: nil))
        XCTAssertEqual(phrase.attribute(key, at: 4, effectiveRange: &range) as? String, "paˈris")
        XCTAssertEqual(range, NSRange(location: 4, length: 5))
    }

    func testIPAIsCaseSensitiveLiteralAndKeepsUTF16Offsets() throws {
        let text = "🎈 Paris, paris, Parisul, ÎParis, Paris! A.B AxB"
        let phrase = try XCTUnwrap(SpeechService.withPronunciation(text, lang: "fr-FR",
                                                                  ipa: ["Paris": "paʁi", "A.B": "ab"]))
        var words: [String] = []
        phrase.enumerateAttribute(key, in: NSRange(location: 0, length: phrase.length)) { value, range, _ in
            if value != nil { words.append((text as NSString).substring(with: range)) }
        }
        XCTAssertEqual(words, ["Paris", "Paris", "A.B"])
        XCTAssertNil(SpeechService.withPronunciation("paris", lang: "fr", ipa: ["Paris": "paʁi"]))
    }

    func testGameCanOverrideOneBuiltInWithoutChangingOtherCalls() throws {
        let text = "Ora, ora"
        let custom = try XCTUnwrap(SpeechService.withPronunciation(text, lang: "ro", ipa: ["ora": "oˈra"]))
        XCTAssertEqual(custom.attribute(key, at: 0, effectiveRange: nil) as? String, "ˈora")
        XCTAssertEqual(custom.attribute(key, at: 5, effectiveRange: nil) as? String, "oˈra")
        for ipa in [[:], ["": "x", "ora": " "], ["Paris": "paˈris"]] {
            let base = try XCTUnwrap(SpeechService.withPronunciation(text, lang: "ro", ipa: ipa))
            XCTAssertEqual(base.attribute(key, at: 5, effectiveRange: nil) as? String, "ˈora")
        }
        XCTAssertNil(SpeechService.withPronunciation(text, lang: "en", ipa: [:]))
    }

    func testGainIsDoubleForQuietAudioAndSoftLimitsPeaks() throws {
        let format = try XCTUnwrap(AVAudioFormat(standardFormatWithSampleRate: 22050, channels: 1))
        let input = try XCTUnwrap(AVAudioPCMBuffer(pcmFormat: format, frameCapacity: 7))
        input.frameLength = 7
        let values: [Float] = [-1, -0.6, -0.1, 0, 0.1, 0.6, 1]
        let source = try XCTUnwrap(input.floatChannelData)[0]
        for (i, value) in values.enumerated() { source[i] = value }
        let boosted = try XCTUnwrap(CompactSpeechPlayer.amplified(input))
        XCTAssertEqual(boosted.frameLength, input.frameLength)
        XCTAssertEqual(boosted.format, input.format)
        let output = try XCTUnwrap(boosted.floatChannelData)[0]
        XCTAssertEqual(output[3], 0)
        XCTAssertEqual(output[4], 0.2, accuracy: 0.0001)
        XCTAssertGreaterThan(output[5], 0.75)
        XCTAssertGreaterThan(output[6], output[5])
        XCTAssertLessThan(output[6], 0.96)
        for i in 0..<3 { XCTAssertEqual(output[i], -output[6 - i], accuracy: 0.0001) }
        XCTAssertEqual(source[4], 0.1)
    }

    func testInterleavedInt16IsConvertedForThePlayer() throws {
        let format = try XCTUnwrap(AVAudioFormat(commonFormat: .pcmFormatInt16, sampleRate: 24000,
                                                 channels: 2, interleaved: true))
        let input = try XCTUnwrap(AVAudioPCMBuffer(pcmFormat: format, frameCapacity: 2))
        input.frameLength = 2
        let source = try XCTUnwrap(input.int16ChannelData)[0]
        source[0] = 4096
        source[1] = -4096
        source[2] = 8192
        source[3] = -8192
        let boosted = try XCTUnwrap(CompactSpeechPlayer.amplified(input))
        let output = try XCTUnwrap(boosted.floatChannelData)
        XCTAssertEqual(output[0][0], 0.25)
        XCTAssertEqual(output[1][0], -0.25)
        XCTAssertEqual(output[0][1], 0.5)
        XCTAssertEqual(output[1][1], -0.5)
    }

    func testCompactFrenchAndJapanesePlayOnRecordingSession() async throws {
        let session = AVAudioSession.sharedInstance()
        defer { SpeechService.usePlaybackSession() }
        try session.setCategory(.playAndRecord, mode: .default, options: [.defaultToSpeaker])
        try session.setActive(true)
        for (lang, text) in [("fr-FR", "Tour Eiffel"), ("ja-JP", "田中")] {
            let voice = AVSpeechSynthesisVoice.speechVoices().first {
                $0.language == lang && $0.quality == .default && !$0.voiceTraits.contains(.isNoveltyVoice)
            }
            let utterance = AVSpeechUtterance(string: text)
            utterance.voice = try XCTUnwrap(voice)
            let player = CompactSpeechPlayer()
            let done = expectation(description: lang)
            player.play(utterance, after: 0) { result in
                XCTAssertEqual(result, .played)
                done.fulfill()
            }
            await fulfillment(of: [done], timeout: 12)
            withExtendedLifetime(player) {}
            XCTAssertEqual(session.category, .playAndRecord)
        }
    }

    func testStopCancelsOnceAndNextRequestFinishesOnRecordingSession() async throws {
        let speech = SpeechService()
        defer { speech.stop(); SpeechService.usePlaybackSession() }
        let session = AVAudioSession.sharedInstance()
        try session.setCategory(.playAndRecord, mode: .default, options: [.defaultToSpeaker])
        try session.setActive(true)
        var results: [Bool] = []
        speech.speak(String(repeating: "Tour Eiffel. ", count: 8), lang: "fr-FR", rate: 0.8,
                     pause: true, onWord: nil) { results.append($0) }
        try await Task.sleep(for: .milliseconds(350))
        speech.stop()
        speech.stop()
        XCTAssertEqual(results, [false])
        let done = expectation(description: "replacement speech")
        speech.speak("Bonjour. Merci.", lang: "fr-FR", rate: 1, pause: true, onWord: nil) { result in
            results.append(result)
            done.fulfill()
        }
        await fulfillment(of: [done], timeout: 12)
        XCTAssertEqual(results, [false, true])
        XCTAssertEqual(session.category, .playAndRecord)
    }
}
