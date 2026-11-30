import Foundation
import StoreKit

/// Acces complet prin achiziție Apple, eligibilitate existentă sau deblocare locală.
@MainActor
final class PurchaseService {
    static let shared = PurchaseService()
    static let productID = "unlock_all"

    private let grandfatheredStore = GrandfatheredStore()
    private var starUnlockStore = GrandfatheredStore(service: "com.horace.pufistars.star-unlock")
    private var configured = false
    private var purchased = false
    private var product: Product?
    private var updatesTask: Task<Void, Never>?
    private var refreshTask: Task<Void, Never>?
    private var refreshWaiters: [UUID: (Bool) -> Void] = [:]
    private var purchasing = false
    private(set) var isPremium = false

    #if DEBUG
    private let testOverrides: EntitlementTestOverrides?
    private let storeKitTest: Bool

    init(arguments: [String] = ProcessInfo.processInfo.arguments) {
        testOverrides = EntitlementTestOverrides(arguments: arguments)
        storeKitTest = arguments.contains("-PufiStoreKitTest")
        if let i = arguments.firstIndex(of: "-PufiStarUnlockTestID"), i + 1 < arguments.count {
            starUnlockStore = GrandfatheredStore(service: "com.horace.pufistars.star-tests." + arguments[i + 1])
        } else if testOverrides != nil || storeKitTest {
            starUnlockStore = GrandfatheredStore(service: "com.horace.pufistars.star-tests.isolated")
        }
    }
    #endif

    deinit {
        updatesTask?.cancel()
        refreshTask?.cancel()
    }

    private var simulated: Bool {
        #if DEBUG
        return !storeKitTest
        #else
        return false
        #endif
    }

    /// Acces local acordat explicit prin gest; nu creează o tranzacție Apple.
    @discardableResult
    func unlockFromStar() -> Bool {
        guard starUnlockStore.save() else { return false }
        isPremium = access()
        return isPremium
    }

    private func access() -> Bool {
        if starUnlockStore.isGrandfathered { return true }
        #if DEBUG
        if let testOverrides {
            return EntitlementPolicy.isUnlocked(grandfathered: testOverrides.grandfathered,
                premium: storeKitTest ? purchased : testOverrides.premium)
        }
        if !storeKitTest { return true }
        // StoreKit Test verifică un utilizator nou, fără eligibilitate reală.
        if storeKitTest { return purchased }
        #endif
        return EntitlementPolicy.isUnlocked(grandfathered: grandfatheredStore.isGrandfathered, premium: purchased)
    }

    func configure() {
        guard !configured else { return }
        configured = true
        isPremium = access()
        guard !simulated else { return }
        // Ascultăm înaintea oricărei achiziții, inclusiv aprobări Ask to Buy și rambursări.
        updatesTask = Task { [weak self] in
            for await result in Transaction.updates {
                guard !Task.isCancelled else { break }
                guard case .verified(let transaction) = result,
                      transaction.productID == Self.productID else { continue }
                await self?.readEntitlements()
                await transaction.finish()
            }
        }
        refresh { _ in }
    }

    private func readEntitlements() async {
        var active = false
        for await result in Transaction.currentEntitlements {
            if case .verified(let transaction) = result,
               transaction.productID == Self.productID,
               transaction.productType == .nonConsumable,
               transaction.revocationDate == nil {
                active = true
            }
        }
        purchased = active
        isPremium = access()
    }

    func refresh(_ done: @escaping (Bool) -> Void) {
        guard !simulated else { isPremium = access(); done(isPremium); return }
        let id = UUID()
        refreshWaiters[id] = done
        // Răspundem o singură dată; StoreKit lent nu blochează jocul.
        DispatchQueue.main.asyncAfter(deadline: .now() + 3) { [weak self] in
            guard let self else { return }
            self.isPremium = self.access()
            self.refreshWaiters.removeValue(forKey: id)?(self.isPremium)
        }
        guard refreshTask == nil else { return }
        refreshTask = Task { [weak self] in
            guard let self else { return }
            await self.readEntitlements()
            self.isPremium = self.access()
            self.refreshTask = nil
            let callbacks = Array(self.refreshWaiters.values)
            self.refreshWaiters.removeAll()
            callbacks.forEach { $0(self.isPremium) }
        }
    }

    private func loadProduct() async throws -> Product? {
        if let product { return product }
        let loaded = try await Product.products(for: [Self.productID])
            .first { $0.id == Self.productID && $0.type == .nonConsumable }
        product = loaded
        return loaded
    }

    func price(_ done: @escaping (String?) -> Void) {
        guard !simulated else { done(nil); return }
        Task {
            do { done(try await loadProduct()?.displayPrice) }
            catch { done(nil) }
        }
    }

    func buy(_ done: @escaping (Bool) -> Void) {
        guard !simulated, !access() else { refresh(done); return }
        guard !purchasing else { done(false); return }
        purchasing = true
        Task {
            defer { purchasing = false }
            do {
                guard let product = try await loadProduct() else { done(false); return }
                switch try await product.purchase() {
                case .success(let result):
                    guard case .verified(let transaction) = result,
                          transaction.productID == Self.productID,
                          transaction.revocationDate == nil else { done(false); return }
                    await readEntitlements()
                    await transaction.finish()
                    done(isPremium)
                case .pending, .userCancelled:
                    done(false)
                @unknown default:
                    done(false)
                }
            } catch {
                NSLog("Pufi purchase unavailable: %@", error.localizedDescription)
                done(false)
            }
        }
    }

    func restore(_ done: @escaping (Bool) -> Void) {
        guard !simulated else { refresh(done); return }
        Task {
            do { try await AppStore.sync() }
            catch { NSLog("Pufi restore unavailable: %@", error.localizedDescription) }
            refresh(done)
        }
    }
}

/// Copie a progresului jocului (localStorage), ca să nu se piardă dacă iOS curăță datele web.
final class ProgressStore {
    private let key = "pufi.localStorage.snapshot"
    func load() -> String? { UserDefaults.standard.string(forKey: key) }
    func save(_ snapshot: String) {
        guard !snapshot.isEmpty else { return }
        UserDefaults.standard.set(snapshot, forKey: key)
    }
}
