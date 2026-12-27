import Juggling.RestartClock

open HoldingTopology.RestartClock

-- State immediately before tick t. The two runs share 30 open ticks
-- followed by one gap, and begin with 0 and 29 recovery ticks left.
private def beforeTick (t : Nat) : Nat × Nat :=
  let word := (blocks 30 29).take t
  (clock 30 word 0, clock 30 word 29)

example : beforeTick 868 = (0, 1) := by native_decide
example : beforeTick 869 = (29, 0) := by native_decide
example : beforeTick 870 = (28, 29) := by native_decide
example : beforeTick 898 = (0, 1) := by native_decide
example : beforeTick 899 = (0, 0) := by native_decide

-- The final block contains just one catch per run, at offsets 0 and 1.
example : run 30 (blocks 30 1) 0 0 = (0, 1) ∧
          run 30 (blocks 30 1) 1 0 = (0, 1) := by native_decide
