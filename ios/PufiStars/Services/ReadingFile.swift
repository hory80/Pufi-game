import AVFoundation
import AudioToolbox

/// Mono PCM in a CAF container. AVAudioFile(forWriting:) truncates even with
/// framePosition set, so a resumed reading opens the existing packets in place.
/// All writes and the final close are ordered by ReadingStream.
final class ReadingFile {
    private var file: AudioFileID?
    private var position: Int64 = 0
    private var converter: AVAudioConverter?

    init(url: URL, input: AVAudioFormat, append: Bool) throws {
        var handle: AudioFileID?
        var format = AudioStreamBasicDescription(
            mSampleRate: input.sampleRate, mFormatID: kAudioFormatLinearPCM,
            mFormatFlags: kAudioFormatFlagsNativeFloatPacked, mBytesPerPacket: 4,
            mFramesPerPacket: 1, mBytesPerFrame: 4, mChannelsPerFrame: 1,
            mBitsPerChannel: 32, mReserved: 0)
        if append && FileManager.default.fileExists(atPath: url.path) {
            try check(AudioFileOpenURL(url as CFURL, .readWritePermission, kAudioFileCAFType, &handle))
            guard let handle else { throw CocoaError(.fileReadUnknown) }
            file = handle
            var size = UInt32(MemoryLayout.size(ofValue: format))
            try check(AudioFileGetProperty(handle, kAudioFilePropertyDataFormat, &size, &format))
            guard format.mFormatID == kAudioFormatLinearPCM, format.mChannelsPerFrame == 1,
                  format.mBitsPerChannel == 32, format.mFormatFlags & kAudioFormatFlagIsFloat != 0,
                  format.mFormatFlags & kAudioFormatFlagIsBigEndian == 0 else {
                throw CocoaError(.fileReadUnsupportedScheme)
            }
            size = UInt32(MemoryLayout.size(ofValue: position))
            try check(AudioFileGetProperty(handle, kAudioFilePropertyAudioDataPacketCount, &size, &position))
        } else {
            try check(AudioFileCreateWithURL(url as CFURL, kAudioFileCAFType, &format, .eraseFile, &handle))
            file = handle
        }
        // A different route (e.g. a headset) can change the input between starts.
        guard let mono = AVAudioFormat(standardFormatWithSampleRate: format.mSampleRate, channels: 1)
        else { throw CocoaError(.fileReadCorruptFile) }
        if input != mono {
            guard let conversion = AVAudioConverter(from: input, to: mono) else {
                throw CocoaError(.fileWriteUnknown)
            }
            conversion.primeMethod = .none
            converter = conversion
        }
    }

    private func check(_ status: OSStatus) throws {
        if status != noErr { throw NSError(domain: NSOSStatusErrorDomain, code: Int(status)) }
    }

    func write(_ input: AVAudioPCMBuffer) throws {
        guard input.frameLength > 0 else { return }
        guard let converter else { return try writeMono(input) }
        let rate = converter.outputFormat.sampleRate / input.format.sampleRate
        let count = AVAudioFrameCount(ceil(Double(input.frameLength) * rate)) + 512
        guard let mono = AVAudioPCMBuffer(pcmFormat: converter.outputFormat, frameCapacity: count)
        else { throw CocoaError(.fileWriteUnknown) }
        var pending = true
        var error: NSError?
        let status = converter.convert(to: mono, error: &error) { _, state in
            guard pending else { state.pointee = .noDataNow; return nil }
            pending = false
            state.pointee = .haveData
            return input
        }
        if let error { throw error }
        guard status != .error, !pending else { throw CocoaError(.fileWriteUnknown) }
        if mono.frameLength > 0 { try writeMono(mono) }
    }

    private func writeMono(_ buffer: AVAudioPCMBuffer) throws {
        guard let file, let samples = buffer.floatChannelData else { throw CocoaError(.fileWriteUnknown) }
        var count = buffer.frameLength
        let bytes = count * UInt32(MemoryLayout<Float>.size)
        try check(AudioFileWritePackets(file, false, bytes, nil, position, &count, samples[0]))
        guard count == buffer.frameLength else { throw CocoaError(.fileWriteUnknown) }
        position += Int64(count)
    }

    func close() {
        if let file { AudioFileClose(file) }
        file = nil
    }

    deinit { close() }
}
