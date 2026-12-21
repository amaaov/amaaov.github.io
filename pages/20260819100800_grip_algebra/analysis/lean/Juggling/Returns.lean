import Juggling.Events

namespace HoldingTopology

variable {n : Nat}

-- Time k denotes the state on [k,k+1). All walks extend periodically.
structure Tour (n s period : Nat) where
  state : Nat → State n
  positive : 0 < period
  periodic : ∀ t, state (t + period) = state t
  inside : ∀ t, Inside s (state t)
  adjacent : ∀ t, ∃ i, state (t+1) = flip (state t) i
  covers : ∀ h : State n, Inside s h → ∃ t < period, state t = h

namespace Tour

variable {s p : Nat}

def Once (w : Tour n s p) :=
  ∀ i j, i < p → j < p → w.state i = w.state j → i = j

def Deadline (w : Tour n s p) (d : Nat) :=
  ∀ t i, w.state t i = false → ∃ k, 0 < k ∧ k ≤ d ∧ w.state (t+k) i = true

theorem relax (w : Tour n s p) {d e} (bound : w.Deadline d) (le : d ≤ e) :
    w.Deadline e := by
  intro t i unheld
  obtain ⟨k, pos, len, ret⟩ := bound t i unheld
  exact ⟨k, pos, Nat.le_trans len le, ret⟩

theorem needsRoom (w : Tour n s p) : 2*s+3 ≤ n := by
  have hn := interiorExists.mp (show ∃ h : State n, Inside s h from ⟨_, w.inside 0⟩)
  obtain ⟨i, step⟩ := w.adjacent 0
  have next := w.inside (0+1)
  rw [step] at next
  have ne : n ≠ 2*s+2 := fun eq => isolated eq (w.inside 0) i next
  omega

theorem twoLevels (w : Tour n s p) (tight : n = 2*s+3) (t : Nat) :
    weight (w.state t) + weight (w.state (t+1)) = n := by
  have a := w.inside t
  have b := w.inside (t+1)
  obtain ⟨i, step⟩ := w.adjacent t
  rw [step] at b ⊢
  have eq := flipWeight (w.state t) i
  unfold Inside Interior at a b
  cases h : w.state t i <;> simp [h] at eq <;> omega

theorem repeatedWeight (w : Tour n s p) (tight : n = 2*s+3) (t : Nat) :
    weight (w.state (t+2)) = weight (w.state t) := by
  have a := w.twoLevels tight t
  have b := w.twoLevels tight (t+1)
  exact Nat.add_left_cancel (b.trans (a.symm.trans (Nat.add_comm _ _)))

theorem returnsToStart (w : Tour n s p) : Path (Inside s) (w.state 0) (w.state 0) p := by
  have walk : ∀ k t, Path (Inside s) (w.state t) (w.state (t+k)) k := by
    intro k
    induction k with
    | zero => intro t; exact .stay (w.inside t)
    | succ k ih =>
      intro t
      obtain ⟨i, step⟩ := w.adjacent t
      have tail := ih (t+1)
      rw [step, show t+1+k = t+(k+1) by omega] at tail
      exact .step i (w.inside t) tail
  have h := walk p 0
  rw [w.periodic] at h
  exact h

theorem evenPeriod (w : Tour n s p) : 2 ∣ p := closedEven w.returnsToStart

end Tour

theorem sumCap (runs : List Nat) (d : Nat) (cap : ∀ r ∈ runs, r ≤ d) :
    runs.sum ≤ runs.length * d := by
  induction runs with
  | nil => simp
  | cons r rs ih =>
    simp at cap
    specialize ih cap.2
    rw [List.sum_cons, List.length_cons, Nat.succ_mul]
    omega

theorem deadlineFloor (runs : List Nat) (d : Nat) (nonempty : 0 < runs.length)
    (budget : runs.sum = runs.length * n) (cap : ∀ r ∈ runs, r ≤ d) : n ≤ d := by
  have h := sumCap runs d cap
  rw [budget] at h
  exact Nat.le_of_mul_le_mul_left h nonempty

theorem rigidReturns (runs : List Nat) (budget : runs.sum = runs.length * n)
    (cap : ∀ r ∈ runs, r ≤ n) : ∀ r ∈ runs, r = n := by
  induction runs with
  | nil => simp
  | cons r rs ih =>
    simp at cap
    rw [List.sum_cons, List.length_cons, Nat.succ_mul] at budget
    have := sumCap rs n cap.2
    have head : r = n := by omega
    exact List.forall_mem_cons.mpr ⟨head, ih (by omega) cap.2⟩

end HoldingTopology
