import Juggling.Signs

namespace HoldingTopology.Assemblies

-- Each displayed part copies a root's Boolean value. Coordinates can repeat.
theorem preservesIffCovers {r n : Nat} (root : Fin n → Fin r) :
    (∀ h : State r, sign (List.ofFn (h ∘ root)) = sign (List.ofFn h)) ↔
      (∀ j, ∃ i, root i = j) := by
  constructor
  · intro preserve j
    have e := congrArg Prod.snd (preserve (fun k => decide (k = j)))
    simpa [sign, List.mem_ofFn, Function.comp_def] using e
  · intro cover h
    have mem (x : Bool) : x ∈ List.ofFn (h ∘ root) ↔ x ∈ List.ofFn h := by
      simp only [List.mem_ofFn, Function.comp_apply]
      constructor
      · rintro ⟨i, hi⟩
        exact ⟨root i, hi⟩
      · rintro ⟨j, hj⟩
        obtain ⟨i, rfl⟩ := cover j
        exact ⟨i, hj⟩
    apply Prod.ext <;> apply Bool.eq_iff_iff.mpr <;> simp [sign, mem]

-- Count holds, not hand channels. The added fourth object never leaves.
def anchored (h : State 3) : Nat :=
  if sign (true :: List.ofFn h) = (true,true) then 1 else 0

def singles (h : State 3) : Nat := (h 0).toNat + (h 1).toNat + (h 2).toNat

def pairs (h : State 3) : Nat :=
  (h 0 && h 1).toNat + (h 0 && h 2).toNat + (h 1 && h 2).toNat

def odd (h : State 3) := singles h % 2

theorem pointwise (h : State 3) :
    4 * anchored h + odd h + 2 * pairs h = 4 + singles h := by
  have explicit : List.ofFn h = [h 0,h 1,h 2] := by
    simp only [List.ofFn_succ, List.ofFn_zero]
    rfl
  unfold anchored odd pairs singles
  rw [explicit]
  cases h 0 <;> cases h 1 <;> cases h 2 <;> decide

abbrev Trace := List (Nat × State 3)
def ticks (a : Trace) := duration (fun _ => 1) a

theorem accounting (a : Trace) :
    4 * duration anchored a + duration odd a + 2 * duration pairs a =
      4 * ticks a + duration singles a ∧ duration odd a ≤ ticks a := by
  induction a with
  | nil => simp [duration,ticks]
  | cons p tail ih =>
    obtain ⟨d,h⟩ := p
    have e := congrArg (fun x => d * x) (pointwise h)
    have le : d * odd h ≤ d := by
      simpa using Nat.mul_le_mul_left d (show odd h ≤ 1 by unfold odd; omega)
    simp only [ticks, duration, List.map_cons, List.sum_cons, Nat.mul_one] at *
    simp only [Nat.mul_add, Nat.mul_left_comm d 4, Nat.mul_left_comm d 2,
      Nat.mul_comm d 4] at e
    omega

-- Either trace can play the role of a. Only the two pooled totals are needed.
theorem quarter (a b : Trace) (time : ticks a = ticks b)
    (one : duration singles a = duration singles b)
    (two : duration pairs a = duration pairs b) :
    4 * duration anchored a ≤ 4 * duration anchored b + ticks a := by
  have ha := accounting a
  have hb := accounting b
  omega

private def row (a b c : Bool) : State 3 :=
  fun i => if i = 0 then a else if i = 1 then b else c

private def evenTrace : Trace :=
  [(1,row false false false),(1,row false true true),
   (1,row true false true),(1,row true true false)]

private def oddTrace : Trace := evenTrace.map (fun p => (p.1,fun i => !(p.2 i)))

def held (i : Fin 3) (h : State 3) := (h i).toNat
def both (i j : Fin 3) (h : State 3) := (h i && h j).toNat

theorem sharp :
    ticks evenTrace = 4 ∧ ticks oddTrace = 4 ∧
    (∀ i, duration (held i) evenTrace = duration (held i) oddTrace) ∧
    (∀ i j, duration (both i j) evenTrace = duration (both i j) oddTrace) ∧
    duration mixedTick evenTrace = 3 ∧ duration mixedTick oddTrace = 3 ∧
    duration anchored evenTrace = 4 ∧ duration anchored oddTrace = 3 := by
  decide +kernel

end HoldingTopology.Assemblies
