import Std

/- Run with Lean 4.19.0. All examples are synthetic.
   An absent decision must be inserted at every break in continuity, even
   if reception remained good and only the recorder lost samples. -/
namespace Radio

inductive Pulse where
  | quiet | caught | released
  deriving DecidableEq, Repr

def step (prior current : Option Bool) : Pulse :=
  match prior, current with
  | some false, some true => .caught
  | some true, some false => .released
  | _, _ => .quiet

#guard step (some true) none = .quiet
#guard step none (some true) = .quiet
#guard step (some true) (some false) = .released
#guard step (some false) (some true) = .caught

-- The eight samples in the manual, including reception and capture failures.
def exercise : List (Option Bool) :=
  [some true, none, some true, some false, none, some true, some false, some true]

#guard List.zipWith step (none :: exercise) exercise =
  [.quiet, .quiet, .quiet, .released, .quiet, .quiet, .released, .caught]

theorem pulse_iff (a b : Option Bool) :
    (step a b = .caught ↔ a = some false ∧ b = some true) ∧
    (step a b = .released ↔ a = some true ∧ b = some false) := by
  cases a with
  | none => cases b <;> simp [step]
  | some x =>
    cases b with
    | none => cases x <;> decide
    | some y => cases x <;> cases y <;> decide

theorem gap (a b : Option Bool) :
    step a none = .quiet ∧ step none b = .quiet := by
  cases a with
  | none => exact ⟨rfl, rfl⟩
  | some bit => cases bit <;> exact ⟨rfl, rfl⟩

-- The domain is fixed. Each unknown prop may independently be held or free.
variable {ι : Type} (o : ι → Option Bool)

def Fits (x : ι → Bool) : Prop := ∀ i, ∀ b, o i = some b → x i = b
def Mixed (x : ι → Bool) : Prop := (∃ i, x i = true) ∧ (∃ i, x i = false)

theorem fill (fallback : Bool) : Fits o (fun i => (o i).getD fallback) := by
  intro i b h
  simp [h]

theorem forced_mixed :
    (∀ x, Fits o x → Mixed x) ↔ (∃ i, o i = some true) ∧ (∃ j, o j = some false) := by
  constructor
  · intro h
    obtain ⟨i, hi⟩ := (h _ (fill o false)).1
    obtain ⟨j, hj⟩ := (h _ (fill o true)).2
    constructor
    · refine ⟨i, ?_⟩
      cases e : o i <;> simp [e] at hi ⊢
      exact hi
    · refine ⟨j, ?_⟩
      cases e : o j <;> simp [e] at hj ⊢
      exact hj
  · rintro ⟨⟨i, hi⟩, ⟨j, hj⟩⟩ x good
    exact ⟨⟨i, good i true hi⟩, ⟨j, good j false hj⟩⟩

-- Integer ticks. Closed intervals include every pair of endpoints independently.
theorem certain_order (a b c d : Int) (ha : a ≤ b) (hb : c ≤ d) :
    (∀ x y : Int, a ≤ x ∧ x ≤ b → c ≤ y ∧ y ≤ d → x < y) ↔ b < c := by
  constructor
  · intro h
    exact h b c ⟨ha, Int.le_refl _⟩ ⟨Int.le_refl _, hb⟩
  · intro h x y hx hy
    omega

theorem event_window (edge actual delay lo hi error : Int)
    (bounds : lo ≤ delay ∧ delay ≤ hi)
    (clock : -error ≤ edge - (actual + delay) ∧ edge - (actual + delay) ≤ error) :
    edge - hi - error ≤ actual ∧ actual ≤ edge - lo + error := by
  omega

-- A common offset cancels when comparing events on the same clock.
theorem shared_offset (x y offset : Int) : x + offset < y + offset ↔ x < y := by
  omega

-- Signed duration between a catch and the other prop's release.
#guard (106 : Int) - 100 = 6
#guard (106 + 1 : Int) - (100 + 9) = -2
#guard (109 : Int) - 8 < 107 - 2
#guard ¬ ((109 : Int) - 0 < 107 - 10)

-- Independent replay. A, B and C have weights 4, 2 and 1.
-- Each mask describes one half-beat, starting at the first release.
def first : List Nat := [2,3,1,1,0,0,0,4,4,6]
def second : List Nat := [0,2,2,2,0,1,1,5,4,4]

def score (mask : Nat) : Nat := if mask = 0 ∨ mask = 7 then 0 else 1

def duration (masks : List Nat) : Nat := (masks.map score).sum

-- With one bit erased the only alternative toggles that bit. A capacity
-- ceiling of two excludes mask 7. Both original traces already obey it.
def alternatives (masks : List Nat) (limited : Bool) : List Nat :=
  masks.flatMap fun mask => [4,2,1].map fun bit =>
    let changed := mask ^^^ bit
    if limited && changed == 7 then duration masks
    else duration masks - score mask + score changed

def counts (limited : Bool) : Nat × Nat :=
  let a := alternatives first limited
  let b := alternatives second limited
  let separates := fun pair : Nat × Nat =>
    decide (max (duration first) pair.1 < min (duration second) pair.2)
  (((a.flatMap fun x => b.map fun y => (x,y)).filter separates).length, ((a.zip b).filter separates).length)

theorem one_erasure :
    duration first = 7 ∧ duration second = 8 ∧
    counts false = (462, 15) ∧ counts true = (483, 16) := by
  decide +kernel

#print axioms one_erasure
#print axioms pulse_iff
#print axioms gap
#print axioms forced_mixed
#print axioms certain_order
#print axioms event_window
#print axioms shared_offset
end Radio
