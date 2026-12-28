----------------------------- MODULE Choice -----------------------------
EXTENDS Integers
CONSTANT Delay
VARIABLES phase, speed, task, left, right
\* Signed vertical micrometres per second at 3.34 s. A and B have no active roles.
\* Delay is the rest budget in whole microseconds, independent of the stop deadline.
Speeds == {-100000, 0, 87400, 87402, 100000}
Tasks == {"match", "stop", "rest"}
Stop == speed >= 87402
\* Exact ceilings in microseconds on the five listed speeds.
Rest == CASE speed = 0 -> TRUE
          [] speed \in {87400,87402} -> Delay >= 13188
          [] OTHER -> Delay >= 15089
Can == CASE task = "match" -> TRUE
         [] task = "stop" -> Stop
         [] OTHER -> Rest
Init == /\ phase = "release" /\ speed = 0 /\ task = "none"
        /\ left = "empty" /\ right = "C"
Release == /\ phase = "release" /\ phase' = "prepare"
           /\ right' = "empty" /\ UNCHANGED <<left, speed, task>>
Prepare == /\ phase = "prepare" /\ phase' = "cue"
           /\ speed' \in Speeds /\ UNCHANGED <<left, right, task>>
Ask == /\ phase = "cue" /\ phase' = "answer"
       /\ task' \in Tasks /\ UNCHANGED <<left, right, speed>>
Respond == /\ phase = "answer"
           /\ phase' = IF Can THEN "done" ELSE "lost"
           /\ left' = IF Can /\ task = "stop" THEN "C" ELSE "empty"
           /\ UNCHANGED <<right, task, speed>>
Finish == /\ phase \in {"done","lost"} /\ UNCHANGED <<phase,speed,task,left,right>>
Next == Release \/ Prepare \/ Ask \/ Respond \/ Finish
BothEmpty == left = "empty" /\ right = "empty"
Grip == /\ (phase \in {"prepare","cue","answer","lost"} => BothEmpty)
        /\ (left = "C" <=> (phase = "done" /\ task = "stop"))
        /\ (right = "C" <=> phase = "release")
NoCommonChoice == phase = "cue" => ~(Stop /\ Rest)
AllCuesSucceed == phase # "lost"
=============================================================================
