import AVFoundation
import Speech

/// A single microphone session can feed many independent Speech tasks. Both
/// input and recognition events go through one FIFO, including the handoff.
/// The audio tap only enqueues a retained buffer, never waits for disk or UI.
final class ReadingStream: @unchecked Sendable {
    typealias ResultHandler = (String?, Bool, NSError?) -> Void
    struct Segment {
        let append: (AVAudioPCMBuffer) -> Void
        let finish: () -> Void
    }
    typealias Start = (@escaping ResultHandler) -> Segment?

    private let queue = DispatchQueue(label: "com.horace.pufi.reading", qos: .userInitiated)
    private let file: ReadingFile
    private let begin: Start
    private let text: @Sendable (String, Bool) -> Void
    private let failed: @Sendable () -> Void
    private var current: Segment?
    private var generation = 0
    private var partial = ""
    private var recentRestarts = [TimeInterval]()

    init(file: ReadingFile, begin: @escaping Start, text: @escaping @Sendable (String, Bool) -> Void,
         failed: @escaping @Sendable () -> Void) {
        self.file = file
        self.begin = begin
        self.text = text
        self.failed = failed
    }

    func start() -> Bool { queue.sync { nextSegment() } }

    private func nextSegment() -> Bool {
        generation += 1
        let id = generation
        current = begin { [weak self] value, final, error in
            self?.queue.async { [weak self] in
                guard let self, self.current != nil, self.generation == id else { return }
                self.receive(value, final: final, error: error)
            }
        }
        return current != nil
    }

    func input(_ buffer: AVAudioPCMBuffer) {
        queue.async { [self] in
            guard let current else { return }
            current.append(buffer)
            do { try file.write(buffer) }
            catch { terminate() }
        }
    }

    static func recoverable(_ error: NSError) -> Bool {
        switch (error.domain, error.code) {
        case ("kAFAssistantErrorDomain", 1110), (SFSpeechErrorDomain, SFSpeechError.Code.timeout.rawValue),
             (NSURLErrorDomain, NSURLErrorTimedOut):
            return true
        default:
            return false
        }
    }

    private func receive(_ value: String?, final: Bool, error: NSError?) {
        if let value, !value.isEmpty { partial = value }
        guard final || error != nil else {
            if let value { text(value, false) }
            return
        }
        // Commit the last hypothesis even when a timeout has no result of its own.
        let committed = partial
        partial = ""
        current?.finish()
        current = nil
        if final || !committed.isEmpty { text(committed, true) }
        if let error, !Self.recoverable(error) { return terminate() }
        // A broken recognizer can return an immediate terminal result in a loop.
        let now = ProcessInfo.processInfo.systemUptime
        recentRestarts.removeAll { now - $0 >= 1 }
        recentRestarts.append(now)
        guard recentRestarts.count <= 4, nextSegment() else { return terminate() }
    }

    private func terminate() {
        close()
        failed()
    }

    private func close() {
        current?.finish()
        current = nil
        file.close()
    }

    /// Called after removing the tap. Drain every enqueued frame before play/save.
    func stop() { queue.sync { close() } }

    static func request(words: [String], supportsOnDeviceRecognition: Bool) -> SFSpeechAudioBufferRecognitionRequest {
        let request = SFSpeechAudioBufferRecognitionRequest()
        request.shouldReportPartialResults = true
        request.taskHint = .dictation
        request.contextualStrings = Array(words.prefix(100))
        request.addsPunctuation = false
        if supportsOnDeviceRecognition { request.requiresOnDeviceRecognition = true }
        return request
    }

    static func speech(_ recognizer: SFSpeechRecognizer, words: [String]) -> Start {
        // Recognition callbacks must not wait for WebKit or the main thread.
        let callbacks = OperationQueue()
        callbacks.maxConcurrentOperationCount = 1
        callbacks.qualityOfService = .userInitiated
        recognizer.queue = callbacks
        return { receive in
            guard recognizer.isAvailable else { return nil }
            let request = request(words: words, supportsOnDeviceRecognition: recognizer.supportsOnDeviceRecognition)
            let task = recognizer.recognitionTask(with: request) { result, error in
                receive(result?.bestTranscription.formattedString, result?.isFinal ?? false, error as NSError?)
            }
            return Segment(append: { request.append($0) }, finish: {
                request.endAudio()
                if task.state != .completed { task.cancel() }
            })
        }
    }
}
