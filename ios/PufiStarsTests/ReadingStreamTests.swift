import XCTest
import AVFoundation
import Speech
@testable import PufiStars

/// No microphone, permissions, network, or real child's voice required.
final class ReadingStreamTests: XCTestCase {
    private let url = FileManager.default.temporaryDirectory
        .appendingPathComponent(UUID().uuidString + ".caf")
    private let format = AVAudioFormat(standardFormatWithSampleRate: 48000, channels: 1)!

    override func tearDown() {
        try? FileManager.default.removeItem(at: url)
        super.tearDown()
    }

    private func pcm(_ level: Float, frames: UInt32 = 1024, format custom: AVAudioFormat? = nil) throws -> AVAudioPCMBuffer {
        let buffer = try XCTUnwrap(AVAudioPCMBuffer(pcmFormat: custom ?? format, frameCapacity: frames))
        buffer.frameLength = frames
        for channel in 0..<Int(buffer.format.channelCount) {
            try XCTUnwrap(buffer.floatChannelData)[channel].update(repeating: level, count: Int(frames))
        }
        return buffer
    }

    private func samples(_ source: URL) throws -> [Float] {
        let file = try AVAudioFile(forReading: source)
        let buffer = try XCTUnwrap(AVAudioPCMBuffer(pcmFormat: file.processingFormat, frameCapacity: 8192))
        var result = [Float]()
        // AVAudioFile can return a short read for a long recording.
        while file.framePosition < file.length {
            try file.read(into: buffer)
            guard buffer.frameLength > 0 else { throw CocoaError(.fileReadCorruptFile) }
            result.append(contentsOf: UnsafeBufferPointer(start: try XCTUnwrap(buffer.floatChannelData)[0],
                                                         count: Int(buffer.frameLength)))
        }
        return result
    }

    private final class Spy {
        var results = [ReadingStream.ResultHandler]()
        var received = [[Float]]()
        var closed = [Int]()
        var text = [String]()
        var failures = 0
        var unavailableAfter: Int?

        func make(_ file: ReadingFile) -> ReadingStream {
            ReadingStream(file: file, begin: { callback in
                let i = self.results.count
                guard self.unavailableAfter != i else { return nil }
                self.results.append(callback)
                self.received.append([])
                return ReadingStream.Segment(append: { buffer in
                    self.received[i].append(buffer.floatChannelData![0][0])
                }, finish: { self.closed.append(i) })
            }, text: { self.text.append(($1 ? "final " : "partial ") + $0) },
               failed: { self.failures += 1 })
        }
    }

    func testFinalRoutesNextBufferImmediatelyAndIgnoresLateCallbacks() throws {
        let spy = Spy()
        let stream = spy.make(try ReadingFile(url: url, input: format, append: false))
        XCTAssertTrue(stream.start())
        let first = try XCTUnwrap(spy.results.first)
        let before = try pcm(0.25), after = try pcm(0.5)
        stream.input(before)
        first("ca", false, nil)
        first("casa", true, nil)
        stream.input(after) // No wait and no second start from JS.
        first("late", true, nil)
        first(nil, false, NSError(domain: "kAFAssistantErrorDomain", code: 1700))
        stream.stop()
        spy.results.last?(nil, true, nil)
        stream.input(before)
        stream.stop()
        XCTAssertEqual(spy.received, [[0.25], [0.5]])
        XCTAssertEqual(spy.text, ["partial ca", "final casa"])
        XCTAssertEqual(spy.closed, [0, 1])
        XCTAssertEqual(spy.failures, 0)
        let frames = try samples(url)
        XCTAssertEqual(frames.count, 2048)
        XCTAssertEqual(frames.first, 0.25)
        XCTAssertEqual(frames.last, 0.5)
    }

    func testSilenceAndTimeoutCommitLastHypothesisAndRestart() throws {
        for (domain, code) in [("kAFAssistantErrorDomain", 1110), (SFSpeechErrorDomain, 12),
                               (NSURLErrorDomain, NSURLErrorTimedOut)] {
            let spy = Spy()
            let stream = spy.make(try ReadingFile(url: url, input: format, append: false))
            XCTAssertTrue(stream.start())
            let first = try XCTUnwrap(spy.results.first)
            stream.input(try pcm(0.25))
            first("o casă", false, nil)
            first(nil, false, NSError(domain: domain, code: code))
            stream.input(try pcm(0.5))
            stream.stop()
            XCTAssertEqual(spy.received, [[0.25], [0.5]])
            XCTAssertEqual(spy.text, ["partial o casă", "final o casă"])
            XCTAssertEqual(spy.failures, 0)
            XCTAssertEqual(try samples(url).count, 2048)
        }
    }

    func testThirtySecondsWithLongPausesKeepsEveryFrameInOrder() throws {
        let spy = Spy()
        let stream = spy.make(try ReadingFile(url: url, input: format, append: false))
        XCTAssertTrue(stream.start())
        let first = try XCTUnwrap(spy.results.first)
        // 100 ms per buffer. A different value on each side of a 3 s pause
        // exposes both dropped and accidentally replayed buffers.
        let a = try pcm(0.25, frames: 4800)
        let pause = try pcm(0, frames: 4800)
        let b = try pcm(0.5, frames: 4800)
        for _ in 0..<120 { stream.input(a) }
        for _ in 0..<30 { stream.input(pause) }
        first("casa", true, nil)
        for _ in 0..<150 { stream.input(b) }
        stream.stop()
        XCTAssertEqual(spy.received.map(\.count), [150, 150])
        let result = try samples(url)
        XCTAssertEqual(result.count, 30 * 48000)
        XCTAssertTrue(result.prefix(12 * 48000).allSatisfy { $0 == 0.25 })
        XCTAssertTrue(result.dropFirst(12 * 48000).prefix(3 * 48000).allSatisfy { $0 == 0 })
        XCTAssertTrue(result.suffix(15 * 48000).allSatisfy { $0 == 0.5 })
    }

    func testFatalOrLostRecognizerEndsOnceAndClosesRecording() throws {
        for code in [1700, 1110] {
            let spy = Spy()
            spy.unavailableAfter = 1
            let stream = spy.make(try ReadingFile(url: url, input: format, append: false))
            XCTAssertTrue(stream.start())
            let first = try XCTUnwrap(spy.results.first)
            stream.input(try pcm(0.25))
            let error = NSError(domain: "kAFAssistantErrorDomain", code: code)
            first(nil, false, error)
            first(nil, false, error)
            stream.input(try pcm(0.5))
            stream.stop()
            XCTAssertEqual(spy.failures, 1)
            XCTAssertEqual(spy.closed, [0])
            XCTAssertEqual(try samples(url).count, 1024)
        }
        XCTAssertFalse(ReadingStream.recoverable(NSError(domain: "other", code: 1110)))
    }

    @MainActor
    func testAppendAcrossStopsSavePlayAndFreshReading() throws {
        let recorder = RecorderService()
        let key = "cm-ro-ep1-p1-" + UUID().uuidString
        defer { recorder.delete(key: key) }
        XCTAssertFalse(recorder.saveReading(at: url, key: key))
        for value: Float in [0.25, 0.5, 0.75] {
            let file = try ReadingFile(url: url, input: format, append: value != 0.25)
            try file.write(pcm(value))
            file.close()
        }
        let expected = try samples(url)
        XCTAssertEqual(expected.count, 3072)
        XCTAssertEqual(expected.first, 0.25)
        XCTAssertEqual(expected.last, 0.75)
        XCTAssertFalse(recorder.saveReading(at: url, key: "../invalid"))
        XCTAssertTrue(recorder.saveReading(at: url, key: key))
        let fresh = try ReadingFile(url: url, input: format, append: false)
        try fresh.write(pcm(0.125))
        fresh.close()
        XCTAssertEqual(try samples(url).count, 1024)
        let copy = recorder.playbackURL(for: key)
        XCTAssertEqual(try samples(copy), expected)
        XCTAssertEqual(try AVAudioPlayer(contentsOf: copy).duration, 3072 / 48000.0, accuracy: 0.001)
        XCTAssertTrue(recorder.list().contains(key))
        recorder.delete(key: key)
        XCTAssertFalse(FileManager.default.fileExists(atPath: copy.path))
    }

    func testResumeWithDifferentMicrophoneFormat() throws {
        let first = try ReadingFile(url: url, input: format, append: true)
        try first.write(pcm(0.25))
        first.close()
        let other = try XCTUnwrap(AVAudioFormat(standardFormatWithSampleRate: 24000, channels: 2))
        let next = try ReadingFile(url: url, input: other, append: true)
        try next.write(pcm(0.5, frames: 2400, format: other))
        next.close()
        let output = try samples(url)
        XCTAssertEqual(output.first, 0.25)
        XCTAssertEqual(output.count, 1024 + 4800, accuracy: 100)
        XCTAssertEqual(try XCTUnwrap(output.last), 0.5, accuracy: 0.05)
    }

    func testEachRequestUsesCurrentLocalSupportAndKeepsReadingContext() {
        let words = (0..<115).map { "cuvânt\($0)" }
        let first = ReadingStream.request(words: words, supportsOnDeviceRecognition: true)
        let next = ReadingStream.request(words: words, supportsOnDeviceRecognition: false)
        XCTAssertFalse(first === next)
        XCTAssertTrue(first.requiresOnDeviceRecognition)
        XCTAssertFalse(next.requiresOnDeviceRecognition)
        for request in [first, next] {
            XCTAssertTrue(request.shouldReportPartialResults)
            XCTAssertEqual(request.contextualStrings, Array(words.prefix(100)))
        }
    }

    func testFiveMinuteLimitCannotBeResetByWebAutoRestart() {
        var limit = ReadingLimit()
        XCTAssertEqual(limit.remaining(append: false, now: 10), 300)
        XCTAssertEqual(limit.remaining(append: true, now: 303), 7)
        XCTAssertEqual(limit.remaining(append: true, now: 310.04), 0)
        XCTAssertEqual(limit.remaining(append: false, now: 312), 300)
    }
}
