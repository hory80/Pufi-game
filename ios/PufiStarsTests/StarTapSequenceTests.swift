import XCTest
import Security
@testable import PufiStars

final class StarTapSequenceTests: XCTestCase {
    func testOnlyNinthConsecutiveTapUnlocks() {
        var sequence = StarTapSequence()
        for i in 0..<8 { XCTAssertFalse(sequence.register(isStar: true, now: Double(i) / 4)) }
        XCTAssertTrue(sequence.register(isStar: true, now: 2))
        XCTAssertFalse(sequence.register(isStar: true, now: 2.25))
    }

    func testAnotherTargetResetsSequence() {
        var sequence = StarTapSequence()
        for i in 0..<8 { _ = sequence.register(isStar: true, now: Double(i) / 4) }
        XCTAssertFalse(sequence.register(isStar: false, now: 2))
        XCTAssertFalse(sequence.register(isStar: true, now: 2.25))
        XCTAssertEqual(sequence.count, 1)
    }

    func testPauseAndClockRollbackResetSequence() {
        for next in [5.0, 0.0] {
            var sequence = StarTapSequence()
            for i in 0..<8 { _ = sequence.register(isStar: true, now: 1 + Double(i) / 4) }
            XCTAssertFalse(sequence.register(isStar: true, now: next))
            XCTAssertEqual(sequence.count, 1)
        }
    }

    #if DEBUG
    @MainActor
    func testSavedStarAccessSurvivesNewServiceWithoutApplePurchase() async {
        let id = UUID().uuidString
        let serviceName = "com.horace.pufistars.star-tests." + id
        defer { SecItemDelete([kSecClass as String: kSecClassGenericPassword,
                               kSecAttrService as String: serviceName] as CFDictionary) }
        let arguments = ["-PufiPremium", "false", "-PufiStarUnlockTestID", id]
        let first = PurchaseService(arguments: arguments)
        first.configure()
        XCTAssertFalse(first.isPremium)
        XCTAssertTrue(first.unlockFromStar())
        let second = PurchaseService(arguments: arguments)
        second.configure()
        XCTAssertTrue(second.isPremium)
        let restored = await withCheckedContinuation { continuation in
            second.restore { continuation.resume(returning: $0) }
        }
        XCTAssertTrue(restored)
    }
    #endif
}
