import XCTest
import AVFoundation
import SwiftUI
import WebKit
@testable import PufiStars

@MainActor
final class BridgeTests: XCTestCase {
    private var window: UIWindow!
    private var bridge: Bridge!
    private var web: WKWebView!
    private let last = FileManager.default.temporaryDirectory
        .appendingPathComponent(UUID().uuidString + ".caf")

    override func setUp() async throws {
        bridge = Bridge(readingURL: last)
        window = UIWindow(frame: UIScreen.main.bounds)
        window.rootViewController = UIHostingController(rootView: GameWebView(bridge: bridge))
        window.makeKeyAndVisible()
        window.rootViewController?.view.layoutIfNeeded()
        web = bridge.webView
        XCTAssertNotNil(web)
        try await waitFor("document.readyState === 'complete' && !!window.__parentsGate")
    }

    override func tearDown() async throws {
        web.stopLoading()
        window.isHidden = true
        window = nil
        web = nil
        bridge = nil
    }

    private func js(_ source: String) async throws -> Any? {
        try await web.evaluateJavaScript(source)
    }

    private func call(_ command: String, args: String = "{}") async throws -> Any? {
        try await web.callAsyncJavaScript("return await native.call(command, args)",
            arguments: ["command": command, "args": try JSONSerialization.jsonObject(with: Data(args.utf8))],
            in: nil, contentWorld: .page)
    }

    private func waitFor(_ condition: String) async throws {
        for _ in 0..<200 {
            if try await js(condition) as? Bool == true { return }
            try await Task.sleep(nanoseconds: 100_000_000)
        }
        let diagnostic = try await js("JSON.stringify({charset:document.characterSet,title:document.title,native:typeof window.native,gate:typeof window.__parentsGate,body:document.body.innerText.slice(0,200)})")
        XCTFail("Timed out: \(condition); document: \(diagnostic ?? "unavailable")")
    }

    func testBundledGameLanguageVoiceAndDebugPurchases() async throws {
        XCTAssertTrue(web.url?.isFileURL == true)
        let cards = try await js("document.querySelectorAll('.hm-card').length") as? Int
        XCTAssertEqual(cards, 9)
        defer { web.evaluateJavaScript("window.__setLang('ro')", completionHandler: nil) }
        _ = try await js("window.__setLang('de'); true")
        let language = try await js("lang") as? String
        XCTAssertEqual(language, "de")
        let voice = try await call("voiceInfo", args: #"{"lang":"de"}"#) as? [String: Any]
        XCTAssertTrue((voice?["language"] as? String)?.hasPrefix("de") == true)
        XCTAssertFalse((voice?["name"] as? String ?? "").isEmpty)
        for command in ["iap.status", "iap.buy", "iap.restore"] {
            let premium = try await call(command) as? Bool
            XCTAssertEqual(premium, true, command)
        }
        let price = try await call("iap.price") as? String
        XCTAssertEqual(price, "")
    }

    func testCoveredMapAndFishingPauseAndResume() async throws {
        // Exercise the bundled game in WebKit. A low count alone can also mean
        // the scene never loaded, or the map went idle during a slow test.
        let reducedMotion = try await js("matchMedia('(prefers-reduced-motion: reduce)').matches")
        try XCTSkipIf(reducedMotion as? Bool == true, "Decorative motion disabled by iOS")
        try await waitFor("!!document.querySelector('#arch .ar-isl[data-k=read]')")
        let mapRunning = "document.querySelector('#arch').getAnimations({subtree:true}).some(a => a.playState === 'running')"
        let fishRunning = "document.querySelector('#rd-sea').getAnimations({subtree:true}).some(a => a.playState === 'running')"
        let wake = "document.dispatchEvent(new KeyboardEvent('keydown', {key:'Shift'}))"
        _ = try await js("\(wake); true")
        try await waitFor(mapRunning)
        _ = try await js("""
            document.querySelector('#arch .ar-isl[data-k=read]')
                .dispatchEvent(new MouseEvent('click', {bubbles:true})); true
            """)
        try await waitFor("!document.querySelector('#ar-portal') && document.querySelector('#rd-g-fish')?.offsetWidth > 0")
        _ = try await js("document.querySelector('#rd-g-fish').click(); true")
        try await waitFor("!!document.querySelector('#rd-sea') && \(fishRunning)")
        try await waitFor("!\(mapRunning)")

        _ = try await js("document.querySelector('#rd-aquaBtn').click(); true")
        try await waitFor("document.querySelector('#aq-tank')?.offsetWidth > 0 && !\(fishRunning)")
        // A new interaction normally wakes the decorations. Both covered
        // scenes must stay paused even when the idle timer resets.
        _ = try await js("\(wake); true")
        let hiddenMotion = try await js("\(mapRunning) || \(fishRunning)") as? Bool
        XCTAssertEqual(hiddenMotion, false)

        _ = try await js("document.querySelector('#aq-close').click(); true")
        try await waitFor("!document.querySelector('#aq-tank') && \(fishRunning)")
        _ = try await js("""
            document.querySelector('#rd-backBtn').click();
            document.querySelector('#rd-backBtn').click();
            \(wake); true
            """)
        try await waitFor("document.querySelector('#rd-root').hidden && \(mapRunning)")
    }

    func testStoreAndGateRoundTrip() async throws {
        let old = ProgressStore().load()
        defer { UserDefaults.standard.set(old, forKey: "pufi.localStorage.snapshot") }
        let saved = try await call("store.set", args: #"{"snapshot":"{\"test\":\"progress\"}"}"#) as? Bool
        XCTAssertEqual(saved, true)
        let snapshot = try await call("store.get") as? String
        XCTAssertEqual(snapshot, #"{"test":"progress"}"#)
        XCTAssertEqual(ProgressStore().load(), snapshot)
        _ = try await js("window.gateResult = null; native.call('gate',{lang:'de'}).then(v=>window.gateResult=v); true")
        try await Task.sleep(nanoseconds: 100_000_000)
        let request = try XCTUnwrap(bridge.gateRequest)
        XCTAssertEqual(request.language, "de")
        bridge.finishGate(request, passed: false)
        try await waitFor("window.gateResult === false")
        XCTAssertNil(bridge.gateRequest)
    }

    func testExternalNavigationBlockedAndMissingRecordingResolves() async throws {
        let original = web.url
        _ = try await js("location.href = 'https://example.com'")
        try await Task.sleep(nanoseconds: 500_000_000)
        XCTAssertEqual(web.url, original)
        let result = try await call("rec.play", args: #"{"key":"nonexistent-test-recording"}"#) as? Bool
        XCTAssertEqual(result, true)
        let recordings = try await call("rec.list") as? [String]
        XCTAssertNotNil(recordings)
    }

    func testReadingPermissionsAndComicCopyThroughBridge() async throws {
        let before = RecognitionService.permissions()
        let actual = try await call("asr.perm") as? [String: String]
        XCTAssertEqual(actual, before)
        XCTAssertEqual(RecognitionService.permissions(), before)
        XCTAssertTrue(["authorized", "denied", "restricted", "notDetermined"].contains(before["speech"] ?? ""))
        XCTAssertTrue(["undetermined", "denied", "granted"].contains(before["mic"] ?? ""))
        let badSave = try await call("asr.saveLast") as? Bool
        XCTAssertEqual(badSave, false)
        #if targetEnvironment(simulator)
        let recorder = RecorderService()
        let key = "cm-ro-ep1-p2-" + UUID().uuidString
        defer {
            try? FileManager.default.removeItem(at: last)
            recorder.delete(key: key)
        }
        let format = try XCTUnwrap(AVAudioFormat(standardFormatWithSampleRate: 48000, channels: 1))
        let buffer = try XCTUnwrap(AVAudioPCMBuffer(pcmFormat: format, frameCapacity: 4800))
        buffer.frameLength = buffer.frameCapacity
        try XCTUnwrap(buffer.floatChannelData)[0].update(repeating: 0, count: 4800)
        for append in [false, true] {
            let reading = try ReadingFile(url: last, input: format, append: append)
            try reading.write(buffer)
            reading.close()
        }
        let args = #"{"key":"\#(key)"}"#
        let saved = try await call("asr.saveLast", args: args) as? Bool
        XCTAssertEqual(saved, true)
        XCTAssertEqual(try AVAudioFile(forReading: recorder.playbackURL(for: key)).length, 9600)
        let played = try await call("rec.play", args: args) as? Bool
        XCTAssertEqual(played, true)
        let replayed = try await call("asr.playLast") as? Bool
        XCTAssertEqual(replayed, true)
        _ = try await call("rec.delete", args: args)
        XCTAssertFalse(recorder.list().contains(key))
        #endif
    }

    func testSpeechCapabilitiesAndIPAKeepWordOffsets() async throws {
        let caps = try await call("speak.caps") as? [String: Bool]
        XCTAssertEqual(caps, ["ipa": true])
        _ = try await js("window.ipaWords=[]; native.on('speak.word',e=>window.ipaWords.push(e))")
        let args = #"{"text":"din Paris","lang":"ro","ipa":{"Paris":"paˈris"},"words":true}"#
        let result = try await call("speak", args: args) as? Bool
        XCTAssertEqual(result, true)
        let paris = try await js("window.ipaWords.some(e=>e.loc===4 && e.len===5)") as? Bool
        XCTAssertEqual(paris, true)
    }

    func testNativeSpeechEmitsWordEvents() async throws {
        _ = try await js("window.testWords=[]; native.on('speak.word',e=>window.testWords.push(e))")
        let result = try await call("speak", args: #"{"text":"Hello Pufi","lang":"en","words":true}"#) as? Bool
        XCTAssertEqual(result, true)
        let count = try await js("window.testWords.length") as? Int ?? 0
        XCTAssertGreaterThan(count, 0)
    }
}
