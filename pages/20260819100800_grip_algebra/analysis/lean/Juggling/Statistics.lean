import Juggling.Retention

namespace HoldingTopology

def vectors : Nat → List (List Bool)
  | 0 => [[]]
  | n+1 => (vectors n).map (false :: ·) ++ (vectors n).map (true :: ·)

theorem vertexCount (n : Nat) : (vectors n).length = 2^n := by
  induction n with
  | zero => rfl
  | succ n ih => simp [vectors, ih, Nat.pow_succ, Nat.mul_two]

theorem vectorIff (n : Nat) (bits : List Bool) :
    bits ∈ vectors n ↔ bits.length = n := by
  induction n generalizing bits with
  | zero => simp [vectors]
  | succ n ih =>
    cases bits with
    | nil => simp [vectors]
    | cons b tail => cases b <;> simp [vectors, ih]

theorem uniqueVectors (n : Nat) : (vectors n).Nodup := by
  induction n with
  | zero => decide
  | succ n ih =>
    rw [vectors, List.Nodup, List.pairwise_append]
    refine ⟨?_, ?_, ?_⟩
    · exact List.pairwise_map.mpr (List.Pairwise.imp (fun ne eq => ne (List.cons.inj eq).2) ih)
    · exact List.pairwise_map.mpr (List.Pairwise.imp (fun ne eq => ne (List.cons.inj eq).2) ih)
    · intro a ha b hb
      obtain ⟨_, _, rfl⟩ := List.mem_map.mp ha
      obtain ⟨_, _, rfl⟩ := List.mem_map.mp hb
      simp

private theorem monochrome (b : Bool) (n : Nat) :
    ((vectors n).filter (fun xs => xs.all (· == b))).length = 1 := by
  induction n with
  | zero => rfl
  | succ n ih =>
    have empty : ((vectors n).filter (fun _ => false)) = [] := List.filter_eq_nil_iff.mpr (by simp)
    cases b <;> simp [vectors, List.filter_map, Function.comp_def, empty] at * <;> exact ih

private theorem partitionCount {α : Type} (ls : List α) (test : α → Bool) :
    (ls.filter test).length + (ls.filter (fun x => !test x)).length = ls.length := by
  induction ls with
  | nil => rfl
  | cons a t ih => cases h : test a <;> simp [h] <;> omega

def mixedVectors (n : Nat) := (vectors n).filter fun xs =>
  xs.contains false && xs.contains true

theorem mixedCount (n : Nat) : (mixedVectors (n+1)).length + 2 = 2^(n+1) := by
  have f := partitionCount (vectors n) (fun xs => xs.all (· == false))
  have t := partitionCount (vectors n) (fun xs => xs.all (· == true))
  rw [monochrome, vertexCount] at f t
  have pos : ∀ xs : List Bool, (!(xs.all (· == false))) = xs.contains true := by
    intro xs
    induction xs with
    | nil => rfl
    | cons b tail ih => cases b <;> simp [List.contains_cons] at ih ⊢ <;> exact ih
  have neg : ∀ xs : List Bool, (!(xs.all (· == true))) = xs.contains false := by
    intro xs
    induction xs with
    | nil => rfl
    | cons b tail ih => cases b <;> simp [List.contains_cons] at ih ⊢ <;> exact ih
  simp only [pos] at f
  simp only [neg] at t
  simp [mixedVectors, vectors, List.filter_map, Function.comp_def,
    List.contains_cons, Nat.pow_succ] at f t ⊢
  omega

-- Values are numerator ticks with common denominator scale.
abbrev FirstHit (n scale : Nat) (e : Nat → Nat) :=
  0 < scale ∧ e 0 = 0 ∧ e n = 0 ∧ ∀ q, 0 < q → q < n →
    n * e q = n * scale + q * e (q-1) + (n-q) * e (q+1)

theorem threeFirstHit {d : Nat} {e : Nat → Nat} (h : FirstHit 3 d e) :
    e 1 = 3*d ∧ e 2 = 3*d := by
  obtain ⟨_, zero, last, step⟩ := h
  have a := step 1 (by decide) (by decide)
  have b := step 2 (by decide) (by decide)
  simp [zero, last] at a b
  omega

theorem fiveFirstHit {d : Nat} {e : Nat → Nat} (h : FirstHit 5 d e) :
    e 1 = 15*d ∧ 2 * e 2 = 35*d ∧ e 2 = e 3 ∧ e 4 = e 1 := by
  obtain ⟨_, zero, last, step⟩ := h
  have a := step 1 (by decide) (by decide)
  have b := step 2 (by decide) (by decide)
  have c := step 3 (by decide) (by decide)
  have f := step 4 (by decide) (by decide)
  simp [zero, last] at a b c f
  omega

end HoldingTopology
