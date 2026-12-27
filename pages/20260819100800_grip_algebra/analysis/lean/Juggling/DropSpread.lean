import Juggling.DropZero

namespace HoldingTopology.DropZero

-- One bit per state, including the initial state, suffices on the event clock.
theorem parityMiss {h f a b d : Nat} (s : Step h f a b d) :
    (h % 2 = a % 2 ↔ d = 1) := by
  cases s <;> omega

-- An exit costing zero is M. A policy allowing M only with no free
-- prop makes each such transition identifiable from the two signs.
theorem visibleDump {h f a b d : Nat} (s : Step h f a b d)
    (policy : a+b < h+f → d = 0 → f = 0) :
    (a+b < h+f ∧ d = 0 ↔ flags h f = (false,true) ∧ (flags a b).1 = false) := by
  simp [flags]
  cases s <;> omega

-- When the successor has at most one active prop, its sign and the
-- predecessor sign determine the predecessor and the cost of the edge.
theorem reverseSmall {h f i j a b c e d g : Nat}
    (x : Step h f a b d) (y : Step i j c e g)
    (before : flags h f = flags i j) (after : flags a b = flags c e)
    (small : a+b < 2) (eq : a+b = c+e) :
    h = i ∧ f = j ∧ d = g := by
  have p := Bool.eq_iff_iff.mp (congrArg Prod.fst before)
  have q := Bool.eq_iff_iff.mp (congrArg Prod.snd before)
  have r := Bool.eq_iff_iff.mp (congrArg Prod.fst after)
  have t := Bool.eq_iff_iff.mp (congrArg Prod.snd after)
  simp [flags] at p q r t
  cases x <;> cases y <;> omega

theorem exitCost {h f a b d : Nat} (s : Step h f a b d) : a+b+d ≤ h+f := by
  cases s <;> omega

theorem commonTail {h f i j d g : Nat} {s : List (Bool × Bool)}
    (x : Run h f s d) (y : Run i j s g) (before : flags h f = flags i j) :
    min 2 (h+f) = min 2 (i+j) ∧ d + min 2 (h+f) ≤ g + h+f := by
  induction x generalizing i j g with
  | stop => cases y; simp
  | @next h f a b u obs tail total step seen rest ih =>
    cases y with
    | next other observed more =>
      have same := seen.trans observed.symm
      obtain ⟨eq, bound⟩ := ih more same
      by_cases small : a+b < 2
      · obtain ⟨_,_,_⟩ := reverseSmall step other before same small (by omega)
        omega
      · have := exitCost step
        have := exitCost other
        omega

-- D totals differ by an even number. Both length and inventory limit it.
theorem spreadBound {n d g : Nat} {s : List (Bool × Bool)}
    (x : Run n 0 s d) (y : Run n 0 s g) :
    d - g ≤ 2 * (min (n-2) (s.length-n) / 2) := by
  obtain ⟨_, hx⟩ := commonTail x y rfl
  obtain ⟨a, ha⟩ := lengthBalance x
  obtain ⟨b, hb⟩ := lengthBalance y
  omega

-- Add the active count to each observation.
inductive SizedRun : Nat → Nat → List ((Bool × Bool) × Nat) → Nat → Prop
  | stop : SizedRun 0 0 [] 0
  | next {h f a b d tail total} (step : Step h f a b d)
      (rest : SizedRun a b tail total) :
      SizedRun h f ((flags a b, a+b) :: tail) (d+total)

theorem forgetSize {h f d : Nat} {s : List ((Bool × Bool) × Nat)}
    (x : SizedRun h f s d) : Run h f (s.map Prod.fst) d := by
  induction x with
  | stop => exact .stop
  | next step _ ih => exact .next step rfl ih

-- If all available steps beyond the held count pay for misses, the
-- path has no catch. Every remaining lease forces a miss on both paths.
theorem lastFree {h f i j d g : Nat} {s : List ((Bool × Bool) × Nat)}
    (x : SizedRun h f s d) (y : SizedRun i j s g)
    (same : flags h f = flags i j) (size : h+f = i+j)
    (tight : s.length = h+d) (live : 0 < f ∨ 0 < d) : 0 < g := by
  induction x generalizing i j g with
  | stop => omega
  | @next h f a b u tail total step rest ih =>
    generalize he : (flags a b, a+b) :: tail = obs at y
    cases y with
    | stop => cases he
    | next other more =>
      simp only [List.cons.injEq, Prod.mk.injEq] at he
      obtain ⟨⟨seen,count⟩,rfl⟩ := he
      simp only [List.length_cons] at tight
      obtain ⟨c,hc⟩ := lengthBalance (forgetSize rest)
      rw [List.length_map] at hc
      have balanced : tail.length = a+total := by cases step <;> omega
      by_cases later : 0 < b ∨ 0 < total
      · have := ih more seen count balanced later
        omega
      · have p := Bool.eq_iff_iff.mp (congrArg Prod.fst same)
        have q := Bool.eq_iff_iff.mp (congrArg Prod.fst seen)
        simp [flags] at p q
        cases step <;> cases other <;> omega

theorem sizedBound {n d g : Nat} {s : List ((Bool × Bool) × Nat)}
    (x : SizedRun n 0 s d) (y : SizedRun n 0 s g) :
    d - g ≤ 2 * (min (n-2) (s.length-n-1) / 2) := by
  have bound := spreadBound (forgetSize x) (forgetSize y)
  obtain ⟨a, ha⟩ := lengthBalance (forgetSize x)
  obtain ⟨b, hb⟩ := lengthBalance (forgetSize y)
  simp only [List.length_map] at bound ha hb
  by_cases tight : s.length = n+d ∧ 0 < d
  · have := lastFree x y rfl rfl tight.1 (Or.inr tight.2)
    omega
  · omega

end HoldingTopology.DropZero
