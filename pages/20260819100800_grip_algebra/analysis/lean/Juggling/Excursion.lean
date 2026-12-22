import Juggling.Questions

namespace Excursion
open HoldingTopology
/-- Sum a weight-dependent observable over all bit strings. -/
def cube : Nat → (Nat → Nat) → Nat
 | 0, f => f 0
 | m+1, f => cube m f + cube m (fun i => f (i+1))

theorem cubeEq {m : Nat} {f g : Nat → Nat} (h : ∀ i, i ≤ m → f i = g i) :
    cube m f = cube m g := by
  induction m generalizing f g with
  | zero => exact h 0 (by omega)
  | succ m ih =>
    rw [cube,cube]
    congr 1
    · apply ih; intro i hi; exact h i (by omega)
    · apply ih; intro i hi; exact h (i+1) (by omega)

theorem cubeAdd (m : Nat) (f g : Nat → Nat) :
    cube m (fun i => f i + g i) = cube m f + cube m g := by
  induction m generalizing f g with
  | zero => rfl
  | succ m ih =>
    rw [cube,cube,cube,ih,ih (fun i => f (i+1)) (fun i => g (i+1))]
    omega

theorem cubeMul (m a : Nat) (f : Nat → Nat) :
    cube m (fun i => a * f i) = a * cube m f := by
  induction m generalizing f with
  | zero => rfl
  | succ m ih => rw [cube,cube,ih,ih (fun i => f (i+1)),Nat.mul_add]

theorem cubeConst (m a : Nat) : cube m (fun _ => a) = a*2^m := by
  induction m with
  | zero => simp [cube]
  | succ m ih => rw [cube,ih,Nat.pow_succ,← Nat.mul_assoc,Nat.mul_two]

theorem ends (n a : Nat) :
    cube n (fun i => if i = 0 then a else 0) = a ∧
    cube n (fun i => if i = n then a else 0) = a := by
  induction n with
  | zero => simp [cube]
  | succ n ih =>
    have r : cube n (fun i => if i = n+1 then a else 0) = cube n (fun _ => 0) :=
      cubeEq (by intro i hi; simp [show i ≠ n+1 by omega])
    constructor
    · rw [cube, ih.1]
      simp only [Nat.succ_ne_zero, if_false, cubeConst, Nat.zero_mul, Nat.add_zero]
    · rw [cube, r, cubeConst, Nat.zero_mul, Nat.zero_add]
      simpa only [Nat.add_right_cancel_iff] using ih.2

def near (n : Nat) (f : Nat → Nat) (i : Nat) := i * f (i-1) + (n-i) * f (i+1)

/-- Flip one labelled coordinate, retaining the counting measure. -/
theorem sumNear (n : Nat) (f : Nat → Nat) :
    cube n (near n f) = n * cube n f := by
  induction n generalizing f with
  | zero => simp [cube,near]
  | succ n ih =>
    have L : cube n (near (n+1) f) = cube n (fun i => near n f i + f (i+1)) := by
      apply cubeEq
      intro i hi
      simp only [near, show n+1-i=n-i+1 by omega, Nat.succ_mul, Nat.add_assoc]
    have R : cube n (fun i => near (n+1) f (i+1)) =
        cube n (fun i => near n (fun j => f (j+1)) i + f i) := by
      apply cubeEq
      intro i hi
      cases i with
      | zero => simp [near,Nat.add_comm]
      | succ i =>
        simp only [near, Nat.add_sub_add_right, Nat.add_sub_cancel]
        rw [Nat.succ_mul]
        omega
    rw [cube, L, R, cubeAdd, cubeAdd, ih, ih, cube, Nat.succ_mul, Nat.mul_add]
    omega

theorem reflectHit {n d : Nat} {e : Nat → Nat} (h : FirstHit n d e) :
    FirstHit n d (fun i => e (n-i)) := by
  refine ⟨h.1, by simpa using h.2.2.1, by simpa using h.2.1, ?_⟩
  intro i hi hn
  have t := h.2.2.2 (n-i) (by omega) (by omega)
  rw [show n-(n-i)=i by omega,show n-i-1=n-(i+1) by omega,
      show n-i+1=n-(i-1) by omega] at t
  dsimp only
  omega

theorem uniqueFirst {n d : Nat} {e f : Nat → Nat}
    (hn : 2 ≤ n) (he : FirstHit n d e) (hf : FirstHit n d f) : e 1 ≤ f 1 := by
  apply Nat.le_of_not_gt
  intro h
  have inc : ∀ k, k < n → f (k+1) < e (k+1) ∧
      f (k+1) + e k < e (k+1) + f k := by
    intro k
    induction k with
    | zero => intro; simpa [he.2.1,hf.2.1] using h
    | succ k ih =>
      intro hk
      obtain ⟨lt,dl⟩ := ih (by omega)
      have a := he.2.2.2 (k+1) (by omega) hk
      have b := hf.2.2.2 (k+1) (by omega) hk
      rw [Nat.add_sub_cancel] at a b
      have s := Nat.mul_lt_mul_of_pos_left dl (show 0 < k+1 by omega)
      rw [Nat.mul_add,Nat.mul_add] at s
      have next : f (k+1+1) + e (k+1) < e (k+1+1) + f (k+1) := by
        apply Nat.lt_of_not_ge
        intro bad
        have u := Nat.mul_le_mul_left (n-(k+1)) bad
        rw [Nat.mul_add,Nat.mul_add] at u
        have re : (n-(k+1)) * e (k+1) + (k+1)*e (k+1) = n*e (k+1) := by
          rw [← Nat.add_mul, Nat.sub_add_cancel (by omega)]
        have rf : (n-(k+1)) * f (k+1) + (k+1)*f (k+1) = n*f (k+1) := by
          rw [← Nat.add_mul, Nat.sub_add_cancel (by omega)]
        omega
      exact ⟨by omega,next⟩
  have w := (inc (n-1) (by omega)).1
  rw [Nat.sub_add_cancel (by omega),he.2.2.1,hf.2.2.1] at w
  omega

theorem returnTime : ∀ n d : Nat, 2 ≤ n → ∀ e, FirstHit n d e →
    d + e 1 = d * 2^(n-1) := by
  intro n d hn e h
  have hsym : e (n-1) = e 1 :=
    Nat.le_antisymm (uniqueFirst hn (reflectHit h) h) (uniqueFirst hn h (reflectHit h))
  let a := n * (d+e 1)
  have flux : cube n (fun i => n * e i + (if i=0 then a else 0) +
      (if i=n then a else 0)) = cube n (fun i => n*d + near n e i) := by
    apply cubeEq
    intro i hi
    by_cases hz : i=0
    · subst i
      simp [a,near,h.2.1,show 0 ≠ n by omega,Nat.mul_add]
    by_cases hlast : i=n
    · subst i
      simp [a,near,h.2.2.1,hsym,show n ≠ 0 by omega,Nat.mul_add]
    simp only [hz,hlast,if_false,Nat.add_zero,near]
    rw [h.2.2.2 i (by omega) (by omega),Nat.add_assoc]
  rw [cubeAdd,cubeAdd,cubeMul,(ends n a).1,(ends n a).2,cubeAdd,cubeConst,sumNear] at flux
  have res : a+a=n*d*2^n := by omega
  rw [show 2^n=2^(n-1)*2 by
    rw [← Nat.pow_succ,show (n-1).succ = n by omega], ← Nat.mul_assoc, Nat.mul_two] at res
  have eq : n * (d+e 1) = n*d*2^(n-1) := by change a = _; omega
  rw [Nat.mul_assoc] at eq
  exact Nat.eq_of_mul_eq_mul_left (by omega) eq

theorem uniqueProfile {n d : Nat} {e f : Nat → Nat} (hn : 2 ≤ n)
    (he : FirstHit n d e) (hf : FirstHit n d f) (i : Nat) (hi : i ≤ n) : e i = f i := by
  induction i using Nat.strongRecOn with
  | ind k ih =>
    match k with
    | 0 => exact he.2.1.trans hf.2.1.symm
    | 1 => exact Nat.le_antisymm (uniqueFirst hn he hf) (uniqueFirst hn hf he)
    | j+2 =>
      have a := he.2.2.2 (j+1) (by omega) (by omega)
      have b := hf.2.2.2 (j+1) (by omega) (by omega)
      rw [ih (j+1) (by omega) (by omega), ih (j+1-1) (by omega) (by omega)] at a
      exact Nat.eq_of_mul_eq_mul_left (show 0 < n-(j+1) by omega)
        (show (n-(j+1))*e (j+1+1) = (n-(j+1))*f (j+1+1) by omega)

end Excursion

theorem solvedReturnTime : Questions.ReturnTime := Excursion.returnTime
