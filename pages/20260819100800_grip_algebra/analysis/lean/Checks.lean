import Lean
import Juggling

open Siteswap

example : ¬ Vanilla [0,0,2,2] := by decide
example : Vanilla [1,3] := by decide

private def doubleRelease : List (Realization.Action 2 Bool) :=
  [⟨0, ⟨0,1,true,false⟩, 2, false⟩, ⟨0, ⟨1,3,false,true⟩, 2, false⟩,
   ⟨1, ⟨1,1,false,true⟩, 2, false⟩, ⟨1, ⟨2,3,true,false⟩, 2, false⟩]

example : Realization.Fits 4 4 doubleRelease := by decide
example : ¬ Realization.replays 4 doubleRelease [1,3] := by decide
example : Realization.replays 2 [⟨(0 : Fin 1), ⟨1,2,true,true⟩, 2, true⟩] [2,0] := by decide

example : Vanilla [3] := by decide
example : Vanilla [5,3,1] := by decide
example : Vanilla [4,4,1] := by decide
example : Vanilla [5,5,5,0,0] := by decide
example : Vanilla [0,2] := by decide
example : ¬ Vanilla [] := by decide
example : ¬ Vanilla [2,1,0] := by decide
example : packets [[2],[2,2]] := by decide
example : packets [[2,5],[5],[5],[],[],[2],[2],[2,2],[2]] := by decide
example : ¬ packets [[5],[5],[5],[],[],[2],[2,2]] := by decide

open HoldingTopology

open Realization in
example : contactOrder 3 4 0 1 (cascade 0) = contactOrder 3 8 0 6 (cascade 0) :=
  sameContactOrder _ (by decide) (by decide) (by decide) (by decide) _

open Realization in
example : (contactOrder 3 4 0 2 (cascade 0)).map weight = [0,1,0,1,0,1] ∧
    (contactOrder 3 4 1 0 (cascade 0)).map weight = [1,1,1] ∧
    (contactOrder 3 4 1 2 (cascade 0)).map weight = [1,2,1,2,1,2] := by decide

example : Mixed (fun i : Fin 2 => i.val == 0) := by rw [mixedInterior]; decide
example : ¬ Interior 4 1 1 := by decide
example : Interior 5 1 3 := by decide
example : ¬ Interior 5 1 4 := by decide

example : (enumerate 2 2).length = 9 := by decide
example : (enumerate 3 1).length = 8 := by decide
example : enumerate 0 3 = [] := by decide
example : Step [0,1,2] [3] [0,1,2] := by decide
example : ¬ Step [0,1,2] [1] [0,1,2] := by decide
example : Step [0,0,1] [2,2] [0,1,1] := by decide
example : Run [0,1,2] [[5],[3],[1]] [0,1,2] := by
  apply Run.beat (next := [0,1,4]) (by decide)
  apply Run.beat (next := [0,2,3]) (by decide)
  exact .beat (by decide) (.empty _)

-- Synchronous (4,4) and crossing (4x,4x) use a two-beat clock.
example : Valid 2 ([⟨0,4,false,false⟩, ⟨0,4,true,true⟩] : List (Throw Bool)) := by decide
example : Valid 2 ([⟨0,4,false,true⟩, ⟨0,4,true,false⟩] : List (Throw Bool)) := by decide
example : ¬ Valid 2 ([⟨0,4,false,true⟩, ⟨0,4,true,true⟩] : List (Throw Bool)) := by decide

-- (2x,2x) returns each prop to its starting hand after four beats.
private def crossingTwos (hold : Bool) : List (Realization.Action 2 Bool) :=
  [⟨0, ⟨0,2,false,true⟩, 2, hold⟩, ⟨1, ⟨0,2,true,false⟩, 2, hold⟩,
   ⟨0, ⟨2,2,true,false⟩, 2, hold⟩, ⟨1, ⟨2,2,false,true⟩, 2, hold⟩]

example : Realization.Fits 4 4 (crossingTwos false) := by decide
example : ¬ Realization.Fits 4 4 (crossingTwos true) := by decide
example : [0,5,6,7,8].map (fun t => weight (Realization.held 4 4 (crossingTwos false) t)) =
    [0,0,2,2,0] := by decide

example : Connected 5 1 := connectedThreshold.mpr (by decide)
example : ¬ Connected 4 1 := by rw [connectedThreshold]; decide
example : ¬ Connected 2 0 := by rw [connectedThreshold]; decide
example : ¬ FaceSize 5 1 2 := noSquare 1
example : Timing.pair 10 4 5 = ⟨2,8,0⟩ := by decide
example : Timing.cascade 4 2 = ⟨4,4,0⟩ := by decide
example : Timing.cascade 4 6 = ⟨0,8,0⟩ := by decide
example : FirstHit 5 2 (fun i => [0,30,35,35,30,0][i]?.getD 0) := by
  refine ⟨by decide, rfl, rfl, ?_⟩
  intro q pos lt
  have casesQ : q = 1 ∨ q = 2 ∨ q = 3 ∨ q = 4 := by omega
  rcases casesQ with rfl | rfl | rfl | rfl <;> decide

example : ¬ ∃ p, Questions.Feasible 5 1 p 4 := by rw [Five.optimalDeadline]; decide
example : ∃ p, Questions.Feasible 5 1 p 5 := (Five.optimalDeadline 5).mpr (by decide)
example : ¬ Questions.Feasible 7 2 70 6 := fun h => by have := Questions.coverageDeadline h; omega

open Realization in
private def oneTwoThree (d : Nat) : List (Action 2 Nat) :=
  [⟨0, ⟨0,1,0,1⟩, 2, false⟩, ⟨0, ⟨1,2,1,1⟩, 0, true⟩, ⟨1, ⟨2,3,0,1⟩, d, false⟩,
   ⟨0, ⟨3,1,1,0⟩, 2, false⟩, ⟨0, ⟨4,2,0,0⟩, 0, true⟩, ⟨1, ⟨5,3,1,0⟩, d, false⟩]

open Realization in
example : [3,4,5,6,7].all (fun d => decide (Fits 6 4 (oneTwoThree d)) &&
    replays 6 (oneTwoThree d) [1,2,3]) = true := by decide

open Realization in
example : ([3,4,5,6,7].map fun d =>
    Questions.changes ((List.range 24).map (held 6 4 (oneTwoThree d)))) = [8,8,8,6,8] := by
  decide +kernel

#print axioms Siteswap.reversedPair
#print axioms Siteswap.doubleCatchAt
#print axioms HoldingTopology.Tour.deadlineBound
#print axioms HoldingTopology.Five.optimalDeadline
#print axioms HoldingTopology.connectedThreshold
#print axioms Siteswap.average
#print axioms Siteswap.exchangeAt
#print axioms Siteswap.noExchangeBound

open Lean in
run_cmd do
  let env ← getEnv
  let mut checked := 0
  for (name, info) in env.constants.toList do
    let some idx := env.getModuleIdxFor? name | continue
    unless (`Juggling).isPrefixOf env.header.moduleNames[idx.toNat]! do continue
    if let .axiomInfo _ := info then
      if [`Siteswap, `HoldingTopology, `Realization, `Timing, `Continuation, `Questions].any (·.isPrefixOf name) then
        throwError "Unexpected axiom {name}"
    unless info.isTheorem do continue
    for ax in ← collectAxioms name do
      unless [`propext, `Classical.choice, `Quot.sound].contains ax do
        throwError "{name} relies on {ax}"
    checked := checked + 1
  if checked == 0 then throwError "No imported proofs found"
  logInfo m!"Checked axiom dependencies of {checked} imported theorem declarations"

#check HoldingTopology.Tour.sameDeadline
#check HoldingTopology.Seven.fullCover
#check HoldingTopology.Seven.rapidCover
#print axioms Timing.ShortFlight.catchBoundary
#print axioms Timing.ShortFlight.releaseBoundary
#check Timing.ShortFlight.independent
#check HoldingTopology.Nine.optimum
#check HoldingTopology.Reconstruction.identifies_iff
#check HoldingTopology.Reconstruction.erase_iff
#check HoldingTopology.Reconstruction.corrects
#check HoldingTopology.Reconstruction.split_iff
#check HoldingTopology.Reconstruction.window_bound

#check solvedReturnTime
#check Excursion.uniqueProfile
#check MatchedRhythms.peaks
#check Switching.fixedDwell
#check Realization.recordedFlight
#print axioms solvedReturnTime
#print axioms Excursion.uniqueProfile
#print axioms Switching.invariant
#print axioms Realization.recordedFlight
#print axioms MatchedRhythms.short
#print axioms MatchedRhythms.pairs
#print axioms MatchedRhythms.peaks
#print axioms MatchedRhythms.costs
#print axioms Switching.maximumGap
#print axioms Siteswap.closedQueueCharacterization
#print axioms Siteswap.uniqueClosedQueue
#print axioms Siteswap.affineCriterion
#print axioms Siteswap.uniqueMultiplier
#print axioms Hybrid.noTriple
#print axioms Hybrid.tradeCriterion
#print axioms Hybrid.saturatedLinear

#print axioms HoldingTopology.signWeight
#print axioms HoldingTopology.signMixed
#print axioms HoldingTopology.threePairs
#print axioms HoldingTopology.mixedDuration
#print axioms HoldingTopology.cyclicBalance
#print axioms Realization.fivesSeparate
#print axioms Realization.doublesSeparate
#print axioms HoldingTopology.pairCount
#print axioms HoldingTopology.pairRange
#print axioms HoldingTopology.unseenOverlap
#print axioms HoldingTopology.checkBudget
#print axioms HoldingTopology.threePoi

#check Siteswap.twoHeightCriterion
#print axioms Siteswap.twoHeightScale
#print axioms HoldingTopology.decodeReadings
#print axioms HoldingTopology.neighboursFromReadings
#print axioms HoldingTopology.shortSeparation
#print axioms HoldingTopology.longSeparation
#print axioms HoldingTopology.thirdSeparation
#print axioms HoldingTopology.Separation.upper12
#print axioms HoldingTopology.Separation.upper26

#print axioms HoldingTopology.Sampling.exactIffBalanced

#print axioms HoldingTopology.Assemblies.preservesIffCovers
#print axioms HoldingTopology.Assemblies.quarter
#print axioms HoldingTopology.Assemblies.sharp
#print axioms HoldingTopology.Opportunities.decode
#print axioms HoldingTopology.Opportunities.sameEvent
#print axioms HoldingTopology.Opportunities.advantage
#print axioms HoldingTopology.Opportunities.rescue
#print axioms HoldingTopology.Opportunities.rotatingWitness
#print axioms HoldingTopology.DwellWindows.readRelease
#print axioms HoldingTopology.DwellWindows.sameWindows
#print axioms HoldingTopology.DwellWindows.evenDifference
#print axioms HoldingTopology.DwellWindows.anchored
#print axioms HoldingTopology.DwellWindows.oddPeriod
#print axioms HoldingTopology.DwellWindows.hiddenHand
#print axioms HoldingTopology.DwellWindows.lesson
#print axioms HoldingTopology.DwellWindows.packetSplit
#print axioms HoldingTopology.DwellWindows.longerWindow
#print axioms HoldingTopology.DwellWindows.packetInterval
#print axioms HoldingTopology.DwellWindows.separateIntervals
#print axioms HoldingTopology.Observer.menu
#print axioms HoldingTopology.Observer.horizon
#print axioms HoldingTopology.Observer.decode
#print axioms HoldingTopology.Observer.exchange
#print axioms HoldingTopology.Observer.endpoints

open HoldingTopology.Coordination in
example : (5 * total margin [(1,1),(3,3)] ≤ total (exposure 2) [(1,1),(3,3)]) ∧
    total (exposure 2) [(1,1),(3,3)] = 20 := by decide
open HoldingTopology.Coordination in
example : 3 * total margin [(1,2),(2,1)] < total (exposure 1) [(1,2),(2,1)] := by decide
#print axioms HoldingTopology.Coordination.edit
#print axioms HoldingTopology.Coordination.robustMixed
#print axioms HoldingTopology.Coordination.pooled
#print axioms HoldingTopology.Coordination.handBudget
#print axioms HoldingTopology.Coordination.runBudget

example : Vanilla [6,6,1,1,1] := by decide
example : Vanilla [11,1,1,1,1] := by decide
example : ¬ Vanilla [2,4,3] := by decide
#print axioms HoldingTopology.CatchAge.accounting
#print axioms HoldingTopology.CatchAge.closed
#print axioms HoldingTopology.CatchAge.recover

open HoldingTopology.Criteria in
example : ¬ Mixed (read (fun e => e.1) (fun _ : Fin 2 => (false, true))) := by
  rw [mixedInterior]; decide
open HoldingTopology.Criteria in
example : Mixed (read (either Prod.fst Prod.snd)
    (fun i : Fin 2 => (false, i == 0))) := by rw [mixedInterior]; decide
open HoldingTopology.Criteria in
example : ¬ Mixed (read (either Prod.fst Prod.snd)
    (fun i : Fin 2 => (i == 0, i == 1))) := by rw [mixedInterior]; decide

open HoldingTopology.FlightInverse in
example : (choices [[1,1],[1,1]]).length = 4 ∧
    (choices [[1,1,1],[1,1,1]]).length = 0 ∧
    (choices [[2,1,1],[0,1,1]]).length = 1 := by decide
#print axioms HoldingTopology.FlightInverse.completionCount
#print axioms HoldingTopology.FlightInverse.commonShifts
#print axioms HoldingTopology.FlightInverse.oneProbe
#print axioms HoldingTopology.FlightInverse.emptyCount

open HoldingTopology.FlightInverse in
example : (flight 3 [1,1] 0 false, flight 3 [1,1] 0 true) = (5,3) ∧
          (flight 3 [1] 0 false, flight 3 [1] 0 true) = (4,4) := by decide
#print axioms HoldingTopology.FlightInverse.twoDistances
#print axioms HoldingTopology.FlightInverse.equalFillings

#print axioms HoldingTopology.OpeningClock.localRule
#print axioms HoldingTopology.OpeningClock.guaranteed
#print axioms HoldingTopology.PhaseBand.independent
#print axioms HoldingTopology.PhaseBand.firstSurplus
#print axioms HoldingTopology.Deadlines.finitePeriod
#print axioms HoldingTopology.Deadlines.deficit
#print axioms HoldingTopology.Deadlines.online
#print axioms HoldingTopology.TradeBound.obstruction

open HoldingTopology.DropZero in
example : witness 0 = [(true,true), (true,true), (true,true),
    (false,true), (false,true), (false,false)] := by decide
#print axioms HoldingTopology.DropZero.countsSign
#print axioms HoldingTopology.DropZero.dropZero
#print axioms HoldingTopology.DropZero.zeroEntry
#print axioms HoldingTopology.DropZero.dropCount
#print axioms HoldingTopology.DropZero.minAmbiguity
#print axioms HoldingTopology.DropZero.ambiguity
#print axioms HoldingTopology.DropZero.witnessLength
#print axioms HoldingTopology.DropZero.reverseSmall
#print axioms HoldingTopology.DropZero.parityMiss
#print axioms HoldingTopology.DropZero.spreadBound
#print axioms HoldingTopology.DropZero.sizedBound
#print axioms HoldingTopology.DropZero.visibleDump

section
open HoldingTopology.RescueClock
private def allLive : Pool := fun _ => true
example : saves [[0,1],[1,2],[0]] allLive = 3 := by decide
example : saves [[1,2],[0]] (without allLive 0) = 1 := by decide
example : saves [[1,2],[0]] (without allLive 1) = 2 := by decide
example : saves [[0,1]] allLive = 1 := by decide
end
#print axioms HoldingTopology.RescueClock.waitCost
#print axioms HoldingTopology.RescueClock.catchCost
#print axioms HoldingTopology.RescueClock.harmful
#print axioms HoldingTopology.RescueClock.lossBalance

section
open HoldingTopology.RecoveryPhase
example : ready 31 30 1 = 31 := by decide
example : ready 31 31 1 = 32 := by decide
example : ready 31 32 30 = 961 := by decide
end
#print axioms HoldingTopology.RecoveryPhase.beforeReturn
#print axioms HoldingTopology.RecoveryPhase.noRepeat
#print axioms HoldingTopology.RecoveryPhase.restart
#print axioms HoldingTopology.RecoveryPhase.bound
#print axioms HoldingTopology.RecoveryPhase.peak

section
open HoldingTopology.RestartClock
example : (run 2 [true, true, true] 0 0).2 = 2 := by decide
example : (run 2 [true, true, true] 1 0).2 = 1 := by decide
example : clock 3 (blocks 3 2) 2 = 0 := by decide
end
#print axioms HoldingTopology.RestartClock.oneCatch
#print axioms HoldingTopology.RestartClock.projection
#print axioms HoldingTopology.RestartClock.pause
#print axioms HoldingTopology.RestartClock.turn
#print axioms HoldingTopology.RestartClock.slow

#print axioms HoldingTopology.ContactRhythm.floorWindow
#print axioms HoldingTopology.ContactRhythm.necessary
#print axioms HoldingTopology.ContactRhythm.spaceBands
#print axioms HoldingTopology.ContactRhythm.markBands
#print axioms HoldingTopology.ContactRhythm.duty
#print axioms HoldingTopology.ContactRhythm.fourGaps

#print axioms HoldingTopology.RestCost.cycleBound
#print axioms HoldingTopology.RestCost.roundDown
#print axioms HoldingTopology.RestCost.phaseFive
#print axioms HoldingTopology.RestCost.oddCapacity

#print axioms Continuation.prefixLoss
#print axioms Continuation.observation
#print axioms Continuation.compose
#print axioms Continuation.hiddenLoss
#print axioms Continuation.passive
