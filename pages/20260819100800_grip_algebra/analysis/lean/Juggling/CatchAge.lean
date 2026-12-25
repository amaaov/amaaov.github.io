import Juggling.Siteswap

namespace HoldingTopology.CatchAge

-- Add a release of age zero, remove the caught interval and increment the
-- survivors. k = 0 represents immediate return. Record each post-catch list.
inductive Run (m : Nat) : List Nat → List Nat → List (List Nat) → List Nat → Prop
  | stop (a) (size : a.length = m) : Run m a [] [] a
  | step {a spare k ks snapshots z}
      (take : (0 :: a).Perm (k :: spare)) (size : spare.length = m)
      (tail : Run m (spare.map Nat.succ) ks snapshots z) :
      Run m a (k :: ks) (spare.map Nat.succ :: snapshots) z

def weight (k : Nat) := k * (k+1)
def potential (a : List Nat) := (a.map weight).sum

theorem advance (a : List Nat) :
    (a.map Nat.succ).sum = a.sum + a.length ∧
    potential (a.map Nat.succ) = potential a + 2 * (a.map Nat.succ).sum := by
  induction a with
  | nil => simp [potential]
  | cons k ks ih =>
    have inc : weight (k+1) = weight k + 2*(k+1) := by
      unfold weight
      rw [Nat.mul_succ (k+1), Nat.succ_mul, Nat.two_mul]
      omega
    change weight k.succ = _ at inc
    simp only [potential, List.map_cons, List.sum_cons, List.length_cons] at *
    rw [inc]
    omega

variable {m : Nat} {a ks z : List Nat} {snapshots : List (List Nat)}

theorem accounting (r : Run m a ks snapshots z) :
    ks.sum + z.sum = a.sum + ks.length * m ∧
    potential ks + potential z = potential a + 2 * (snapshots.map List.sum).sum := by
  induction r with
  | stop => simp [potential]
  | @step a spare k ks snapshots z take size tail ih =>
    have first := Siteswap.permSum take
    have second := Siteswap.permSum (take.map weight)
    have inc := advance spare
    simp only [potential, List.map_cons, List.sum_cons, List.length_cons, Nat.succ_mul,
      show weight 0 = 0 by decide] at *
    omega

-- Closing the multiset of ages suffices, even if prop names have changed.
theorem closed (r : Run m a ks snapshots z) (seam : z.Perm a) :
    ks.sum = ks.length * m ∧ potential ks = 2 * (snapshots.map List.sum).sum := by
  have h := accounting r
  have first := Siteswap.permSum seam
  have second : potential z = potential a := Siteswap.permSum (seam.map weight)
  omega

def hit (d k : Nat) := if d ≤ k then 1 else 0
def above (d : Nat) (a : List Nat) := (a.map (hit d)).sum

theorem cross (d : Nat) (a : List Nat) :
    above d (a.map Nat.succ) = above d a + (a.map Nat.succ).count d := by
  induction a with
  | nil => simp [above]
  | cons k ks ih =>
    simp only [above, List.map_cons, List.sum_cons, List.count_cons, beq_iff_eq] at *
    unfold hit at *
    split <;> split <;> split <;> omega

theorem histogram (r : Run m a ks snapshots z) (d : Nat) (pos : 0 < d) :
    above d ks + above d z = above d a + (snapshots.map (List.count d)).sum := by
  induction r with
  | stop => simp [above]
  | @step a spare k ks snapshots z take size tail ih =>
    have first := Siteswap.permSum (take.map (hit d))
    have inc := cross d spare
    have zero : hit d 0 = 0 := if_neg (by omega)
    simp only [above, List.map_cons, List.sum_cons, zero] at *
    omega

theorem recover (r : Run m a ks snapshots z) (seam : z.Perm a) (d : Nat) (pos : 0 < d) :
    above d ks = (snapshots.map (List.count d)).sum := by
  have h := histogram r d pos
  have equal : above d z = above d a := Siteswap.permSum (seam.map (hit d))
  omega

end HoldingTopology.CatchAge
