import Juggling.Returns

namespace HoldingTopology

variable {n : Nat}

-- A face fixes the unchanged coordinates. The others can switch independently.
def FaceSize (n s dim : Nat) :=
  ∃ q r c : Nat, r ≤ q ∧ q+c ≤ n ∧ r+c = dim ∧
    ∀ x y, x ≤ r → y ≤ c → Interior n s (q-x+y)

theorem faceDimension (n s dim : Nat) : FaceSize n s dim ↔ dim + 2*s+2 ≤ n := by
  constructor
  · rintro ⟨q, r, c, held, free, size, safe⟩
    have := (packetMargin n s q r c held free).mp safe
    omega
  · intro enough
    refine ⟨s+1, 0, dim, by omega, by omega, by omega, ?_⟩
    exact (packetMargin _ _ _ _ _ (by omega) (by omega)).mpr (by omega)

theorem noSquare (s : Nat) : ¬ FaceSize (2*s+3) s 2 := by
  rw [faceDimension]
  omega

def block (a : State n) (mask : State n) : State n :=
  fun i => if mask i then !a i else a i

theorem twoSensitiveBlocks (a : State n) (mix : Mixed a) :
    ∃ u v : State n, (∃ i, u i = true) ∧ (∃ j, v j = true) ∧
      (∀ i, u i = true → v i = false) ∧
      ¬ Mixed (block a u) ∧ ¬ Mixed (block a v) := by
  obtain ⟨held, ⟨j, free⟩⟩ := mix
  refine ⟨a, fun i => !a i, held, ⟨j, by simp [free]⟩, ?_, ?_, ?_⟩
  · intro i hi
    simp [hi]
  · rintro ⟨⟨i, hi⟩, _⟩
    cases e : a i <;> simp [block, e] at hi
  · rintro ⟨_, ⟨i, hi⟩⟩
    cases e : a i <;> simp [block, e] at hi

theorem insensitiveSingle (a : State n) (h : Inside 1 a) (i : Fin n) : Mixed (flip a i) :=
  (bufferIff 1 a).mpr h _ 1 (.step i trivial (.stay trivial)) (by decide)

end HoldingTopology

namespace Continuation

variable {X Y : Type}

def Viable (step : X → X → Prop) (safe : X → Prop) : Nat → X → Prop
  | 0, x => safe x
  | k+1, x => safe x ∧ ∃ y, step x y ∧ Viable step safe k y

def Reaches (step : X → X → Prop) (safe goal : X → Prop) : Nat → X → Prop
  | 0, x => safe x ∧ goal x
  | k+1, x => safe x ∧ ∃ y, step x y ∧ Reaches step safe goal k y

theorem recoveryViable {step : X → X → Prop} {safe goal : X → Prop} {x k}
    (h : Reaches step safe goal k x) : Viable step safe k x := by
  induction k generalizing x with
  | zero => exact h.1
  | succ k ih =>
    obtain ⟨ok, y, move, reach⟩ := h
    exact ⟨ok, y, move, ih reach⟩

theorem shorterHorizon {step : X → X → Prop} {safe : X → Prop} {k x}
    (h : Viable step safe (k+1) x) : Viable step safe k x := by
  induction k generalizing x with
  | zero => exact h.1
  | succ k ih =>
    obtain ⟨ok, y, move, rest⟩ := h
    exact ⟨ok, y, move, ih rest⟩

theorem indistinguishable (observe : X → Y) (possible : X → Prop)
    (x y : X) (same : observe x = observe y) (yes : possible x) (no : ¬ possible y) :
    ¬ ∃ test : Y → Prop, ∀ z, test (observe z) ↔ possible z := by
  rintro ⟨test, correct⟩
  have decision := (correct x).mpr yes
  rw [same] at decision
  exact no ((correct y).mp decision)

end Continuation
