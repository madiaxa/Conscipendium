/-
  Steps from "Strongly aperiodic tilings of the four-dimensional model geometries".
  Core Lean only. Check it with:  lean AperiodicModels.lean
-/

/-! ## 1. Groups -/

/-- A group: an operation, a neutral element and inverses, with their laws. -/
class Grp (G : Type) where
  mul : G → G → G
  one : G
  inv : G → G
  assoc : ∀ a b c : G, mul (mul a b) c = mul a (mul b c)
  one_mul : ∀ a : G, mul one a = a
  mul_one : ∀ a : G, mul a one = a
  inv_mul : ∀ a : G, mul (inv a) a = one
  mul_inv : ∀ a : G, mul a (inv a) = one

open Grp

variable {G Q A B K : Type} [Grp G] [Grp Q] [Grp K]

theorem cancel (a b c : G) (h : mul a b = mul a c) : b = c := by
  have k : mul (inv a) (mul a b) = mul (inv a) (mul a c) := congrArg (mul (inv a)) h
  rw [← assoc, ← assoc, inv_mul, one_mul, one_mul] at k
  exact k

/-! ## 2. Labels on a group -/

/-- `g` is a symmetry of the labels `x` if moving every place by `g` finds the same label. -/
def Keeps (g : G) (x : G → A) : Prop := ∀ h : G, x (mul g h) = x h

/-- Labels without symmetry: only the neutral element keeps them. -/
def Rigid (x : G → A) : Prop := ∀ g : G, Keeps g x → g = one

/-! ## 3. Gluing two rigid labelings (Proposition 3 of the paper) -/

/-- `q` respects the operations. -/
def Hom (q : G → Q) : Prop := ∀ a b : G, q (mul a b) = mul (q a) (q b)

/-- On every copy `g N` of the kernel `N` of `q`, the labels `b` have no symmetry from `N`. -/
def RigidOnCosets (q : G → Q) (b : G → B) : Prop :=
  ∀ g n : G, q n = one →
    (∀ m : G, q m = one → b (mul g (mul n m)) = b (mul g m)) → n = one

/-- Rigid labels on the quotient and rigid labels on every copy of the kernel are together rigid. -/
theorem gluing (q : G → Q) (hq : Hom q) (onto : ∀ y : Q, ∃ g : G, q g = y)
    (a : Q → A) (ha : Rigid a) (b : G → B) (hb : RigidOnCosets q b) :
    Rigid (fun g => (a (q g), b g)) := by
  intro g keep
  have first : q g = one := by
    apply ha
    intro y
    obtain ⟨h, hh⟩ := onto y
    have k := congrArg Prod.fst (keep h)
    change a (q (mul g h)) = a (q h) at k
    rw [hq, hh] at k
    exact k
  have same : ∀ m : G, mul one (mul g m) = mul g (mul one m) := by
    intro m
    rw [one_mul, one_mul]
  apply hb one g first
  intro m _
  rw [same]
  exact congrArg Prod.snd (keep (mul one m))

/-! ## 4. The twisted rod (Theorem 4 of the paper, S³ × E) -/

/-- The n-fold repetition of `r`. -/
def rep (r : K) : Nat → K
  | 0 => one
  | n + 1 => mul (rep r n) r

/-- The direction of the pointer in layer `n`, if it starts at `p` and turns by `r` each time. -/
def pointer (p r : K) (n : Nat) : K := mul p (rep r n)

theorem pointer_turns (p r : K) (n : Nat) :
    pointer p r (n + 1) = mul (pointer p r n) r := by
  unfold pointer
  change mul p (mul (rep r n) r) = _
  rw [assoc]

/-- The frame allows only shifts by whole layers. If `r` never returns to the start, a shift that
finds the same pointer is the shift by 0. A shift downward is the reverse of a shift upward. -/
theorem no_shift (p r : K) (endless : ∀ n : Nat, rep r n = one → n = 0)
    (k : Nat) (keep : ∀ n : Nat, pointer p r (n + k) = pointer p r n) : k = 0 := by
  apply endless
  have h := keep 0
  rw [Nat.zero_add] at h
  exact cancel p _ _ h

/-! ## 5. Short whole-number vectors (last step of Theorem 6, F⁴) -/

theorem square_pos (a : Int) (h : a ≠ 0) : 1 ≤ a * a := by
  cases Int.lt_or_gt_of_ne h with
  | inl neg => exact Int.mul_pos_of_neg_of_neg neg neg
  | inr pos => exact Int.mul_pos pos pos

theorem square_nonneg (a : Int) : 0 ≤ a * a := by
  cases Classical.em (a = 0) with
  | inl z => rw [z]; decide
  | inr h => exact Int.le_trans (by decide) (square_pos a h)

/-- A vector with whole-number coordinates that is shorter than 1 is zero. -/
theorem short_is_zero (a b : Int) (h : a * a + b * b < 1) : a = 0 ∧ b = 0 := by
  constructor
  · cases Classical.em (a = 0) with
    | inl z => exact z
    | inr n =>
      have k := Int.add_le_add (square_pos a n) (square_nonneg b)
      exact absurd (Int.lt_of_le_of_lt k h) (by decide)
  · cases Classical.em (b = 0) with
    | inl z => exact z
    | inr n =>
      have k := Int.add_le_add (square_nonneg a) (square_pos b n)
      exact absurd (Int.lt_of_le_of_lt k h) (by decide)

#print axioms gluing
#print axioms no_shift
#print axioms short_is_zero
