import Lean
import Juggling

open Lean Siteswap Realization HoldingTopology

structure Sample where
  period : Nat
  count : Nat
  ticks : Nat
  dwell : Nat
  rows : List (List Nat)
  word : Option (List Nat) := none
  deriving FromJson

private def action (s : Sample) (row : List Nat) : Except String (Action s.count Nat) := do
  let [i, t, height, fromLane, toLane, hold] := row | throw "six fields required"
  if h : i < s.count then
    if hold > 1 then throw "invalid hold flag"
    return ⟨⟨i, h⟩, ⟨t, height, fromLane, toLane⟩, s.dwell, hold == 1⟩
  else throw "prop outside domain"

private def check (s : Sample) : Except String Json := do
  let xs ← s.rows.mapM (action s)
  let valid := decide (Fits s.period s.ticks xs)
  let count := objects s.period (xs.map Action.toss)
  if !valid then return Json.null
  let trace := (List.range (s.period * s.ticks + 1)).map fun t =>
    List.ofFn (held s.period s.ticks xs t)
  if let some w := s.word then
    return Json.arr #[toJson count, toJson trace, toJson (replays s.period xs w)]
  return toJson (count, trace)

private def words (alphabet : List Nat) : Nat → List (List Nat)
  | 0 => [[]]
  | p+1 => alphabet.flatMap fun h => (words alphabet p).map (h :: ·)

private def reference : Json :=
  let cases := ([1,2,3,4].flatMap (words (List.range 6))).map fun w =>
    (w, if decide (Vanilla w) then some (objects w.length (encode w)) else none)
  let states := ((List.range 9).flatMap vectors).map fun bits => (bits, sign bits)
  let pairs := [false, true].flatMap fun left =>
    [false, true].map fun right =>
      let ts : List (Throw Bool) := [⟨0,2,false,left⟩, ⟨0,2,true,!right⟩]
      let pairText := "(2" ++ (if left then "x" else "") ++ ",2" ++ (if right then "x" else "") ++ ")"
      (pairText, if decide (Valid 2 ts) then some (objects 2 ts) else none)
  Json.mkObj [("cases", toJson cases), ("states", toJson states), ("pairs", toJson pairs)]

def main (args : List String) : IO Unit := do
  if args == ["longer"] then
    let candidates := [5,6].flatMap (words [0,2,3,4,5])
    let valid := candidates.filter fun w => w.any (· > 0) && decide (Vanilla w)
    IO.println (toJson valid).compress
  else if args == ["reference"] then
    IO.println reference.compress
  else
    let input ← IO.getStdin
    repeat
      let line ← input.getLine
      if line.isEmpty then break
      match Json.parse line >>= fromJson? >>= check with
      | .error msg => throw (IO.userError msg)
      | .ok result => IO.println result.compress
