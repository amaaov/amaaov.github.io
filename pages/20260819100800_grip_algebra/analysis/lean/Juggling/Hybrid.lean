import Juggling.Transformations

namespace Siteswap

def affine (n a b : Nat) := (List.range n).map fun i => (a * i + b) % n

private theorem covers {xs ys : List Nat} (unique : xs.Nodup)
    (sub : xs ⊆ ys) (len : xs.length = ys.length) : xs.Perm ys := by
  induction xs generalizing ys with
  | nil => cases ys <;> simp_all
  | cons a xs ih =>
    obtain ⟨fresh, rest⟩ := List.nodup_cons.mp unique
    have mem : a ∈ ys := sub (by simp)
    have smaller : xs ⊆ ys.erase a := by
      intro b hb
      have ne : b ≠ a := by rintro rfl; exact fresh hb
      exact (List.mem_erase_of_ne ne).mpr (sub (List.mem_cons_of_mem _ hb))
    have same : xs.length = (ys.erase a).length := by
      rw [List.length_erase_of_mem mem, ← len]; simp
    exact (List.Perm.cons a (ih rest smaller same)).trans (List.perm_cons_erase mem).symm

private theorem dividesGap {n x y : Nat} (eq : x % n = y % n) : n ∣ y - x := by
  have hx := Nat.mod_add_div x n
  have hy := Nat.mod_add_div y n
  rw [show y - x = n * (y / n) - n * (x / n) by omega, ← Nat.mul_sub]
  exact Nat.dvd_mul_right _ _

theorem affineDistinct {n : Nat} (hn : 0 < n) (a b : Nat) :
    (affine n a b).Nodup ↔ n.gcd a = 1 := by
  unfold List.Nodup
  rw [List.pairwise_iff_getElem]
  simp only [affine, List.length_map, List.length_range, List.getElem_map, List.getElem_range]
  constructor
  · intro distinct
    have pos := Nat.gcd_pos_of_pos_left a hn
    apply Classical.byContradiction
    intro bad
    have dv := Nat.gcd_dvd_left n a
    have smaller : n / n.gcd a < n := Nat.div_lt_self hn (by omega)
    have nonzero := Nat.div_pos (Nat.le_of_dvd hn dv) pos
    have mul : n ∣ a * (n / n.gcd a) := Nat.dvd_gcd_mul_iff_dvd_mul.mp
      (by rw [Nat.mul_div_cancel' dv]; exact Nat.dvd_refl _)
    apply distinct 0 _ hn smaller nonzero
    rw [Nat.mul_zero, Nat.zero_add, ← Nat.mod_add_mod, Nat.dvd_iff_mod_eq_zero.mp mul, Nat.zero_add]
  · intro coprime i j _ hj lt same
    have d := dividesGap same
    rw [Nat.add_sub_add_right, ← Nat.mul_sub, ← Nat.dvd_gcd_mul_iff_dvd_mul, coprime,
      Nat.one_mul] at d
    have := Nat.le_of_dvd (by omega) d
    omega

theorem affineLandings (n a b : Nat) :
    residues (affine n a b) = affine n (a+1) b := by
  apply List.ext_getElem
  · simp [residues, affine]
  · intro i _ _
    simp [residues, affine, Nat.add_mod_mod, Nat.add_mul, Nat.add_assoc, Nat.add_comm,
      Nat.add_left_comm]

theorem affineCriterion {n : Nat} (hn : 0 < n) (a b : Nat) :
    (affine n a b).Nodup ∧ Vanilla (affine n a b) ↔
      n.gcd a = 1 ∧ n.gcd (a+1) = 1 := by
  rw [affineDistinct hn, permutationTest, affineLandings, ← affineDistinct hn (a+1) b]
  have len : (affine n a b).length = n := by simp [affine]
  rw [len]
  refine and_congr_right fun _ => ⟨fun h => h.2.symm.nodup List.nodup_range, fun h => ?_⟩
  refine ⟨hn, covers h ?_ (by simp [affine])⟩
  intro x hx
  obtain ⟨i, _, rfl⟩ := List.mem_map.mp hx
  exact List.mem_range.mpr (Nat.mod_lt _ hn)

theorem uniqueMultiplier {n a b c e : Nat} (ha : a < n) (hc : c < n)
    (start : b % n = e % n) (second : (a + b) % n = (c + e) % n) : a = c := by
  rw [← Nat.add_mod_mod, ← Nat.add_mod_mod c, ← start] at second
  have p := dividesGap second
  have q := dividesGap second.symm
  rw [Nat.add_sub_add_right] at p q
  rcases Nat.lt_trichotomy a c with h|h|h
  · have := Nat.le_of_dvd (by omega) p; omega
  · exact h
  · have := Nat.le_of_dvd (by omega) q; omega

end Siteswap

namespace Hybrid

-- Phase positions x,y in a common subdivision. The third phase advances by one third.
theorem noTriple {x y d : Nat} (hx : x < d) (hy : y < d) :
    d ≤ (x+y+d) % (3*d) := by
  rw [Nat.mod_eq_of_lt (by omega)]
  omega

-- On support 0,d,(a+1)d, compare each changed landing with its predecessor.
theorem tradeCriterion (n a d : Nat) :
    let e := (a+1)*d
    ((a*d)%n = ((a+1)*e)%n ∧ (d+a*e)%n = 0 ∧ e%n = ((a+1)*d)%n) ↔
      n ∣ (a*a+a+1)*d := by
  dsimp only
  have middle : d+a*((a+1)*d) = (a*a+a+1)*d := by
    rw [← Nat.mul_assoc, Nat.mul_add, Nat.mul_one, Nat.add_mul (a*a+a), Nat.one_mul,
        Nat.add_comm d]
  have first : (a+1)*((a+1)*d) = a*d + (a*a+a+1)*d := by
    rw [← middle, Nat.add_mul a 1 ((a+1)*d), Nat.one_mul, Nat.add_mul a 1 d, Nat.one_mul]
    omega
  rw [first, middle, Nat.dvd_iff_mod_eq_zero]
  exact ⟨fun h => h.2.1, fun h => ⟨by rw [← Nat.add_mod_mod, h, Nat.add_zero], h, rfl⟩⟩

-- For a normalized row, u(j) is its landing and v(i) its negative height.
-- Extending every directed pair gives a separated sum at all phase pairs.
theorem saturatedLinear {n : Nat} (h u v f g : Nat → Nat)
    (u0 : u 0 = 0) (v0 : v 0 = 0) (f0 : f 0 = 0) (g0 : g 0 = 0)
    (left : ∀ x, ∃ j, u j = x%n) (right : ∀ y, ∃ i, v i = y%n)
    (full : ∀ i j, h ((u j + v i)%n) = (f j + g i)%n) (x : Nat) :
    h (x%n) = (x*h (1%n))%n := by
  have plus (s t : Nat) : h ((s+t)%n) = (h (s%n) + h (t%n))%n := by
    obtain ⟨j,hj⟩ := left s
    obtain ⟨i,hi⟩ := right t
    have a := full 0 j
    have b := full i 0
    have c := full i j
    simp only [u0,v0,f0,g0,hj,hi,Nat.zero_add,Nat.add_zero,
      Nat.mod_add_mod,Nat.add_mod_mod,Nat.mod_mod] at a b c
    rw [a,b,Nat.mod_add_mod,Nat.add_mod_mod,c]
  induction x with
  | zero => simpa [u0,v0,f0,g0] using full 0 0
  | succ x ih => rw [plus, ih, Nat.mod_add_mod, Nat.succ_mul]

end Hybrid
