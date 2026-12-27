import Juggling.Retention

namespace HoldingTopology.DropZero

-- Count held and leased props. Retired props do not enter this projection.
def flags (h f : Nat) := (decide (0 < f), decide (0 < h))

theorem countsSign (h f : Nat) :
    sign (List.replicate h true ++ List.replicate f false) = flags h f := by
  apply Prod.ext <;> apply Bool.eq_iff_iff.mpr <;> simp [sign, flags, List.mem_replicate] <;> omega

theorem zero (h f : Nat) : flags h f = (false,false) ↔ h = 0 ∧ f = 0 := by
  simp [flags, and_comm]

theorem dropZero (h f : Nat) :
    flags h f = (false,false) ↔ h + (f+1) = 1 := by
  rw [zero]
  omega

-- The final index charges only failed leases. A dump is deliberate.
inductive Step : Nat → Nat → Nat → Nat → Nat → Prop
  | toss (h f) : Step (h+1) f h (f+1) 0
  | take (h f) : Step h (f+1) (h+1) f 0
  | miss (h f) : Step h (f+1) h f 1
  | dump (h f) : Step (h+1) f h f 0

theorem zeroEntry {h f a b d : Nat} (s : Step h f a b d) :
    (flags a b = (false,false) ↔ h+f = 1 ∧ a+b < h+f) ∧
    (flags a b = (false,false) → d = f) := by
  simp only [zero]
  cases s <;> omega

-- Signs are recorded after every step. Only a genuinely empty state can stop.
inductive Run : Nat → Nat → List (Bool × Bool) → Nat → Prop
  | stop : Run 0 0 [] 0
  | next {h f a b d obs tail total} (step : Step h f a b d) (seen : flags a b = obs)
      (rest : Run a b tail total) : Run h f (obs :: tail) (d+total)

-- In matching mixed states one side cannot have two held while the other
-- has two free. This excludes the only incompatible internal orientations.
def Compatible (h f i j : Nat) : Prop :=
  (h = 0 ↔ i = 0) ∧ (f = 0 ↔ j = 0) ∧
  (h ≤ 1 ∨ j ≤ 1) ∧ (i ≤ 1 ∨ f ≤ 1)

theorem advance {h f i j a b c e d g : Nat}
    (x : Step h f a b d) (y : Step i j c e g)
    (left : h+f ≤ 3) (right : i+j ≤ 3) (agree : Compatible h f i j)
    (same : flags a b = flags c e) :
    a+b ≤ 3 ∧ c+e ≤ 3 ∧ Compatible a b c e ∧ a+d+i = c+g+h := by
  have free := Bool.eq_iff_iff.mp (congrArg Prod.fst same)
  have held := Bool.eq_iff_iff.mp (congrArg Prod.snd same)
  simp [flags] at free held
  unfold Compatible at *
  cases x <;> cases y <;> omega

theorem compareRuns {h f i j d g : Nat} {s : List (Bool × Bool)}
    (x : Run h f s d) (y : Run i j s g)
    (left : h+f ≤ 3) (right : i+j ≤ 3) (agree : Compatible h f i j) :
    d + i = g + h := by
  induction x generalizing i j g with
  | stop => cases y; rfl
  | next step seen rest ih =>
    cases y with
    | next other observed more =>
      obtain ⟨l,r,a,b⟩ := advance step other left right agree (seen.trans observed.symm)
      have := ih more l r a
      omega

theorem dropCount {n d g : Nat} {s : List (Bool × Bool)}
    (bound : n ≤ 3) (x : Run n 0 s d) (y : Run n 0 s g) : d = g := by
  have := compareRuns x y bound bound (by simp [Compatible])
  omega

-- Every extra pair of steps accounts for one catch and its preceding
-- throw (or a catch that adds a held prop that must leave later).
theorem lengthBalance {h f d : Nat} {s : List (Bool × Bool)} (x : Run h f s d) :
    ∃ c : Nat, s.length = h + d + 2*c := by
  induction x with
  | stop => exact ⟨0, rfl⟩
  | next step _ _ ih =>
    obtain ⟨c, hc⟩ := ih
    simp only [List.length_cons]
    cases step with
    | take => exact ⟨c+1, by omega⟩
    | _ => exact ⟨c, by omega⟩

theorem minAmbiguity {n d g : Nat} {s : List (Bool × Bool)}
    (x : Run n 0 s d) (y : Run n 0 s g) (diff : d ≠ g) :
    4 ≤ n ∧ n+2 ≤ s.length := by
  obtain ⟨a, ha⟩ := lengthBalance x
  obtain ⟨b, hb⟩ := lengthBalance y
  have large : ¬ n ≤ 3 := fun hn => diff (dropCount hn x y)
  omega

def dumps : Nat → List (Bool × Bool)
  | 0 => []
  | n+1 => flags n 0 :: dumps n

theorem dumpAll (n : Nat) : Run n 0 (dumps n) 0 := by
  induction n with
  | zero => exact .stop
  | succ n ih => exact .next (.dump n 0) rfl ih

def witness (r : Nat) :=
  [(true,true), (true,true), (true,true), (false,true)] ++ dumps (r+2)

theorem witnessLength (r : Nat) : (witness r).length = r+4+2 := by
  have size (n : Nat) : (dumps n).length = n := by
    induction n with
    | zero => rfl
    | succ _ ih => simp [dumps, ih]
  simp [witness, size]

theorem ambiguity (r : Nat) :
    Run (r+4) 0 (witness r) 2 ∧ Run (r+4) 0 (witness r) 0 := by
  constructor
  · exact .next (.toss (r+3) 0) rfl (.next (.toss (r+2) 1) rfl (.next (.miss (r+2) 1) rfl
      (.next (.miss (r+2) 0) rfl (dumpAll (r+2)))))
  · exact .next (.toss (r+3) 0) rfl (.next (.dump (r+2) 1) rfl
      (.next (.dump (r+1) 1) (show flags (r+1) 1 = (true,true) by simp [flags])
      (.next (.take (r+1) 0) rfl (dumpAll (r+2)))))

end HoldingTopology.DropZero
