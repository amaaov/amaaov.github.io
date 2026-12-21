import Std

namespace Siteswap

structure Throw (Lane : Type) where
  beat : Nat
  height : Nat
  source : Lane
  target : Lane
  deriving DecidableEq, Repr

variable {Lane : Type} {p : Nat} {xs ys : List (Throw Lane)}

def departure (t : Throw Lane) := (t.beat, t.source)
def arrival (p : Nat) (t : Throw Lane) := ((t.beat + t.height) % p, t.target)
def wraps (p : Nat) (t : Throw Lane) := (t.beat + t.height) / p

abbrev Valid (p : Nat) (xs : List (Throw Lane)) :=
  0 < p ∧ (xs.map (arrival p)).Perm (xs.map departure)

def objects (p : Nat) (xs : List (Throw Lane)) := (xs.map (wraps p)).sum

def multiplicity {α : Type} [DecidableEq α] (slot : α) (slots : List α) := slots.count slot

theorem balance [DecidableEq Lane] :
    Valid p xs ↔ 0 < p ∧ ∀ slot,
      multiplicity slot (xs.map (arrival p)) = multiplicity slot (xs.map departure) := by
  exact and_congr_right fun _ => List.perm_iff_count

theorem inPeriod (ok : Valid p xs) {t : Throw Lane} (member : t ∈ xs) : t.beat < p := by
  have h := ok.2.mem_iff.mpr (List.mem_map.mpr ⟨t, member, rfl⟩ :
    departure t ∈ xs.map departure)
  obtain ⟨u, _, same⟩ := List.mem_map.mp h
  have eq : (u.beat + u.height) % p = t.beat := congrArg Prod.fst same
  exact eq ▸ Nat.mod_lt _ ok.1

theorem combine (left : Valid p xs) (right : Valid p ys) : Valid p (xs ++ ys) := by
  refine ⟨left.1, ?_⟩
  simpa only [List.map_append] using left.2.append right.2

theorem removeBalanced (both : Valid p (xs ++ ys)) (left : Valid p xs) : Valid p ys := by
  refine ⟨both.1, ?_⟩
  classical
  apply List.perm_iff_count.mpr
  intro slot
  have h := both.2.count_eq slot
  simp only [List.map_append, List.count_append, left.2.count_eq slot] at h
  exact Nat.add_left_cancel h

theorem permSum {l r : List Nat} (perm : l.Perm r) : l.sum = r.sum := by
  induction perm with
  | nil => rfl
  | cons _ _ ih => simp only [List.sum_cons, ih]
  | swap => simp only [List.sum_cons]; omega
  | trans _ _ ih jh => exact ih.trans jh

theorem accounting (p : Nat) (xs : List (Throw Lane)) :
    (xs.map Throw.beat).sum + (xs.map Throw.height).sum =
      (xs.map (fun t => (arrival p t).1)).sum + p * objects p xs := by
  unfold objects
  induction xs with
  | nil => simp
  | cons t ts ih =>
    simp only [List.map_cons, List.sum_cons, Nat.mul_add]
    have h : (arrival p t).1 + p * wraps p t = t.beat + t.height :=
      Nat.mod_add_div _ _
    omega

theorem average (ok : Valid p xs) : (xs.map Throw.height).sum = p * objects p xs := by
  have equal := permSum (ok.2.map Prod.fst)
  simp only [List.map_map, Function.comp_def] at equal
  have h := accounting p xs
  rw [equal] at h
  exact Nat.add_left_cancel h

theorem objectCount (ok : Valid p xs) : (xs.map Throw.height).sum / p = objects p xs := by
  rw [average ok, Nat.mul_div_cancel_left _ ok.1]

def single (beat height : Nat) : Throw Unit := ⟨beat, height, (), ()⟩
def encode (word : List Nat) := word.zipIdx.map fun t => single t.2 t.1
abbrev Vanilla (word : List Nat) := Valid word.length (encode word)
abbrev packets (beats : List (List Nat)) :=
  Valid beats.length (beats.zipIdx.flatMap fun t => t.1.map (single t.2))

theorem vanillaAverage {word : List Nat} (ok : Vanilla word) :
    word.sum = word.length * objects word.length (encode word) := by
  have h := average ok
  have heights : (encode word).map Throw.height = word := by
    unfold encode
    rw [List.map_map]
    exact List.zipIdx_map_fst 0 word
  rwa [heights] at h

theorem integerMean {word : List Nat} (ok : Vanilla word) : word.length ∣ word.sum :=
  ⟨_, vanillaAverage ok⟩

theorem meanNotSufficient :
    ∃ word : List Nat, 0 < word.length ∧ word.length ∣ word.sum ∧ ¬ Vanilla word :=
  ⟨[2,1,0], by decide⟩

end Siteswap
