import Juggling
open Siteswap

private def decimal : Nat → List (List Nat)
  | 0 => [[]]
  | n+1 => (List.range 6).flatMap fun h => (decimal n).map (h :: ·)

def main : IO Unit := do
  for p in [1,2,3,4,5,6] do
    for word in decimal p do
      if decide (Vanilla word) then
        IO.println (String.join (word.map toString) ++ " " ++ toString (objects p (encode word)))
