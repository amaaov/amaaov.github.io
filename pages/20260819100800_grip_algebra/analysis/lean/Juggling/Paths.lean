import Juggling.Cube

namespace HoldingTopology

variable {n s : Nat} {a b : State n}

abbrev Inside (s : Nat) (h : State n) := Interior n s (weight h)

inductive Path (allow : State n → Prop) : State n → State n → Nat → Prop where
  | stay {a} : allow a → Path allow a a 0
  | step {a b k} (i : Fin n) : allow a → Path allow (flip a i) b k → Path allow a b (k+1)

theorem pathStart {allow : State n → Prop} {k} (p : Path allow a b k) : allow a := by
  cases p with
  | stay h => exact h
  | step _ h _ => exact h

theorem lowerBound {allow : State n → Prop} {k} (p : Path allow a b k) :
    distance a b ≤ k := by
  induction p with
  | stay => exact Nat.le_of_eq ((distanceZero _ _).mpr rfl)
  | @step a b k i _ _ ih =>
    by_cases ne : a i ≠ b i
    · have := flipDistance a b i ne
      omega
    · have diff : flip a i i ≠ b i := by
        simp [flip, Classical.not_not.mp ne]
      have h := flipDistance (flip a i) b i diff
      rw [flipTwice] at h
      omega

theorem interiorExists : (∃ h : State n, Inside s h) ↔ 2*s+2 ≤ n := by
  constructor
  · rintro ⟨h, lo, hi⟩
    omega
  · intro hn
    obtain ⟨h, eq⟩ := realizesWeight (n := n) (s+1) (by omega)
    exact ⟨h, by unfold Inside Interior; omega⟩

private theorem nextInside (room : 2*s+3 ≤ n) (ha : Inside s a) (hb : Inside s b)
    (ne : a ≠ b) : ∃ i, a i ≠ b i ∧ Inside s (flip a i) := by
  unfold Inside Interior at *
  by_cases down : weight b ≤ weight a ∧ s+1 < weight a
  · obtain ⟨i, ai, bi⟩ := canRelease a b ne down.1
    have eq := flipWeight a i
    simp [ai] at eq
    exact ⟨i, by simp [ai, bi], by omega⟩
  · obtain ⟨i, bi, ai⟩ := canRelease b a (Ne.symm ne) (by omega)
    have eq := flipWeight a i
    simp [ai] at eq
    exact ⟨i, by simp [ai, bi], by omega⟩

theorem shortestInside (room : 2*s+3 ≤ n) (ha : Inside s a) (hb : Inside s b) :
    Path (Inside s) a b (distance a b) := by
  generalize eq : distance a b = k
  induction k generalizing a with
  | zero =>
    have same := (distanceZero a b).mp eq
    subst b
    exact .stay ha
  | succ k ih =>
    have ne : a ≠ b := fun h => by
      have := (distanceZero a b).mpr h
      omega
    obtain ⟨i, diff, inside⟩ := nextInside room ha hb ne
    have := flipDistance a b i diff
    exact .step i ha (ih inside (by omega))

theorem isolated (tight : n = 2*s+2) (ha : Inside s a) (i : Fin n) :
    ¬ Inside s (flip a i) := by
  have eq := flipWeight a i
  unfold Inside Interior at *
  cases h : a i <;> simp [h] at eq <;> omega

def Connected (n s : Nat) :=
  (∃ h : State n, Inside s h) ∧
  ∀ a b : State n, Inside s a → Inside s b → ∃ k, Path (Inside s) a b k

theorem complement (h : State n) : weight (fun i => !h i) + weight h = n := by
  induction n with
  | zero =>
    have := weightBound h
    have := weightBound (fun i => !h i)
    omega
  | succ n ih =>
    specialize ih (fun i => h i.succ)
    rw [weightSucc, weightSucc h]
    cases eq : h 0 <;> simp [eq] <;> omega

theorem connectedThreshold : Connected n s ↔ 2*s+3 ≤ n := by
  constructor
  · rintro ⟨existsH, join⟩
    have size := interiorExists.mp existsH
    obtain ⟨h, hh⟩ := existsH
    by_cases tight : n = 2*s+2
    · have opp : Inside s (fun i => !h i) := by
        have := complement h
        unfold Inside Interior at *
        omega
      obtain ⟨k, path⟩ := join _ _ hh opp
      have stuck : ∀ b k, Path (Inside s) h b k → h = b := by
        intro b k p
        cases p with
        | stay => rfl
        | step i _ rest => exact False.elim (isolated tight hh i (pathStart rest))
      have bad := congrFun (stuck _ _ path) (⟨0, by omega⟩ : Fin n)
      simp at bad
    · omega
  · intro room
    exact ⟨interiorExists.mpr (by omega), fun _ _ ha hb => ⟨_, shortestInside room ha hb⟩⟩

end HoldingTopology
