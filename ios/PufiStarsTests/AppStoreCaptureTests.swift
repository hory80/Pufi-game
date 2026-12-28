import XCTest
import AVFoundation
import WebKit
import StoreKit
import StoreKitTest
@testable import PufiStars

/// Drives the existing, visible app for genuine simctl screen recordings.
/// Opt-in only: requires a dedicated simulator and the local StoreKit test flag.
@MainActor
final class AppStoreCaptureTests: XCTestCase {
    func testCaptureSession() async throws {
        #if !targetEnvironment(simulator)
        throw XCTSkip("App Store capture runs only in Simulator")
        #else
        let folder = FileManager.default.urls(for: .documentDirectory, in: .userDomainMask)[0]
            .appendingPathComponent("AppStoreCapture")
        guard ProcessInfo.processInfo.arguments.contains("-PufiStoreKitTest"),
              ProcessInfo.processInfo.environment["PUFI_CAPTURE"] == "1" else {
            throw XCTSkip("App Store capture is an opt-in simulator session")
        }
        let fm = FileManager.default
        if fm.fileExists(atPath: folder.path) { try fm.removeItem(at: folder) }
        try fm.createDirectory(at: folder, withIntermediateDirectories: true)
        defer { try? fm.removeItem(at: folder) }
        let config = try XCTUnwrap(Bundle(for: Self.self).url(forResource: "Pufi", withExtension: "storekit"))
        let session = try SKTestSession(contentsOf: config)
        session.disableDialogs = true
        session.clearTransactions()
        defer { session.clearTransactions() }
        try await AppStore.sync()
        _ = try await session.buyProduct(identifier: PurchaseService.productID)
        try await AppStore.sync()
        let owned = await withCheckedContinuation { continuation in
            PurchaseService.shared.refresh { continuation.resume(returning: $0) }
        }
        guard owned else { return XCTFail("StoreKit local purchase missing") }
        print("Capture StoreKit unlock_all verified", Locale.current.identifier, Locale.preferredLanguages)
        executionTimeAllowance = 7200
        func findWeb(_ view: UIView) -> WKWebView? {
            if let web = view as? WKWebView { return web }
            for child in view.subviews { if let web = findWeb(child) { return web } }
            return nil
        }
        var web: WKWebView?
        for _ in 0..<300 {
            web = UIApplication.shared.connectedScenes.compactMap { $0 as? UIWindowScene }
                .flatMap(\.windows).compactMap { findWeb($0) }.first
            if let web, (try? await web.evaluateJavaScript("document.readyState === 'complete' && !!window.__hmOpen")) as? Bool == true { break }
            try await Task.sleep(nanoseconds: 100_000_000)
        }
        let visibleWeb = try XCTUnwrap(web)
        visibleWeb.reload()
        try Data("ready".utf8).write(to: folder.appendingPathComponent("ready"), options: .atomic)
        let commandURL = folder.appendingPathComponent("command.json")
        let responseURL = folder.appendingPathComponent("response.json")
        var previous = ""
        while true {
            if let data = try? Data(contentsOf: commandURL),
               let command = try? JSONSerialization.jsonObject(with: data) as? [String: String],
               let id = command["id"], id != previous {
                previous = id
                var response: [String: Any] = ["id": id]
                do {
                    if command["action"] == "stop" { break }
                    if command["action"] == "landscape" || command["action"] == "portrait" {
                        let scene = try XCTUnwrap(visibleWeb.window?.windowScene)
                        scene.requestGeometryUpdate(.iOS(interfaceOrientations:
                            command["action"] == "portrait" ? .portrait : .landscapeRight))
                        response["value"] = "orientation requested"
                    } else if command["action"] == "frame" {
                        // Snapshot the real window before starting PNG compression.
                        // simctl startup can outlast the three-second celebration.
                        let window = try XCTUnwrap(visibleWeb.window)
                        let format = UIGraphicsImageRendererFormat()
                        format.opaque = true
                        format.scale = window.traitCollection.displayScale
                        let renderer = UIGraphicsImageRenderer(bounds: window.bounds, format: format)
                        var complete = false
                        let data = renderer.pngData { _ in
                            complete = window.drawHierarchy(in: window.bounds, afterScreenUpdates: true)
                        }
                        guard complete else { throw CocoaError(.fileWriteUnknown) }
                        let file = folder.appendingPathComponent("frame.png")
                        try data.write(to: file, options: .atomic)
                        response["value"] = file.lastPathComponent
                    } else if command["action"] == "speech" {
                        response["value"] = try await exportSpeech(command["js"] ?? "", to: folder)
                    } else if command["action"] == "reload" {
                        visibleWeb.reload()
                        response["value"] = "reloading"
                    } else {
                        let value = try await visibleWeb.evaluateJavaScript(command["js"] ?? "null")
                        response["value"] = value ?? NSNull()
                    }
                } catch { response["error"] = error.localizedDescription }
                let result = try JSONSerialization.data(withJSONObject: response, options: [.sortedKeys, .fragmentsAllowed])
                try result.write(to: responseURL, options: .atomic)
            }
            try await Task.sleep(nanoseconds: 40_000_000)
        }
        #endif
    }

    // simctl video has no audio. Export selected in-game utterances with the same
    // voice, rate, pitch and pronunciation as the live native speech service.
    private func exportSpeech(_ data: String, to folder: URL) async throws -> String {
        struct Cue: Decodable {
            let text: String
            let lang: String
            let rate: Float
            let pitch: Float
        }
        let cue = try JSONDecoder().decode(Cue.self, from: Data(data.utf8))
        let voice = try XCTUnwrap(SpeechService().voice(for: cue.lang))
        let utterance: AVSpeechUtterance
        if let marked = SpeechService.withPronunciation(cue.text, lang: cue.lang) {
            utterance = AVSpeechUtterance(attributedString: marked)
        } else {
            utterance = AVSpeechUtterance(string: cue.text)
        }
        utterance.voice = voice
        utterance.rate = AVSpeechUtteranceDefaultSpeechRate * cue.rate
        utterance.pitchMultiplier = cue.pitch
        let file = folder.appendingPathComponent(UUID().uuidString + ".caf")
        let synth = AVSpeechSynthesizer()
        let stream = AsyncStream<AVAudioPCMBuffer> { continuation in
            synth.write(utterance) { buffer in
                guard let pcm = buffer as? AVAudioPCMBuffer, pcm.frameLength > 0 else {
                    continuation.finish()
                    return
                }
                continuation.yield(pcm)
            }
        }
        var output: AVAudioFile?
        for await buffer in stream {
            if output == nil {
                output = try AVAudioFile(forWriting: file, settings: buffer.format.settings,
                                         commonFormat: buffer.format.commonFormat,
                                         interleaved: buffer.format.isInterleaved)
            }
            try output?.write(from: buffer)
        }
        withExtendedLifetime(synth) {}
        let written = output?.length ?? 0
        output = nil
        guard written > 0 else { throw CocoaError(.fileWriteUnknown) }
        print("Exported", voice.identifier, written)
        return file.lastPathComponent
    }
}
