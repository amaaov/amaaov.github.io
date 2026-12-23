import Lease
import Props
import Timing

namespace Limits
noncomputable section

open Continuation

-- State is the clock tick for one registered label. The contract supplies a booking,
-- a previous intervention, a deadline and a task-specific physical acceptance test.
def live (prev : Frame) (booked : Prop) (x : ℕ → Frame) (ok : ℕ → Prop) (d : ℕ) :=
  engaged prev = true ∧ booked ∧ ∃ k, 0 < k ∧ k ≤ d ∧
    Reaches (fun i j => free (x i) ∧ j = i+1) (fun _ => True)
      (fun i => engaged (x i) = true ∧ ok i) k 0

private theorem path (x : ℕ → Frame) (g : ℕ → Prop) (k i : ℕ) :
    Reaches (fun i j => free (x i) ∧ j = i+1) (fun _ => True) g k i ↔
      g (i+k) ∧ ∀ j, i ≤ j → j < i+k → free (x j) := by
  induction k generalizing i with
  | zero => simp [Reaches]; intro _ j h k; omega
  | succ k ih =>
    simp only [Reaches,true_and]
    constructor
    · rintro ⟨y,⟨a,rfl⟩,b⟩
      obtain ⟨c,e⟩ := (ih _).mp b
      rw [show i+k.succ = i+1+k by omega]
      refine ⟨c,fun j lo hi => ?_⟩
      by_cases h : j = i
      · rwa [h]
      · exact e j (by omega) hi
    · rintro ⟨a,b⟩
      refine ⟨i+1,⟨b i le_rfl (by omega),rfl⟩,(ih _).mpr ?_⟩
      rw [show i+1+k = i+k.succ by omega]
      exact ⟨a,fun j lo hi => b j (by omega) hi⟩

-- L111 | With universal acceptance, booked reachability on a deterministic trace is equivalent to the first-return test plus provenance.
theorem L111 (p : Frame) (b : Prop) (x : ℕ → Frame) (d : ℕ) :
    live p b x (fun _ => True) d ↔ engaged p = true ∧ b ∧ returned x d := by
  simp [live,path,returned]

def pickup (w i : ℕ) : Frame := ⟨decide (w ≤ i),false,decide (i < w)⟩

-- L112 | A booked floor pickup must pass the physical test at the actual first pickup, even if a later intervention could pass.
theorem L112 (w d : ℕ) (hw : 0 < w) (ok : ℕ → Prop) :
    live ⟨true,false,false⟩ True (pickup w) ok d ↔ w ≤ d ∧ ok w := by
  simp only [live,path]
  simp [pickup,engaged,free]
  constructor
  · rintro ⟨k,_,a,⟨b,c⟩,f⟩
    have e : k = w := by
      by_contra h; have := f w (by omega); omega
    subst k; exact ⟨a,c⟩
  · rintro ⟨a,b⟩; exact ⟨w,hw,a,⟨le_rfl,b⟩,fun j hj => hj⟩

-- L113 | With finite aperture and a constant braking force ceiling, pickup requires both span reserve and impulse reserve before the booking expires.
theorem L113 (w d : ℕ) (hw : 0 < w) (D s e m g v F T : ℝ) (hf : m*g < F) :
    live ⟨true,false,false⟩ True (pickup w) (fun _ =>
      fits D s e ∧ m*v ≤ (F-m*g)*T) d ↔
      w ≤ d ∧ D+2*e ≤ s ∧ m*v/(F-m*g) ≤ T := by
  rw [L112 w d hw,div_le_iff₀ (sub_pos.mpr hf),mul_comm T]; rfl

-- L114 | For a 66 mm ball and 2 mm centre error, the aperture-only floor booking succeeds exactly at spans of at least 70 mm.
theorem L114 (s : ℝ) :
    live ⟨true,false,false⟩ True (pickup 1) (fun _ => fits 66 s 2) 1 ↔ 70 ≤ s := by
  rw [L112 _ _ (by decide)]; norm_num [fits]

-- L115 | A guide-only intervention can initiate a booked return while the direct-retention bit stays false throughout.
theorem L115 (w : ℕ) (hw : 0 < w) :
    live ⟨false,true,false⟩ True (fun i => ⟨false,decide (w ≤ i),false⟩) (fun _ => True) w := by
  rw [L111]
  refine ⟨rfl,trivial,w,hw,le_rfl,by simp [engaged],?_⟩
  intro j hj; simp [free,engaged,hj]

-- L116 | A fast enough hand may still have no dwell that meets both its travel requirement and its minimum closure time.
theorem L116 (b r L v c : ℝ) (hv : 0 < v) :
    (∃ d, c ≤ d ∧ L ≤ v*(2*b-d-r)) ↔ c+r+L/v ≤ 2*b := by
  simp only [L031 _ _ _ _ _ hv]
  constructor
  · rintro ⟨d,a,p⟩; linarith
  · intro p; exact ⟨c,le_rfl,by linarith⟩

-- L117 | At fixed flight horizon bounds, an alternating three has a dwell exactly when the physical and scheduling intervals intersect.
theorem L117 (b c r lo hi : ℝ) :
    (∃ d, c ≤ d ∧ d+r ≤ 2*b ∧ lo ≤ 3*b-d ∧ 3*b-d ≤ hi) ↔
      max c (3*b-hi) ≤ min (2*b-r) (3*b-lo) := by
  rw [max_le_iff,le_min_iff,le_min_iff]
  constructor
  · rintro ⟨d,a,p,q,h⟩; exact ⟨⟨by linarith,by linarith⟩,⟨by linarith,by linarith⟩⟩
  · rintro ⟨⟨a,p⟩,⟨q,h⟩⟩
    rcases le_total c (3*b-hi) with k|k
    · exact ⟨3*b-hi,k,by linarith,by linarith,by linarith⟩
    · exact ⟨c,le_rfl,by linarith,by linarith,by linarith⟩

-- L118 | With flight ceiling hi and empty-hand requirement r, no dwell can rescue a beat longer than hi minus r.
theorem L118 (d b hi r : ℝ) (h : 3*b-d ≤ hi) (q : d+r ≤ 2*b) : b ≤ hi-r := by linarith

-- L119 | In a gravity-only cascade a fixed positive flight-time error adds more apex height on a longer flight.
theorem L119 (g T U j : ℝ) (hg : 0 < g) (ht : T < U) (hj : 0 < j) :
    g*(T+j)^2/8-g*T^2/8 < g*(U+j)^2/8-g*U^2/8 := by
  linarith [mul_pos (mul_pos hg hj) (sub_pos.mpr ht)]

-- L120 | An exact repeated intervention at a window edge cannot tolerate any positive symmetric timestamp error.
theorem L120 (a c e : ℝ) (he : 0 < e) :
    ¬ ∃ t, a ≤ t-e ∧ t+e+c ≤ a+c := by rw [L038]; linarith

end
end Limits
