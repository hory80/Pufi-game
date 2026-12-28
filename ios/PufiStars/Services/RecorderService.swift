import AVFoundation

/// Înregistrările părintelui („Bravo!”, „Super, campionule!”…). Rămân doar pe acest aparat.
@MainActor
final class RecorderService: NSObject, AVAudioPlayerDelegate {
    private var recording: (recorder: AVAudioRecorder, key: String)?
    private var player: AVAudioPlayer?
    private var playDone: (() -> Void)?

    private var folder: URL {
        let url = FileManager.default.urls(for: .documentDirectory, in: .userDomainMask)[0].appendingPathComponent("voices", isDirectory: true)
        try? FileManager.default.createDirectory(at: url, withIntermediateDirectories: true)
        return url
    }

    private func url(_ key: String, ext: String = "m4a") -> URL {
        let safe = key.filter { $0.isLetter || $0.isNumber || $0 == "_" || $0 == "-" }
        return folder.appendingPathComponent((safe.isEmpty ? "voice" : safe) + "." + ext)
    }

    static func authorize(_ done: @escaping (Bool) -> Void) {
        AVAudioApplication.requestRecordPermission { granted in
            DispatchQueue.main.async { done(granted) }
        }
    }

    func start(key: String) -> Bool {
        stop()
        // AVAudioRecorder can truncate its destination even when record() fails.
        let draft = FileManager.default.temporaryDirectory.appendingPathComponent(UUID().uuidString + ".m4a")
        defer {
            if recording == nil { try? FileManager.default.removeItem(at: draft) }
        }
        do {
            let session = AVAudioSession.sharedInstance()
            try session.setCategory(.playAndRecord, mode: .default, options: [.defaultToSpeaker])
            try session.setActive(true)
            let settings: [String: Any] = [
                AVFormatIDKey: Int(kAudioFormatMPEG4AAC),
                AVSampleRateKey: 44100,
                AVNumberOfChannelsKey: 1,
                AVEncoderAudioQualityKey: AVAudioQuality.high.rawValue
            ]
            let r = try AVAudioRecorder(url: draft, settings: settings)
            guard r.record(forDuration: 12) else {
                SpeechService.usePlaybackSession()
                return false
            }
            recording = (r, key)
            return true
        } catch {
            SpeechService.usePlaybackSession()
            return false
        }
    }

    func stop() {
        if let current = recording {
            recording = nil
            current.recorder.stop()
            saveRecording(at: current.recorder.url, key: current.key)
            SpeechService.usePlaybackSession()
        }
    }

    private func hasAudio(_ file: URL) -> Bool {
        ((try? AVAudioFile(forReading: file).length) ?? 0) > 0
    }

    func saveRecording(at draft: URL, key: String) {
        defer { try? FileManager.default.removeItem(at: draft) }
        guard hasAudio(draft) else { return }
        // Recordings are limited to 12 seconds. A failed write keeps the previous slot intact.
        try? Data(contentsOf: draft).write(to: url(key), options: .atomic)
    }

    /// Preserve the original CAF packets, independent of the next lastReading.caf.
    func saveReading(at source: URL, key: String) -> Bool {
        let dest = url(key, ext: "caf")
        guard !key.isEmpty, dest.deletingPathExtension().lastPathComponent == key,
              !key.hasPrefix("praise"), hasAudio(source) else { return false }
        do {
            try Data(contentsOf: source, options: .mappedIfSafe).write(to: dest, options: .atomic)
            return true
        } catch { return false }
    }

    func playbackURL(for key: String) -> URL {
        let reading = url(key, ext: "caf")
        return FileManager.default.fileExists(atPath: reading.path) ? reading : url(key)
    }

    func play(key: String, done: @escaping () -> Void) { play(url: playbackURL(for: key), done: done) }

    func play(url: URL, done: @escaping () -> Void) {
        player?.stop()
        let previous = playDone
        playDone = nil
        previous?()
        guard FileManager.default.fileExists(atPath: url.path), let p = try? AVAudioPlayer(contentsOf: url) else { done(); return }
        SpeechService.usePlaybackSession(preserveInput: true)
        p.delegate = self
        player = p
        playDone = done
        if !p.play() { finishPlayback() }
    }

    func audioPlayerDidFinishPlaying(_ player: AVAudioPlayer, successfully flag: Bool) {
        finishPlayback()
    }

    func audioPlayerDecodeErrorDidOccur(_ player: AVAudioPlayer, error: Error?) {
        finishPlayback()
    }

    private func finishPlayback() {
        let d = playDone
        playDone = nil
        d?()
    }

    func list() -> [String] {
        let files = (try? FileManager.default.contentsOfDirectory(at: folder, includingPropertiesForKeys: nil)) ?? []
        let audio = files.filter { ["m4a", "caf"].contains($0.pathExtension) && hasAudio($0) }
        return Set(audio.map { $0.deletingPathExtension().lastPathComponent }).sorted()
    }

    func delete(key: String) {
        try? FileManager.default.removeItem(at: url(key))
        try? FileManager.default.removeItem(at: url(key, ext: "caf"))
    }
}
