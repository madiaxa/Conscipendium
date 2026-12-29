/-
  One bounded tile fills the geometry F⁴.
  Core Lean only. Check it with:  lean F4Tiling.lean
-/

/-! ## 1. The numbers -/

/-- The laws of arithmetic that the proof uses. The real numbers obey them, and so do the fractions. -/
class Numbers (R : Type) extends Add R, Mul R, Neg R, Zero R, One R, LT R where
  /-- One divided by a number. -/
  inv : R → R
  /-- A whole number, read as a number of `R`. -/
  whole : Int → R
  add_comm : ∀ a b : R, a + b = b + a
  add_assoc : ∀ a b c : R, (a + b) + c = a + (b + c)
  add_zero : ∀ a : R, a + 0 = a
  add_neg : ∀ a : R, a + -a = 0
  mul_comm : ∀ a b : R, a * b = b * a
  mul_assoc : ∀ a b c : R, (a * b) * c = a * (b * c)
  mul_one : ∀ a : R, a * 1 = a
  mul_add : ∀ a b c : R, a * (b + c) = a * b + a * c
  mul_inv : ∀ a : R, 0 < a → a * inv a = 1
  zero_lt_one : (0 : R) < 1
  lt_irrefl : ∀ a : R, ¬ a < a
  lt_trans : ∀ a b c : R, a < b → b < c → a < c
  lt_total : ∀ a b : R, a < b ∨ a = b ∨ b < a
  add_lt : ∀ a b c : R, a < b → c + a < c + b
  mul_pos : ∀ a b : R, 0 < a → 0 < b → 0 < a * b
  whole_one : whole 1 = 1
  whole_add : ∀ m n : Int, whole (m + n) = whole m + whole n
  /-- Rounding down: every number lies between two neighboring whole numbers. -/
  round_down : ∀ a : R, ∃ n : Int, ¬ a < whole n ∧ a < whole (n + 1)

/-- The fractions obey all the laws, so the laws do not contradict one another. -/
instance : Numbers Rat where
  inv := fun a => a⁻¹
  whole := fun n => (n : Rat)
  add_comm := Rat.add_comm
  add_assoc := Rat.add_assoc
  add_zero := Rat.add_zero
  add_neg := Rat.add_neg_cancel
  mul_comm := Rat.mul_comm
  mul_assoc := Rat.mul_assoc
  mul_one := Rat.mul_one
  mul_add := Rat.mul_add
  mul_inv := fun a h => Rat.mul_inv_cancel a (fun e => Rat.lt_irrefl (e ▸ h))
  zero_lt_one := by decide
  lt_irrefl := fun _ h => Rat.lt_irrefl h
  lt_trans := fun _ _ _ h k =>
    Rat.not_le.mp (fun l => Rat.not_le.mpr h (Rat.le_trans (Rat.le_of_lt k) l))
  lt_total := fun a b => by
    cases Classical.em (a < b) with
    | inl h => exact Or.inl h
    | inr h =>
      cases Classical.em (b < a) with
      | inl k => exact Or.inr (Or.inr k)
      | inr k => exact Or.inr (Or.inl (Rat.le_antisymm (Rat.not_lt.mp k) (Rat.not_lt.mp h)))
  add_lt := fun _ _ _ h => Rat.add_lt_add_left.mpr h
  mul_pos := fun _ _ h k => Rat.mul_pos h k
  whole_one := rfl
  whole_add := Rat.intCast_add
  round_down := fun a =>
    ⟨a.floor, Rat.not_lt.mpr (Rat.floor_le a), Rat.lt_floor_add_one a⟩

open Numbers
variable {R : Type} [Numbers R]

/-! ## 2. Small facts about numbers -/

theorem zero_add' (a : R) : 0 + a = a := by rw [add_comm, add_zero]
theorem one_mul' (a : R) : 1 * a = a := by rw [mul_comm, mul_one]
theorem add_mul' (a b c : R) : (a + b) * c = a * c + b * c := by
  rw [mul_comm, mul_add, mul_comm c a, mul_comm c b]

theorem add_left_comm' (a b c : R) : a + (b + c) = b + (a + c) := by
  rw [← add_assoc, add_comm a b, add_assoc]
theorem mul_left_comm' (a b c : R) : a * (b * c) = b * (a * c) := by
  rw [← mul_assoc, mul_comm a b, mul_assoc]

/-- Adding `c` and then taking it away changes nothing. -/
theorem add_undo (a c : R) : (a + c) + -c = a := by rw [add_assoc, add_neg, add_zero]
theorem undo_add (a c : R) : (a + -c) + c = a := by
  rw [add_assoc, add_comm (-c) c, add_neg, add_zero]

theorem add_cancel (a b c : R) (h : a + c = b + c) : a = b := by
  rw [← add_undo a c, h, add_undo]

theorem mul_zero' (a : R) : a * 0 = 0 := by
  apply add_cancel (c := a * 0)
  rw [← mul_add, add_zero, zero_add']

theorem lt_add (a b c : R) (h : a < b) : a + c < b + c := by
  rw [add_comm a c, add_comm b c]
  exact add_lt a b c h

theorem lt_of_add (a b c : R) (h : a + c < b + c) : a < b := by
  have k := lt_add (a + c) (b + c) (-c) h
  rw [add_undo, add_undo] at k
  exact k

/-- Multiplying by a positive number keeps the order. -/
theorem mul_lt (a b c : R) (hc : 0 < c) (h : a < b) : c * a < c * b := by
  have gap : 0 < b + -a := by
    have k := lt_add a b (-a) h
    rw [add_neg] at k
    exact k
  have k := lt_add 0 (c * (b + -a)) (c * a) (mul_pos c (b + -a) hc gap)
  rw [zero_add', ← mul_add, undo_add] at k
  exact k

theorem lt_of_mul (a b c : R) (hc : 0 < c) (h : c * a < c * b) : a < b := by
  cases lt_total a b with
  | inl k => exact k
  | inr k =>
    cases k with
    | inl e => rw [e] at h; exact absurd h (lt_irrefl _)
    | inr k => exact absurd (lt_trans _ _ _ h (mul_lt b a c hc k)) (lt_irrefl _)

/-- `a ≤ b` means that `b < a` fails. -/
def AtMost (a b : R) : Prop := ¬ b < a

theorem atMost_of_lt (a b : R) (h : a < b) : AtMost a b :=
  fun k => lt_irrefl a (lt_trans a b a h k)

theorem lt_of_lt_of_atMost (a b c : R) (h : a < b) (k : AtMost b c) : a < c := by
  cases lt_total b c with
  | inl l => exact lt_trans a b c h l
  | inr l =>
    cases l with
    | inl e => rw [← e]; exact h
    | inr l => exact absurd l k

theorem lt_of_atMost_of_lt (a b c : R) (h : AtMost a b) (k : b < c) : a < c := by
  cases lt_total a b with
  | inl l => exact lt_trans a b c l k
  | inr l =>
    cases l with
    | inl e => rw [e]; exact k
    | inr l => exact absurd l h

/-! ## 3. Whole numbers -/

theorem whole_zero : (whole 0 : R) = 0 := by
  apply add_cancel (c := whole 0)
  rw [← whole_add, zero_add']
  rfl

theorem whole_neg (n : Int) : (whole (-n) : R) = -whole n := by
  apply add_cancel (c := whole n)
  rw [← whole_add, Int.add_left_neg, whole_zero, add_comm, add_neg]

theorem whole_next (n : Int) : (whole n : R) < whole (n + 1) := by
  rw [whole_add, whole_one]
  have k := add_lt 0 1 (whole n : R) zero_lt_one
  rw [add_zero] at k
  exact k

theorem whole_climb (n : Int) (d : Nat) : AtMost (whole n : R) (whole (n + d)) := by
  induction d with
  | zero =>
    change AtMost (whole n : R) (whole (n + 0))
    rw [Int.add_zero]
    exact lt_irrefl _
  | succ d ih =>
    have e : n + ((d + 1 : Nat) : Int) = (n + d) + 1 := (Int.add_assoc n d 1).symm
    rw [e]
    exact atMost_of_lt _ _ (lt_of_atMost_of_lt _ _ _ ih (whole_next _))

/-- Larger whole numbers are larger numbers. -/
theorem whole_atMost (m n : Int) (h : m ≤ n) : AtMost (whole m : R) (whole n) := by
  obtain ⟨d, hd⟩ := Int.le.dest h
  rw [← hd]
  exact whole_climb m d

/-- No number lies strictly inside two different unit steps. -/
theorem same_step (a : R) (m n : Int)
    (hm : whole m < a ∧ a < whole (m + 1)) (hn : whole n < a ∧ a < whole (n + 1)) : m = n := by
  cases Int.lt_trichotomy m n with
  | inl h =>
    exact absurd (lt_trans _ _ _ hn.1 hm.2) (whole_atMost (m + 1) n h)
  | inr h =>
    cases h with
    | inl e => exact e
    | inr h => exact absurd (lt_trans _ _ _ hm.1 hn.2) (whole_atMost (n + 1) m h)

/-! ## 4. Powers of two -/

def two : R := 1 + 1

theorem two_pos : (0 : R) < two := by
  have k := add_lt 0 1 (1 : R) zero_lt_one
  rw [add_zero] at k
  exact lt_trans _ _ _ zero_lt_one k

def natPow (b : R) : Nat → R
  | 0 => 1
  | n + 1 => b * natPow b n

/-- `pow k` is 2 to the power `k`, also for negative `k`. -/
def pow : Int → R
  | Int.ofNat n => natPow two n
  | Int.negSucc n => natPow (inv two) (n + 1)

theorem pow_zero : (pow 0 : R) = 1 := rfl

theorem pow_next (k : Int) : (pow (k + 1) : R) = two * pow k := by
  cases k with
  | ofNat n => rfl
  | negSucc n =>
    have undo : (two : R) * (inv two * natPow (inv two) n) = natPow (inv two) n := by
      rw [← mul_assoc, mul_inv two two_pos, one_mul']
    change pow (Int.negSucc n + 1) = (two : R) * (inv two * natPow (inv two) n)
    rw [undo]
    cases n with
    | zero => rfl
    | succ n => rfl

theorem inv_pos (a : R) (h : 0 < a) : 0 < inv a := by
  apply lt_of_mul 0 (inv a) a h
  rw [mul_zero', mul_inv a h]
  exact zero_lt_one

theorem natPow_pos (b : R) (h : 0 < b) (n : Nat) : 0 < natPow b n := by
  induction n with
  | zero => exact zero_lt_one
  | succ n ih => exact mul_pos b _ h ih

theorem pow_pos (k : Int) : (0 : R) < pow k := by
  cases k with
  | ofNat n => exact natPow_pos two two_pos n
  | negSucc n => exact natPow_pos (inv two) (inv_pos two two_pos) (n + 1)

/-- Stretching by `2ᵏ` and squeezing by `2⁻ᵏ` cancel. This is the statement det = 1. -/
theorem pow_cancel_nat (n : Nat) : (pow n * pow (-(n : Int)) : R) = 1 := by
  induction n with
  | zero => exact mul_one 1
  | succ n ih =>
    have e : -((n + 1 : Nat) : Int) + 1 = -(n : Int) := by
      change -((n : Int) + 1) + 1 = -(n : Int)
      rw [Int.neg_add, Int.add_assoc, Int.add_left_neg, Int.add_zero]
    have up : (pow ((n + 1 : Nat) : Int) : R) = two * pow n := pow_next n
    have down : (pow (-(n : Int)) : R) = two * pow (-((n + 1 : Nat) : Int)) := by
      rw [← pow_next, e]
    rw [up, mul_assoc, mul_left_comm', ← down]
    exact ih

theorem pow_cancel (k : Int) : (pow k * pow (-k) : R) = 1 := by
  cases k with
  | ofNat n => exact pow_cancel_nat n
  | negSucc n =>
    rw [mul_comm]
    exact pow_cancel_nat (n + 1)

/-! ## 5. The rows of boxes -/

/-- The bottom of row `k` is at height 4 to the power `k`. -/
def height (k : Int) : R := pow k * pow k

theorem height_pos (k : Int) : (0 : R) < height k := mul_pos _ _ (pow_pos k) (pow_pos k)

theorem mul_swap (a b c d : R) : (a * b) * (c * d) = (a * c) * (b * d) := by
  rw [mul_assoc, mul_assoc, mul_left_comm' b c d]

theorem height_cancel (k : Int) : (height k * height (-k) : R) = 1 := by
  unfold height
  rw [mul_swap, pow_cancel, mul_one]

theorem height_next (k : Int) : (height (k + 1) : R) = (two * two) * height k := by
  unfold height
  rw [pow_next, mul_swap]

theorem lt_twice (a : R) (h : 0 < a) : a < two * a := by
  have k := add_lt 0 a a h
  rw [add_zero] at k
  have e : (two * a : R) = a + a := by
    unfold two
    rw [add_mul', one_mul']
  rw [e]
  exact k

theorem height_lt_next (k : Int) : (height k : R) < height (k + 1) := by
  rw [height_next, mul_assoc]
  have a := lt_twice (height k : R) (height_pos k)
  exact lt_trans _ _ _ a (lt_twice _ (mul_pos _ _ two_pos (height_pos k)))

theorem height_climb (k : Int) (d : Nat) : AtMost (height k : R) (height (k + d)) := by
  induction d with
  | zero =>
    change AtMost (height k : R) (height (k + 0))
    rw [Int.add_zero]
    exact lt_irrefl _
  | succ d ih =>
    have e : k + ((d + 1 : Nat) : Int) = (k + d) + 1 := (Int.add_assoc k d 1).symm
    rw [e]
    exact atMost_of_lt _ _ (lt_of_atMost_of_lt _ _ _ ih (height_lt_next _))

theorem height_atMost (k l : Int) (h : k ≤ l) : AtMost (height k : R) (height l) := by
  obtain ⟨d, hd⟩ := Int.le.dest h
  rw [← hd]
  exact height_climb k d

/-- No height lies strictly inside two different rows. -/
theorem same_row (y : R) (k l : Int)
    (hk : height k < y ∧ y < height (k + 1)) (hl : height l < y ∧ y < height (l + 1)) :
    k = l := by
  cases Int.lt_trichotomy k l with
  | inl h => exact absurd (lt_trans _ _ _ hl.1 hk.2) (height_atMost (k + 1) l h)
  | inr h =>
    cases h with
    | inl e => exact e
    | inr h => exact absurd (lt_trans _ _ _ hk.1 hl.2) (height_atMost (l + 1) k h)

/-- Climb row by row until the row of `y` is reached. -/
theorem find_row (y : R) (n : Nat) (k : Int) (low : AtMost (height k) y)
    (high : y < height (k + n)) : ∃ j : Int, AtMost (height j) y ∧ y < height (j + 1) := by
  induction n generalizing k with
  | zero =>
    change y < height (k + 0) at high
    rw [Int.add_zero] at high
    exact absurd high low
  | succ n ih =>
    cases Classical.em (y < height (k + 1)) with
    | inl h => exact ⟨k, low, h⟩
    | inr h =>
      apply ih (k + 1) h
      have e : (k + 1) + (n : Int) = k + ((n + 1 : Nat) : Int) := by
        change (k + 1) + (n : Int) = k + ((n : Int) + 1)
        rw [Int.add_assoc, Int.add_comm 1 (n : Int)]
      rw [e]
      exact high

theorem one_atMost_pow (n : Nat) : AtMost (1 : R) (pow n) := by
  induction n with
  | zero => exact lt_irrefl 1
  | succ n ih =>
    have e : (pow ((n + 1 : Nat) : Int) : R) = two * pow n := pow_next n
    rw [e]
    exact atMost_of_lt _ _ (lt_of_atMost_of_lt _ _ _ ih (lt_twice _ (pow_pos n)))

theorem whole_lt_pow (n : Nat) : (whole n : R) < pow n := by
  induction n with
  | zero =>
    change (whole 0 : R) < 1
    rw [whole_zero]
    exact zero_lt_one
  | succ n ih =>
    have e : (pow ((n + 1 : Nat) : Int) : R) = two * pow n := pow_next n
    have f : (whole ((n + 1 : Nat) : Int) : R) = whole n + 1 := by
      change (whole ((n : Int) + 1) : R) = whole n + 1
      rw [whole_add, whole_one]
    have g : (two * pow n : R) = pow n + pow n := by
      unfold two
      rw [add_mul', one_mul']
    rw [e, f, g]
    apply lt_of_lt_of_atMost _ (pow n + 1) _ (lt_add _ _ 1 ih)
    intro k
    rw [add_comm (pow n) (pow n), add_comm (pow n) 1] at k
    exact one_atMost_pow n (lt_of_add _ _ _ k)

theorem pow_atMost_height (n : Nat) : AtMost (pow n : R) (height n) := by
  intro k
  apply one_atMost_pow (R := R) n
  apply lt_of_mul _ _ (pow n) (pow_pos n)
  rw [mul_one]
  exact k

/-- The heights of the rows exceed every number. -/
theorem row_above (a : R) : ∃ n : Nat, a < height n := by
  obtain ⟨z, _, hz⟩ := round_down a
  have key : ∀ m : Int, a < whole m → ∃ n : Nat, a < height n := by
    intro m hm
    cases m with
    | ofNat n =>
      exact ⟨n, lt_of_lt_of_atMost _ _ _ (lt_trans _ _ _ hm (whole_lt_pow n)) (pow_atMost_height n)⟩
    | negSucc n =>
      have neg : AtMost (whole (Int.negSucc n) : R) (whole 0) :=
        whole_atMost _ _ (Int.le_of_lt (Int.negSucc_lt_zero n))
      rw [whole_zero] at neg
      exact ⟨0, lt_trans _ _ _ (lt_of_lt_of_atMost _ _ _ hm neg) (height_pos 0)⟩
  exact key (z + 1) hz

/-- Every positive height lies in a row. -/
theorem row_exists (y : R) (hy : 0 < y) :
    ∃ k : Int, AtMost (height k) y ∧ y < height (k + 1) := by
  obtain ⟨n, hn⟩ := row_above (inv y)
  obtain ⟨m, hm⟩ := row_above y
  have below : height (-(n : Int)) < y := by
    apply lt_of_mul _ _ (height n) (height_pos n)
    rw [height_cancel, ← mul_inv y hy, mul_comm (height n) y]
    exact mul_lt _ _ y hy hn
  apply find_row y (n + m) (-(n : Int)) (atMost_of_lt _ _ below)
  have e : -(n : Int) + ((n + m : Nat) : Int) = m := by
    change -(n : Int) + ((n : Int) + (m : Int)) = m
    rw [← Int.add_assoc, Int.add_left_neg, Int.zero_add]
  rw [e]
  exact hm

/-! ## 6. Points, motions and tiles -/

/-- A point of F⁴: a point (x, y) of the half-plane and a vector (u, v). We ask for 0 < y later. -/
structure Point (R : Type) where
  x : R
  y : R
  u : R
  v : R

/-- The label of a tile: row, box in the row, and the two steps in the grid. -/
structure Label where
  k : Int
  m : Int
  a : Int
  b : Int

/-- The motion of F⁴ that belongs to a label. On (x, y) it is z ↦ 4ᵏ(z + m). On the vector it adds
(a, b) and then applies the matrix with rows (2ᵏ, 2ᵏm) and (0, 2⁻ᵏ). -/
def move (t : Label) (p : Point R) : Point R where
  x := height t.k * (p.x + whole t.m)
  y := height t.k * p.y
  u := pow t.k * ((p.u + whole t.a) + whole t.m * (p.v + whole t.b))
  v := pow (-t.k) * (p.v + whole t.b)

/-- The motion backward. -/
def back (t : Label) (p : Point R) : Point R where
  x := height (-t.k) * p.x + -whole t.m
  y := height (-t.k) * p.y
  u := (pow (-t.k) * p.u + -(whole t.m * (pow t.k * p.v))) + -whole t.a
  v := pow t.k * p.v + -whole t.b

theorem cancel_left (c d a : R) (h : c * d = 1) : c * (d * a) = a := by
  rw [← mul_assoc, h, one_mul']

theorem pow_cancel' (k : Int) : (pow (-k) * pow k : R) = 1 := by rw [mul_comm, pow_cancel]
theorem height_cancel' (k : Int) : (height (-k) * height k : R) = 1 := by
  rw [mul_comm, height_cancel]

theorem move_back (t : Label) (p : Point R) : move t (back t p) = p := by
  unfold move back
  cases p with
  | mk x y u v =>
    simp only [undo_add, cancel_left _ _ _ (height_cancel t.k), cancel_left _ _ _ (pow_cancel t.k),
      cancel_left _ _ _ (pow_cancel' t.k)]

theorem back_move (t : Label) (p : Point R) : back t (move t p) = p := by
  unfold move back
  cases p with
  | mk x y u v =>
    simp only [add_undo, cancel_left _ _ _ (height_cancel' t.k), cancel_left _ _ _ (pow_cancel t.k),
      cancel_left _ _ _ (pow_cancel' t.k)]

/-- `a` lies between 0 and `b`, ends included. -/
def Within (a b : R) : Prop := AtMost 0 a ∧ AtMost a b
/-- `a` lies strictly between 0 and `b`. -/
def Inside (a b : R) : Prop := 0 < a ∧ a < b

/-- The one tile: 0 ≤ x ≤ 1, 1 ≤ y ≤ 4, 0 ≤ u ≤ 1, 0 ≤ v ≤ 1. -/
def Base (p : Point R) : Prop :=
  Within p.x 1 ∧ (AtMost 1 p.y ∧ AtMost p.y (two * two)) ∧ Within p.u 1 ∧ Within p.v 1

/-- The tile without its border. -/
def BaseInterior (p : Point R) : Prop :=
  Inside p.x 1 ∧ (1 < p.y ∧ p.y < two * two) ∧ Inside p.u 1 ∧ Inside p.v 1

/-- The tile with label `t` is the image of the one tile under the motion `move t`. -/
def InTile (t : Label) (p : Point R) : Prop := ∃ q, Base q ∧ move t q = p
def InInterior (t : Label) (p : Point R) : Prop := ∃ q, BaseInterior q ∧ move t q = p

/-! ## 7. The tiles cover the space -/

/-- Rounding down, written as a shift into the unit step. -/
theorem shift_into_unit (a : R) : ∃ n : Int, Within (a + -whole n) 1 := by
  obtain ⟨n, low, high⟩ := round_down a
  refine ⟨n, ?_, ?_⟩
  · intro h
    apply low
    have k := lt_add _ _ (whole n) h
    rw [undo_add, zero_add'] at k
    exact k
  · apply atMost_of_lt
    apply lt_of_add _ _ (whole n)
    rw [undo_add, add_comm 1, ← whole_one, ← whole_add]
    exact high

/-- Every point of F⁴ lies in a tile. -/
theorem tiles_cover (p : Point R) (hy : 0 < p.y) : ∃ t : Label, InTile t p := by
  obtain ⟨k, low, high⟩ := row_exists p.y hy
  obtain ⟨m, hm⟩ := shift_into_unit (height (-k) * p.x)
  obtain ⟨b, hb⟩ := shift_into_unit (pow k * p.v)
  obtain ⟨a, ha⟩ := shift_into_unit (pow (-k) * p.u + -(whole m * (pow k * p.v)))
  refine ⟨⟨k, m, a, b⟩, back ⟨k, m, a, b⟩ p, ⟨hm, ⟨?_, ?_⟩, ha, hb⟩, move_back _ p⟩
  · intro h
    apply low
    have g := mul_lt _ _ (height k) (height_pos k) h
    change height k * (height (-k) * p.y) < height k * 1 at g
    rw [cancel_left _ _ _ (height_cancel k), mul_one] at g
    exact g
  · apply atMost_of_lt
    apply lt_of_mul _ _ (height k) (height_pos k)
    change height k * (height (-k) * p.y) < height k * (two * two)
    rw [cancel_left _ _ _ (height_cancel k), mul_comm, ← height_next]
    exact high

/-! ## 8. The tiles do not overlap -/

/-- Shifting by whole numbers into the inside of the unit step works in one way only. -/
theorem same_shift (c d : R) (m n : Int) (hc : Inside c 1) (hd : Inside d 1)
    (h : c + whole m = d + whole n) : m = n := by
  have step : ∀ (c : R) (m : Int), Inside c 1 → whole m < c + whole m ∧ c + whole m < whole (m + 1) := by
    intro c m hc
    constructor
    · have k := lt_add _ _ (whole m) hc.1
      rw [zero_add'] at k
      exact k
    · rw [whole_add, whole_one, add_comm (whole m) 1]
      exact lt_add _ _ _ hc.2
  apply same_step (c + whole m) m n (step c m hc)
  rw [h]
  exact step d n hd

theorem mul_cancel (c a b : R) (hc : 0 < c) (h : c * a = c * b) : a = b := by
  have k := congrArg (fun t => inv c * t) h
  change inv c * (c * a) = inv c * (c * b) at k
  rw [cancel_left _ _ _ (by rw [mul_comm]; exact mul_inv c hc),
    cancel_left _ _ _ (by rw [mul_comm]; exact mul_inv c hc)] at k
  exact k

/-- A point inside two tiles shows that the two labels are equal. -/
theorem tiles_do_not_overlap (s t : Label) (p : Point R)
    (hs : InInterior s p) (ht : InInterior t p) : s = t := by
  obtain ⟨c, hc, ec⟩ := hs
  obtain ⟨d, hd, ed⟩ := ht
  cases s with
  | mk k m a b =>
  cases t with
  | mk l n a' b' =>
  have both : move ⟨k, m, a, b⟩ c = move ⟨l, n, a', b'⟩ d := ec.trans ed.symm
  -- The heights give the row.
  have ey : height k * c.y = height l * d.y := congrArg Point.y both
  have row : ∀ (k : Int) (y : R), 1 < y ∧ y < two * two →
      height k < height k * y ∧ height k * y < height (k + 1) := by
    intro k y hy
    constructor
    · have g := mul_lt _ _ (height k) (height_pos k) hy.1
      rw [mul_one] at g
      exact g
    · rw [height_next, mul_comm (two * two)]
      exact mul_lt _ _ _ (height_pos k) hy.2
  have ek : k = l := by
    apply same_row (height k * c.y) k l (row k c.y hc.2.1)
    rw [ey]
    exact row l d.y hd.2.1
  cases ek
  -- In one row the first coordinate gives the box.
  have ex : height k * (c.x + whole m) = height k * (d.x + whole n) := congrArg Point.x both
  have em : m = n := same_shift _ _ _ _ hc.1 hd.1 (mul_cancel _ _ _ (height_pos k) ex)
  cases em
  -- Over one box the last coordinate gives the strip of the grid.
  have ev : pow (-k) * (c.v + whole b) = pow (-k) * (d.v + whole b') := congrArg Point.v both
  have ev' := mul_cancel _ _ _ (pow_pos (-k)) ev
  have eb : b = b' := same_shift _ _ _ _ hc.2.2.2 hd.2.2.2 ev'
  -- In one strip the third coordinate gives the parallelogram.
  have eu : pow k * ((c.u + whole a) + whole m * (c.v + whole b)) =
      pow k * ((d.u + whole a') + whole m * (d.v + whole b')) := congrArg Point.u both
  have eu' := mul_cancel _ _ _ (pow_pos k) eu
  rw [ev'] at eu'
  have ea : a = a' := same_shift _ _ _ _ hc.2.2.1 hd.2.2.1 (add_cancel _ _ _ eu')
  rw [ea, eb]

/-! ## 9. The motions keep lengths -/

/-- The squared length of a small step (dx, dy, du, dv) at a point, multiplied by y². The formula is
(dx² + dy²) + y((du − x·dv)² + (y·dv)²). -/
def lengthTimes (p d : Point R) : R :=
  (d.x * d.x + d.y * d.y) +
    p.y * ((d.u + -(p.x * d.v)) * (d.u + -(p.x * d.v)) + (p.y * d.v) * (p.y * d.v))

/-- What a motion does to a small step: the shifts drop out. -/
def moveStep (t : Label) (d : Point R) : Point R where
  x := height t.k * d.x
  y := height t.k * d.y
  u := pow t.k * (d.u + whole t.m * d.v)
  v := pow (-t.k) * d.v

theorem mul_neg' (a b : R) : a * -b = -(a * b) := by
  apply add_cancel (c := a * b)
  rw [← mul_add, add_comm (-b) b, add_neg, mul_zero', add_comm, add_neg]

theorem neg_add' (a b : R) : -(a + b) = -a + -b := by
  apply add_cancel (c := a + b)
  rw [add_comm (-(a + b)), add_neg, add_comm (-a) (-b), add_assoc, ← add_assoc (-a) a b,
    add_comm (-a) a, add_neg, zero_add', add_comm, add_neg]

/-- 4ᵏ · 2⁻ᵏ = 2ᵏ -/
theorem height_pow (k : Int) (a : R) : height k * (pow (-k) * a) = pow k * a := by
  unfold height
  rw [mul_assoc, cancel_left _ _ _ (pow_cancel k)]

/-- Both sides of the length formula are multiplied by (4ᵏ)², and y² is multiplied by the same
number, so the length itself does not change. -/
theorem motions_keep_length (t : Label) (p d : Point R) :
    lengthTimes (move t p) (moveStep t d) = (height t.k * height t.k) * lengthTimes p d := by
  have first : pow t.k * (d.u + whole t.m * d.v) +
      -((height t.k * (p.x + whole t.m)) * (pow (-t.k) * d.v)) =
      pow t.k * (d.u + -(p.x * d.v)) := by
    rw [mul_assoc, mul_left_comm' (p.x + whole t.m), height_pow, ← mul_neg', ← mul_add,
      add_mul', neg_add', add_comm (-(p.x * d.v)), add_assoc, ← add_assoc (whole t.m * d.v),
      add_neg, zero_add']
  have second : (height t.k * p.y) * (pow (-t.k) * d.v) = pow t.k * (p.y * d.v) := by
    rw [mul_assoc, mul_left_comm' p.y, height_pow]
  unfold lengthTimes
  change (height t.k * d.x) * (height t.k * d.x) + (height t.k * d.y) * (height t.k * d.y) +
    (height t.k * p.y) * ((pow t.k * (d.u + whole t.m * d.v) +
      -((height t.k * (p.x + whole t.m)) * (pow (-t.k) * d.v))) *
      (pow t.k * (d.u + whole t.m * d.v) +
      -((height t.k * (p.x + whole t.m)) * (pow (-t.k) * d.v))) +
      ((height t.k * p.y) * (pow (-t.k) * d.v)) * ((height t.k * p.y) * (pow (-t.k) * d.v))) = _
  rw [first, second, mul_swap (height t.k) d.x, mul_swap (height t.k) d.y,
    mul_swap (pow t.k) (d.u + -(p.x * d.v)), mul_swap (pow t.k) (p.y * d.v)]
  change _ + (height t.k * p.y) * (height t.k * _ + height t.k * _) = _
  rw [← mul_add (height t.k), mul_swap (height t.k) p.y, ← mul_add, ← mul_add]

/-- The heights in the length formula grow by the factor 4ᵏ. -/
theorem move_height (t : Label) (p : Point R) : (move t p).y = height t.k * p.y := rfl

/-- The matrix of a motion has determinant 1. Its lower left entry is 0. -/
theorem motions_have_det_one (t : Label) : (pow t.k * pow (-t.k) : R) = 1 := pow_cancel t.k

/-! ## 10. One symmetry, and no bounded block -/

/-- Go up `j` rows and keep the rest of the label. -/
def climb (j : Int) (t : Label) : Label := ⟨j + t.k, t.m, t.a, t.b⟩

theorem pow_add_nat (n : Nat) (k : Int) : (pow (n + k) : R) = pow n * pow k := by
  induction n with
  | zero =>
    change (pow (0 + k) : R) = 1 * pow k
    rw [Int.zero_add, one_mul']
  | succ n ih =>
    have e : ((n + 1 : Nat) : Int) + k = ((n : Int) + k) + 1 := by
      change ((n : Int) + 1) + k = ((n : Int) + k) + 1
      rw [Int.add_assoc, Int.add_comm 1 k, ← Int.add_assoc]
    have f : (pow ((n + 1 : Nat) : Int) : R) = two * pow n := pow_next n
    rw [e, pow_next, ih, f, mul_assoc]

theorem pow_add (j k : Int) : (pow (j + k) : R) = pow j * pow k := by
  cases j with
  | ofNat n => exact pow_add_nat n k
  | negSucc n =>
    have h : (pow ((n + 1 : Nat) + (Int.negSucc n + k)) : R) = pow ((n + 1 : Nat) : Int) * pow (Int.negSucc n + k) :=
      pow_add_nat (n + 1) _
    have e : ((n + 1 : Nat) : Int) + (Int.negSucc n + k) = k := by
      rw [← Int.add_assoc]
      change (((n + 1 : Nat) : Int) + -((n + 1 : Nat) : Int)) + k = k
      rw [Int.add_right_neg, Int.zero_add]
    rw [e] at h
    rw [h, cancel_left]
    exact pow_cancel' (n + 1 : Nat)

/-- Stretching by 4ʲ carries the tile `t` onto the tile `climb j t`, for every `j`. -/
theorem stretching_is_a_symmetry (j : Int) (t : Label) (q : Point R) :
    move ⟨j, 0, 0, 0⟩ (move t q) = move (climb j t) q := by
  have hh : (height (j + t.k) : R) = height j * height t.k := by
    unfold height
    rw [pow_add, mul_swap]
  have hn : (pow (-(j + t.k)) : R) = pow (-j) * pow (-t.k) := by rw [Int.neg_add, pow_add]
  have zero_mul : ∀ a : R, 0 * a = 0 := fun a => by rw [mul_comm, mul_zero']
  unfold move climb
  simp only [whole_zero, add_zero, zero_mul, hh, hn, pow_add, mul_assoc]

/-- A sideways shift that fits the walls of every row is zero. -/
theorem no_sideways_shift (c : R) (h : ∀ k : Int, ∃ n : Int, c = height k * whole n) : c = 0 := by
  have small : ∀ e : R, (∀ k : Int, ∃ n : Int, e = height k * whole n) → ¬ 0 < e := by
    intro e he pos
    obtain ⟨k, hk⟩ := row_above e
    obtain ⟨n, hn⟩ := he k
    have low : (whole 0 : R) < whole n := by
      apply lt_of_mul _ _ (height k) (height_pos k)
      rw [whole_zero, mul_zero', ← hn]
      exact pos
    have high : (whole n : R) < whole 1 := by
      apply lt_of_mul _ _ (height k) (height_pos k)
      rw [← hn, whole_one, mul_one]
      exact hk
    cases Int.lt_or_le 0 n with
    | inl g => exact whole_atMost 1 n g high
    | inr g => exact whole_atMost n 0 g low
  cases lt_total c 0 with
  | inl neg =>
    apply absurd _ (small (-c) _)
    · have k := lt_add _ _ (-c) neg
      rw [add_neg, zero_add'] at k
      exact k
    · intro k
      obtain ⟨n, hn⟩ := h k
      exact ⟨-n, by rw [whole_neg, mul_neg', ← hn]⟩
  | inr g =>
    cases g with
    | inl e => exact e
    | inr pos => exact absurd pos (small c h)

/-- A label with a larger box number than all labels of a list. -/
theorem box_beyond (L : List Label) : ∃ m : Int, ∀ s, s ∈ L → s.m < m := by
  induction L with
  | nil => exact ⟨0, fun s hs => by cases hs⟩
  | cons t L ih =>
    obtain ⟨m, hm⟩ := ih
    cases Int.lt_or_le t.m m with
    | inl h =>
      refine ⟨m, fun s hs => ?_⟩
      cases hs with
      | head => exact h
      | tail _ hs => exact hm s hs
    | inr h =>
      refine ⟨t.m + 1, fun s hs => ?_⟩
      cases hs with
      | head => exact Int.lt_add_one_of_le (Int.le_refl _)
      | tail _ hs => exact Int.lt_add_one_of_le (Int.le_of_lt (Int.lt_of_lt_of_le (hm s hs) h))

/-- The half-turn of every flat plane: (u, v) becomes (-u, -v). -/
def halfTurn (p : Point R) : Point R := ⟨p.x, p.y, -p.u, -p.v⟩

/-- The label of the tile that the half-turn reaches. -/
def turnLabel (t : Label) : Label := ⟨t.k, t.m, -(t.a + 1), -(t.b + 1)⟩

/-- The half-turn of the unit square around its center. -/
def turnBase (q : Point R) : Point R := ⟨q.x, q.y, 1 + -q.u, 1 + -q.v⟩

/-- The half-turn carries the tile `t` onto the tile `turnLabel t`. -/
theorem half_turn_is_a_symmetry (t : Label) (q : Point R) :
    halfTurn (move t q) = move (turnLabel t) (turnBase q) := by
  have shift : ∀ (a : R) (n : Int), (1 + -a) + whole (-(n + 1)) = -(a + whole n) := by
    intro a n
    rw [whole_neg, whole_add, whole_one, neg_add', neg_add', add_comm 1 (-a), add_assoc,
      add_comm (-whole n), ← add_assoc 1, add_neg, zero_add']
  have third : ∀ c e m f : R, -(c * (e + m * f)) = c * (-e + m * -f) := by
    intro c e m f
    rw [mul_neg' m f, ← neg_add', mul_neg']
  unfold halfTurn move turnLabel turnBase
  simp only [shift, third, mul_neg']

/-- However many tiles you collect, some tile has a box number that none of them has. -/
theorem no_finite_block (L : List Label) : ∃ t : Label, ∀ s, s ∈ L → s.m ≠ t.m := by
  obtain ⟨m, hm⟩ := box_beyond L
  refine ⟨⟨0, m, 0, 0⟩, fun s hs same => ?_⟩
  have less := hm s hs
  rw [same] at less
  exact Int.lt_irrefl m less

/-- Stretching and the half-turn never change the box number. So they cannot carry a finite
collection of tiles onto all tiles. -/
theorem symmetries_keep_box (j : Int) (t : Label) :
    (climb j t).m = t.m ∧ (turnLabel t).m = t.m := ⟨rfl, rfl⟩

/-! ## 11. The result and what it rests on -/

/-- The main theorem: the images of one tile cover F⁴, and no point lies inside two of them. -/
theorem one_tile_fills_F4 :
    (∀ p : Point R, 0 < p.y → ∃ t : Label, InTile t p) ∧
    (∀ (s t : Label) (p : Point R), InInterior s p → InInterior t p → s = t) :=
  ⟨tiles_cover, tiles_do_not_overlap⟩

/-- The same statement for points whose coordinates are fractions. No law is assumed here. -/
theorem one_tile_fills_rational_F4 :
    (∀ p : Point Rat, 0 < p.y → ∃ t : Label, InTile t p) ∧
    (∀ (s t : Label) (p : Point Rat), InInterior s p → InInterior t p → s = t) :=
  one_tile_fills_F4

#print axioms one_tile_fills_F4
#print axioms one_tile_fills_rational_F4
#print axioms motions_keep_length
#print axioms stretching_is_a_symmetry
#print axioms half_turn_is_a_symmetry
#print axioms no_sideways_shift
#print axioms no_finite_block
