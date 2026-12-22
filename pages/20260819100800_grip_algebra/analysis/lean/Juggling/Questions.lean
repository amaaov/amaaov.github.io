import Juggling.Continuation
import Juggling.Deadline
import Juggling.Statistics
import Juggling.Enumeration
import Juggling.Landings

namespace Questions

open HoldingTopology Siteswap

-- The project README tracks which named propositions have proofs.
def ClosedQueueCharacterization : Prop :=
  ∀ word : List Nat, Vanilla word ↔
    0 < word.length ∧ ∃ q, q.Nodup ∧ Run q (word.map fun h => if h = 0 then [] else [h]) q ∧
      ∀ a b, word = a ++ b → ∀ r,
        Run q (a.map fun h => if h = 0 then [] else [h]) r → r.Nodup

def CentralLevels : Prop :=
  ∀ n s, 2*s+2 ≤ n → ((∃ p, ∃ w : Tour n s p, w.Once) ↔ n % 2 = 1)

def ReturnTime : Prop :=
  ∀ n d : Nat, 2 ≤ n → ∀ e, FirstHit n d e → d + e 1 = d * 2^(n-1)

def Feasible (n s period limit : Nat) := ∃ w : Tour n s period, w.Deadline limit

def Minimum (n s period limit : Nat) :=
  Feasible n s period limit ∧ ∀ p, Feasible n s p limit → period ≤ p

theorem coverageDeadline {n s p d : Nat} (possible : Feasible n s p d) : n ≤ d := by
  obtain ⟨w, limit⟩ := possible
  exact w.deadlineBound limit

theorem fiveTooSoon {d : Nat} (early : d < 5) (p : Nat) : ¬ Feasible 5 1 p d :=
  fun possible => Nat.not_le_of_lt early (coverageDeadline possible)

def FiveDeadline : Prop :=
  (∀ d, 5 ≤ d → d ≤ 6 → Minimum 5 1 26 d) ∧
  (∀ d, 7 ≤ d → Minimum 5 1 20 d)

def SevenExclusion : Prop := ¬ Feasible 7 2 70 7

def SevenOptimum (period : Nat) := Minimum 7 2 period 7

def TightTour (s : Nat) :=
  ∃ p, ∃ w : Tour (2*s+3) s p, w.Once ∧ w.Deadline (2*s+3)

-- Empirical variables and the comparison population are supplied by a study.
structure Trial where
  releases : Nat
  simultaneousPairs : Nat
  failures : Nat
  deriving Repr

def PacketRisk (matched : Trial → Trial → Prop) (observations : List Trial) :=
  ∀ a ∈ observations, ∀ b ∈ observations, matched a b →
    0 < a.releases → a.releases = b.releases →
    a.simultaneousPairs < b.simultaneousPairs → a.failures ≤ b.failures

end Questions
