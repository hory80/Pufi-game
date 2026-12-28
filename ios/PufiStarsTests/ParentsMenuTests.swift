import XCTest
import AVFoundation
import SwiftUI
import WebKit
@testable import PufiStars

@MainActor
final class ParentsMenuTests: XCTestCase {
    private var window: UIWindow!
    private var bridge: Bridge!
    private var web: WKWebView!

    override func setUp() async throws {
        bridge = Bridge()
        window = UIWindow(frame: UIScreen.main.bounds)
        window.rootViewController = UIHostingController(rootView: GameWebView(bridge: bridge))
        window.makeKeyAndVisible()
        window.rootViewController?.view.layoutIfNeeded()
        web = bridge.webView
        try await waitFor("document.readyState === 'complete' && !!window.__parentsText")
    }

    override func tearDown() async throws {
        _ = try? await js("document.querySelector('.pa-close')?.click(); window.__setLang('ro'); true")
        web.stopLoading()
        window.isHidden = true
        window = nil
        web = nil
        bridge = nil
    }

    private func js(_ code: String) async throws -> Any? { try await web.evaluateJavaScript(code) }

    private func waitFor(_ condition: String) async throws {
        for _ in 0..<150 {
            if try await js(condition) as? Bool == true { return }
            try await Task.sleep(nanoseconds: 100_000_000)
        }
        XCTFail("Timed out: \(condition)")
    }

    private func open(_ language: String = "en") async throws {
        _ = try await js("window.__setLang('\(language)'); window.__hmOpen('par'); true")
        for _ in 0..<100 {
            if let request = bridge.gateRequest { bridge.finishGate(request, passed: true); break }
            try await Task.sleep(nanoseconds: 50_000_000)
        }
        try await waitFor("!!document.querySelector('.pa-info') && !!document.querySelector('.pa-restore')")
    }

    func testTwelveLanguagesHaveCompactAccessibleCardsAndRestoreVoiceOnClose() async throws {
        for language in ["ro", "en", "de", "fr", "it", "es", "pt", "nl", "pl", "hu", "uk", "ru"] {
            try await open(language)
            // The sound section opens when iOS recommends a higher-quality voice.
            try await waitFor("!!document.querySelector('.pa-voice-info')?.textContent")
            let geometry = try await js("""
            (()=>{const p=document.querySelector('.pa-panel'), b=document.querySelector('.pa-body'), c=document.querySelector('.pa-close');
            const r=p.getBoundingClientRect(), cr=c.getBoundingClientRect(); return {
              horizontal:p.scrollWidth<=p.clientWidth+1 && b.scrollWidth<=b.clientWidth+1,
              viewport:r.top>=0 && r.bottom<=innerHeight+1 && r.left>=0 && r.right<=innerWidth+1,
              closeVisible:cr.top>=0 && cr.bottom<=innerHeight && cr.width>=44 && cr.height>=44,
              sections:p.querySelectorAll('details').length,
              soundExpanded:p.querySelector('.pa-sound').open, hasVoiceTip:!!p.querySelector('.pa-voice-tip'),
              recordingsCollapsed:!p.querySelector('.pa-recordings').open,
              reportFirst:!!b.firstElementChild.querySelector('.rp-days'),
              purchaseNext:b.children[1]?.classList.contains('pa-purchase'),
              slots:p.querySelector('.pa-recordings select').options.length,
              voices:document.querySelectorAll('#voice').length,
              modal:p.getAttribute('aria-modal')==='true', homeInert:document.querySelector('#hm-root').inert,
              language:window.__parentsText().sound
            };})()
            """) as? [String: Any]
            let result = try XCTUnwrap(geometry)
            for key in ["horizontal", "viewport", "closeVisible", "reportFirst", "purchaseNext", "modal", "homeInert"] {
                XCTAssertEqual(result[key] as? Bool, true, "\(language): \(key)")
            }
            // Sound, recordings, report, time limit, tour and music.
            XCTAssertEqual(result["sections"] as? Int, 6, language)
            XCTAssertEqual(result["soundExpanded"] as? Bool, result["hasVoiceTip"] as? Bool, language)
            XCTAssertEqual(result["recordingsCollapsed"] as? Bool, true, language)
            XCTAssertEqual(result["slots"] as? Int, 5, language)
            XCTAssertEqual(result["voices"] as? Int, 1, language)
            XCTAssertFalse((result["language"] as? String ?? "").isEmpty)
            _ = try await js("document.querySelector('.pa-close').click(); true")
            let restored = try await js("!document.querySelector('.pa-overlay') && !document.querySelector('#hm-root').inert && document.querySelectorAll('#voice').length===1 && !document.querySelector('#voice').closest('.pa-panel')") as? Bool
            XCTAssertEqual(restored, true, language)
        }
    }

    func testSelectedPraiseSlotAndImmediateStopWhenClosing() async throws {
        _ = try await js("""
        window.__recCalls=[]; const realCall=window.native.call.bind(window.native);
        window.native.call=(cmd,args)=>{if(cmd.startsWith('rec.')){
          window.__recCalls.push({cmd,args}); return Promise.resolve(cmd==='rec.list'?['praise2']:true);
        }return realCall(cmd,args);}; true
        """)
        try await open("ro")
        _ = try await js("""
        document.querySelector('.pa-recordings').open=true;
        const select=document.querySelector('.pa-recordings select'); select.value='2'; select.onchange();
        document.querySelector('.pa-record').click(); true
        """)
        try await waitFor("document.querySelector('.pa-record').classList.contains('on')")
        let selected = try await js("window.__recCalls.some(c=>c.cmd==='rec.start' && c.args.key==='praise2') && document.querySelector('.pa-recordings select').disabled") as? Bool
        XCTAssertEqual(selected, true)
        _ = try await js("document.querySelector('.pa-close').click(); true")
        try await waitFor("window.__recCalls.filter(c=>c.cmd==='rec.stop').length===1")
    }

    func testExpandedSectionsShowScrollCueAndKeepCloseVisible() async throws {
        try await open("de")
        _ = try await js("document.querySelectorAll('.pa-section').forEach(d=>d.open=true); true")
        try await waitFor("!document.querySelector('.pa-scroll-track').hidden && document.querySelector('.pa-scroll-hint').style.visibility==='visible'")
        _ = try await js("(()=>{window.__headerTop=document.querySelector('.pa-header').getBoundingClientRect().top; const scroller=document.querySelector('.pa-body'); scroller.scrollTop=scroller.scrollHeight; scroller.dispatchEvent(new Event('scroll'));})(); true")
        try await waitFor("document.querySelector('.pa-scroll-hint').style.visibility==='hidden'")
        let fixed = try await js("Math.abs(document.querySelector('.pa-header').getBoundingClientRect().top-window.__headerTop)<1 && document.querySelector('.pa-close').getBoundingClientRect().top>=0") as? Bool
        XCTAssertEqual(fixed, true)
    }

    func testInvalidRecordingCannotCreateOrOverwritePraise() throws {
        let service = RecorderService()
        let key = UUID().uuidString
        let draft = FileManager.default.temporaryDirectory.appendingPathComponent(key + ".m4a")
        defer {
            service.delete(key: key)
            try? FileManager.default.removeItem(at: draft)
        }

        try Data(count: 28).write(to: draft)
        service.saveRecording(at: draft, key: key)
        XCTAssertFalse(service.list().contains(key))
        XCTAssertFalse(FileManager.default.fileExists(atPath: draft.path))

        // Encode actual PCM frames to exercise the same AAC container without a microphone.
        do {
            let file = try AVAudioFile(forWriting: draft, settings: [
                AVFormatIDKey: Int(kAudioFormatMPEG4AAC), AVSampleRateKey: 44100, AVNumberOfChannelsKey: 1
            ])
            let buffer = try XCTUnwrap(AVAudioPCMBuffer(pcmFormat: file.processingFormat, frameCapacity: 8192))
            buffer.frameLength = buffer.frameCapacity
            try XCTUnwrap(buffer.floatChannelData)[0].update(repeating: 0, count: Int(buffer.frameLength))
            try file.write(from: buffer)
        }
        service.saveRecording(at: draft, key: key)
        XCTAssertTrue(service.list().contains(key))
        try Data().write(to: draft)
        service.saveRecording(at: draft, key: key)
        XCTAssertTrue(service.list().contains(key))
        service.delete(key: key)
        XCTAssertFalse(service.list().contains(key))
    }

    func testBirthdayIsRemovedAndLegacyValueIsDeleted() async throws {
        // readyState can still be "complete" on the old page immediately after reload().
        _ = try await js("localStorage.setItem('tm_bday','2019-07-14'); window.__beforeBirthdayReload=true; true")
        web.reload()
        try await waitFor("!window.__beforeBirthdayReload && document.readyState === 'complete' && !!window.__parentsText")
        try await open("ro")
        let removed = try await js("localStorage.getItem('tm_bday')===null && !document.querySelector('.pa-personal,.pa-birthday,.pa-birthday-day,.pa-birthday-month') && !('personal' in window.__parentsText())") as? Bool
        XCTAssertEqual(removed, true)
    }

    func testOwnedCardRetainsExplicitRestoreAction() async throws {
        try await open()
        _ = try await js("document.querySelector('.pa-restore').click(); true")
        try await waitFor("document.querySelector('.pa-status').textContent===window.__parentsText().checked")
        let retained = try await js("document.querySelector('.pa-purchase').classList.contains('pa-owned') && !!document.querySelector('.pa-restore') && !document.querySelector('.pa-primary')") as? Bool
        XCTAssertEqual(retained, true)
    }
}
