import Juggling.Signs

namespace HoldingTopology.Criteria

variable {E T : Type} {n : Nat}

/-- Evidence can include the object, the time and the history of the apparatus. -/
def read (rule : E → Bool) (x : Fin n → E) : State n := rule ∘ x

def either (p q : E → Bool) (e : E) := p e || q e

def Includes (p q : E → Bool) := ∀ e, p e = true → q e = true

theorem extend (p q : E → Bool) : Includes p (either p q) :=
  fun _ h => by simp [either, h]

theorem sameReadings (p q : E → Bool) (x : Fin n → E) :
    read p x = read q x ↔ ∀ i, p (x i) = q (x i) := funext_iff

/-- A new rule can create mixed time or remove it. Only opposite witnesses matter. -/
theorem broaden (p q : E → Bool) (x : Fin n → E) :
    Mixed (read (either p q) x) ↔
      ((∃ i, p (x i) = true) ∨ ∃ i, q (x i) = true) ∧
      ∃ j, p (x j) = false ∧ q (x j) = false := by
  simp [Mixed, read, either, Bool.or_eq_false_iff, exists_or]

/-- Endpoints suffice even if a single rule must be used for the entire trace. -/
theorem robust (p q : E → Bool) (pq : Includes p q) (x : T → Fin n → E) :
    (∀ r, Includes p r → Includes r q → ∀ t, Mixed (read r (x t))) ↔
    ∀ t, (∃ i, p (x t i) = true) ∧ (∃ j, q (x t j) = false) := by
  constructor
  · intro h t
    exact ⟨(h p (fun _ a => a) pq t).1, (h q pq (fun _ a => a) t).2⟩
  · intro h r pr rq t
    obtain ⟨⟨i, hi⟩, ⟨j, hj⟩⟩ := h t
    refine ⟨⟨i, pr _ hi⟩, ⟨j, ?_⟩⟩
    exact Bool.eq_false_iff.mpr fun hr => Bool.false_ne_true (hj.symm.trans (rq _ hr))

/-- Agreement on the observed trace suffices even for globally different rules. -/
theorem signs (p q : E → Bool) (x : T → Fin n → E)
    (agree : ∀ t i, p (x t i) = q (x t i)) (t : T) :
    sign (List.ofFn (read p (x t))) = sign (List.ofFn (read q (x t))) := by
  rw [(sameReadings p q _).mpr (agree t)]

-- A record of direct grip alone cannot reconstruct a second independent criterion.
theorem noDecoder :
    ¬ ∃ decode : State 2 → Bool × Bool, ∀ x : Fin 2 → Bool × Bool,
      decode (read Prod.fst x) = sign (List.ofFn (read (either Prod.fst Prod.snd) x)) := by
  rintro ⟨decode, h⟩
  have contra : (true, false) = (true, true) :=
    (h (fun _ => (false,false))).symm.trans (h (fun i => (false,i == 0)))
  contradiction

end HoldingTopology.Criteria

namespace HoldingTopology.Criteria

-- Every nested pair of binary rules has three possible joint readings.
inductive Reading where
  | free | extra | grip
  deriving DecidableEq

open Reading

def accepts (broad : Bool) (x : Reading) := x == grip || (broad && x == extra)

def classify (p q : E → Bool) (e : E) : Reading :=
  if p e then grip else if q e then extra else free

theorem nested {E : Type} (p q : E → Bool) (h : Includes p q) (e : E) :
    accepts false (classify p q e) = p e ∧ accepts true (classify p q e) = q e := by
  specialize h e
  unfold classify
  cases hp : p e <;> cases hq : q e <;> first | decide | simp_all

-- Two objects play the same word, with the second advanced by whole beats.
def mixedBeats (w : List Reading) (broad : Bool) (s : Nat) :=
  let a := w.map (accepts broad)
  (a.zipWith (· != ·) (a.drop s ++ a.take s)).count true

def reverses (w : List Reading) :=
  let shifts := List.range w.length
  shifts.any fun s => shifts.any fun t =>
    mixedBeats w false s < mixedBeats w false t &&
    mixedBeats w true t < mixedBeats w true s

def five := [grip, grip, free, extra, free]

theorem reversal : reverses five = true ∧
    (mixedBeats five false 1, mixedBeats five true 1) = (2,4) ∧
    (mixedBeats five false 2, mixedBeats five true 2) = (4,2) := by decide +kernel

set_option maxHeartbeats 8000000 in
private theorem small : ∀ a b c d : Reading,
    reverses [a] = false ∧ reverses [a,b] = false ∧
    reverses [a,b,c] = false ∧ reverses [a,b,c,d] = false := by
  intro a b c d
  cases a <;> cases b <;> cases c <;> cases d <;> decide +kernel

theorem shortest (w : List Reading) (h : reverses w = true) : 5 ≤ w.length := by
  match w with
  | [] => contradiction
  | [a] => rw [(small a a a a).1] at h; contradiction
  | [a,b] => rw [(small a b b b).2.1] at h; contradiction
  | [a,b,c] => rw [(small a b c c).2.2.1] at h; contradiction
  | [a,b,c,d] => rw [(small a b c d).2.2.2] at h; contradiction
  | _::_::_::_::_::_ => simp

end HoldingTopology.Criteria
