import Std

namespace HoldingTopology.Reconstruction

-- The order of traces within a record is immaterial. A sublist of the
-- target represents an observation in the target's own enumeration.
structure Record (Trace : Type) where
  traces : List Trace
  distinct : traces.Nodup

variable {Trace : Type}

def Same (a b : Record Trace) := ∀ t, t ∈ a.traces ↔ t ∈ b.traces

def Identifies (family : List (Record Trace)) (k : Nat) :=
  ∀ a ∈ family, ∀ b ∈ family, ∀ observation : List Trace,
    observation.Sublist a.traces → observation.length = k →
    observation ⊆ b.traces → Same a b

variable [DecidableEq Trace]

def shared (a b : Record Trace) := a.traces.filter fun t => decide (t ∈ b.traces)

theorem identifies_iff (family : List (Record Trace)) (k : Nat) :
    Identifies family k ↔
      ∀ a ∈ family, ∀ b ∈ family, ¬ Same a b → (shared a b).length < k := by
  constructor
  · intro determines a ha b hb different
    apply Nat.lt_of_not_ge
    intro enough
    apply different
    refine determines a ha b hb ((shared a b).take k)
      ((List.take_sublist _ _).trans List.filter_sublist)
      (List.length_take_of_le enough) ?_
    intro t ht
    exact of_decide_eq_true (List.mem_filter.mp (List.mem_of_mem_take ht)).2
  · intro bound a ha b hb obs sub size fits
    apply Classical.byContradiction
    intro different
    have small := bound a ha b hb different
    have le := (sub.filter (fun t => decide (t ∈ b.traces))).length_le
    rw [List.filter_eq_self.mpr (fun _ h => decide_eq_true (fits h)), size] at le
    exact Nat.not_le_of_lt small le

-- Count erased slots on the same clock, including negative observations.
theorem erase_iff {α : Type} [DecidableEq α] (a b : Nat → α)
    (clock : List Nat) (budget : Nat) :
    (∃ hide : Nat → Bool, (clock.filter hide).length ≤ budget ∧
      ∀ i ∈ clock, hide i = false → a i = b i) ↔
    (clock.filter fun i => decide (a i ≠ b i)).length ≤ budget := by
  constructor
  · rintro ⟨hide, cost, agree⟩
    suffices h : (clock.filter fun i => decide (a i ≠ b i)).length ≤
        (clock.filter hide).length from Nat.le_trans h cost
    clear cost
    induction clock with
    | nil => exact Nat.le_refl _
    | cons i rest ih =>
      have tail := ih (fun j hj => agree j (List.mem_cons_of_mem _ hj))
      have head := agree i (by simp)
      cases e : hide i <;> by_cases eq : a i = b i <;>
        simp [List.filter_cons, e, eq] at head tail ⊢ <;> omega
  · intro cost
    exact ⟨fun i => decide (a i ≠ b i), cost, fun i _ h => by simpa using h⟩


variable {α : Type} [DecidableEq α]

def distance (clock : List Nat) (a b : Nat → α) : Nat :=
  (clock.filter fun i => decide (a i ≠ b i)).length

def mistakes (clock : List Nat) (read : Nat → Option α) (a : Nat → α) : Nat :=
  (clock.filter fun i => (read i).isSome && decide (read i ≠ some (a i))).length

def gaps (clock : List Nat) (read : Nat → Option α) : Nat :=
  (clock.filter fun i => (read i).isNone).length

theorem distance_budget (clock : List Nat) (read : Nat → Option α) (a b : Nat → α) :
    distance clock a b ≤ mistakes clock read a + mistakes clock read b + gaps clock read := by
  induction clock with
  | nil => simp [distance, mistakes, gaps]
  | cons i rest ih =>
    unfold distance mistakes gaps at *
    cases h : read i with
    | none =>
      by_cases eq : a i = b i <;> simp [List.filter_cons, h, eq] at ih ⊢ <;> omega
    | some x =>
      by_cases ha : x = a i <;> by_cases hb : x = b i <;> by_cases eq : a i = b i <;>
        simp [List.filter_cons, h, ha, hb, eq] at ih ⊢ <;> try omega
      simp [Ne.symm eq]
      omega

theorem corrects {clock : List Nat} {read : Nat → Option α} {a b : Nat → α} {e s : Nat}
    (separated : 2 * e + s < distance clock a b) (missing : gaps clock read ≤ s)
    (fits : mistakes clock read a ≤ e) : e < mistakes clock read b := by
  have := distance_budget clock read a b
  omega

-- Independent sides of a marked interruption, with a compatible reference on each.
omit [DecidableEq α] in
theorem split_iff {β : Type} (before : α → Prop) (after : β → Prop)
    (a : α) (b : β) (ha : before a) (hb : after b) :
    (∀ x y, before x → after y → x = a ∧ y = b) ↔
      (∀ x, before x → x = a) ∧ (∀ y, after y → y = b) := by
  constructor
  · intro h
    exact ⟨fun x hx => (h x b hx hb).1, fun y hy => (h a y ha hy).2⟩
  · rintro ⟨left, right⟩ x y hx hy
    exact ⟨left x hx, right y hy⟩


private theorem window_add (a b : Nat → α) (start m n : Nat) :
    distance (List.range' start (m + n)) a b =
    distance (List.range' start m) a b + distance (List.range' (start + m) n) a b := by
  rw [← List.range'_append_1]
  simp only [distance, List.filter_append, List.length_append]

-- The hypotheses must hold at every phase, with the same assignment of names.
theorem window_bound (a b : Nat → α)
    (ten : ∀ i, 1 ≤ distance (List.range' i 10) a b)
    (twelve : ∀ i, 2 ≤ distance (List.range' i 12) a b)
    (eighteen : ∀ i, 3 ≤ distance (List.range' i 18) a b)
    (start length : Nat) (enough : 10 ≤ length) :
    length / 6 ≤ distance (List.range' start length) a b := by
  induction length using Nat.strongRecOn generalizing start with
  | ind n ih =>
    have extend : ∀ m ≤ n, distance (List.range' start m) a b ≤
        distance (List.range' start n) a b := by
      intro m hm
      have add := window_add a b start m (n - m)
      rw [Nat.add_sub_of_le hm] at add
      omega
    by_cases large : 22 ≤ n
    · have tail := ih (n - 12) (by omega) (start + 12) (by omega)
      have add := window_add a b start 12 (n - 12)
      rw [Nat.add_sub_of_le (by omega : 12 ≤ n)] at add
      have := twelve start
      omega
    by_cases medium : 18 ≤ n
    · have := Nat.le_trans (eighteen start) (extend 18 medium)
      omega
    by_cases small : 12 ≤ n
    · have := Nat.le_trans (twelve start) (extend 12 small)
      omega
    have := Nat.le_trans (ten start) (extend 10 enough)
    omega

end HoldingTopology.Reconstruction
