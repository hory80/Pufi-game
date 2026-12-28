import AVFoundation
import Speech
import UIKit

/// The five-minute limit is shared by all continuations of a reading, including
/// the game's automatic append:true after an asr.end event.
struct ReadingLimit {
    private var deadline: TimeInterval?
    mutating func remaining(append: Bool, now: TimeInterval) -> TimeInterval {
        if !append || deadline == nil { deadline = now + 300 }
        return max(0, (deadline ?? now) - now)
    }
}

@MainActor
final class RecognitionService {
    private let engine = AVAudioEngine()
    private var stream: ReadingStream?
    private var hasTap = false
    private var sessionID = UUID()
    private var limit = ReadingLimit()
    private var timeout: Task<Void, Never>?
    private var observers = [NSObjectProtocol]()
    private var ended: (() -> Void)?
    private var pendingAuthorization: UUID?
    private var failedImmediately = false
    private var startedAt: TimeInterval = 0

    let lastURL: URL

    init(lastURL: URL? = nil) {
        self.lastURL = lastURL ?? FileManager.default.urls(for: .documentDirectory, in: .userDomainMask)[0]
            .appendingPathComponent("lastReading.caf")
    }

    static func permissions() -> [String: String] {
        let speech: String
        switch SFSpeechRecognizer.authorizationStatus() {
        case .authorized: speech = "authorized"
        case .denied: speech = "denied"
        case .restricted: speech = "restricted"
        default: speech = "notDetermined"
        }
        let mic: String
        switch AVAudioApplication.shared.recordPermission {
        case .granted: mic = "granted"
        case .denied: mic = "denied"
        default: mic = "undetermined"
        }
        return ["speech": speech, "mic": mic]
    }

    /// A stop while an OS permission alert is visible invalidates that start.
    func authorize(_ done: @escaping (Bool) -> Void) {
        let token = UUID()
        pendingAuthorization = token
        SFSpeechRecognizer.requestAuthorization { [weak self] status in
            DispatchQueue.main.async {
                guard let self, self.pendingAuthorization == token, status == .authorized else {
                    done(false)
                    return
                }
                AVAudioApplication.requestRecordPermission { [weak self] granted in
                    DispatchQueue.main.async {
                        done(granted && self?.pendingAuthorization == token)
                    }
                }
            }
        }
    }

    private func recognizer(_ lang: String) -> SFSpeechRecognizer? {
        SFSpeechRecognizer(locale: Locale(identifier: SpeechService.locales[lang] ?? lang))
    }

    func availability(lang: String) -> [String: Any] {
        guard let r = recognizer(lang) else { return ["available": false, "onDevice": false] }
        return ["available": r.isAvailable && r.supportsOnDeviceRecognition,
                "onDevice": r.supportsOnDeviceRecognition]
    }

    enum StartError: Error { case unavailable, limitReached, audio }

    func start(lang: String, words: [String], append: Bool,
               onText: @escaping (String, Bool) -> Void,
               onEnd: @escaping () -> Void) throws {
        stop()
        if !append { failedImmediately = false }
        let now = ProcessInfo.processInfo.systemUptime
        let remaining = limit.remaining(append: append, now: now)
        guard remaining > 0 else { throw StartError.limitReached }
        guard !failedImmediately, UIApplication.shared.applicationState != .background,
              let rec = recognizer(lang), rec.isAvailable, rec.supportsOnDeviceRecognition else {
            throw StartError.unavailable
        }
        let session = AVAudioSession.sharedInstance()
        do {
            try session.setCategory(.playAndRecord, mode: .default, options: [.defaultToSpeaker, .allowBluetoothHFP])
            try session.setActive(true)
            let node = engine.inputNode
            let format = node.outputFormat(forBus: 0)
            guard session.isInputAvailable, format.channelCount > 0,
                  format.sampleRate.isFinite, format.sampleRate > 0 else { throw StartError.audio }

            let id = sessionID
            let file = try ReadingFile(url: lastURL, input: format, append: append)
            let reading = ReadingStream(file: file, begin: ReadingStream.speech(rec, words: words),
                text: { [weak self] value, final in
                    DispatchQueue.main.async { [weak self] in
                        guard self?.sessionID == id else { return }
                        onText(value, final)
                    }
                }, failed: { [weak self] in
                    DispatchQueue.main.async { [weak self] in self?.finish(id) }
                })
            stream = reading
            guard reading.start() else { throw StartError.unavailable }
            Self.install(node, format: format, reading: reading)
            hasTap = true
            engine.prepare()
            try engine.start()
            startedAt = now
            ended = onEnd
            monitor(id: id, seconds: remaining)
        } catch {
            stop()
            throw error
        }
    }

    private nonisolated static func install(_ input: AVAudioInputNode, format: AVAudioFormat,
                                            reading: ReadingStream) {
        input.installTap(onBus: 0, bufferSize: 1024, format: format) { buffer, _ in
            reading.input(buffer)
        }
    }

    private func monitor(id: UUID, seconds: TimeInterval) {
        timeout = Task { [weak self] in
            do { try await Task.sleep(for: .seconds(seconds)) } catch { return }
            self?.finish(id)
        }
        let center = NotificationCenter.default
        observers = [
            center.addObserver(forName: AVAudioSession.interruptionNotification, object: nil, queue: .main) {
                [weak self] notification in
                guard (notification.userInfo?[AVAudioSessionInterruptionTypeKey] as? UInt)
                        == AVAudioSession.InterruptionType.began.rawValue else { return }
                Task { @MainActor in self?.finish(id) }
            },
            center.addObserver(forName: .AVAudioEngineConfigurationChange, object: engine, queue: .main) {
                [weak self] _ in
                Task { @MainActor in
                    if self?.engine.isRunning == false { self?.finish(id) }
                }
            },
            center.addObserver(forName: UIApplication.didEnterBackgroundNotification, object: nil, queue: .main) {
                [weak self] _ in Task { @MainActor in self?.finish(id) }
            }
        ]
    }

    private func finish(_ id: UUID) {
        guard sessionID == id, let ended else { return }
        failedImmediately = ProcessInfo.processInfo.systemUptime - startedAt < 1.5
        stop()
        ended()
    }

    func stop() {
        pendingAuthorization = nil
        sessionID = UUID()
        timeout?.cancel()
        timeout = nil
        observers.forEach(NotificationCenter.default.removeObserver)
        observers.removeAll()
        ended = nil
        if hasTap {
            engine.inputNode.removeTap(onBus: 0)
            hasTap = false
        }
        if engine.isRunning { engine.stop() }
        stream?.stop()
        stream = nil
        if AVAudioSession.sharedInstance().category == .playAndRecord {
            SpeechService.usePlaybackSession()
        }
    }
}
