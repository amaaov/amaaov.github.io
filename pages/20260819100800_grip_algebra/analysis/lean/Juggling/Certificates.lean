import Juggling.Five
import Juggling.Questions

namespace HoldingTopology

open Questions

private def allStates : (n : Nat) → List (State n)
  | 0 => [fun i => Fin.elim0 i]
  | n+1 => [false,true].flatMap fun b => (allStates n).map fun h => Fin.cases b h

private theorem listed {n : Nat} (a : State n) : a ∈ allStates n := by
  induction n with
  | zero =>
    apply List.mem_singleton.mpr
    funext i
    exact Fin.elim0 i
  | succ n ih =>
    rw [allStates]
    refine List.mem_flatMap.mpr ⟨a 0, by cases a 0 <;> simp, ?_⟩
    refine List.mem_map.mpr ⟨fun i => a i.succ, ih _, ?_⟩
    funext i
    exact Fin.cases (by rfl) (fun j => by rfl) i

private def readMask (n : Nat) (l : List Nat) (t : Nat) : State n :=
  fun i => l[t % l.length]!.testBit i.val

private abbrev Certificate (n s : Nat) (l : List Nat) (limit : Nat) :=
  0 < l.length ∧
  (∀ t : Fin l.length, Inside s (readMask n l t.val)) ∧
  (∀ t : Fin l.length, (List.finRange n).any fun i =>
    decide (∀ j, readMask n l (t.val+1) j = flip (readMask n l t.val) i j)) ∧
  ((allStates n).all fun a => decide (Inside s a →
    (List.range l.length).any fun t =>
      decide (∀ j, readMask n l t j = a j))) ∧
  (∀ t : Fin l.length, ∀ i, readMask n l t.val i = false →
    (List.range limit).any fun j => readMask n l (t.val+(j+1)) i)

private theorem fromCertificate (n s : Nat) (l : List Nat) (limit : Nat) (h : Certificate n s l limit) :
    Feasible n s l.length limit := by
  obtain ⟨pos, inside, adj, cover, timely⟩ := h
  have shift : ∀ t k, readMask n l (t % l.length + k) = readMask n l (t + k) := by
    intro t k
    funext j
    simp only [readMask, Nat.mod_add_mod]
  have reduce : ∀ t, readMask n l (t % l.length) = readMask n l t := fun t => shift t 0
  let index := fun t => (⟨t % l.length, Nat.mod_lt _ pos⟩ : Fin l.length)
  let w : Tour n s l.length := {
    state := readMask n l
    positive := pos
    periodic := by intro t; funext j; simp [readMask]
    inside := by
      intro t
      rw [← reduce t]
      exact inside (index t)
    adjacent := by
      intro t
      obtain ⟨i, _, eq⟩ := List.any_eq_true.mp (adj (index t))
      have step := funext (of_decide_eq_true eq)
      dsimp only [index] at step
      rw [shift, reduce] at step
      exact ⟨i, step⟩
    covers := by
      intro a ha
      have hit := of_decide_eq_true (List.all_eq_true.mp cover a (listed a)) ha
      obtain ⟨t, mem, eq⟩ := List.any_eq_true.mp hit
      exact ⟨t, List.mem_range.mp mem, funext (of_decide_eq_true eq)⟩
  }
  refine ⟨w, ?_⟩
  intro t i hi
  change readMask n l t i = false at hi
  rw [← reduce t] at hi
  obtain ⟨j, mem, back⟩ := List.any_eq_true.mp (timely (index t) i hi)
  dsimp only [index] at back
  rw [shift] at back
  exact ⟨j+1, Nat.zero_lt_succ _, List.mem_range.mp mem, back⟩

namespace Five

def readState := readMask 5

set_option maxHeartbeats 8000000
set_option maxRecDepth 8192

theorem fullCover : Feasible 5 1 20 7 :=
  fromCertificate 5 1 tour 7 (by decide)

theorem rapidCover : Feasible 5 1 26 5 :=
  fromCertificate 5 1 withRepeats 5 (by decide)

theorem optimalDeadline (d : Nat) : (∃ p, Feasible 5 1 p d) ↔ 5 ≤ d := by
  constructor
  · rintro ⟨_, possible⟩
    exact coverageDeadline possible
  · intro le
    obtain ⟨w, fast⟩ := rapidCover
    exact ⟨26, w, w.relax fast le⟩

end Five


namespace Seven

set_option maxHeartbeats 40000000
set_option maxRecDepth 16384

def full : List Nat :=
  [7,15,11,27,19,23,21,53,37,101,69,77,13,29,
   28,30,14,46,38,39,35,99,67,83,81,85,84,92,
   88,89,25,57,56,58,26,90,82,86,22,54,50,51,
   49,113,97,105,73,75,74,78,76,108,100,116,52,60,
   44,45,41,43,42,106,104,120,112,114,98,102,70,71]

theorem fullCover : Feasible 7 2 70 9 :=
  fromCertificate 7 2 full 9 (by decide +kernel)

def rapid : List Nat :=
  [112,113,112,114,98,102,100,108,76,77,13,29,25,27,
   19,51,50,114,98,102,70,78,74,75,67,83,81,113,
   97,101,37,45,44,46,14,30,28,92,88,89,73,105,
   104,106,104,108,100,116,84,85,69,71,7,15,11,43,
   42,58,26,90,82,86,22,23,21,53,49,57,41,105,
   97,99,35,39,38,54,52,60,56,120]

theorem rapidCover : Feasible 7 2 80 7 :=
  fromCertificate 7 2 rapid 7 (by decide +kernel)

end Seven

namespace Nine

set_option maxHeartbeats 160000000
set_option maxRecDepth 32768

def rapid : List Nat :=
  [452,453,449,451,323,339,338,370,354,362,106,110,102,230,
   228,229,197,213,149,405,389,397,141,143,135,167,39,103,
   101,117,113,369,337,345,281,409,393,395,387,391,263,295,
   293,357,325,341,85,93,77,205,201,203,139,171,170,426,
   394,410,154,158,142,206,78,79,75,107,99,355,291,307,
   306,434,402,406,390,398,270,334,330,331,267,299,43,59,
   27,155,147,151,150,214,212,468,404,436,180,188,156,157,
   29,31,23,87,71,327,326,358,356,484,420,428,396,412,
   284,285,277,279,278,342,86,118,54,182,166,174,172,173,
   169,425,424,488,232,248,184,186,58,62,46,47,15,271,
   269,333,329,457,456,472,408,440,312,314,298,302,300,301,
   45,109,108,236,204,220,216,218,210,466,464,465,209,241,
   240,244,116,124,92,94,30,286,282,283,275,403,401,433,
   432,496,368,372,340,348,344,346,90,91,89,217,153,185,
   177,181,165,421,417,419,163,227,225,233,105,121,57,61,
   60,316,308,310,294,422,418,482,480,481,353,361,297,313,
   305,309,53,55,51,179,178,242,226,234,202,458,450,454,
   198,199,195,211,83,115,114,122,120,376,360,364,332,460]

theorem rapidCover : Feasible 9 3 252 9 :=
  fromCertificate 9 3 rapid 9 (by decide +kernel)

private theorem countDistinct {xs ys : List (List Bool)} (unique : xs.Nodup) (sub : xs ⊆ ys) :
    xs.length ≤ ys.length := by
  induction xs generalizing ys with
  | nil => simp
  | cons a xs ih =>
    obtain ⟨fresh, rest⟩ := List.nodup_cons.mp unique
    have mem : a ∈ ys := sub (by simp)
    have smaller : xs ⊆ ys.erase a := by
      intro b hb
      have ne : b ≠ a := by rintro rfl; exact fresh hb
      exact (List.mem_erase_of_ne ne).mpr (sub (List.mem_cons_of_mem _ hb))
    have bound := ih rest smaller
    rw [List.length_erase_of_mem mem] at bound
    have pos := List.length_pos_of_mem mem
    simp only [List.length_cons]
    omega

private def bits (a : State 9) := (List.finRange 9).map a
private def required := ((allStates 9).filter fun a => decide (Inside 3 a)).map bits

private theorem inventory : required.length = 252 ∧ required.Nodup := by decide +kernel

theorem lowerBound {p : Nat} (w : Tour 9 3 p) : 252 ≤ p := by
  have sub : required ⊆ (List.range p).map (fun i => bits (w.state i)) := by
    intro b hb
    obtain ⟨a, ha, rfl⟩ := List.mem_map.mp hb
    obtain ⟨i, hi, hit⟩ := w.covers a (of_decide_eq_true (List.mem_filter.mp ha).2)
    exact List.mem_map.mpr ⟨i, List.mem_range.mpr hi, congrArg bits hit⟩
  simpa only [inventory.1, List.length_map, List.length_range] using countDistinct inventory.2 sub

theorem optimum (d : Nat) (le : 9 ≤ d) : Minimum 9 3 252 d := by
  obtain ⟨w, bound⟩ := rapidCover
  exact ⟨⟨w, w.relax bound le⟩, fun _ h => lowerBound h.choose⟩

end Nine
end HoldingTopology
