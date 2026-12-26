import Std

/- A release i points to the gap before its rethrow. Follow that permutation
   around one cycle. The residual d is 2 * height - 1 - flight in event slots. -/
namespace HoldingTopology.FlightInverse

-- A reversed pair moves the early catch one slot earlier and the late one later.
def shift (early reversed : Bool) : Int :=
  if reversed then (if early then 1 else -1) else 0

def residual (source early reversed : Bool) : Int :=
  source.toNat + (early.toNat : Int) + shift early reversed

def nextBit (d : Int) (source : Bool) : Bool :=
  if d = 1 then !source else decide (2 ≤ d)

theorem localInverse (a b swap : Bool) :
    nextBit (residual a b swap) a = b := by
  cases a <;> cases b <;> cases swap <;> decide

theorem neutral (a b swap : Bool) :
    residual a b swap = 1 ↔ b = !a ∧ swap = false := by
  cases a <;> cases b <;> cases swap <;> decide

def walk : List Int → Bool → Bool
  | [], a => a
  | d :: ds, a => walk ds (nextBit d a)

def Closed (ds : List Int) (a : Bool) := walk ds a = a

-- A reset anywhere merges the two initial bits permanently.
theorem distinct (ds : List Int) (a b : Bool) :
    walk ds a ≠ walk ds b ↔ (∀ d ∈ ds, d = 1) ∧ a ≠ b := by
  induction ds generalizing a b with
  | nil => simp [walk]
  | cons d ds ih =>
    rw [walk, walk, ih]
    by_cases h : d = 1
    · simp [nextBit, h]
    · simp [nextBit, h]

theorem alternating (ds : List Int) (h : ∀ d ∈ ds, d = 1) (a : Bool) :
    walk ds a = if ds.length % 2 = 0 then a else !a := by
  induction ds generalizing a with
  | nil => rfl
  | cons d ds ih =>
    rw [walk, ih (fun x hx => h x (List.mem_cons_of_mem _ hx)), h d (by simp)]
    simp only [nextBit, if_true, List.length_cons, Bool.not_not]
    split <;> split <;> first | rfl | omega

theorem ambiguity (ds : List Int) :
    Closed ds false ∧ Closed ds true ↔ (∀ d ∈ ds, d = 1) ∧ ds.length % 2 = 0 := by
  constructor
  · intro h
    have ne : walk ds false ≠ walk ds true := by
      rw [show walk ds false = false from h.1, show walk ds true = true from h.2]
      decide
    have ones := ((distinct _ _ _).mp ne).1
    exact ⟨ones, by simpa [Closed, alternating ds ones] using h.1⟩
  · rintro ⟨ones, even⟩
    simp [Closed, alternating ds ones, even]

-- The residual after subtracting the two bits is the signed slot displacement.
def shifts : List Int → Bool → List Int
  | [], _ => []
  | d :: ds, a =>
    let b := nextBit d a
    (d - a.toNat - b.toNat) :: shifts ds b

private theorem neutralShifts (ds : List Int) (h : ∀ d ∈ ds, d = 1) (a : Bool) :
    shifts ds a = List.replicate ds.length 0 := by
  induction ds generalizing a with
  | nil => rfl
  | cons d ds ih =>
    rw [shifts, h d (by simp)]
    simp only [ih (fun x hx => h x (List.mem_cons_of_mem _ hx)), List.length_cons,
      List.replicate_succ]
    cases a <;> rfl

-- The adjacency check on reversed pairs can be made once for all closed seeds.
theorem commonShifts (ds : List Int) {a b : Bool} (ha : Closed ds a) (hb : Closed ds b) :
    shifts ds a = shifts ds b := by
  by_cases same : a = b
  · rw [same]
  · have ne : walk ds a ≠ walk ds b := by
      unfold Closed at *
      rwa [ha, hb]
    have ones := ((distinct _ _ _).mp ne).1
    rw [neutralShifts ds ones, neutralShifts ds ones]

-- On a neutral cycle the alternatives disagree at every observed position.
theorem oneProbe (left right : List Int) {a b : Bool}
    (ha : Closed (left ++ right) a) (hb : Closed (left ++ right) b)
    (probe : walk left a = walk left b) : a = b := by
  have append (x : Bool) : walk (left ++ right) x = walk right (walk left x) := by
    clear ha hb probe
    induction left generalizing x with
    | nil => rfl
    | cons d ds ih => exact ih (nextBit d x)
  exact ha.symm.trans ((append a).trans ((congrArg (walk right) probe).trans
    ((append b).symm.trans hb)))

def seeds (ds : List Int) := [false, true].filter fun a => walk ds a == a

def ambiguous (ds : List Int) := ds.all (· == 1) && ds.length % 2 == 0

theorem seedCount (ds : List Int) (ok : ∃ a, Closed ds a) :
    (seeds ds).length = if ambiguous ds then 2 else 1 := by
  have two : ambiguous ds = true ↔
      walk ds false = false ∧ walk ds true = true := by
    simpa [ambiguous, List.all_eq_true, Closed] using (ambiguity ds).symm
  obtain ⟨a, ha⟩ := ok
  unfold Closed at ha
  simp only [two]
  cases a <;> cases h : walk ds false <;> cases j : walk ds true <;> simp_all [seeds]

def choices : List (List Int) → List (List Bool)
  | [] => [[]]
  | ds :: rest => (seeds ds).flatMap fun a => (choices rest).map (a :: ·)

theorem completionCount (cs : List (List Int)) (ok : ∀ ds ∈ cs, ∃ a, Closed ds a) :
    (choices cs).length = 2 ^ cs.countP ambiguous := by
  induction cs with
  | nil => rfl
  | cons ds rest ih =>
    have len (xs : List Bool) :
        (xs.flatMap fun a => (choices rest).map (a :: ·)).length =
        xs.length * (choices rest).length := by
      induction xs with
      | nil => simp
      | cons a xs h => simp [h, Nat.add_mul, Nat.add_comm]
    rw [choices, len, seedCount ds (ok ds (by simp)),
        ih (fun x hx => ok x (List.mem_cons_of_mem _ hx)), List.countP_cons]
    by_cases h : ambiguous ds = true
    · simp [h, Nat.pow_succ, Nat.mul_comm]
    · simp [h]

-- One record per release. Each reversed double catch supplies shifts -1 and +1.
structure Edge where
  height : Int
  flight : Int
  source : Bool
  early : Bool
  reversed : Bool

def bit (a : Bool) : Int := a.toNat

def Fits (e : Edge) :=
  2*e.height - 1 - e.flight = residual e.source e.early e.reversed

def delta (e : Edge) := shift e.early e.reversed

private theorem total (xs : List Edge) (h : ∀ e ∈ xs, Fits e) :
    2*(xs.map Edge.height).sum - xs.length - (xs.map Edge.flight).sum =
      ((xs.map Edge.source).map bit).sum + ((xs.map Edge.early).map bit).sum +
      (xs.map delta).sum := by
  induction xs with
  | nil => rfl
  | cons e xs ih =>
    specialize ih (fun x hx => h x (List.mem_cons_of_mem _ hx))
    have step := h e (by simp)
    unfold Fits residual at step
    simp only [List.map_cons, List.sum_cons, List.length_cons, Int.natCast_add,
      Int.natCast_one, bit, delta] at *
    omega

theorem emptyCount (xs : List Edge) (h : ∀ e ∈ xs, Fits e)
    (perm : (xs.map Edge.source).Perm (xs.map Edge.early))
    (pairs : (xs.map delta).sum = 0) :
    2 * ((xs.map Edge.source).count false : Int) =
      3 * xs.length + (xs.map Edge.flight).sum - 2 * (xs.map Edge.height).sum := by
  have count (bs : List Bool) :
      (bs.count false : Int) + (bs.map bit).sum = bs.length := by
    induction bs with
    | nil => rfl
    | cons b bs ih =>
      cases b <;> simp [List.count_cons, bit] at * <;> omega
  have t := total xs h
  have c := count (xs.map Edge.source)
  rw [List.length_map] at c
  have b := count (xs.map Edge.early)
  rw [List.length_map, ← perm.count_eq false] at b
  omega

end HoldingTopology.FlightInverse
