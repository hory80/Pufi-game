import Foundation

/// Nouă apăsări pe stea, fără altă atingere și fără pauze mai mari de două secunde.
struct StarTapSequence {
    private(set) var count = 0
    private var lastTap: TimeInterval?

    mutating func reset() {
        count = 0
        lastTap = nil
    }

    mutating func register(isStar: Bool, now: TimeInterval) -> Bool {
        guard isStar else { reset(); return false }
        if let lastTap, now - lastTap > 2 || now < lastTap { reset() }
        lastTap = now
        count += 1
        guard count == 9 else { return false }
        reset()
        return true
    }
}
