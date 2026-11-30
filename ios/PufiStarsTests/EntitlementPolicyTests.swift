import XCTest
import Security
@testable import PufiStars

final class EntitlementPolicyTests: XCTestCase {
    func testNewInstallRequiresPurchase() {
        XCTAssertFalse(EntitlementPolicy.isUnlocked(grandfathered: false, premium: false))
    }

    func testExistingEligibilityKeepsAccess() {
        XCTAssertTrue(EntitlementPolicy.isUnlocked(grandfathered: true, premium: false))
    }

    func testPurchasedUnlockAllGrantsAccess() {
        XCTAssertTrue(EntitlementPolicy.isUnlocked(grandfathered: false, premium: true))
        XCTAssertTrue(EntitlementPolicy.isUnlocked(grandfathered: true, premium: true))
    }

    func testKeychainFlagSurvivesNewStoreInstance() {
        let service = "com.horace.pufistars.tests." + UUID().uuidString
        let query: [String: Any] = [kSecClass as String: kSecClassGenericPassword,
                                    kSecAttrService as String: service]
        defer { SecItemDelete(query as CFDictionary) }
        let first = GrandfatheredStore(service: service)
        XCTAssertFalse(first.isGrandfathered)
        XCTAssertTrue(first.save())
        XCTAssertTrue(first.save())
        XCTAssertTrue(GrandfatheredStore(service: service).isGrandfathered)
    }

    #if DEBUG
    func testLegacyDateArgumentsCannotUnlockNewInstall() throws {
        for date in ["2026-11-28T12:00:00Z", "2026-12-15T00:00:00Z"] {
            let overrides = try XCTUnwrap(EntitlementTestOverrides(arguments: [
                "-PufiNow", date, "-PufiOriginalPurchase", "2026-11-01T00:00:00Z"
            ]))
            XCTAssertFalse(overrides.isUnlocked)
        }
    }

    func testDebugOverridesIsolateExistingAccessAndPurchases() throws {
        XCTAssertNil(EntitlementTestOverrides(arguments: []))
        let existing = try XCTUnwrap(EntitlementTestOverrides(arguments: ["-PufiGrandfathered", "true"]))
        XCTAssertTrue(existing.isUnlocked)
        let purchased = try XCTUnwrap(EntitlementTestOverrides(arguments: ["-PufiPremium", "true"]))
        XCTAssertTrue(purchased.isUnlocked)
        let fresh = try XCTUnwrap(EntitlementTestOverrides(arguments: ["-PufiPremium", "false"]))
        XCTAssertFalse(fresh.isUnlocked)
    }
    #endif
}
