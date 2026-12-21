import Juggling.Transformations

namespace Siteswap

private theorem rangeCount (p i : Nat) :
    (List.range p).count i = if i < p then 1 else 0 := by
  induction p with
  | zero => simp
  | succ p ih =>
    rw [List.range_succ, List.count_append, ih, List.count_cons]
    simp only [List.count_nil, beq_iff_eq]
    split <;> split <;> split <;> omega

theorem oneLanding (word : List Nat) :
    Vanilla word ↔ 0 < word.length ∧
      ∀ i < word.length, (residues word).count i = 1 := by
  rw [permutationTest, List.perm_iff_count]
  refine and_congr_right fun pos => ?_
  constructor
  · intro counts i hi
    rw [counts i, rangeCount, if_pos hi]
  · intro counts i
    rw [rangeCount]
    split
    · exact counts _ ‹_›
    · apply List.count_eq_zero.mpr
      intro mem
      obtain ⟨t, _, eq⟩ := List.mem_map.mp mem
      have lt : (t.2 + t.1) % word.length < word.length := Nat.mod_lt _ pos
      omega

-- A slot consists of a residue and a signed period number.
abbrev Slot (p : Nat) := Fin p × Int

def liftPeriod {p : Nat} (dest : Fin p → Fin p) (carry : Fin p → Nat)
    (slot : Slot p) : Slot p := (dest slot.1, slot.2 + carry slot.1)

def Bijective {α : Type} (f : α → α) :=
  (∀ a b, f a = f b → a = b) ∧ (∀ b, ∃ a, f a = b)

theorem periodicBijection {p : Nat} (dest : Fin p → Fin p) (carry : Fin p → Nat) :
    Bijective (liftPeriod dest carry) ↔ Bijective dest := by
  constructor
  · rintro ⟨inj, onto⟩
    constructor
    · intro a b same
      have h := inj (a, -(carry a : Int)) (b, -(carry b : Int))
        (by simp [liftPeriod, same] <;> omega)
      exact congrArg Prod.fst h
    · intro b
      obtain ⟨x, eq⟩ := onto (b, 0)
      exact ⟨x.1, congrArg Prod.fst eq⟩
  · rintro ⟨inj, onto⟩
    constructor
    · rintro ⟨i, k⟩ ⟨j, l⟩ same
      have ij : i = j := inj i j (congrArg Prod.fst same)
      subst j
      simp [liftPeriod] at same
      simp [same]
    · rintro ⟨j, k⟩
      obtain ⟨i, eq⟩ := onto j
      exact ⟨(i, k - carry i), by simp [liftPeriod, eq]⟩

def dest {p : Nat} (height : Fin p → Nat) (i : Fin p) : Fin p :=
  ⟨(i.val + height i) % p, Nat.mod_lt _ (by have := i.isLt; omega)⟩

def carry {p : Nat} (height : Fin p → Nat) (i : Fin p) := (i.val + height i) / p

def time {p : Nat} (slot : Slot p) : Int := slot.1.val + (p : Int) * slot.2

theorem liftTime {p : Nat} (height : Fin p → Nat) (slot : Slot p) :
    time (liftPeriod (dest height) (carry height) slot) = time slot + height slot.1 := by
  have eq := Nat.mod_add_div (slot.1.val + height slot.1) p
  have cast := congrArg Int.ofNat eq
  simp only [Int.ofNat_eq_coe, Int.natCast_add, Int.natCast_mul] at cast
  simp only [time, liftPeriod, dest, carry, Int.mul_add]
  omega

end Siteswap
