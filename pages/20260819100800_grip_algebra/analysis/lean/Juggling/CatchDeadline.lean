import Juggling.Continuation

namespace Continuation

variable {State History View : Type}

/-- An admissible complete history extends the observed prefix and meets the goal. -/
def possible (extendsTo : State → History → Prop) (goal : History → Prop) (p : State) :=
  ∃ h, extendsTo p h ∧ goal h

theorem prefixLoss {e : State → History → Prop} {p q : State}
    (later : ∀ h, e q h → e p h) (g : History → Prop) :
    ¬possible e g p → ¬possible e g q := by
  rintro lost ⟨h, ext, hit⟩
  exact lost ⟨h, later h ext, hit⟩

theorem observation (see : State → View) (can : State → Prop) :
    (∃ decideFrom : View → Prop, ∀ p, decideFrom (see p) ↔ can p) ↔
    (∀ p q, see p = see q → (can p ↔ can q)) := by
  constructor
  · rintro ⟨d, hd⟩ p q same
    rw [← hd p, ← hd q, same]
  · intro agrees
    refine ⟨fun v => ∃ p, see p = v ∧ can p, fun q => ⟨?_, fun h => ⟨q, rfl, h⟩⟩⟩
    rintro ⟨p, same, hit⟩
    exact (agrees p q same).mp hit

/-- Composition retains the same intermediate state for the two events. -/
theorem compose (a b : State → State → Prop) (g : State → Prop) (x : State) :
    possible (fun p r => ∃ q, a p q ∧ b q r) g x ↔ possible a (possible b g) x := by
  constructor
  · rintro ⟨r, ⟨q, h, k⟩, hit⟩
    exact ⟨q, h, r, k, hit⟩
  · rintro ⟨q, h, r, k, hit⟩
    exact ⟨r, ⟨q, h, k⟩, hit⟩

/-- At the same observation, a feasible prefix and an infeasible one
    rule out an observation-only test of the requested continuation. -/
theorem hiddenLoss (see : State → View) (e : State → History → Prop)
    (g : History → Prop) {p q : State} (same : see p = see q)
    (hit : possible e g p) (miss : ¬possible e g q) :
    ¬ ∃ d : View → Prop, ∀ x, d (see x) ↔ possible e g x :=
  indistinguishable see (possible e g) p q same hit miss

/-- Adding a passive independent holder preserves feasibility exactly. -/
theorem passive (e : State → History → Prop) (g : History → Prop) (p : State) (v : View) :
    possible (fun x h => e x.1 h.1 ∧ h.2 = x.2)
      (fun h : History × View => g h.1) (p,v) ↔ possible e g p := by
  constructor
  · rintro ⟨⟨h,_⟩, ⟨ext,_⟩, hit⟩
    exact ⟨h, ext, hit⟩
  · rintro ⟨h, ext, hit⟩
    exact ⟨(h,v), ⟨ext, rfl⟩, hit⟩

end Continuation
