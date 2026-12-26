import Juggling.Retention

namespace HoldingTopology.PhaseBand
open Classical

variable {n : Nat}

def InBand (k : Nat) (x : State n) := k ≤ weight x ∧ weight x + k ≤ n

theorem weight_mono (x y : State n) (h : ∀ i, x i = true → y i = true) :
    weight x ≤ weight y := by
  induction n with
  | zero => simp [weight]
  | succ n ih =>
    have tail := ih (fun i => x i.succ) (fun i => y i.succ) (fun i => h i.succ)
    simp only [weight, List.ofFn_succ, List.count_cons] at *
    specialize h 0
    cases hx : x 0 <;> cases hy : y 0 <;> simp [hx, hy] at * <;> omega

-- At a given time each label has its own nonempty type of admissible offsets.
variable {Offset : Fin n → Type} (bits : (i : Fin n) → Offset i → Bool)

noncomputable def persistent : State n := fun i => decide (∀ s, bits i s = true)

noncomputable def possible : State n := fun i => decide (∃ s, bits i s = true)

theorem endpoints (avail : ∀ i, Nonempty (Offset i)) :
    (∃ pick : ∀ i, Offset i, (fun i => bits i (pick i)) = persistent bits) ∧
    (∃ pick : ∀ i, Offset i, (fun i => bits i (pick i)) = possible bits) := by
  classical
  have realize (x : State n) (h : ∀ i, ∃ s, bits i s = x i) :
      ∃ pick : ∀ i, Offset i, (fun i => bits i (pick i)) = x :=
    ⟨fun i => choose (h i), funext fun i => choose_spec (h i)⟩
  constructor
  · apply realize
    intro i
    by_cases h : ∀ s, bits i s = true
    · exact ⟨choice (avail i), by simp [persistent, h]⟩
    · obtain ⟨s,hs⟩ := not_forall.mp h
      exact ⟨s, by simp [persistent, h, Bool.eq_false_iff.mpr hs]⟩
  · apply realize
    intro i
    by_cases h : ∃ s, bits i s = true
    · obtain ⟨s,hs⟩ := h
      exact ⟨s, by simp [possible, hs, show ∃ s, bits i s = true from ⟨s,hs⟩]⟩
    · exact ⟨choice (avail i), by simp [possible, h, not_exists.mp h]⟩

theorem independent (avail : ∀ i, Nonempty (Offset i)) (k : Nat) :
    (∀ pick : ∀ i, Offset i, InBand k (fun i => bits i (pick i))) ↔
      k ≤ weight (persistent bits) ∧ weight (possible bits) + k ≤ n := by
  constructor
  · intro h
    obtain ⟨⟨a,ha⟩,⟨b,hb⟩⟩ := endpoints bits avail
    rw [← ha, ← hb]
    exact ⟨(h a).1, (h b).2⟩
  · rintro ⟨lo,hi⟩ pick
    refine ⟨Nat.le_trans lo (weight_mono _ _ ?_), Nat.le_trans (Nat.add_le_add_right
      (weight_mono _ _ ?_) k) hi⟩
    · intro i h
      exact (of_decide_eq_true h) (pick i)
    · intro i h
      exact decide_eq_true (Exists.intro (pick i) h)

-- For isolated events, after removing identical same-label terms from both
-- histograms, each remaining subtracted span strictly exceeds the minimum.
theorem firstSurplus (same marked extra : List Nat) (d : Nat)
    (hit : d ∈ marked) (least : ∀ t ∈ marked, d ≤ t)
    (longer : ∀ t ∈ extra, d < t) (t : Nat) (ht : t ≤ d) :
    (same ++ extra).count t < (same ++ marked).count t ↔ t = d := by
  have ne : t ∉ extra := fun h => Nat.not_lt_of_ge ht (longer t h)
  rw [List.count_append, List.count_append, List.count_eq_zero_of_not_mem ne,
      Nat.add_lt_add_iff_left, List.count_pos_iff]
  exact ⟨fun h => Nat.le_antisymm ht (least t h), fun h => h.symm ▸ hit⟩

end HoldingTopology.PhaseBand
