import Juggling.Siteswap

namespace Siteswap

def residues (word : List Nat) :=
  word.zipIdx.map fun t => (t.2 + t.1) % word.length

theorem permutationTest (word : List Nat) :
    Vanilla word ↔ 0 < word.length ∧ (residues word).Perm (List.range word.length) := by
  have starts : (encode word).map Throw.beat = List.range word.length := by
    unfold encode
    rw [List.map_map, List.range_eq_range']
    exact List.zipIdx_map_snd 0 word
  refine and_congr_right fun _ => ?_
  constructor
  · intro perm
    rw [← starts]
    simpa only [List.map_map, Function.comp_def, encode, arrival, departure, single, residues]
      using perm.map Prod.fst
  · intro perm
    rw [← starts] at perm
    simpa only [List.map_map, Function.comp_def, encode, arrival, departure, single, residues]
      using perm.map (fun k => (k, ()))

theorem collisionFree {word : List Nat} (ok : Vanilla word) : (residues word).Nodup :=
  ((permutationTest word).mp ok).2.symm.nodup List.nodup_range

variable {Lane : Type} {p : Nat} {xs : List (Throw Lane)}

theorem reorder {ys : List (Throw Lane)} (perm : xs.Perm ys) :
    Valid p xs ↔ Valid p ys := by
  have a := perm.map (arrival p)
  have d := perm.map departure
  exact and_congr_right fun _ =>
    ⟨fun h => a.symm.trans (h.trans d), fun h => a.trans (h.trans d.symm)⟩

def shift (p k : Nat) (t : Throw Lane) : Throw Lane :=
  {t with beat := (t.beat + k) % p}

theorem rotate (ok : Valid p xs) (k : Nat) : Valid p (xs.map (shift p k)) := by
  refine ⟨ok.1, ?_⟩
  let move := fun slot : Nat × Lane => ((slot.1 + k) % p, slot.2)
  have same : arrival p ∘ shift p k = move ∘ arrival p (Lane := Lane) := by
    funext t
    simp only [Function.comp_apply, shift, arrival, move, Nat.mod_add_mod]
    rw [Nat.add_right_comm]
  rw [List.map_map, List.map_map, same]
  simpa only [List.map_map] using ok.2.map move

theorem raisePeriod (t : Throw Lane) :
    Valid p ({t with height := t.height + p} :: xs) ↔ Valid p (t :: xs) := by
  simp only [Valid, List.map_cons, arrival, departure, ← Nat.add_assoc, Nat.add_mod_right]

theorem raiseCount (t : Throw Lane) (pos : 0 < p) :
    objects p ({t with height := t.height + p} :: xs) = objects p (t :: xs) + 1 := by
  simp only [objects, wraps, List.map_cons, List.sum_cons, ← Nat.add_assoc,
    Nat.add_div_right _ pos]
  omega

-- Exchange destinations at absolute beats, retaining the source lanes.
theorem swap (a b : Throw Lane) (legal : b.beat ≤ a.beat + a.height)
    (other : a.beat ≤ b.beat + b.height) :
    Valid p (a :: b :: xs) ↔
    Valid p ({a with height := b.beat + b.height - a.beat, target := b.target} ::
      {b with height := a.beat + a.height - b.beat, target := a.target} :: xs) := by
  refine and_congr_right fun _ => ?_
  simp only [List.map_cons, arrival, departure, Nat.add_sub_of_le legal,
    Nat.add_sub_of_le other]
  exact ⟨fun h => (List.Perm.swap _ _ _).trans h,
         fun h => (List.Perm.swap _ _ _).trans h⟩

theorem forgetLanes (ok : Valid p xs) :
    Valid p (xs.map fun t => single t.beat t.height) := by
  refine ⟨ok.1, ?_⟩
  simpa only [List.map_map, Function.comp_def, single, arrival, departure]
    using ok.2.map (fun slot => (slot.1, ()))

theorem lanesMatter :
    ∃ xs : List (Throw Bool), ¬ Valid 1 xs ∧
      Valid 1 (xs.map fun t => single t.beat t.height) :=
  ⟨[⟨0, 1, false, true⟩], by decide⟩

end Siteswap
