import Std

namespace HoldingTopology.Observer

-- Reduced queue, after subtracting the minimum height. A word includes
-- its zero actions. False at the front forces a zero and a pure shift.
abbrev Queue := Nat → Bool

def allowed (D : Nat) (s : Queue) (h : Nat) : Prop :=
  if s 0 then 0 < h ∧ h ≤ D ∧ s h = false else h = 0

def step (s : Queue) (h : Nat) : Queue := fun i =>
  s (i+1) || decide (h = i+1)

def fits (D : Nat) (s : Queue) : List Nat → Prop
  | [] => True
  | h :: w => allowed D s h ∧ fits D (step s h) w

def bounded (D : Nat) (s : Queue) := ∀ j, D ≤ j → s j = false

def agrees (D r : Nat) (s t : Queue) :=
  ∀ w : List Nat, w.length ≤ r → (fits D s w ↔ fits D t w)

variable {D r : Nat} {s t : Queue}

theorem menu (bs : bounded D s) (bt : bounded D t)
    (diff : s ≠ t) (same : ∀ h, allowed D s h ↔ allowed D t h) :
    s 0 = false ∧ t 0 = false := by
  have zero := same 0
  cases hs : s 0 <;> cases ht : t 0 <;> simp [allowed, hs, ht] at zero ⊢
  exfalso
  apply diff
  funext j
  by_cases hj : D ≤ j
  · rw [bs j hj, bt j hj]
  cases j with
  | zero => rw [hs, ht]
  | succ i =>
    have e := same (i+1)
    have le : i+1 ≤ D := by omega
    simp [allowed, hs, ht, le] at e
    exact e

theorem horizon (bs : bounded D s) (bt : bounded D t) (diff : s ≠ t) :
    agrees D r s t ↔ ∀ i, i < r → s i = false ∧ t i = false := by
  induction r generalizing s t with
  | zero =>
    constructor
    · simp
    · intro _ w len
      cases w <;> simp_all [fits]
  | succ r ih =>
    have reduce (hs : s 0 = false) (ht : t 0 = false) :
        agrees D r (step s 0) (step t 0) ↔
        ∀ i, i < r → s (i+1) = false ∧ t (i+1) = false := by
      have u : bounded D (step s 0) := by
        intro j hj
        simp [step, bs (j+1) (by omega)]
      have v : bounded D (step t 0) := by
        intro j hj
        simp [step, bt (j+1) (by omega)]
      have neq : step s 0 ≠ step t 0 := by
        intro eq
        apply diff
        funext j
        cases j with
        | zero => rw [hs,ht]
        | succ i => simpa [step] using congrFun eq i
      simpa [step] using ih u v neq
    constructor
    · intro same
      have one : ∀ h, allowed D s h ↔ allowed D t h := by
        intro h
        simpa [fits] using same [h] (by simp)
      obtain ⟨hs,ht⟩ := menu bs bt diff one
      have tail : agrees D r (step s 0) (step t 0) := by
        intro w bound
        simpa [fits,allowed,hs,ht] using same (0::w) (by simpa)
      intro i hi
      cases i with
      | zero => exact ⟨hs,ht⟩
      | succ j => exact (reduce hs ht).mp tail j (by omega)
    · intro empty w len
      obtain ⟨hs,ht⟩ := empty 0 (by omega)
      have tail := (reduce hs ht).mpr (fun i hi => empty (i+1) (by omega))
      cases w with
      | nil => simp [fits]
      | cons h w =>
        have bound : w.length ≤ r := by simpa using len
        by_cases e : h = 0
        · simpa [fits,allowed,hs,ht,e] using tail w bound
        · simp [fits,allowed,hs,ht,e]

-- A candidate release is one of D+1 consecutive beats. The two
-- candidates below have the same timing mark and the same landing.
theorem decode {D m i j u v : Nat}
    (hu : m ≤ u ∧ u ≤ m+D) (hv : m ≤ v ∧ v ≤ m+D)
    (time : i+u = j+v) (mark : i%(D+1) = j%(D+1)) :
    i = j ∧ u = v := by
  have a := Nat.mod_add_div i (D+1)
  have b := Nat.mod_add_div j (D+1)
  have eq : i/(D+1) = j/(D+1) := by
    rcases Nat.lt_trichotomy (i/(D+1)) (j/(D+1)) with h|h|h
    · have step := Nat.mul_le_mul_left (D+1) (show i/(D+1)+1 ≤ j/(D+1) from h)
      rw [Nat.mul_add, Nat.mul_one] at step
      omega
    · exact h
    · have step := Nat.mul_le_mul_left (D+1) (show j/(D+1)+1 ≤ i/(D+1) from h)
      rw [Nat.mul_add, Nat.mul_one] at step
      omega
  rw [eq] at a
  omega

-- Equal marks on releases r beats apart allow both bookings to be
-- exchanged. The periodic embedding is a separate argument.
theorem exchange (i m D r : Nat) (lo : 0 < r) (hi : r < D) :
    (i + (m+r) = (i+r) + m) ∧ ((i+r) + (m+D-r) = i + (m+D)) ∧
    m < m+r ∧ m+r < m+D ∧ m < m+D-r ∧ m+D-r < m+D ∧
    (m+r) + (m+D-r) = (m+D) + m := by omega

-- At the same phase of a period-D word a short or long reservation
-- yields the same arrival mark whenever the marks have period D.
theorem endpoints {α : Type} (mark : Nat → α) (D m i : Nat)
    (same : ∀ j, mark (j+D) = mark j) :
    i+(m+D) = (i+D)+m ∧ mark i = mark (i+D) :=
  ⟨by omega, (same i).symm⟩

end HoldingTopology.Observer
