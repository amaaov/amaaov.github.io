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

end HoldingTopology.Reconstruction
