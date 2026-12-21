import Juggling.Paths

namespace HoldingTopology

variable {n : Nat} {a b : State n} {r c : Nat}

inductive Events : State n → State n → Nat → Nat → Prop where
  | done {a} : Events a a 0 0
  | release {a b r c} (i : Fin n) : a i = true → Events (flip a i) b r c → Events a b (r+1) c
  | capture {a b r c} (i : Fin n) : a i = false → Events (flip a i) b r c → Events a b r (c+1)

theorem eventBalance (run : Events a b r c) : weight b + r = weight a + c := by
  induction run with
  | done => rfl
  | @release a b r c i hi _ ih =>
    have := flipWeight a i
    simp [hi] at this
    omega
  | @capture a b r c i hi _ ih =>
    have := flipWeight a i
    simp [hi] at this
    omega

theorem closedBalance (run : Events a a r c) : r = c :=
  Nat.add_left_cancel (eventBalance run)

theorem flashMinimum (run : Events a b r c) (full : weight a = n) (empty : weight b = 0) :
    r = n + c := by
  have := eventBalance run
  omega

theorem countEvents {allow : State n → Prop} {k} (p : Path allow a b k) :
    ∃ r c, Events a b r c ∧ k = r + c := by
  induction p with
  | stay => exact ⟨0, 0, .done, rfl⟩
  | @step a b k i _ _ ih =>
    obtain ⟨r, c, run, eq⟩ := ih
    cases hi : a i with
    | true => exact ⟨r+1, c, .release i hi run, by omega⟩
    | false => exact ⟨r, c+1, .capture i hi run, by omega⟩

theorem closedEven {allow : State n → Prop} {k} (p : Path allow a a k) : 2 ∣ k := by
  obtain ⟨r, c, run, eq⟩ := countEvents p
  have := closedBalance run
  exact ⟨c, by omega⟩

abbrev Buffered (s : Nat) (a : State n) :=
  ∀ b k, Path (fun _ => True) a b k → k ≤ s → Mixed b

private theorem nextBuffered {s : Nat} (h : Buffered (s+1) a) (i : Fin n) :
    Buffered s (flip a i) :=
  fun _ _ p len => h _ _ (.step i trivial p) (by omega)

theorem bufferIff (s : Nat) (a : State n) : Buffered s a ↔ Inside s a := by
  constructor
  · intro h
    induction s generalizing a with
    | zero => exact (mixedInterior a).mp (h a 0 (.stay trivial) (by omega))
    | succ s ih =>
      obtain ⟨⟨i, held⟩, ⟨j, free⟩⟩ := h a 0 (.stay trivial) (by omega)
      have lo := (ih _ (nextBuffered h i)).1
      have hi := (ih _ (nextBuffered h j)).2
      have dec := flipWeight a i
      have inc := flipWeight a j
      simp [held] at dec
      simp [free] at inc
      unfold Inside Interior
      omega
  · intro h b k p bound
    obtain ⟨r, c, events, len⟩ := countEvents p
    have := eventBalance events
    apply (mixedInterior b).mpr
    unfold Inside Interior at h
    unfold Interior
    omega

theorem bufferThreshold (n s : Nat) : (∃ h : State n, Buffered s h) ↔ 2*s+2 ≤ n := by
  simp only [bufferIff, interiorExists]

theorem boundaryDistance (a : State n) (s : Nat) :
    Buffered s a ↔ s < min (weight a) (n - weight a) := by
  rw [bufferIff]
  unfold Inside Interior
  omega

end HoldingTopology
