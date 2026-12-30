import XCTest

extension XCUIApplication {
    @MainActor var parentsButton: XCUIElement {
        buttons.matching(NSPredicate(format: "label IN %@", ["Părinți", "Parents", "Eltern"])).firstMatch
    }
}

final class GameUITests: XCTestCase {
    override func setUpWithError() throws { continueAfterFailure = false }

    // Set TEST_RUNNER_PUFI_NO_AUDIO_INPUT=1 only on a simulator host with no input device.
    // Simulator can report isInputAvailable even when Core Audio has no input.
    private var expectsMissingInput: Bool {
        #if targetEnvironment(simulator)
        ProcessInfo.processInfo.environment["PUFI_NO_AUDIO_INPUT"] == "1"
        #else
        false
        #endif
    }

    @MainActor
    func testLayoutsGateAndRelaunch() throws {
        let app = XCUIApplication()
        app.launch()
        let web = app.webViews.firstMatch
        XCTAssertTrue(web.waitForExistence(timeout: 30))
        chooseEnglish(in: app)
        for orientation in [UIDeviceOrientation.portrait, .landscapeLeft] {
            XCUIDevice.shared.orientation = orientation
            let rotated = XCTNSPredicateExpectation(predicate: NSPredicate { _, _ in
                orientation == .portrait ? app.frame.height > app.frame.width : app.frame.width > app.frame.height
            }, object: nil)
            XCTAssertEqual(XCTWaiter.wait(for: [rotated], timeout: 10), .completed)
            // Wait for the simulator display compositor after the app has rotated.
            Thread.sleep(forTimeInterval: 1)
            let card = app.parentsButton
            XCTAssertTrue(card.waitForExistence(timeout: 10))
            let shot = XCTAttachment(screenshot: XCUIScreen.main.screenshot())
            shot.name = orientation == .portrait ? "Portrait" : "Landscape"
            shot.lifetime = .keepAlways
            add(shot)
            for _ in 0..<5 {
                if card.isHittable { break }
                web.swipeUp()
            }
            XCTAssertTrue(card.isHittable)
        }
        let parents = app.parentsButton
        parents.tap()
        XCTAssertTrue(app.buttons.matching(NSPredicate(format: "label IN %@", ["Anulează", "Abbrechen", "Cancel"])).firstMatch.waitForExistence(timeout: 10))
        XCTAssertFalse(app.staticTexts["🎙️ Parent’s voice"].exists)
        app.buttons.matching(NSPredicate(format: "label IN %@", ["Anulează", "Abbrechen", "Cancel"])).firstMatch.tap()
        app.terminate()
        app.launch()
        XCTAssertTrue(app.webViews.firstMatch.waitForExistence(timeout: 20))
        XCTAssertTrue(app.staticTexts["Reading"].waitForExistence(timeout: 20))
    }
    @MainActor
    func testParentRecording() throws {
        XCUIDevice.shared.orientation = .portrait
        let app = XCUIApplication()
        app.launch()
        chooseEnglish(in: app)
        let parents = app.parentsButton
        XCTAssertTrue(parents.waitForExistence(timeout: 20))
        for _ in 0..<5 {
            if parents.isHittable { break }
            app.webViews.firstMatch.swipeUp()
        }
        parents.tap()
        let cancel = app.buttons.matching(NSPredicate(format: "label IN %@", ["Anulează", "Abbrechen", "Cancel"])).firstMatch
        XCTAssertTrue(cancel.waitForExistence(timeout: 10))
        let values = ["trei": 3, "patru": 4, "cinci": 5, "șase": 6, "șapte": 7, "opt": 8, "nouă": 9,
                      "drei": 3, "vier": 4, "fünf": 5, "sechs": 6, "sieben": 7, "acht": 8, "neun": 9,
                      "three": 3, "four": 4, "five": 5, "six": 6, "seven": 7, "eight": 8, "nine": 9]
        let question = app.staticTexts.matching(NSPredicate(format: "label CONTAINS '?' AND (label CONTAINS 'ori' OR label CONTAINS 'mal' OR label CONTAINS 'times')")).firstMatch.label
        let numbers = question.replacingOccurrences(of: "?", with: "").split(separator: " ").compactMap { values[String($0)] }
        guard numbers.count == 2 else { return XCTFail("Could not read gate question") }
        app.buttons[String(numbers[0] * numbers[1])].tap()
        let voice = app.buttons.matching(NSPredicate(format: "label CONTAINS %@", "Parent’s voice")).firstMatch
        XCTAssertTrue(voice.waitForExistence(timeout: 10))
        // The voice recommendation can push recording controls below the fold.
        let expandedSound = app.buttons.matching(NSPredicate(format: "label CONTAINS %@ AND label CONTAINS %@", "Voice and sound", "⌃")).firstMatch
        if expandedSound.exists { expandedSound.tap() }
        voice.tap()
        let record = app.buttons["⏺ Record"]
        XCTAssertTrue(record.waitForExistence(timeout: 10))
        XCTAssertTrue(record.wait(for: \.isHittable, toEqual: true, timeout: 5))
        record.tap()
        let springboard = XCUIApplication(bundleIdentifier: "com.apple.springboard")
        if springboard.alerts.firstMatch.waitForExistence(timeout: 3) {
            XCTAssertTrue(springboard.staticTexts.matching(NSPredicate(format: "label == %@", "The microphone is used so your child can read stories out loud and so parents can record words of praise. Recordings stay on this device.")).firstMatch.exists)
            springboard.alerts.buttons["Allow"].tap()
        }
        if expectsMissingInput {
            let failed = app.staticTexts[
                "Recording did not start. Check that Pufi may use the microphone and that no other app is using it."
            ]
            XCTAssertTrue(failed.waitForExistence(timeout: 5))
            XCTAssertTrue(record.isEnabled)
            XCTAssertTrue(app.buttons["✖ Close"].isHittable)
            let shot = XCTAttachment(screenshot: XCUIScreen.main.screenshot())
            shot.name = "No input — recording failed safely"
            shot.lifetime = .keepAlways
            add(shot)
            app.buttons["✖ Close"].tap()
            XCTAssertTrue(parents.wait(for: \.isHittable, toEqual: true, timeout: 5))
            throw XCTSkip("No simulator input. Verified recovery only, not recording, playback or deletion.")
        }
        let stop = app.buttons["⏹ Done"]
        XCTAssertTrue(stop.waitForExistence(timeout: 10))
        stop.tap()
        let play = app.buttons["▶ Play"]
        let delete = app.buttons["🗑 Delete"]
        XCTAssertTrue(play.wait(for: \.isEnabled, toEqual: true, timeout: 5))
        XCTAssertTrue(delete.isEnabled)
        play.tap()
        delete.tap()
        XCTAssertTrue(play.wait(for: \.isEnabled, toEqual: false, timeout: 5))
        XCTAssertFalse(delete.isEnabled)
    }

    @MainActor
    func testReadAloudPermission() throws {
        XCUIDevice.shared.orientation = .portrait
        let app = XCUIApplication()
        app.launch()
        chooseEnglish(in: app)
        let reading = app.staticTexts["Reading"]
        XCTAssertTrue(reading.waitForExistence(timeout: 20))
        reading.tap()
        let stories = app.buttons.matching(NSPredicate(format: "label CONTAINS %@", "Stories")).firstMatch
        XCTAssertTrue(stories.waitForExistence(timeout: 10))
        stories.tap()
        let story = app.buttons.matching(NSPredicate(format: "label CONTAINS %@", "🚂")).firstMatch
        XCTAssertTrue(story.waitForExistence(timeout: 10))
        story.tap()
        let mic = app.descendants(matching: .any).matching(NSPredicate(format: "label == %@", "🎤 I read aloud")).firstMatch
        XCTAssertTrue(mic.waitForExistence(timeout: 10))
        mic.tap()
        // On first use the game explains both permissions before iOS asks.
        let consent = app.buttons["✔ Yes, allow"]
        if consent.waitForExistence(timeout: 3) { consent.tap() }
        let springboard = XCUIApplication(bundleIdentifier: "com.apple.springboard")
        for _ in 0..<2 {
            let alert = springboard.alerts.firstMatch
            guard alert.waitForExistence(timeout: 5) else { break }
            let labels = alert.staticTexts.allElementsBoundByIndex.map(\.label).joined(separator: " ").replacingOccurrences(of: "’", with: "'")
            XCTAssertTrue(labels.contains("Speech recognition follows your child's reading and colours each word that was read correctly.") ||
                          labels.contains("The microphone is used so your child can read stories out loud"), labels)
            alert.buttons["Allow"].tap()
        }
        if expectsMissingInput {
            XCTAssertTrue(app.staticTexts["The microphone does not work for Pufi yet."].waitForExistence(timeout: 5))
            let failure = XCTAttachment(screenshot: XCUIScreen.main.screenshot())
            failure.name = "No input — read aloud remains responsive"
            failure.lifetime = .keepAlways
            add(failure)
            app.buttons["Got it"].tap()
            XCTAssertTrue(mic.wait(for: \.isHittable, toEqual: true, timeout: 5))
        } else {
            XCTAssertTrue(app.staticTexts.matching(NSPredicate(format: "label CONTAINS %@", "Listening…")).firstMatch.waitForExistence(timeout: 10))
        }
        // A simulator cannot supply a child's live reading or prove recognition accuracy.
        let shot = XCTAttachment(screenshot: XCUIScreen.main.screenshot())
        shot.name = "Read aloud after permission"
        shot.lifetime = .keepAlways
        add(shot)
    }

    @MainActor
    private func chooseEnglish(in app: XCUIApplication) {
        let language = app.descendants(matching: .any).matching(NSPredicate(format: "label CONTAINS %@", "▾")).firstMatch
        XCTAssertTrue(language.waitForExistence(timeout: 30))
        if !language.label.contains("English") {
            language.tap()
            app.buttons.matching(NSPredicate(format: "label CONTAINS %@", "English")).firstMatch.tap()
        }
    }

}
