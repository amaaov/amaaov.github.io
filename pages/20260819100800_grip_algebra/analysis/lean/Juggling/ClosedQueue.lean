import Juggling.Questions

namespace Siteswap

def packet (h : Nat) : Queue := if h = 0 then [] else [h]

namespace ClosedQueue

variable {q r s w : Queue}

-- Zeros land on their own beat and cancel the matching departure.
def targets : Queue → Queue
  | [] => []
  | h :: t => h :: (targets t).map Nat.succ

def shift (p : Nat) (q : Queue) := q.map (· + p)

def Balance (q w r : Queue) :=
  ∀ k, q.count k + (targets w).count k =
    (List.range w.length).count k + (shift w.length r).count k

@[simp] private theorem noZero (q : Queue) : (q.map Nat.succ).count 0 = 0 := by
  simp [List.count_eq_zero, List.mem_map]

private theorem nextCount (q : Queue) (k : Nat) :
    (q.map Nat.succ).count (k+1) = q.count k := by
  induction q <;> simp_all [List.count_cons]

private theorem tickCount (q : Queue) (k : Nat) :
    (tick q).count k = q.count (k+1) := by
  induction q with
  | nil => rfl
  | cons a q ih =>
    cases a <;> simp [tick, List.count_cons] at * <;> assumption

private theorem stepCounts {h : Nat} :
    Step q (packet h) s ↔ q.count 0 = (packet h).length ∧
      ∀ k, s.count k = q.count (k+1) + if h = k+1 then 1 else 0 := by
  cases h <;> simp [Step, packet, List.perm_iff_count, tickCount, List.count_cons]

private theorem succShift (p : Nat) (r : Queue) :
    shift (p+1) r = (shift p r).map Nat.succ := by
  simp [shift, Function.comp_def, Nat.add_assoc]

private theorem extend {h : Nat} (step : Step q (packet h) s) :
    Balance q (h :: w) r ↔ Balance s w r := by
  obtain ⟨zero, next⟩ := stepCounts.mp step
  unfold Balance
  simp only [targets, List.length_cons, List.range_succ_eq_map, succShift]
  constructor
  · intro all k
    specialize all (k+1)
    simp only [List.count_cons, nextCount, beq_iff_eq, Nat.zero_ne_add_one, if_false] at all
    rw [next k]
    omega
  · intro all k
    cases k with
    | zero =>
      cases h <;> simp [packet, List.count_cons] at zero ⊢ <;> omega
    | succ k =>
      specialize all k
      rw [next k] at all
      simp only [List.count_cons, nextCount, beq_iff_eq, Nat.zero_ne_add_one, if_false]
      omega

theorem balance (run : Run q (w.map packet) r) : Balance q w r := by
  induction w generalizing q with
  | nil => cases run; simp [Balance, targets, shift]
  | cons h t ih =>
    cases run with
    | beat step tail => exact (extend step).mpr (ih tail)

theorem realize (positive : 0 < w.length) (ok : Balance q w r) : Run q (w.map packet) r := by
  induction w generalizing q with
  | nil => simp at positive
  | cons h t ih =>
    have zero := ok 0
    have step : Step q (packet h) (tick q ++ (packet h).map Nat.pred) := by
      refine ⟨?_, by cases h <;> simp [packet], .refl _⟩
      cases h <;> simp [targets, List.range_succ_eq_map, succShift, packet, List.count_cons] at zero ⊢ <;> omega
    have b := (extend step).mp ok
    cases t with
    | nil =>
      simp [Balance, targets, shift] at b
      exact .beat ⟨step.1, step.2.1, (List.perm_iff_count.mpr (by simpa using b)).symm⟩ (.empty _)
    | cons a t => exact .beat step (ih (by simp) b)

private theorem indexed (w : Queue) (i : Nat) :
    (w.zipIdx i).map (fun t => t.2 + t.1) = shift i (targets w) := by
  induction w generalizing i with
  | nil => rfl
  | cons a t ih =>
    rw [List.zipIdx_cons, List.map_cons, ih, succShift]
    simp [targets, shift, Function.comp_def, Nat.add_comm, Nat.add_left_comm, Nat.add_assoc]

private theorem reduced (w : Queue) :
    (targets w).map (· % w.length) = residues w := by
  have eq := indexed w 0
  simp [shift] at eq
  rw [← eq, List.map_map]
  rfl

-- Each landing beyond the seam leaves one earlier appointment in the queue.
private theorem liftOne {p : Nat} (hp : 0 < p) (x : Nat) :
    ∃ q : Queue, ∀ k, q.count k + [x].count k =
      [x % p].count k + (shift p q).count k := by
  induction x using Nat.strongRecOn with
  | ind x ih =>
    by_cases small : x < p
    · exact ⟨[], by simp [Nat.mod_eq_of_lt small, shift]⟩
    obtain ⟨q, eq⟩ := ih (x-p) (by omega)
    refine ⟨(x-p)::q, fun k => ?_⟩
    specialize eq k
    rw [Nat.mod_eq_sub_mod (by omega : x ≥ p)]
    simp only [shift, List.map_cons, Nat.sub_add_cancel (by omega : p ≤ x),
      List.count_cons, List.count_nil] at eq ⊢
    omega

private theorem liftAll {p : Nat} (hp : 0 < p) (xs : Queue) :
    ∃ q : Queue, ∀ k, q.count k + xs.count k =
      (xs.map (· % p)).count k + (shift p q).count k := by
  induction xs with
  | nil => exact ⟨[], by simp [shift]⟩
  | cons x xs ih =>
    obtain ⟨a, ha⟩ := liftOne hp x
    obtain ⟨b, hb⟩ := ih
    refine ⟨a ++ b, fun k => ?_⟩
    specialize ha k
    specialize hb k
    simp only [shift, List.map_append, List.count_append, List.map_cons,
      List.count_cons, List.count_nil] at ha hb ⊢
    omega

theorem existsRun : Vanilla w ↔ 0 < w.length ∧ ∃ q, Run q (w.map packet) q := by
  rw [permutationTest]
  refine and_congr_right fun hp => ?_
  constructor
  · intro perm
    obtain ⟨q, eq⟩ := liftAll hp (targets w)
    rw [reduced] at eq
    exact ⟨q, realize hp (fun k => by rw [eq, perm.count_eq])⟩
  · rintro ⟨q, run⟩
    have shuffle : (q ++ targets w).Perm (List.range w.length ++ shift w.length q) :=
      List.perm_iff_count.mpr (by simpa only [List.count_append] using balance run)
    have folded := shuffle.map (· % w.length)
    have fixed : (List.range w.length).map (· % w.length) = List.range w.length := by
      conv => rhs; rw [← List.map_id (List.range w.length)]
      exact List.map_congr_left fun _ h => Nat.mod_eq_of_lt (List.mem_range.mp h)
    rw [List.map_append, List.map_append, reduced, fixed] at folded
    apply List.perm_iff_count.mpr
    intro k
    have eq := folded.count_eq k
    simp only [shift, List.map_map, Function.comp_def, Nat.add_mod_right, List.count_append] at eq
    omega

private theorem shifted (p k : Nat) (q : Queue) :
    (shift p q).count k = if p ≤ k then q.count (k-p) else 0 := by
  induction q with
  | nil => simp [shift]
  | cons x q ih =>
    simp only [shift, List.map_cons, List.count_cons, beq_iff_eq] at ih ⊢
    rw [ih]
    split <;> split <;> (try split) <;> omega

theorem unique (positive : 0 < w.length) (a : Run q (w.map packet) q)
    (b : Run r (w.map packet) r) : q.Perm r := by
  apply List.perm_iff_count.mpr
  intro k
  induction k using Nat.strongRecOn with
  | ind k ih =>
    have u := balance a k
    have v := balance b k
    rw [shifted] at u v
    by_cases h : w.length ≤ k
    · rw [if_pos h, ih (k-w.length) (by omega)] at u
      rw [if_pos h] at v
      omega
    · rw [if_neg h] at u v
      omega

-- A repeated offset would reach zero together in a later rotation.
private theorem bound (k : Nat) (positive : 0 < w.length)
    (run : Run q (w.map packet) q) : q.count k ≤ 1 := by
  induction k generalizing q w with
  | zero =>
    cases w with
    | nil => simp at positive
    | cons h t =>
      cases run with
      | beat step _ => rw [step.1]; cases h <;> simp [packet]
  | succ k ih =>
    cases w with
    | nil => simp at positive
    | cons h t =>
      cases run with
      | @beat _ s _ _ _ step tail =>
        have rotate : Run s ((t ++ [h]).map packet) s := by
          rw [List.map_append]
          exact runAppend tail (.beat step (.empty _))
        have lim := ih (by simp) rotate
        rw [(stepCounts.mp step).2 k] at lim
        omega

private theorem distinct (b : ∀ k, q.count k ≤ 1) : q.Nodup := by
  induction q with
  | nil => simp
  | cons h t ih =>
    rw [List.nodup_cons]
    constructor
    · intro mem
      have u := List.count_pos_iff.mpr mem
      have v := b h
      simp [List.count_cons] at v
      omega
    · apply ih
      intro k
      specialize b k
      rw [List.count_cons] at b
      omega

private theorem splitRun {a b : Queue} (run : Run q ((a ++ b).map packet) r) :
    ∃ s, Run q (a.map packet) s ∧ Run s (b.map packet) r := by
  induction a generalizing q with
  | nil => exact ⟨q, .empty _, run⟩
  | cons h t ih =>
    cases run with
    | beat step tail =>
      obtain ⟨s, left, right⟩ := ih tail
      exact ⟨s, .beat step left, right⟩

theorem distinctPrefix {a b : Queue} (positive : 0 < (a ++ b).length)
    (run : Run q ((a ++ b).map packet) q) (part : Run q (a.map packet) r) : r.Nodup := by
  obtain ⟨s, left, right⟩ := splitRun run
  have rotate : Run s ((b ++ a).map packet) s := by
    rw [List.map_append]
    exact runAppend right left
  have perm : s.Perm r := by
    apply List.perm_iff_count.mpr
    intro k
    have u := balance left (k + a.length)
    have v := balance part (k + a.length)
    rw [shifted, if_pos (by omega), Nat.add_sub_cancel] at u v
    omega
  have pos : 0 < (b ++ a).length := by simp only [List.length_append] at *; omega
  exact perm.nodup (distinct fun k => bound k pos rotate)

end ClosedQueue

theorem uniqueClosedQueue {q r w : Queue} (positive : 0 < w.length)
    (a : Run q (w.map packet) q) (b : Run r (w.map packet) r) : q.Perm r :=
  ClosedQueue.unique positive a b

theorem closedQueueCharacterization : Questions.ClosedQueueCharacterization := by
  intro word
  rw [ClosedQueue.existsRun]
  constructor
  · rintro ⟨positive, q, run⟩
    refine ⟨positive, q, ClosedQueue.distinct (fun k => ClosedQueue.bound k positive run), run, ?_⟩
    rintro a b rfl r part
    exact ClosedQueue.distinctPrefix positive run part
  · rintro ⟨positive, q, _, run, _⟩
    exact ⟨positive, q, run⟩

end Siteswap
