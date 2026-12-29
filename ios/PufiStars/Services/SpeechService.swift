import AVFoundation
import NaturalLanguage

/// Vocea nativă: folosește vocile Premium/Enhanced instalate pe iPad (Setări > Accesibilitate > Conținut vorbit > Voci).
@MainActor
final class SpeechService: NSObject, @preconcurrency AVSpeechSynthesizerDelegate {
    private let synth = AVSpeechSynthesizer()
    private var compact: CompactSpeechPlayer?
    private var completion: ((Bool) -> Void)?
    private var utterances: [ObjectIdentifier: AVSpeechUtterance] = [:]
    private var wordHandlers: [ObjectIdentifier: (NSRange) -> Void] = [:]

    static let locales: [String: String] = [
        "ro": "ro-RO", "de": "de-DE", "en": "en-GB", "fr": "fr-FR", "it": "it-IT", "es": "es-ES",
        "pt": "pt-BR", "nl": "nl-NL", "pl": "pl-PL", "hu": "hu-HU", "uk": "uk-UA", "ru": "ru-RU"
    ]

    override init() {
        super.init()
        synth.delegate = self
        Self.usePlaybackSession()
    }

    static func usePlaybackSession(preserveInput: Bool = false) {
        let session = AVAudioSession.sharedInstance()
        // Spoken hints may arrive during a reading. Switching to playback-only
        // would tear down the microphone, even when the recognizer stays alive.
        if preserveInput && session.category == .playAndRecord { return }
        try? session.setCategory(.playback, mode: .spokenAudio, options: [.duckOthers])
        try? session.setActive(true)
    }

    func voice(for lang: String) -> AVSpeechSynthesisVoice? {
        let code = Self.locales[lang] ?? lang
        let all = AVSpeechSynthesisVoice.speechVoices()
        var candidates = all.filter { $0.language == code }
        if candidates.isEmpty { candidates = all.filter { $0.language.hasPrefix(String(code.prefix(2))) } }
        func score(_ v: AVSpeechSynthesisVoice) -> Int {
            var s = 0
            switch v.quality {
            case .premium: s += 300
            case .enhanced: s += 200
            default: s += 100
            }
            if v.voiceTraits.contains(.isNoveltyVoice) { s -= 500 }
            return s
        }
        return candidates.max { score($0) < score($1) } ?? AVSpeechSynthesisVoice(language: code)
    }

    func info(lang: String) -> [String: Any] {
        guard let v = voice(for: lang) else { return ["name": "", "quality": "none"] }
        let q: String
        switch v.quality {
        case .premium: q = "premium"
        case .enhanced: q = "enhanced"
        default: q = "default"
        }
        return ["name": v.name, "quality": q, "language": v.language]
    }

    func speak(_ text: String, lang: String, rate: Float, pitch: Double = 1.0, pause: Bool = false,
               ipa: [String: String] = [:],
               onWord: ((NSRange) -> Void)?, completion: @escaping (Bool) -> Void) {
        stop()
        guard !text.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty else { completion(true); return }
        var parts = [text]
        // Reading keeps the original string and its UTF-16 word ranges intact.
        if pause && onWord == nil {
            let tokenizer = NLTokenizer(unit: .sentence)
            tokenizer.string = text
            tokenizer.setLanguage(NLLanguage(rawValue: String((Self.locales[lang] ?? lang).prefix(2))))
            var sentences: [String] = []
            tokenizer.enumerateTokens(in: text.startIndex..<text.endIndex) { range, _ in
                let sentence = String(text[range]).trimmingCharacters(in: .whitespacesAndNewlines)
                if !sentence.isEmpty { sentences.append(sentence) }
                return true
            }
            if sentences.count > 1 { parts = sentences }
        }
        let selectedVoice = voice(for: lang)
        let selectedPitch = Float(max(0.75, min(1.5, pitch.isFinite ? pitch : 1.0)))
        let queue = parts.enumerated().map { index, part -> AVSpeechUtterance in
            let u: AVSpeechUtterance
            if let attr = Self.withPronunciation(part, lang: lang, ipa: ipa) {
                u = AVSpeechUtterance(attributedString: attr)
            } else {
                u = AVSpeechUtterance(string: part)
            }
            u.voice = selectedVoice
            u.rate = AVSpeechUtteranceDefaultSpeechRate * max(0.5, min(1.3, rate))
            u.pitchMultiplier = selectedPitch
            u.preUtteranceDelay = index == 0 ? 0.02 : 0
            u.postUtteranceDelay = index < parts.count - 1 ? 0.22 : 0
            return u
        }
        self.completion = completion
        for u in queue {
            let key = ObjectIdentifier(u)
            utterances[key] = u
            if let onWord { wordHandlers[key] = onWord }
        }
        Self.usePlaybackSession(preserveInput: true)
        // write() renders ahead of playback. Keep real-time word events on speak().
        if selectedVoice?.quality == .default && onWord == nil {
            playCompact(queue[...])
        } else {
            playNative(queue[...])
        }
    }

    private func playNative(_ queue: ArraySlice<AVSpeechUtterance>) {
        for u in queue {
            guard utterances[ObjectIdentifier(u)] != nil else { break }
            synth.speak(u)
        }
    }

    private func playCompact(_ queue: ArraySlice<AVSpeechUtterance>, pause: TimeInterval = 0) {
        guard let first = queue.first else { return }
        let player = CompactSpeechPlayer()
        compact = player
        player.play(first, after: pause + first.preUtteranceDelay) { [weak self] result in
            guard let self, self.utterances[ObjectIdentifier(first)] != nil else { return }
            self.compact = nil
            switch result {
            case .played:
                self.finish(first, true)
                self.playCompact(queue.dropFirst(), pause: first.postUtteranceDelay)
            case .unavailable:
                // The current sentence has not started. Never replay earlier ones.
                self.playNative(queue)
            case .interrupted:
                self.stop()
            }
        }
    }

    /// Pronunții fixate cu IPA: vocea română citea „ora” (ora două) ca „oră”.
    static let ipaFixes: [String: [String: String]] = [
        "ro": ["ora": "ˈora", "Ora": "ˈora"]
    ]

    static func withPronunciation(_ text: String, lang: String, ipa: [String: String] = [:]) -> NSAttributedString? {
        var fixes = ipaFixes[lang] ?? [:]
        for (word, pronunciation) in ipa where !word.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty
            && !pronunciation.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty {
            fixes[word] = pronunciation
        }
        guard !fixes.isEmpty else { return nil }
        let attr = NSMutableAttributedString(string: text)
        let ns = text as NSString
        var changed = false
        for (word, ipa) in fixes {
            guard let re = try? NSRegularExpression(pattern: "(?<![\\p{L}])" + NSRegularExpression.escapedPattern(for: word) + "(?![\\p{L}])") else { continue }
            for m in re.matches(in: text, range: NSRange(location: 0, length: ns.length)) {
                attr.addAttribute(NSAttributedString.Key(AVSpeechSynthesisIPANotationAttribute), value: ipa, range: m.range)
                changed = true
            }
        }
        return changed ? attr : nil
    }

    func stop() {
        let hadUtterances = !utterances.isEmpty
        let cancelled = completion
        completion = nil
        utterances.removeAll()
        wordHandlers.removeAll()
        // didCancel is not delivered for unspoken utterances or during a delay.
        // Invalidate the whole request before stopping, so late callbacks are ignored.
        compact?.stop()
        compact = nil
        if hadUtterances || synth.isSpeaking || synth.isPaused { synth.stopSpeaking(at: .immediate) }
        cancelled?(false)
    }

    private func finish(_ u: AVSpeechUtterance, _ ok: Bool) {
        let key = ObjectIdentifier(u)
        guard utterances.removeValue(forKey: key) != nil else { return }
        wordHandlers[key] = nil
        if !ok { stop(); return }
        if utterances.isEmpty {
            let finished = completion
            completion = nil
            finished?(true)
        }
    }

    func speechSynthesizer(_ s: AVSpeechSynthesizer, didFinish u: AVSpeechUtterance) { finish(u, true) }
    func speechSynthesizer(_ s: AVSpeechSynthesizer, didCancel u: AVSpeechUtterance) { finish(u, false) }
    func speechSynthesizer(_ s: AVSpeechSynthesizer, willSpeakRangeOfSpeechString characterRange: NSRange, utterance u: AVSpeechUtterance) {
        wordHandlers[ObjectIdentifier(u)]?(characterRange)
    }
}
