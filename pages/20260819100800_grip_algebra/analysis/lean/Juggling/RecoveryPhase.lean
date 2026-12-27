import Std

namespace HoldingTopology.RecoveryPhase

-- Zero is a blocked tick. The next catch is at one. ready i is the
-- next decision time after i catches, with the initial decision at zero.
def ready (p s : Nat) : Nat → Nat
  | 0 => 0
  | i+1 => ready p s i + (if p ∣ ready p s i then 1 else 0) + s

theorem beforeReturn {p s k : Nat} (positive : 0 < k)
    (clear : ∀ i, 0 < i → i < k → ¬ p ∣ i*s + 1) :
    ready p s k = k*s + 1 := by
  induction k with
  | zero => omega
  | succ k ih =>
    by_cases h : k = 0
    · subst k
      simp [ready, Nat.add_comm]
    have pos : 0 < k := by omega
    rw [ready, ih pos (fun i a b => clear i a (by omega)), if_neg (clear k pos (by omega)),
        Nat.succ_mul]
    omega

-- A common factor greater than one prevents another collision.
theorem shared {p s g : Nat} (large : 1 < g) (hp : g ∣ p) (hs : g ∣ s)
    (k : Nat) : ¬ p ∣ k*s + 1 := by
  intro hit
  have one := (Nat.dvd_add_iff_right (Nat.dvd_trans hs (Nat.dvd_mul_left s k))).mpr
    (Nat.dvd_trans hp hit)
  exact (by omega : ¬g ≤ 1) (Nat.le_of_dvd (by decide) one)

theorem noRepeat {p s g : Nat} (large : 1 < g) (hp : g ∣ p) (hs : g ∣ s)
    (k : Nat) (positive : 0 < k) : ¬ p ∣ ready p s k := by
  rw [beforeReturn positive (fun i _ _ => shared large hp hs i)]
  exact shared large hp hs k

-- A return to a blocked phase restarts the same sequence of decisions.
theorem restart {p s k : Nat} (hit : p ∣ ready p s k) (i : Nat) :
    ready p s (k+i) = ready p s k + ready p s i := by
  induction i with
  | zero => simp [ready]
  | succ i ih =>
    rw [← Nat.add_assoc, ready, ih, ready]
    simp only [← Nat.dvd_add_iff_right hit, Nat.add_assoc]

theorem bound {p s k : Nat} (hit : p ∣ k*s + 1) :
    p ≤ k*s + 1 := Nat.le_of_dvd (by omega) hit

theorem peak {p s : Nat} (period : 1 < p) :
    (∃ k, 0 < k ∧ k*s + 1 = p) ↔ s ∣ p-1 := by
  constructor
  · rintro ⟨k, _, eq⟩
    exact ⟨k, by rw [Nat.mul_comm]; omega⟩
  · rintro ⟨k, eq⟩
    have pos : 0 < k := by
      by_cases h : k = 0
      · subst k
        simp at eq
        omega
      omega
    exact ⟨k, pos, by rw [Nat.mul_comm]; omega⟩

end HoldingTopology.RecoveryPhase
