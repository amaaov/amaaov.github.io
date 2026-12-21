import Juggling.Five
import Juggling.Questions

namespace HoldingTopology.Five

open Questions

def readState (l : List Nat) (t : Nat) : State 5 :=
  fun i => l[t % l.length]!.testBit i.val

private def vector (a b c d e : Bool) : State 5 := fun i => [a,b,c,d,e][i.val]!

private theorem asVector (h : State 5) : vector (h 0) (h 1) (h 2) (h 3) (h 4) = h := by
  funext i
  obtain ⟨k, hk⟩ := i
  have : k = 0 ∨ k = 1 ∨ k = 2 ∨ k = 3 ∨ k = 4 := by omega
  rcases this with rfl | rfl | rfl | rfl | rfl <;> rfl

private abbrev Certificate (l : List Nat) (limit : Nat) :=
  0 < l.length ∧
  (∀ t : Fin l.length, Inside 1 (readState l t.val)) ∧
  (∀ t : Fin l.length, (List.finRange 5).any fun i =>
    decide (∀ j, readState l (t.val+1) j = flip (readState l t.val) i j)) ∧
  (∀ a b c d e, Inside 1 (vector a b c d e) →
    (List.range l.length).any fun t =>
      decide (∀ j, readState l t j = vector a b c d e j)) ∧
  (∀ t : Fin l.length, ∀ i, readState l t.val i = false →
    (List.range limit).any fun j => readState l (t.val+(j+1)) i)

private theorem fromCertificate (l : List Nat) (limit : Nat) (h : Certificate l limit) :
    Feasible 5 1 l.length limit := by
  obtain ⟨pos, inside, adj, cover, timely⟩ := h
  have shift : ∀ t k, readState l (t % l.length + k) = readState l (t + k) := by
    intro t k
    funext j
    simp only [readState, Nat.mod_add_mod]
  have reduce : ∀ t, readState l (t % l.length) = readState l t := fun t => shift t 0
  let index := fun t => (⟨t % l.length, Nat.mod_lt _ pos⟩ : Fin l.length)
  let w : Tour 5 1 l.length := {
    state := readState l
    positive := pos
    periodic := by intro t; funext j; simp [readState]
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
      rw [← asVector a] at ha
      obtain ⟨t, mem, eq⟩ := List.any_eq_true.mp (cover _ _ _ _ _ ha)
      exact ⟨t, List.mem_range.mp mem, (funext (of_decide_eq_true eq)).trans (asVector a)⟩
  }
  refine ⟨w, ?_⟩
  intro t i hi
  change readState l t i = false at hi
  rw [← reduce t] at hi
  obtain ⟨j, mem, back⟩ := List.any_eq_true.mp (timely (index t) i hi)
  dsimp only [index] at back
  rw [shift] at back
  exact ⟨j+1, Nat.zero_lt_succ _, List.mem_range.mp mem, back⟩

set_option maxHeartbeats 8000000
set_option maxRecDepth 8192

theorem fullCover : Feasible 5 1 20 7 :=
  fromCertificate tour 7 (by decide)

theorem rapidCover : Feasible 5 1 26 5 :=
  fromCertificate withRepeats 5 (by decide)

theorem optimalDeadline (d : Nat) : (∃ p, Feasible 5 1 p d) ↔ 5 ≤ d := by
  constructor
  · rintro ⟨_, possible⟩
    exact coverageDeadline possible
  · intro le
    obtain ⟨w, fast⟩ := rapidCover
    exact ⟨26, w, w.relax fast le⟩

end HoldingTopology.Five
