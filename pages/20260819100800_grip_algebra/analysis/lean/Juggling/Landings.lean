import Juggling.Siteswap

namespace Siteswap

-- Times are offsets from the next beat, with repeated entries for multiplexes.
abbrev Queue := List Nat

def tick (q : Queue) := (q.filter (· != 0)).map Nat.pred

abbrev Step (q heights next : Queue) :=
  q.count 0 = heights.length ∧ 0 ∉ heights ∧ next.Perm (tick q ++ heights.map Nat.pred)

theorem countdown (q : Queue) : (tick q).length + q.count 0 = q.length := by
  induction q with
  | nil => decide
  | cons h t ih =>
    cases h <;> simp [tick, List.count_cons] at * <;> omega

theorem conservation {q heights next : Queue} (step : Step q heights next) :
    next.length = q.length := by
  have len := step.2.2.length_eq
  rw [List.length_append, List.length_map, ← step.1, countdown] at len
  exact len

theorem sumAppend (a b : Queue) : (a ++ b).sum = a.sum + b.sum := by
  induction a with
  | nil => simp
  | cons x xs ih => simp [ih, Nat.add_assoc]

theorem tickSum (q : Queue) : (tick q).sum + (tick q).length = q.sum := by
  induction q with
  | nil => decide
  | cons h t ih =>
    cases h <;> simp [tick] at * <;> omega

theorem positiveSum (hs : List Nat) (positive : 0 ∉ hs) :
    (hs.map Nat.pred).sum + hs.length = hs.sum := by
  induction hs with
  | nil => decide
  | cons h t ih =>
    simp at positive
    specialize ih positive.2
    simp only [List.map_cons, List.sum_cons, List.length_cons]
    rw [Nat.pred_eq_sub_one]
    omega

theorem timeBalance {q heights next : Queue} (step : Step q heights next) :
    next.sum + q.length = q.sum + heights.sum := by
  rw [permSum step.2.2, sumAppend]
  have h := countdown q
  have k := tickSum q
  have a := positiveSum heights step.2.1
  have b := step.1
  omega

inductive Run : Queue → List Queue → Queue → Prop where
  | empty (q) : Run q [] q
  | beat {q next last hs rest} : Step q hs next → Run next rest last → Run q (hs :: rest) last

variable {q last : Queue} {beats : List Queue}

theorem runBalance (run : Run q beats last) :
    last.sum + beats.length * q.length = q.sum + (beats.map List.sum).sum := by
  induction run with
  | empty => simp
  | @beat q next last hs rest step _ ih =>
    have h := timeBalance step
    rw [conservation step] at ih
    simp only [List.length_cons, Nat.succ_mul, List.map_cons, List.sum_cons]
    omega

theorem closedAverage (run : Run q beats q) :
    (beats.map List.sum).sum = beats.length * q.length :=
  (Nat.add_left_cancel (runBalance run)).symm

theorem runAppend {r : Queue} {more : List Queue}
    (a : Run q beats r) (b : Run r more last) : Run q (beats ++ more) last := by
  induction a with
  | empty => exact b
  | beat step _ ih => exact .beat step (ih b)

theorem sameObjectCount (run : Run q beats last) : last.length = q.length := by
  induction run with
  | empty => rfl
  | beat step _ ih => exact ih.trans (conservation step)

abbrev Primitive (q : Queue) (beats : List Queue) :=
  beats ≠ [] ∧ Run q beats q ∧
  ∀ a b, beats = a ++ b → a ≠ [] → b ≠ [] → ¬ Run q a q

theorem splitReturn {a b : List Queue} (early : Run q a q) (late : Run q b q)
    (ha : a ≠ []) (hb : b ≠ []) :
    Run q (a ++ b) q ∧ ¬ Primitive q (a ++ b) :=
  ⟨runAppend early late, fun h => h.2.2 a b rfl ha hb early⟩

end Siteswap
