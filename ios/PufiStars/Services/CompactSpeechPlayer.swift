@preconcurrency import AVFoundation

/// One sentence, with a lifetime separate from both the microphone and the
/// native karaoke synthesizer. All playback state is confined to the main actor.
@MainActor
final class CompactSpeechPlayer {
    enum Result { case played, unavailable, interrupted }

    private let writer = AVSpeechSynthesizer()
    private let engine = AVAudioEngine()
    private let node = AVAudioPlayerNode()
    private var completion: ((Result) -> Void)?
    private var timer: Task<Void, Never>?
    private var format: AVAudioFormat?
    private var pending = 0
    private var queuedSeconds: TimeInterval = 0
    private var rendered = false

    func play(_ utterance: AVSpeechUtterance, after delay: TimeInterval, completion: @escaping (Result) -> Void) {
        self.completion = completion
        // Own the delays here, measured from actual playback. Keep the original
        // utterance intact in case this voice only supports native speech.
        let copy = AVSpeechUtterance(attributedString: utterance.attributedSpeechString)
        copy.voice = utterance.voice
        copy.rate = utterance.rate
        copy.pitchMultiplier = utterance.pitchMultiplier
        timer = Task { [weak self] in
            do { try await Task.sleep(for: .seconds(delay)) } catch { return }
            guard let self, self.completion != nil else { return }
            self.watchForStall()
            self.writer.write(copy, toBufferCallback: self.bufferCallback())
        }
    }

    // AVFoundation can call back on its own queue. Copy the samples before
    // returning and keep the sample processing off the UI thread.
    private nonisolated func bufferCallback() -> AVSpeechSynthesizer.BufferCallback {
        { [weak self] buffer in
            guard let pcm = buffer as? AVAudioPCMBuffer, pcm.frameLength > 0 else {
                DispatchQueue.main.async { self?.endOfStream() }
                return
            }
            let boosted = Self.amplified(pcm)
            DispatchQueue.main.async { self?.enqueue(boosted) }
        }
    }

    nonisolated static func amplified(_ input: AVAudioPCMBuffer) -> AVAudioPCMBuffer? {
        let source = input.format
        guard input.frameLength > 0,
              let outputFormat = AVAudioFormat(standardFormatWithSampleRate: source.sampleRate,
                                               channels: source.channelCount),
              let output = AVAudioPCMBuffer(pcmFormat: outputFormat, frameCapacity: input.frameLength),
              let samples = output.floatChannelData else { return nil }
        output.frameLength = input.frameLength
        let stride = input.stride
        let floats = input.floatChannelData
        let shorts = input.int16ChannelData
        for channel in 0..<Int(source.channelCount) {
            for frame in 0..<Int(input.frameLength) {
                let offset = frame * stride
                let x: Float
                if let floats { x = floats[channel][offset] }
                else if let shorts { x = Float(shorts[channel][offset]) / 32768 }
                else { return nil }

                // +6 dB for quiet speech. Above 0.75, bend peaks smoothly
                // towards 0.96 with a continuous slope instead of hard clipping.
                let y = x * 2
                let excess = abs(y) - 0.75
                if excess > 0 {
                    let limited = 0.75 + 0.21 * excess / (0.21 + excess)
                    samples[channel][frame] = y < 0 ? -limited : limited
                } else {
                    samples[channel][frame] = y
                }
            }
        }
        return output
    }

    private func enqueue(_ buffer: AVAudioPCMBuffer?) {
        guard completion != nil, !rendered else { return }
        guard let buffer else { fail(); return }
        if format == nil {
            engine.attach(node)
            guard engine.outputNode.outputFormat(forBus: 0).channelCount > 0 else { fail(); return }
            engine.connect(node, to: engine.mainMixerNode, format: buffer.format)
            do { try engine.start() } catch { fail(); return }
            format = buffer.format
        }
        guard engine.isRunning, format == buffer.format else { fail(); return }
        let seconds = Double(buffer.frameLength) / buffer.format.sampleRate
        queuedSeconds += seconds
        pending += 1
        if pending == 1 { watchForStall() }
        node.scheduleBuffer(buffer, completionCallbackType: .dataPlayedBack) { [weak self] _ in
            DispatchQueue.main.async { self?.bufferPlayed(seconds) }
        }
        if !node.isPlaying { node.play() }
    }

    private func bufferPlayed(_ seconds: TimeInterval) {
        guard completion != nil else { return }
        guard engine.isRunning else { fail(); return }
        pending -= 1
        queuedSeconds = max(0, queuedSeconds - seconds)
        if rendered && pending == 0 { finish(.played) }
        else { watchForStall() }
    }

    private func endOfStream() {
        guard completion != nil else { return }
        rendered = true
        if format == nil { fail() }
        else if pending == 0 { finish(.played) }
    }

    // Allow the scheduled audio to play, even for buffers longer than 5s.
    // A missing render callback or lost route must not leave speak pending.
    private func watchForStall() {
        timer?.cancel()
        let timeout = queuedSeconds + 5
        timer = Task { [weak self] in
            do { try await Task.sleep(for: .seconds(timeout)) } catch { return }
            self?.fail()
        }
    }

    private func fail() {
        finish(format == nil ? .unavailable : .interrupted)
    }

    private func finish(_ result: Result) {
        let callback = completion
        stop()
        callback?(result)
    }

    func stop() {
        completion = nil
        timer?.cancel()
        timer = nil
        if format != nil { node.stop() }
        engine.stop()
        if !rendered { writer.stopSpeaking(at: .immediate) }
    }
}
