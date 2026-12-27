import Foundation

/// Acces complet doar printr-o achiziție sau eligibilitate deja salvată.
struct EntitlementPolicy {
    static func isUnlocked(grandfathered: Bool, premium: Bool) -> Bool {
        grandfathered || premium
    }
}

#if DEBUG
/// Scenarii izolate: nu citesc/scriu eligibilitatea reală și nu fac achiziții.
struct EntitlementTestOverrides {
    let grandfathered: Bool
    let premium: Bool

    init?(arguments: [String]) {
        // Argumentele vechi rămân recunoscute pentru scenariile existente,
        // dar data și descărcarea originală nu mai acordă acces gratuit.
        let flags = ["-PufiNow", "-PufiOriginalPurchase", "-PufiPremium", "-PufiGrandfathered"]
        guard flags.contains(where: arguments.contains) else { return nil }
        func value(_ flag: String) -> String? {
            guard let i = arguments.firstIndex(of: flag), i + 1 < arguments.count else { return nil }
            return arguments[i + 1]
        }
        grandfathered = value("-PufiGrandfathered") == "true"
        premium = value("-PufiPremium") == "true"
    }

    var isUnlocked: Bool {
        EntitlementPolicy.isUnlocked(grandfathered: grandfathered, premium: premium)
    }
}
#endif
