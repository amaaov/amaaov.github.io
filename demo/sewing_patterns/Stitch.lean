import Std

namespace Stitch

inductive Mode where
  | normal | multiply | screen | difference | lighten | darken | add | stencil
  deriving DecidableEq

def target (m : Mode) (a b : Nat) : Nat :=
  match m with
  | .normal => b
  | .multiply => a * b / 1000
  | .screen => 1000 - (1000 - a) * (1000 - b) / 1000
  | .difference => a - b + (b - a)
  | .lighten => max a b
  | .darken => min a b
  | .add => min 1000 (a + b)
  | .stencil => if b ≥ 500 then a else 0

def blend (m : Mode) (a b p : Nat) : Nat :=
  (a * (100 - p) + target m a b * p) / 100

theorem target_bound (m : Mode) {a b : Nat} (ha : a ≤ 1000) (hb : b ≤ 1000) :
    target m a b ≤ 1000 := by
  have prod := Nat.mul_le_mul ha hb
  cases m <;> simp only [target] <;> try omega
  split <;> omega

theorem transparent (m : Mode) (a b : Nat) : blend m a b 0 = a := by
  simp [blend]

theorem full_opacity (m : Mode) (a b : Nat) : blend m a b 100 = target m a b := by
  simp [blend]

theorem blend_bound (m : Mode) {a b p : Nat}
    (ha : a ≤ 1000) (hb : b ≤ 1000) (hp : p ≤ 100) : blend m a b p ≤ 1000 := by
  have left := Nat.mul_le_mul_right (100-p) ha
  have right := Nat.mul_le_mul_right p (target_bound m ha hb)
  unfold blend
  omega

structure Layer where
  mode : Mode
  tone : Fin 1001
  opacity : Fin 101

def compose (a : Nat) : List Layer → Nat
  | [] => a
  | l :: ls => compose (blend l.mode a l.tone l.opacity) ls

theorem stack_bound {a : Nat} (ha : a ≤ 1000) (layers : List Layer) :
    compose a layers ≤ 1000 := by
  induction layers generalizing a with
  | nil => exact ha
  | cons l ls ih =>
    apply ih
    exact blend_bound l.mode ha (Nat.le_of_lt_succ l.tone.isLt) (Nat.le_of_lt_succ l.opacity.isLt)

theorem palette_safe {a n : Nat} (ha : a ≤ 1000) (hn : 0 < n) (layers : List Layer) :
    compose a layers * n / 1001 < n := by
  apply (Nat.div_lt_iff_lt_mul (by decide : 0 < 1001)).mpr
  rw [Nat.mul_comm n]
  exact Nat.mul_lt_mul_of_pos_right (Nat.lt_succ_of_le (stack_bound ha layers)) hn

-- Cells are sampled once from the final field, even when layers intersect.
def chart {n : Nat} (w h : Nat) (sample : Nat → Fin n) : List (Fin n) :=
  (List.range (w*h)).map sample

theorem cell_count {n : Nat} (w h : Nat) (sample : Nat → Fin n) :
    (chart w h sample).length = w*h := by simp [chart]

theorem partition_count {n : Nat} (cells : List (Fin n)) (c : Fin n) :
    (cells.filter (· == c)).length + (cells.filter (· != c)).length = cells.length := by
  induction cells with
  | nil => rfl
  | cons x xs ih =>
    by_cases h : x = c <;> simp [h, ih] <;> omega

-- Unit may denote scaled strand length or front passes per cell.
theorem partition_cost {n : Nat} (cells : List (Fin n)) (c : Fin n) (unit : Nat) :
    (cells.filter (· == c)).length * unit + (cells.filter (· != c)).length * unit =
    cells.length * unit := by
  rw [← Nat.add_mul, partition_count]

theorem reserve_monotone (base p q : Nat) (h : p ≤ q) :
    base * (100 + p) ≤ base * (100 + q) :=
  Nat.mul_le_mul_left _ (Nat.add_le_add_left h _)

theorem seed_replay {Seed Settings : Type} {n : Nat} (field : Seed → Settings → Nat → Fin n)
    (w h : Nat) {s t : Seed} {d e : Settings} (hs : s = t) (hd : d = e) :
    chart w h (field s d) = chart w h (field t e) := by rw [hs, hd]

end Stitch

namespace Stitch

-- Sum one counter per palette slot. The induction peels off slot zero.
def tally : (n : Nat) → List (Fin n) → Nat
  | 0, _ => 0
  | n + 1, cells =>
    (cells.filter (· == 0)).length +
      tally n (cells.filterMap fun i => if h : i.val = 0 then none
        else some ⟨i.val - 1, by omega⟩)

theorem shift_count (n : Nat) (cells : List (Fin (n+1))) :
    (cells.filterMap fun i => if h : i.val = 0 then none
      else some (⟨i.val - 1, by omega⟩ : Fin n)).length =
    (cells.filter (· != 0)).length := by
  induction cells with
  | nil => rfl
  | cons i cells ih =>
    by_cases h : i.val = 0
    · have eq : i = 0 := Fin.ext h
      simp [eq, ih]
    · have ne : i ≠ 0 := fun he => h (congrArg Fin.val he)
      simp [ne, h, ih]

theorem all_threads {n : Nat} (cells : List (Fin n)) :
    tally n cells = cells.length := by
  induction n with
  | zero =>
    cases cells with
    | nil => rfl
    | cons i _ => exact Fin.elim0 i
  | succ n ih =>
    rw [tally, ih, shift_count, partition_count]

theorem total_strand_cost {n : Nat} (w h unit : Nat) (sample : Nat → Fin n) :
    tally n (chart w h sample) * unit = w*h*unit := by
  rw [all_threads, cell_count]

end Stitch

namespace Stitch

-- Values are final color identities. A pair denotes a cell before and after
-- omission, or two neighbouring colors in the same picture.
def unequal (p : Nat × Nat) : Nat := if p.1 = p.2 then 0 else 1

def differences (xs : List (Nat × Nat)) : Nat := (xs.map unequal).sum

theorem differences_bound (xs : List (Nat × Nat)) : differences xs ≤ xs.length := by
  induction xs with
  | nil => simp [differences]
  | cons p xs ih =>
    have step : differences (p :: xs) = unequal p + differences xs := by simp [differences]
    have bound : unequal p ≤ 1 := by unfold unequal; split <;> omega
    rw [step, List.length_cons]
    omega

theorem no_change (xs : List (Nat × Nat)) :
    differences xs = 0 ↔ ∀ p ∈ xs, p.1 = p.2 := by
  induction xs with
  | nil => simp [differences]
  | cons p xs ih =>
    have step : differences (p :: xs) = unequal p + differences xs := by simp [differences]
    rw [step, Nat.add_eq_zero_iff, ih]
    simp [unequal]

theorem maximum_contrast (xs : List (Nat × Nat)) :
    differences xs = xs.length ↔ ∀ p ∈ xs, p.1 ≠ p.2 := by
  induction xs with
  | nil => simp [differences]
  | cons p xs ih =>
    have bound := differences_bound xs
    have step : differences (p :: xs) = unequal p + differences xs := by simp [differences]
    rw [step, List.length_cons, List.forall_mem_cons, ← ih]
    by_cases h : p.1 = p.2
    · simp [unequal,h]; omega
    · simp [unequal,h]; omega

-- An edge contains the before/after colors of its two endpoints.
abbrev Edge := (Nat × Nat) × (Nat × Nat)
def before (e : Edge) := unequal (e.1.1, e.2.1)
def after (e : Edge) := unequal (e.1.2, e.2.2)
def incidences (e : Edge) := unequal e.1 + unequal e.2

theorem contrast_change (edges : List Edge) :
    (edges.map after).sum ≤ (edges.map before).sum + (edges.map incidences).sum := by
  induction edges with
  | nil => simp
  | cons e edges ih =>
    have one : after e ≤ before e + incidences e := by
      simp only [after, before, incidences, unequal]
      repeat' split <;> try omega
    simp only [List.map_cons, List.sum_cons]
    omega

-- In a four-neighbour grid a changed cell belongs to at most four edges.
theorem edge_budget (edges : List Edge) (cells : List (Nat × Nat))
    (degree : (edges.map incidences).sum ≤ 4 * differences cells) :
    (edges.map after).sum ≤ (edges.map before).sum + 4 * differences cells := by
  have h := contrast_change edges
  omega

def accepts (n changed isolated lower upper : Nat) : Prop :=
  0 < changed ∧ lower * n ≤ 100 * changed ∧ 100 * isolated ≤ upper * n

theorem unchanged_rejected (n isolated lower upper : Nat) :
    ¬ accepts n 0 isolated lower upper := by simp [accepts]

theorem fully_isolated_rejected (n changed lower upper : Nat)
    (nonempty : 0 < n) (cap : upper < 100) : ¬ accepts n changed n lower upper := by
  have h := Nat.mul_lt_mul_of_pos_right cap nonempty
  unfold accepts
  omega

theorem addition_limit (current added : Nat) (within : current ≤ 7)
    (fits : added ≤ 7 - current) : current + added ≤ 7 := by omega

-- Integer centimetres and positive per-10-cm gauge. The half-step rounds up.
def gaugeCount (cm gauge : Nat) := (cm * gauge + 5) / 10

theorem gauge_rounding (cm gauge : Nat) :
    10 * gaugeCount cm gauge ≤ cm * gauge + 5 ∧
    cm * gauge < 10 * gaugeCount cm gauge + 5 := by
  unfold gaugeCount
  omega

end Stitch

namespace Stitch

abbrev Cell := Nat × Nat

def chain : List Cell → List Edge
  | x :: y :: xs => (x,y) :: chain (y :: xs)
  | _ => []

def firstEdit : List Cell → Nat
  | x :: _ => unequal x
  | [] => 0

theorem chain_budget (xs : List Cell) :
    ((chain xs).map incidences).sum + firstEdit xs ≤ 2 * differences xs := by
  induction xs with
  | nil => simp [chain, differences, firstEdit]
  | cons x xs ih =>
    cases xs with
    | nil => simp [chain, firstEdit, differences]; omega
    | cons y ys =>
      have step : differences (x :: y :: ys) = unequal x + differences (y :: ys) := by
        simp [differences]
      rw [step, chain]
      simp only [firstEdit, List.map_cons, List.sum_cons, incidences] at *
      omega

theorem sum_join (xs ys : List Nat) : (xs ++ ys).sum = xs.sum + ys.sum := by
  induction xs <;> simp_all [Nat.add_assoc]

def along (lines : List (List Cell)) := (lines.map chain).flatten

theorem lines_budget (lines : List (List Cell)) :
    ((along lines).map incidences).sum ≤ 2 * differences lines.flatten := by
  induction lines with
  | nil => simp [along, differences]
  | cons xs rest ih =>
    have h := chain_budget xs
    simp only [along, List.map_cons, List.flatten_cons, List.map_append,
      sum_join, differences] at *
    omega

theorem edits_invariant {xs ys : List Cell} (h : xs.Perm ys) :
    differences xs = differences ys := by
  unfold differences
  induction h with
  | nil => rfl
  | cons _ _ ih => simp [ih]
  | swap => simp only [List.map_cons, List.sum_cons]; omega
  | trans _ _ h₁ h₂ => exact h₁.trans h₂

-- Each cell appears once in row order and once in column order. No cell
-- can account for more than two changes along either axis, including borders.
theorem grid_budget (rows cols : List (List Cell))
    (same : rows.flatten.Perm cols.flatten) :
    let edges := along rows ++ along cols
    (edges.map after).sum ≤ (edges.map before).sum + 4 * differences rows.flatten := by
  apply edge_budget
  rw [List.map_append, sum_join]
  have hr := lines_budget rows
  have hc := lines_budget cols
  have eq := edits_invariant same
  omega

end Stitch
