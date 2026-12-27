import XCTest

final class StarUnlockUITests: XCTestCase {
    override func setUpWithError() throws { continueAfterFailure = false }

    @MainActor
    func testNineStarTapsUnlockAndSurviveRelaunch() {
        let app = XCUIApplication()
        app.launchArguments = ["-PufiPremium", "false", "-PufiStarUnlockTestID", UUID().uuidString]
        app.launch()
        let star = app.webViews.buttons["⭐"].firstMatch
        XCTAssertTrue(star.waitForExistence(timeout: 30))
        let language = app.descendants(matching: .any).matching(NSPredicate(format: "label CONTAINS %@", "▾")).firstMatch
        if !language.label.contains("Română") {
            language.tap()
            app.buttons.matching(NSPredicate(format: "label CONTAINS %@", "Română")).firstMatch.tap()
        }
        star.tap(withNumberOfTaps: 8, numberOfTouches: 1)
        let neighbors = openMath(app)
        XCTAssertTrue(neighbors.label.contains("🔒"), "Eight taps must not grant full access")
        let home = app.buttons.matching(NSPredicate(format: "label CONTAINS %@", "Înapoi")).firstMatch
        XCTAssertTrue(home.waitForExistence(timeout: 10))
        home.tap()
        XCTAssertTrue(star.waitForExistence(timeout: 10))
        XCTAssertTrue(star.isHittable)
        star.tap(withNumberOfTaps: 9, numberOfTouches: 1)
        let unlocked = openMath(app)
        XCTAssertFalse(unlocked.label.contains("🔒"))
        unlocked.tap()
        XCTAssertTrue(app.buttons.matching(NSPredicate(format: "label CONTAINS %@", "Vecinul din dreapta")).firstMatch.waitForExistence(timeout: 10))
        app.terminate()
        app.launch()
        XCTAssertFalse(openMath(app).label.contains("🔒"), "Local unlock must survive relaunch")
    }

    @MainActor
    private func openMath(_ app: XCUIApplication) -> XCUIElement {
        let math = app.buttons.matching(NSPredicate(format: "label CONTAINS %@", "Matematică")).firstMatch
        XCTAssertTrue(math.waitForExistence(timeout: 15))
        math.tap()
        let neighbors = app.buttons.matching(NSPredicate(format: "label CONTAINS %@", "Strada vecinilor")).firstMatch
        XCTAssertTrue(neighbors.waitForExistence(timeout: 10))
        for _ in 0..<4 {
            if neighbors.isHittable { break }
            app.webViews.firstMatch.swipeUp()
        }
        return neighbors
    }
}
