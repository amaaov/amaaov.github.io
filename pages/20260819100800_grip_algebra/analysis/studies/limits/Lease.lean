import Base
import Juggling.Continuation

namespace Limits
noncomputable section

open HoldingTopology Continuation

-- Each trace follows one registered object. Passive support is an independent observation.
structure Frame where
  held : Bool
  guided : Bool
  floor : Bool

def engaged (x : Frame) := x.held || x.guided
def free (x : Frame) := engaged x = false

-- The first uncontrolled frame is 0. A booked endpoint is a renewed intervention.
def returned (x : ℕ → Frame) (deadline : ℕ) :=
  ∃ k, 0 < k ∧ k ≤ deadline ∧ engaged (x k) = true ∧ ∀ j < k, free (x j)

-- L001 | Floor support can change arbitrarily during a completed lease without changing the verdict.
theorem L001 (x : ℕ → Frame) (f : ℕ → Bool) (d : ℕ) :
    returned (fun i => {x i with floor := f i}) d ↔ returned x d := Iff.rfl

-- L002 | A floor wait of any positive length followed by pickup meets exactly the deadlines at or after pickup.
theorem L002 (w d : ℕ) (hw : 0 < w) :
    returned (fun i => ⟨decide (w ≤ i),false,true⟩) d ↔ w ≤ d := by
  simp only [returned, free, engaged, Bool.or_false, decide_eq_true_eq, decide_eq_false_iff_not]
  constructor
  · rintro ⟨k, _, h, a, _⟩; omega
  · exact fun h => ⟨w, hw, h, le_rfl, fun j hj => by omega⟩

-- L003 | Uninterrupted steering after contact loss prevents even a delayed first return.
theorem L003 (x : ℕ → Frame) (d : ℕ) (h : (x 0).guided = true) : ¬ returned x d := by
  rintro ⟨k,hk,_,_,u⟩
  simpa [free, engaged, h] using u 0 hk

-- L004 | A return fixes a unique first intervention even with later rethrows.
theorem L004 (x : ℕ → Frame) (a b : ℕ)
    (ha : engaged (x a) = true) (hb : engaged (x b) = true)
    (p : ∀ i < a, free (x i)) (q : ∀ i < b, free (x i)) : a = b := by
  rcases lt_trichotomy a b with h|h|h
  · exact absurd (q a h) (by simp [free,ha])
  · exact h
  · exact absurd (p b h) (by simp [free,hb])

-- L005 | With the same prior release, a floor recording through any finite cut admits both retrieval and permanent abandonment.
theorem L005 (n : ℕ) : ∃ x y : ℕ → Frame, (∀ i ≤ n, x i = y i) ∧
    returned x (n+1) ∧ ∀ d, ¬ returned y d := by
  refine ⟨fun i => ⟨decide (n+1 ≤ i),false,true⟩, fun _ => ⟨false,false,true⟩,
    fun i hi => ?_, (L002 _ _ (by omega)).mpr le_rfl, ?_⟩
  · simp [show ¬ n+1 ≤ i by omega]
  · simp [returned,engaged]

-- L006 | A singleton can complete a lease without a mixed retention state anywhere.
theorem L006 (w : ℕ) (hw : 0 < w) :
    returned (fun i => ⟨decide (w ≤ i),false,true⟩) w ∧ ∀ s : State 1, ¬ Mixed s := by
  refine ⟨(L002 w w hw).mpr le_rfl, ?_⟩
  rintro s ⟨⟨i,hi⟩,j,hj⟩
  rw [Subsingleton.elim i j, hj] at hi
  contradiction

-- L007 | One persistent hold and one free floor prop protect every ordering of changes to other labels.
theorem L007 {n : ℕ} (a b : State n) (i j : Fin n) (hi : a i = true ∧ b i = true)
    (hj : a j = false ∧ b j = false) : ∀ s, Corner a b s → Mixed s :=
  (allCornersMixed a b).mpr ⟨⟨i,hi⟩,⟨j,hj⟩⟩

-- L008 | With one spare on each side beyond the packet, the guaranteed mixed margin is the smaller residual minus one.
theorem L008 (n q r c s : ℕ) (hr : r < q) (hc : q+c < n) :
    (∀ x y, x ≤ r → y ≤ c → Interior n s (q-x+y)) ↔ s < min (q-r) (n-q-c) := by
  rw [packetMargin n s q r c hr.le hc.le, lt_min_iff]; omega

-- L009 | A live path to the booked intervention implies viability at every earlier cut.
theorem L009 {X : Type} {step : X → X → Prop} {safe goal : X → Prop} {x : X} {k j : ℕ}
    (h : Reaches step safe goal k x) (le : j ≤ k) : Viable step safe j x := by
  have v := recoveryViable h
  clear h
  induction le with
  | refl => exact v
  | step _ ih => exact ih (shorterHorizon v)

-- L010 | Even indefinite safe waiting on a floor fails a booking if all actions leave the state unchanged and the goal is elsewhere.
theorem L010 (k : ℕ) : Viable (@Eq Bool) (fun _ => True) k false ∧
    ¬ Reaches (@Eq Bool) (fun _ => True) (· = true) k false := by
  induction k with
  | zero => simp [Viable,Reaches]
  | succ k ih => simpa [Viable, Reaches] using ih

end
end Limits
