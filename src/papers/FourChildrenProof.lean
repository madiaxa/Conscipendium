import Mathlib

/- Companion to tiling-four-children.pdf. Proved here: the 65 records, the legal infinite example, no legal
   array repeats along a row, edges recognize each other, labels are recovered and the two obstructions.
   Not formalized: the geometric step from an arbitrary tiling by the 65 shapes to a legal array,
   the final assembly of Theorems A and B, and the classification of isometries.
   Lean 4.37.1 with Mathlib v4.37.1. Written by Claude (Anthropic), 2 January 2027. Not peer reviewed. -/

/-! # Records, rows, profiles and labels -/

namespace FourChildrenFull
open Finset Polynomial Filter Topology

/-! ## The record list -/

/-- Partial sums of a word of four digits, starting from the left carry. -/
def part (L c₀ c₁ c₂ c₃ : ℤ) : Fin 5 → ℤ :=
  ![L, L + c₀, L + c₀ + c₁, L + c₀ + c₁ + c₂, L + c₀ + c₁ + c₂ + c₃]

/-- The strip test of the paper, with a real slope and a real starting height. -/
def Legal (k d L R c₀ c₁ c₂ c₃ : ℤ) : Prop :=
  c₀ + c₁ + c₂ + c₃ = k * d + R - L ∧ ∃ α U : ℝ,
    (k = 5 ∧ 1 ≤ α ∧ α < 4 / 3 ∨ k = 3 ∧ 4 / 3 ≤ α ∧ α < 5 / 3) ∧
    ∀ j : Fin 5, (part L c₀ c₁ c₂ c₃ j : ℝ) ≤ U + j * k * α / 4 ∧
      U + j * k * α / 4 < part L c₀ c₁ c₂ c₃ j + 1

/-- Lower bounds for twelve times the slope of the children. -/
def low (k : ℤ) (s : Fin 5 → ℤ) (p : Fin 5 × Fin 5) : ℤ :=
  if p.1 < p.2 then 12 / ((p.2 : ℤ) - p.1) * (s p.2 - s p.1 - 1) else if k = 5 then 15 else 12
/-- Upper bounds for twelve times the slope of the children. -/
def high (k : ℤ) (s : Fin 5 → ℤ) (p : Fin 5 × Fin 5) : ℤ :=
  if p.1 < p.2 then 12 / ((p.2 : ℤ) - p.1) * (s p.2 - s p.1 + 1) else if k = 5 then 20 else 15

/-- The test with integers only. -/
def Test (k d L R c₀ c₁ c₂ c₃ : ℤ) : Prop :=
  c₀ + c₁ + c₂ + c₃ = k * d + R - L ∧
    ∀ p q, low k (part L c₀ c₁ c₂ c₃) p < high k (part L c₀ c₁ c₂ c₃) q
instance (k d L R c₀ c₁ c₂ c₃ : ℤ) : Decidable (Test k d L R c₀ c₁ c₂ c₃) :=
  inferInstanceAs (Decidable (_ ∧ _))

theorem scale (i j : Fin 5) (h : i < j) :
    (((12 / ((j : ℤ) - i) : ℤ)) : ℝ) * ((j : ℝ) - i) = 12 ∧ 0 < (((12 / ((j : ℤ) - i) : ℤ)) : ℝ) := by
  revert h; fin_cases i <;> fin_cases j <;> intro h <;> first | exact absurd h (by decide) | norm_num

/-- The elimination of the two real unknowns is exact. -/
theorem legal_iff (k d L R c₀ c₁ c₂ c₃ : ℤ) (hk : k = 3 ∨ k = 5) :
    Legal k d L R c₀ c₁ c₂ c₃ ↔ Test k d L R c₀ c₁ c₂ c₃ := by
  unfold Legal Test
  refine and_congr_right fun _ => ?_
  generalize part L c₀ c₁ c₂ c₃ = s
  constructor
  · rintro ⟨α, U, hα, h⟩ p q
    have range : (((if k = 5 then 15 else 12 : ℤ)) : ℝ) ≤ 3 * k * α ∧
        3 * k * α < ((if k = 5 then 20 else 15 : ℤ) : ℝ) := by
      rcases hα with ⟨rfl, h1, h2⟩ | ⟨rfl, h1, h2⟩ <;> norm_num <;> constructor <;> linarith
    have lo : ((low k s p : ℤ) : ℝ) ≤ 3 * k * α := by
      unfold low; split_ifs with h1 h2
      · obtain ⟨e, pos⟩ := scale _ _ h1
        have a := (h p.1).2
        have b := (h p.2).1
        push_cast at e pos ⊢
        have c : (s p.2 - s p.1 - 1 : ℝ) ≤ ((p.2 : ℝ) - p.1) * (k * α / 4) := by linarith
        calc _ ≤ _ := mul_le_mul_of_nonneg_left c pos.le
          _ = _ := by rw [← mul_assoc, e]; ring
      · simpa [h2] using range.1
      · simpa [h2] using range.1
    have hi : 3 * k * α < ((high k s q : ℤ) : ℝ) := by
      unfold high; split_ifs with h1 h2
      · obtain ⟨e, pos⟩ := scale _ _ h1
        have a := (h q.1).1
        have b := (h q.2).2
        push_cast at e pos ⊢
        have c : ((q.2 : ℝ) - q.1) * (k * α / 4) < (s q.2 - s q.1 + 1 : ℝ) := by linarith
        calc _ = _ := by rw [show 3 * (k : ℝ) * α = 12 * (k * α / 4) by ring, ← e, mul_assoc]
          _ < _ := mul_lt_mul_of_pos_left c pos
      · simpa [h2] using range.2
      · simpa [h2] using range.2
    exact_mod_cast lo.trans_lt hi
  · intro h
    obtain ⟨p, hp⟩ := Finite.exists_max (low k s)
    obtain ⟨q, hq⟩ := Finite.exists_min (high k s)
    have pq : ((low k s p : ℤ) : ℝ) < high k s q := by exact_mod_cast h p q
    set x : ℝ := ((low k s p : ℤ) + (high k s q : ℤ)) / 2 with hx
    have xl : ∀ r, ((low k s r : ℤ) : ℝ) < x := fun r => by
      have : ((low k s r : ℤ) : ℝ) ≤ low k s p := by exact_mod_cast hp r
      rw [hx]; linarith
    have xh : ∀ r, x < ((high k s r : ℤ) : ℝ) := fun r => by
      have : ((high k s q : ℤ) : ℝ) ≤ high k s r := by exact_mod_cast hq r
      rw [hx]; linarith
    have k0 : (k : ℝ) ≠ 0 := by rcases hk with rfl | rfl <;> norm_num
    obtain ⟨m, hm⟩ := Finite.exists_max fun j : Fin 5 => (s j : ℝ) - j * (x / 12)
    have bounds : ∀ i j : Fin 5, i < j → (s j - s i - 1 : ℝ) < ((j : ℝ) - i) * (x / 12) ∧
        ((j : ℝ) - i) * (x / 12) < s j - s i + 1 := by
      intro i j hij
      obtain ⟨e, pos⟩ := scale _ _ hij
      have a := xl (i, j)
      have b := xh (i, j)
      unfold low at a; unfold high at b
      rw [ite_eq_left hij] at a b
      push_cast at a b e pos
      constructor <;> refine lt_of_mul_lt_mul_left ?_ pos.le
      · calc _ < x := a
          _ = _ := by rw [← mul_assoc, e]; ring
      · calc _ = x := by rw [← mul_assoc, e]; ring
          _ < _ := b
    refine ⟨x / (3 * k), (s m : ℝ) - m * (x / 12), ?_, fun j => ?_⟩
    · have a := xl (0, 0)
      have b := xh (0, 0)
      unfold low at a; unfold high at b
      rcases hk with rfl | rfl
      · right; norm_num at a b ⊢; constructor <;> linarith
      · left; norm_num at a b ⊢; constructor <;> linarith
    · have e : (j : ℝ) * k * (x / (3 * k)) / 4 = j * (x / 12) := by field_simp; ring
      rw [e]
      refine ⟨by linarith [hm j], ?_⟩
      rcases lt_trichotomy j m with h1 | rfl | h1
      · linarith [(bounds j m h1).1]
      · linarith
      · linarith [(bounds m j h1).2]

/-- All candidates (L, R, d, c₀, c₁, c₂, c₃) that pass the test. -/
def records (k : ℤ) : Finset (ℤ × ℤ × ℤ × ℤ × ℤ × ℤ × ℤ) :=
  (Ico 0 k ×ˢ Ico 0 k ×ˢ {1, 2} ×ˢ {1, 2} ×ˢ {1, 2} ×ˢ {1, 2} ×ˢ {1, 2}).filter
    fun r => Test k r.2.2.1 r.1 r.2.1 r.2.2.2.1 r.2.2.2.2.1 r.2.2.2.2.2.1 r.2.2.2.2.2.2

set_option maxRecDepth 100000 in
/-- Fifteen records for factor 3 and fifty for factor 5. -/
theorem record_count : (records 3).card = 15 ∧ (records 5).card = 50 := by
  constructor <;> decide +kernel

/-! ## A complete example of rows -/

/-- The change of slope from one row to the next. -/
noncomputable def step (α : ℝ) : ℝ := if α < 4 / 3 then 5 * α / 4 else 3 * α / 4
theorem step_bij : Set.BijOn step (Set.Ico 1 (5 / 3)) (Set.Ico 1 (5 / 3)) := by
  refine ⟨fun x ⟨h1, h2⟩ => ?_, fun x ⟨h1, h2⟩ y ⟨h3, h4⟩ e => ?_, fun y ⟨h1, h2⟩ => ?_⟩
  · unfold step; split_ifs <;> constructor <;> linarith
  · unfold step at e; split_ifs at e <;> linarith
  · by_cases h : 5 / 4 ≤ y
    · refine ⟨4 * y / 5, ⟨by linarith, by linarith⟩, ?_⟩
      unfold step; rw [ite_eq_left (by linarith)]; ring
    · have h := not_le.mp h
      refine ⟨4 * y / 3, ⟨by linarith, by linarith⟩, ?_⟩
      unfold step; rw [ite_eq_right (by linarith)]; ring

/-- The slopes of all rows, above and below row zero. -/
noncomputable def slope (n : ℤ) : ℝ :=
  (((step_bij.equiv step) ^ n : Equiv.Perm (Set.Ico (1 : ℝ) (5 / 3))) ⟨1, by norm_num⟩ : ℝ)
theorem slope_mem (n : ℤ) : 1 ≤ slope n ∧ slope n < 5 / 3 :=
  (((step_bij.equiv step) ^ n : Equiv.Perm (Set.Ico (1 : ℝ) (5 / 3))) ⟨1, by norm_num⟩).property
theorem slope_step (n : ℤ) : slope (n + 1) = step (slope n) := by
  unfold slope; rw [add_comm, zpow_add, zpow_one]; rfl
/-- The factor of a row. -/
noncomputable def factor (n : ℤ) : ℤ := if slope n < 4 / 3 then 5 else 3
theorem slope_factor (n : ℤ) : 4 * slope (n + 1) = factor n * slope n := by
  rw [slope_step]; unfold step factor; split_ifs <;> push_cast <;> ring
/-- The digit at position i of row n. -/
noncomputable def digit (n i : ℤ) : ℤ := ⌊((i + 1 : ℤ) : ℝ) * slope n⌋ - ⌊(i : ℝ) * slope n⌋
/-- The carry at the left wall of position i of row n. -/
noncomputable def carry (n i : ℤ) : ℤ := ⌊factor n * (i * slope n)⌋ - factor n * ⌊(i : ℝ) * slope n⌋

theorem digit_range (n i : ℤ) : digit n i = 1 ∨ digit n i = 2 := by
  obtain ⟨h1, h2⟩ := slope_mem n
  have a := Int.floor_le ((i : ℝ) * slope n)
  have b := Int.lt_floor_add_one ((i : ℝ) * slope n)
  have c := Int.floor_le (((i + 1 : ℤ) : ℝ) * slope n)
  have d := Int.lt_floor_add_one (((i + 1 : ℤ) : ℝ) * slope n)
  have e : ((i + 1 : ℤ) : ℝ) * slope n = i * slope n + slope n := by push_cast; ring
  have l : (0 : ℝ) < digit n i := by unfold digit; rw [Int.cast_sub]; linarith
  have u : (digit n i : ℝ) < 3 := by unfold digit; rw [Int.cast_sub]; linarith
  have l : 0 < digit n i := by exact_mod_cast l
  have u : digit n i < 3 := by exact_mod_cast u
  omega

theorem factor_cases (n : ℤ) : factor n = 3 ∨ factor n = 5 := by
  unfold factor; split_ifs <;> simp

theorem carry_range (n i : ℤ) : 0 ≤ carry n i ∧ carry n i < factor n := by
  have k0 : (0 : ℝ) < factor n := by rcases factor_cases n with h | h <;> rw [h] <;> norm_num
  have a := Int.floor_le ((i : ℝ) * slope n)
  have b := Int.lt_floor_add_one ((i : ℝ) * slope n)
  unfold carry
  constructor
  · rw [sub_nonneg, Int.le_floor]; push_cast; gcongr
  · rw [sub_lt_iff_lt_add, Int.floor_lt]; push_cast
    calc _ < (factor n : ℝ) * (⌊(i : ℝ) * slope n⌋ + 1) := by gcongr
      _ = _ := by ring

/-- The floors of a row at the slots of the row above it. -/
theorem slots (n i j : ℤ) :
    ((4 * i + j : ℤ) : ℝ) * slope (n + 1) = factor n * (i * slope n) + j * factor n * slope n / 4 := by
  have := slope_factor n
  push_cast; linear_combination (i + j / 4 : ℝ) * this

/-- **Every wall of the example fits.** The box at position i of row n has a legal record, its right
carry is the left carry of the next box and its slots carry the digits of the row below. -/
theorem example_legal (n i : ℤ) : Legal (factor n) (digit n i) (carry n i) (carry n (i + 1))
    (digit (n + 1) (4 * i)) (digit (n + 1) (4 * i + 1)) (digit (n + 1) (4 * i + 2))
    (digit (n + 1) (4 * i + 3)) := by
  have s0 := slots n i 0
  have s4 := slots n i 4
  have e4 : ⌊((4 * i + 4 : ℤ) : ℝ) * slope (n + 1)⌋ = ⌊factor n * (((i + 1 : ℤ) : ℝ) * slope n)⌋ := by
    rw [s4]; congr 1; push_cast; ring
  have e0 : ⌊((4 * i : ℤ) : ℝ) * slope (n + 1)⌋ = ⌊factor n * ((i : ℝ) * slope n)⌋ := by
    congr 1; push_cast at s0 ⊢; linarith
  have t1 : 4 * i + 1 + 1 = 4 * i + 2 := by ring
  have t2 : 4 * i + 2 + 1 = 4 * i + 3 := by ring
  have t3 : 4 * i + 3 + 1 = 4 * i + 4 := by ring
  constructor
  · unfold digit carry; rw [t1, t2, t3, e4, e0]; ring
  · refine ⟨slope n, factor n * (i * slope n - ⌊(i : ℝ) * slope n⌋), ?_, ?_⟩
    · obtain ⟨h1, h2⟩ := slope_mem n
      unfold factor; split_ifs with h
      · left; exact ⟨rfl, h1, h⟩
      · right; exact ⟨rfl, not_lt.mp h, h2⟩
    · have val : ∀ j : Fin 5, part (carry n i) (digit (n + 1) (4 * i)) (digit (n + 1) (4 * i + 1))
          (digit (n + 1) (4 * i + 2)) (digit (n + 1) (4 * i + 3)) j =
          ⌊((4 * i + (j : ℕ) : ℤ) : ℝ) * slope (n + 1)⌋ - factor n * ⌊(i : ℝ) * slope n⌋ := by
        intro j
        fin_cases j <;> simp only [part, digit, carry, t1, t2, t3] <;> rw [← e0] <;> simp
      intro j
      rw [val j]
      have sj := slots n i (j : ℕ)
      have a := Int.floor_le (((4 * i + (j : ℕ) : ℤ) : ℝ) * slope (n + 1))
      have b := Int.lt_floor_add_one (((4 * i + (j : ℕ) : ℤ) : ℝ) * slope (n + 1))
      rw [sj] at a b
      rw [sj]
      push_cast at a b ⊢
      constructor <;> linarith

/-! ## No assembly of rows repeats a row -/

/-- Rows of boxes with matching records. Each row may have its own origin. -/
structure Assembly where
  d : ℤ → ℤ → ℤ
  k : ℤ → ℤ
  u : ℤ → ℤ → ℤ
  o : ℤ → ℤ
  digit : ∀ n i, 1 ≤ d n i ∧ d n i ≤ 2
  odd : ∀ n, k n = 3 ∨ k n = 5
  carry : ∀ n i, 0 ≤ u n i ∧ u n i < 5
  rule : ∀ n i, d (n + 1) (4 * i + o n) + d (n + 1) (4 * i + o n + 1) + d (n + 1) (4 * i + o n + 2) +
    d (n + 1) (4 * i + o n + 3) = k n * d n i + u n (i + 1) - u n i

/-- The sum of a stretch of digits. -/
def total (f : ℤ → ℤ) (a : ℤ) (m : ℕ) : ℤ := ∑ j ∈ range m, f (a + j)

namespace Assembly
variable (A : Assembly)
theorem row (n i : ℤ) (m : ℕ) : total (A.d (n + 1)) (4 * i + A.o n) (4 * m) =
    A.k n * total (A.d n) i m + A.u n (i + m) - A.u n i := by
  induction m with
  | zero => simp [total]
  | succ m ih =>
    have r := A.rule n (i + m)
    unfold total at ih ⊢
    rw [show 4 * (m + 1) = 4 * m + 1 + 1 + 1 + 1 by ring, sum_range_succ, sum_range_succ,
      sum_range_succ, sum_range_succ, ih, sum_range_succ]
    push_cast
    rw [show 4 * i + A.o n + 4 * (m : ℤ) = 4 * (i + m) + A.o n by ring,
      show 4 * i + A.o n + (4 * (m : ℤ) + 1) = 4 * (i + m) + A.o n + 1 by ring,
      show 4 * i + A.o n + (4 * (m : ℤ) + 2) = 4 * (i + m) + A.o n + 2 by ring,
      show 4 * i + A.o n + (4 * (m : ℤ) + 3) = 4 * (i + m) + A.o n + 3 by ring,
      ← add_assoc i]
    linear_combination r

/-- Going down p rows multiplies sums by an odd number, up to a bounded error. -/
theorem rows (n : ℤ) (p : ℕ) : ∃ K o C : ℤ, Odd K ∧ 1 ≤ K ∧ (0 < p → 2 ≤ K) ∧ 0 ≤ C ∧ ∀ (i : ℤ) (m : ℕ),
    |total (A.d (n + p)) (4 ^ p * i + o) (4 ^ p * m) - K * total (A.d n) i m| ≤ C := by
  induction p with
  | zero => exact ⟨1, 0, 0, odd_one, le_refl _, fun h => absurd h (lt_irrefl _), le_refl _, fun i m => by simp⟩
  | succ p ih =>
    obtain ⟨K, o, C, oK, K1, _, C0, h⟩ := ih
    have k0 : 3 ≤ A.k (n + p) ∧ A.k (n + p) ≤ 5 ∧ Odd (A.k (n + p)) := by
      rcases A.odd (n + p) with e | e <;> rw [e] <;> decide
    refine ⟨A.k (n + p) * K, 4 * o + A.o (n + p), 5 * C + 5, k0.2.2.mul oK, by nlinarith,
      fun _ => by nlinarith,
      by linarith, fun i m => ?_⟩
    have r := A.row (n + p) (4 ^ p * i + o) (4 ^ p * m)
    have c1 := A.carry (n + p) (4 ^ p * i + o + (4 ^ p * m : ℕ))
    have c2 := A.carry (n + p) (4 ^ p * i + o)
    have e1 : n + ((p + 1 : ℕ) : ℤ) = n + p + 1 := by push_cast; ring
    have e2 : 4 ^ (p + 1) * i + (4 * o + A.o (n + p)) = 4 * (4 ^ p * i + o) + A.o (n + p) := by ring
    have e3 : 4 ^ (p + 1) * m = 4 * (4 ^ p * m) := by ring
    rw [e1, e2, e3, r]
    have hm := abs_le.mp (h i m)
    set X := total (A.d (n + p)) (4 ^ p * i + o) (4 ^ p * m)
    set Y := total (A.d n) i m
    have b1 : A.k (n + p) * (X - K * Y) ≤ 5 * C := by nlinarith [hm.1, hm.2]
    have b2 : -(5 * C) ≤ A.k (n + p) * (X - K * Y) := by nlinarith [hm.1, hm.2]
    have e : A.k (n + p) * X + A.u (n + p) (4 ^ p * i + o + (4 ^ p * m : ℕ)) -
        A.u (n + p) (4 ^ p * i + o) - A.k (n + p) * K * Y = A.k (n + p) * (X - K * Y) +
        A.u (n + p) (4 ^ p * i + o + (4 ^ p * m : ℕ)) - A.u (n + p) (4 ^ p * i + o) := by ring
    rw [e, abs_le]
    constructor <;> linarith [c1.1, c1.2, c2.1, c2.2]

theorem outgrow (a b M : ℤ) (ha : 0 < a) (hab : a < b) : ∃ j : ℕ, M * a ^ j < b ^ j := by
  have a0 : (0 : ℝ) < a := by exact_mod_cast ha
  obtain ⟨j, hj⟩ := pow_unbounded_of_one_lt (M : ℝ) ((one_lt_div a0).mpr (by exact_mod_cast hab :
    (a : ℝ) < b))
  rw [div_pow, lt_div_iff₀ (by positivity)] at hj
  exact ⟨j, by exact_mod_cast hj⟩

/-- **No dilation survives.** No row has the digits of a row strictly below it, whatever the
horizontal shift. -/
theorem no_repeat (n s : ℤ) (p : ℕ) (hp : 0 < p) : ¬ ∀ i, A.d (n + p) (i + s) = A.d n i := by
  intro h
  obtain ⟨K, o, C, oK, K1, K2, C0, hr⟩ := A.rows n p
  have K2 := K2 hp
  set q : ℤ := 4 ^ p with hq
  have same : ∀ (a : ℤ) (m : ℕ), total (A.d (n + p)) (a + o) m = total (A.d n) (a + (o - s)) m := by
    intro a m
    refine sum_congr rfl fun j _ => ?_
    rw [← h]; congr 1; ring
  have iter : ∀ (j m : ℕ), ∃ a : ℤ, |total (A.d n) a (4 ^ p * m * (4 ^ p) ^ j) -
      K ^ (j + 1) * total (A.d n) 0 m| ≤ C * (∑ t ∈ range (j + 1), K ^ t) := by
    intro j m
    induction j with
    | zero =>
      refine ⟨q * 0 + (o - s), ?_⟩
      have := hr 0 m
      rw [same] at this
      simpa using this
    | succ j ih =>
      obtain ⟨a, ha⟩ := ih
      refine ⟨q * a + (o - s), ?_⟩
      have := hr a (4 ^ p * m * (4 ^ p) ^ j)
      rw [same, show 4 ^ p * (4 ^ p * m * (4 ^ p) ^ j) = 4 ^ p * m * (4 ^ p) ^ (j + 1) by ring] at this
      have g1 := abs_le.mp this
      have g2 := abs_le.mp ha
      have s1 : ∑ t ∈ range (j + 1 + 1), K ^ t = K * (∑ t ∈ range (j + 1), K ^ t) + 1 := by
        rw [sum_range_succ', mul_sum]; simp [pow_succ, mul_comm]
      rw [s1, abs_le]
      set X := total (A.d n) a (4 ^ p * m * (4 ^ p) ^ j)
      set G := ∑ t ∈ range (j + 1), K ^ t
      have u1 := mul_le_mul_of_nonneg_left g2.2 (by linarith : 0 ≤ K)
      have u2 := mul_le_mul_of_nonneg_left g2.1 (by linarith : 0 ≤ K)
      rw [show K ^ (j + 1 + 1) = K * K ^ (j + 1) by ring]
      generalize K ^ (j + 1) = W at u1 u2 ⊢
      constructor
      · linarith [g1.1]
      · linarith [g1.2]
  have geo : ∀ j : ℕ, ∑ t ∈ range j, K ^ t ≤ K ^ j := by
    intro j
    induction j with
    | zero => simp
    | succ j ih =>
      have : 0 < K ^ j := by positivity
      rw [sum_range_succ, pow_succ]; nlinarith
  have size : ∀ (a : ℤ) (m : ℕ), (m : ℤ) ≤ total (A.d n) a m ∧ total (A.d n) a m ≤ 2 * m := by
    intro a m
    constructor
    · calc (m : ℤ) = ∑ _j ∈ range m, 1 := by simp
        _ ≤ _ := sum_le_sum fun j _ => (A.digit _ _).1
    · calc _ ≤ ∑ _j ∈ range m, (2 : ℤ) := sum_le_sum fun j _ => (A.digit _ _).2
        _ = _ := by simp [mul_comm]
  have q0 : 0 < q := by positivity
  have len : ∀ j m : ℕ, ((4 ^ p * m * (4 ^ p) ^ j : ℕ) : ℤ) = q ^ (j + 1) * m := by
    intro j m; push_cast; rw [hq]; ring
  have main : ∀ j m : ℕ, K ^ (j + 1) * m - C * K ^ (j + 1) ≤ 2 * (q ^ (j + 1) * m) ∧
      q ^ (j + 1) * m ≤ K ^ (j + 1) * (2 * m) + C * K ^ (j + 1) := by
    intro j m
    obtain ⟨a, ha⟩ := iter j m
    have h1 := abs_le.mp ha
    have h2 := size a (4 ^ p * m * (4 ^ p) ^ j)
    rw [len] at h2
    have h3 := size 0 m
    have h4 := mul_le_mul_of_nonneg_left (geo (j + 1)) C0
    have Kp : 0 < K ^ (j + 1) := by positivity
    have h5 := mul_le_mul_of_nonneg_left h3.1 Kp.le
    have h6 := mul_le_mul_of_nonneg_left h3.2 Kp.le
    constructor <;> linarith [h1.1, h1.2, h2.1, h2.2]
  have ne : K ≠ q := by
    rintro e
    have : Even q := by rw [hq]; exact (by decide : Even (4 : ℤ)).pow_of_ne_zero hp.ne'
    rw [← e] at this
    exact (Int.not_even_iff_odd.mpr oK) this
  rcases lt_or_gt_of_ne ne with lt | gt
  · obtain ⟨j, hj⟩ := outgrow K q ((2 + C) * K) (by linarith) lt
    have a := (main j 1).2
    have : 0 < q ^ j := by positivity
    rw [pow_succ q, pow_succ K] at a
    push_cast at a
    nlinarith
  · obtain ⟨j, hj⟩ := outgrow q K (2 * (C + 1) * q) q0 gt
    have a := (main j (C + 1).toNat).1
    rw [Int.toNat_of_nonneg (by linarith), pow_succ q, pow_succ K] at a
    have : 0 < K ^ j := by positivity
    nlinarith
end Assembly

#print axioms record_count
#print axioms legal_iff
#print axioms example_legal
#print axioms Assembly.no_repeat

/-! ## The fiber translation -/

/-- A number that is a multiple of arbitrarily large powers of two is zero. -/
theorem all_powers (a : ℝ) (e : ℤ) (he : e = 1 ∨ e = -1)
    (h : ∀ n : ℤ, ∃ z : ℤ, a = (2 : ℝ) ^ (e * n) * z) : a = 0 := by
  by_contra ha
  obtain ⟨j, hj⟩ := pow_unbounded_of_one_lt |a| (one_lt_two)
  obtain ⟨z, hz⟩ := h (e * j)
  have e2 : e * (e * (j : ℤ)) = j := by rcases he with rfl | rfl <;> ring
  rw [e2, zpow_natCast] at hz
  have z0 : z ≠ 0 := by rintro rfl; simp at hz; exact ha hz
  have z1 : (1 : ℝ) ≤ |(z : ℝ)| := by exact_mod_cast Int.one_le_abs z0
  have p : (0 : ℝ) < 2 ^ j := by positivity
  rw [hz, abs_mul, abs_of_pos p] at hj
  nlinarith

/-- **The remaining translation vanishes.** A fiber translation that lies in the lattice of some
column in every row is zero, whatever the shears are. -/
theorem translation_zero (t₁ t₂ : ℝ)
    (h : ∀ n : ℤ, ∃ (x : ℝ) (l₁ l₂ : ℤ), t₁ = (2 : ℝ) ^ (-n) * l₁ + x * ((2 : ℝ) ^ n * l₂) ∧
      t₂ = (2 : ℝ) ^ n * l₂) : t₁ = 0 ∧ t₂ = 0 := by
  have t0 : t₂ = 0 := all_powers t₂ 1 (Or.inl rfl) fun n => by
    obtain ⟨_, _, l₂, _, e⟩ := h n; exact ⟨l₂, by rw [one_mul]; exact e⟩
  refine ⟨all_powers t₁ (-1) (Or.inr rfl) fun n => ?_, t0⟩
  obtain ⟨x, l₁, l₂, e1, e2⟩ := h n
  rw [← e2, t0, mul_zero, add_zero] at e1
  exact ⟨l₁, by rw [neg_one_mul]; exact e1⟩

/-! ## The wall profile over the fiber -/

/-- The height function of the walls. -/
noncomputable def H (u v : ℝ) : ℝ :=
  4 + Real.cos (4 * Real.pi * u) + Real.sin (8 * Real.pi * u) + Real.cos (4 * Real.pi * v)

theorem H_range (u v : ℝ) : 1 ≤ H u v ∧ H u v ≤ 7 := by
  unfold H
  constructor <;> linarith [Real.neg_one_le_cos (4 * Real.pi * u), Real.cos_le_one (4 * Real.pi * u),
    Real.neg_one_le_sin (8 * Real.pi * u), Real.sin_le_one (8 * Real.pi * u),
    Real.neg_one_le_cos (4 * Real.pi * v), Real.cos_le_one (4 * Real.pi * v)]

theorem half (a : ℝ) (h : Real.cos (4 * Real.pi * a) = 1) : ∃ n : ℤ, a = n / 2 := by
  obtain ⟨n, hn⟩ := (Real.cos_eq_one_iff _).mp h
  refine ⟨n, ?_⟩
  have := Real.pi_ne_zero
  apply mul_left_cancel₀ (mul_ne_zero four_ne_zero this)
  linear_combination -hn

theorem quarter_cos (a : ℝ) : Real.cos (4 * Real.pi * (a + 1 / 4)) = -Real.cos (4 * Real.pi * a) := by
  rw [show 4 * Real.pi * (a + 1 / 4) = 4 * Real.pi * a + Real.pi by ring, Real.cos_add_pi]
theorem quarter_sin (a : ℝ) : Real.sin (8 * Real.pi * (a + 1 / 4)) = Real.sin (8 * Real.pi * a) := by
  rw [show 8 * Real.pi * (a + 1 / 4) = 8 * Real.pi * a + 2 * Real.pi by ring, Real.sin_add_two_pi]

/-- The periods of the profile are exactly the half-integer vectors. -/
theorem H_period (a b : ℝ) : (∀ u v, H (u + a) (v + b) = H u v) ↔
    (∃ m : ℤ, a = m / 2) ∧ ∃ n : ℤ, b = n / 2 := by
  constructor
  · intro h
    have e1 := h 0 0
    have e2 := h 0 (1 / 4)
    have e3 := h (1 / 4) 0
    have r : ∀ x : ℝ, 1 / 4 + x = x + 1 / 4 := fun x => add_comm _ _
    simp only [H, zero_add] at e1 e2 e3
    rw [r b, quarter_cos] at e2
    rw [r a, quarter_cos, quarter_sin] at e3
    have c0 : Real.cos (4 * Real.pi * 0) = 1 := by simp
    have c1 : Real.cos (4 * Real.pi * (1 / 4)) = -1 := by
      rw [show 4 * Real.pi * (1 / 4) = Real.pi by ring, Real.cos_pi]
    have s1 : Real.sin (8 * Real.pi * (1 / 4)) = 0 := by
      rw [show 8 * Real.pi * (1 / 4) = 2 * Real.pi by ring, Real.sin_two_pi]
    have s0 : Real.sin (8 * Real.pi * 0) = 0 := by simp
    rw [c0, s0] at e1 e2
    rw [c0] at e3
    rw [c1] at e2
    rw [c1, s1] at e3
    exact ⟨half a (by linarith), half b (by linarith)⟩
  · rintro ⟨⟨m, rfl⟩, n, rfl⟩ u v
    unfold H
    rw [show 4 * Real.pi * (u + m / 2) = 4 * Real.pi * u + m * (2 * Real.pi) by ring,
      show 8 * Real.pi * (u + m / 2) = 8 * Real.pi * u + (2 * m : ℤ) * (2 * Real.pi) by push_cast; ring,
      show 4 * Real.pi * (v + n / 2) = 4 * Real.pi * v + n * (2 * Real.pi) by ring,
      Real.cos_add_int_mul_two_pi, Real.sin_add_int_mul_two_pi, Real.cos_add_int_mul_two_pi]

/-- No half-turn of the fiber keeps the profile. -/
theorem H_no_turn (a b : ℝ) : ¬ ∀ u v, H (a - u) (b - v) = H u v := by
  intro h
  have e1 := h 0 0
  have e2 := h (1 / 4) 0
  have e3 := h 0 (1 / 4)
  have q1 : ∀ x : ℝ, Real.cos (4 * Real.pi * (x - 1 / 4)) = -Real.cos (4 * Real.pi * x) := fun x => by
    rw [show 4 * Real.pi * (x - 1 / 4) = 4 * Real.pi * x - Real.pi by ring, Real.cos_sub_pi]
  have q2 : ∀ x : ℝ, Real.sin (8 * Real.pi * (x - 1 / 4)) = Real.sin (8 * Real.pi * x) := fun x => by
    rw [show 8 * Real.pi * (x - 1 / 4) = 8 * Real.pi * x - 2 * Real.pi by ring, Real.sin_sub_two_pi]
  simp only [H, sub_zero, q1, q2] at e1 e2 e3
  have c0 : Real.cos (4 * Real.pi * 0) = 1 := by simp
  have c1 : Real.cos (4 * Real.pi * (1 / 4)) = -1 := by
    rw [show 4 * Real.pi * (1 / 4) = Real.pi by ring, Real.cos_pi]
  have s1 : Real.sin (8 * Real.pi * (1 / 4)) = 0 := by
    rw [show 8 * Real.pi * (1 / 4) = 2 * Real.pi by ring, Real.sin_two_pi]
  have s0 : Real.sin (8 * Real.pi * 0) = 0 := by simp
  rw [c0, s0] at e1 e3
  rw [c0] at e2
  rw [c1, s1] at e2
  rw [c1] at e3
  obtain ⟨m, rfl⟩ := half a (by linarith)
  obtain ⟨n, rfl⟩ := half b (by linarith)
  have e := h (1 / 16) 0
  simp only [H, sub_zero] at e
  rw [show 4 * Real.pi * ((m : ℝ) / 2 - 1 / 16) = -(4 * Real.pi * (1 / 16)) + m * (2 * Real.pi) by ring,
    show 8 * Real.pi * ((m : ℝ) / 2 - 1 / 16) = -(8 * Real.pi * (1 / 16)) + (2 * m : ℤ) * (2 * Real.pi) by
      push_cast; ring,
    show 4 * Real.pi * ((n : ℝ) / 2) = 4 * Real.pi * 0 + n * (2 * Real.pi) by ring,
    Real.cos_add_int_mul_two_pi, Real.sin_add_int_mul_two_pi, Real.cos_add_int_mul_two_pi,
    Real.cos_neg, Real.sin_neg, show 8 * Real.pi * (1 / 16) = Real.pi / 2 by ring, Real.sin_pi_div_two] at e
  linarith

/-- A small displacement leaves every slice covered exactly once. -/
theorem displaced {E : Type*} [NormedAddCommGroup E] [CompleteSpace E] (f : E → E) (K : NNReal)
    (hK : K < 1) (hf : LipschitzWith K f) : Function.Bijective fun x => x + f x := by
  have con : ∀ y, ContractingWith K fun x => y - f x := fun y => ⟨hK, LipschitzWith.of_dist_le_mul
    fun a b => by rw [dist_sub_left]; exact hf.dist_le_mul a b⟩
  constructor
  · intro a b e
    have e : a + f a = b + f b := e
    have ha : Function.IsFixedPt (fun x => (a + f a) - f x) a := by simp [Function.IsFixedPt]
    have hb : Function.IsFixedPt (fun x => (a + f a) - f x) b := by rw [e]; simp [Function.IsFixedPt]
    exact (con _).fixedPoint_unique' ha hb
  · intro y
    refine ⟨(con y).fixedPoint, ?_⟩
    have h : y - f (con y).fixedPoint = (con y).fixedPoint := (con y).fixedPoint_isFixedPt
    dsimp only
    nth_rewrite 1 [← h]; abel

/-! ## The edge polynomials recognize their edges -/

/-- The bow of an edge. -/
noncomputable def P (n : ℕ) : ℝ[X] := X ^ 4 * (1 - X) ^ (n - 4)
/-- The quadratic factor of its second derivative. -/
noncomputable def Qd (n : ℕ) : ℝ[X] := C 12 - C (8 * (n : ℝ) - 8) * X + C ((n : ℝ) * (n - 1)) * X ^ 2

theorem P_second (n : ℕ) (hn : 9 ≤ n) :
    derivative (derivative (P n)) = X ^ 2 * (1 - X) ^ (n - 6) * Qd n := by
  obtain ⟨k, rfl⟩ : ∃ k, n = k + 6 := ⟨n - 6, by omega⟩
  unfold P Qd
  rw [show k + 6 - 4 = k + 2 by omega, show k + 6 - 6 = k by omega]
  have d : ∀ j : ℕ, derivative ((1 - X : ℝ[X]) ^ (j + 1)) = -((j : ℝ[X]) + 1) * (1 - X) ^ j := by
    intro j; rw [derivative_pow]; simp; ring
  have e : ∀ j : ℕ, derivative ((X : ℝ[X]) ^ (j + 1)) = ((j : ℝ[X]) + 1) * X ^ j := by
    intro j; rw [derivative_X_pow]; simp
  rw [derivative_mul, d (k + 1), e 3, derivative_add, derivative_mul, derivative_mul, derivative_mul,
    derivative_mul, d (k + 1), d k, e 3, e 2]
  simp only [map_add, map_sub, map_mul, map_natCast, map_ofNat, map_one, derivative_neg,
    derivative_natCast, derivative_one, derivative_ofNat, Nat.cast_add, Nat.cast_ofNat, Nat.cast_one]
  ring

theorem P_degree (n : ℕ) (hn : 9 ≤ n) : (P n).natDegree = n := by
  unfold P
  have h : (1 - X : ℝ[X]) = -(X - C 1) := by simp
  have z : (1 - X : ℝ[X]) ≠ 0 := by rw [h]; exact neg_ne_zero.mpr (X_sub_C_ne_zero 1)
  rw [natDegree_mul (pow_ne_zero _ X_ne_zero) (pow_ne_zero _ z), natDegree_X_pow, natDegree_pow, h,
    natDegree_neg, natDegree_X_sub_C]
  omega

theorem coprime_one (r : ℝ) (hr : r ≠ 1) (i j : ℕ) : IsCoprime ((X - C r) ^ i) ((1 - X : ℝ[X]) ^ j) := by
  refine IsCoprime.pow ?_
  have h : (1 - X : ℝ[X]) = -(X - C 1) := by simp
  rw [h]; exact (isCoprime_X_sub_C_of_isUnit_sub (sub_ne_zero.mpr hr).isUnit).neg_right
theorem coprime_zero (r : ℝ) (hr : r ≠ 0) (i j : ℕ) : IsCoprime ((X - C r) ^ i) ((X : ℝ[X]) ^ j) := by
  refine IsCoprime.pow ?_
  have h : (X : ℝ[X]) = X - C 0 := by simp
  nth_rewrite 2 [h]; exact isCoprime_X_sub_C_of_isUnit_sub (sub_ne_zero.mpr hr).isUnit

theorem Q_simple (n : ℕ) (hn : 9 ≤ n) (r : ℝ) : ¬ (X - C r) ^ 2 ∣ Qd n := by
  rintro ⟨w, hw⟩
  have n9 : (9 : ℝ) ≤ n := by exact_mod_cast hn
  have e0 : (Qd n).eval r = 0 := by rw [hw]; simp
  have e1 : (derivative (Qd n)).eval r = 0 := by rw [hw]; simp [derivative_pow]
  simp [Qd, derivative_pow] at e0 e1
  have a : (n : ℝ) * (n - 1) ≠ 0 := by have : (0 : ℝ) < n * (n - 1) := by nlinarith
                                       exact this.ne'
  -- the discriminant is positive
  have : (8 * (n : ℝ) - 8) ^ 2 = 48 * (n * (n - 1)) := by
    linear_combination (-4 * (n * (n - 1)) : ℝ) * e0 +
      (2 * (n * (n - 1)) * r - (8 * n - 8) : ℝ) * 1 * e1
  nlinarith

/-- The point 1 is the only root of order three. -/
theorem order_three (n : ℕ) (hn : 9 ≤ n) (r : ℝ) (h : (X - C r) ^ 3 ∣ X ^ 2 * (1 - X) ^ (n - 6) * Qd n) :
    r = 1 := by
  by_contra r1
  have h : (X - C r) ^ 3 ∣ X ^ 2 * Qd n := by
    rw [show X ^ 2 * (1 - X) ^ (n - 6) * Qd n = (1 - X) ^ (n - 6) * (X ^ 2 * Qd n) by ring] at h
    exact (coprime_one r r1 _ _).dvd_of_dvd_mul_left h
  by_cases r0 : r = 0
  · rw [r0, C_0, sub_zero, pow_succ] at h
    have := (mul_dvd_mul_iff_left (pow_ne_zero 2 (X_ne_zero (R := ℝ)))).mp h
    rw [X_dvd_iff] at this
    simp [Qd] at this
  · have := (coprime_zero r r0 _ _).dvd_of_dvd_mul_left h
    exact Q_simple n hn r ((pow_dvd_pow _ (by norm_num)).trans this)

/-- Apart from 1, the point 0 is the only root of order two. -/
theorem order_two (n : ℕ) (hn : 9 ≤ n) (r : ℝ) (r1 : r ≠ 1)
    (h : (X - C r) ^ 2 ∣ X ^ 2 * (1 - X) ^ (n - 6) * Qd n) : r = 0 := by
  by_contra r0
  rw [show X ^ 2 * (1 - X) ^ (n - 6) * Qd n = (1 - X) ^ (n - 6) * (X ^ 2 * Qd n) by ring] at h
  exact Q_simple n hn r ((coprime_zero r r0 _ _).dvd_of_dvd_mul_left
    ((coprime_one r r1 _ _).dvd_of_dvd_mul_left h))

/-- **Edges recognize themselves.** If an affine change of the parameter, together with an affine
change of the height, turns one bow into another, then the degrees agree and nothing moved. -/
theorem recognize (m n : ℕ) (hm : 9 ≤ m) (hn : 9 ≤ n) (a c α β γ : ℝ) (ha : a ≠ 0) (hα : α ≠ 0)
    (h : (P m).comp (C a * X + C c) = C α * P n + C β * X + C γ) :
    m = n ∧ a = 1 ∧ c = 0 ∧ α = 1 ∧ β = 0 ∧ γ = 0 := by
  have lin : (C a * X + C c : ℝ[X]).natDegree = 1 := natDegree_linear ha
  have dl : (C β * X + C γ : ℝ[X]).natDegree ≤ 1 := natDegree_linear_le
  have mn : m = n := by
    have e := congrArg natDegree h
    rw [natDegree_comp, lin, P_degree m hm, mul_one, add_assoc, natDegree_add_eq_left_of_natDegree_lt,
      natDegree_C_mul hα, P_degree n hn] at e
    · exact e
    · rw [natDegree_C_mul hα, P_degree n hn]; omega
  subst mn
  have h2 := congrArg (fun p => derivative (derivative p)) h
  simp only [derivative_comp, derivative_add, derivative_mul, derivative_C, derivative_X, zero_mul,
    mul_one, zero_add, add_zero] at h2
  rw [P_second m hm] at h2
  have back : ∀ r : ℝ, ∀ i : ℕ, (X - C r) ^ i ∣ X ^ 2 * (1 - X) ^ (m - 6) * Qd m →
      (X - C (a * r + c)) ^ i ∣ X ^ 2 * (1 - X) ^ (m - 6) * Qd m := by
    intro r i hd
    have g : (X - C r) ^ i ∣ (X ^ 2 * (1 - X) ^ (m - 6) * Qd m).comp (C a * X + C c) := by
      have : (X - C r) ^ i ∣ C a * (C a * (X ^ 2 * (1 - X) ^ (m - 6) * Qd m).comp (C a * X + C c)) := by
        rw [h2]; exact hd.mul_left _
      have u : IsUnit (C a : ℝ[X]) := isUnit_C.mpr ha.isUnit
      exact (u.dvd_mul_left).mp ((u.dvd_mul_left).mp this)
    obtain ⟨w, hw⟩ := g
    have inv : (C a * X + C c : ℝ[X]).comp (C a⁻¹ * X - C (a⁻¹ * c)) = X := by
      simp only [add_comp, mul_comp, C_comp, X_comp]
      rw [mul_sub, ← mul_assoc, ← C_mul, ← C_mul, ← mul_assoc, mul_inv_cancel₀ ha]; simp
    have e := congrArg (fun p => p.comp (C a⁻¹ * X - C (a⁻¹ * c))) hw
    simp only [comp_assoc] at e
    rw [inv, comp_X, mul_comp, pow_comp, sub_comp, X_comp, C_comp] at e
    have f : (C a⁻¹ * X - C (a⁻¹ * c) - C r : ℝ[X]) = C a⁻¹ * (X - C (a * r + c)) := by
      have : r = a⁻¹ * (a * r) := by field_simp
      rw [mul_sub, ← C_mul, mul_add, ← this, C_add]; ring
    rw [f, mul_pow] at e
    exact ⟨C a⁻¹ ^ i * w.comp (C a⁻¹ * X - C (a⁻¹ * c)), by rw [e]; ring⟩
  have one : a + c = 1 := by
    have := back 1 3 ?_
    · rw [mul_one] at this; exact order_three m hm _ this
    · have e : (1 - X : ℝ[X]) ^ (m - 6) = (X - C 1) ^ 3 * ((-1) ^ (m - 6) * (X - C 1) ^ (m - 9)) := by
        rw [show (1 - X : ℝ[X]) = -1 * (X - C 1) by simp, mul_pow, show m - 6 = 3 + (m - 9) by omega,
          pow_add (X - C 1 : ℝ[X])]; ring
      exact ⟨X ^ 2 * ((-1) ^ (m - 6) * (X - C 1) ^ (m - 9)) * Qd m, by rw [e]; ring⟩
  have zero : c = 0 := by
    have := back 0 2 (by rw [C_0, sub_zero]; exact ⟨(1 - X) ^ (m - 6) * Qd m, by ring⟩)
    rw [mul_zero, zero_add] at this
    exact order_two m hm _ (fun e => ha (by linarith)) this
  have a1 : a = 1 := by linarith
  subst zero a1
  rw [C_1, one_mul, C_0, add_zero, comp_X] at h
  have α1 : α = 1 := by
    rw [C_1, one_mul, C_0, add_zero, one_mul, one_mul, comp_X] at h2
    have := congrArg (fun p : ℝ[X] => p.coeff 2) h2
    have q0 : (X ^ 2 * (1 - X) ^ (m - 6) * Qd m).coeff 2 = 12 := by
      rw [mul_assoc, coeff_X_pow_mul']; simp [Qd, coeff_zero_eq_eval_zero]
    rw [coeff_C_mul] at this
    simp only [q0] at this
    linarith
  subst α1
  rw [C_1, one_mul, add_assoc] at h
  have l : (C β * X + C γ : ℝ[X]) = 0 := by linear_combination -h
  have b1 := congrArg (fun p : ℝ[X] => p.coeff 1) l
  have b0 := congrArg (fun p : ℝ[X] => p.coeff 0) l
  simp at b1 b0
  exact ⟨rfl, rfl, rfl, rfl, b1, b0⟩

/-! ## A motion that moves infinity cannot match two bows -/

theorem growth (p : ℝ[X]) (n : ℕ) (h : p.natDegree ≤ n) :
    Tendsto (fun t => p.eval t / t ^ n) atTop (𝓝 (p.coeff n)) := by
  rcases lt_or_eq_of_le h with h | h
  · rw [coeff_eq_zero_of_natDegree_lt h]
    have := div_tendsto_atTop_zero_of_degree_lt (P := p) (Q := X ^ n) (by
      rw [degree_X_pow]; exact lt_of_le_of_lt degree_le_natDegree (by exact_mod_cast h))
    simpa using this
  · by_cases p0 : p = 0
    · simp [p0]
    have := div_tendsto_atTop_leadingCoeff_div_of_degree_eq (P := p) (Q := X ^ n) (by
      rw [degree_X_pow, degree_eq_natDegree p0, h])
    simpa [leadingCoeff, h] using this

theorem one_order (q : ℝ → ℝ) (a b : ℕ) (A B : ℝ) (hA : A ≠ 0) (hB : B ≠ 0)
    (h1 : Tendsto (fun t => t ^ a * q t) atTop (𝓝 A)) (h2 : Tendsto (fun t => t ^ b * q t) atTop (𝓝 B)) :
    a = b := by
  have key : ∀ (a b : ℕ) (A B : ℝ), A ≠ 0 → Tendsto (fun t => t ^ a * q t) atTop (𝓝 A) →
      Tendsto (fun t => t ^ b * q t) atTop (𝓝 B) → ¬ a < b := by
    intro a b A B hA h1 h2 ab
    have z : Tendsto (fun t : ℝ => (t ^ (b - a))⁻¹) atTop (𝓝 0) :=
      tendsto_inv_atTop_zero.comp (tendsto_pow_atTop (by omega))
    have := z.mul h2
    rw [zero_mul] at this
    refine hA (tendsto_nhds_unique (h1.congr' ?_) this)
    filter_upwards [eventually_gt_atTop 0] with t ht
    have e : t ^ b = t ^ (b - a) * t ^ a := by rw [← pow_add]; congr 1; omega
    rw [e]; field_simp
  rcases lt_trichotomy a b with h | h | h
  · exact absurd h (key a b A B hA h1 h2)
  · exact h
  · exact absurd h (key b a B A hB h2 h1)

/-- Two quantities of orders n and 2n - 1 at infinity are not joined by a polynomial equation of
graph type, in either direction. -/
theorem no_graph (n : ℕ) (hn : 2 ≤ n) (p q : ℝ → ℝ) (A B : ℝ) (hA : A ≠ 0) (hB : B ≠ 0)
    (hp : Tendsto (fun t => t ^ n * p t) atTop (𝓝 A))
    (hq : Tendsto (fun t => t ^ (2 * n - 1) * q t) atTop (𝓝 B)) (g : ℝ[X]) :
    ¬ (∀ᶠ t in atTop, p t = g.eval (q t)) ∧ ¬ ∀ᶠ t in atTop, q t = g.eval (p t) := by
  have vanish : ∀ (k : ℕ) (r : ℝ → ℝ) (L : ℝ), 0 < k → Tendsto (fun t => t ^ k * r t) atTop (𝓝 L) →
      Tendsto r atTop (𝓝 0) := by
    intro k r L hk h
    have z : Tendsto (fun t : ℝ => (t ^ k)⁻¹) atTop (𝓝 0) :=
      tendsto_inv_atTop_zero.comp (tendsto_pow_atTop (by omega))
    have := z.mul h
    rw [zero_mul] at this
    refine this.congr' ?_
    filter_upwards [eventually_gt_atTop 0] with t ht
    field_simp
  have p0 := vanish n p A (by omega) hp
  have q0 := vanish (2 * n - 1) q B (by omega) hq
  -- a polynomial in a vanishing quantity has an order that is a multiple of the order of the quantity
  have order : ∀ (k : ℕ) (r s : ℝ → ℝ) (L : ℝ), 0 < k → L ≠ 0 → Tendsto (fun t => t ^ k * r t) atTop (𝓝 L) →
      (∀ᶠ t in atTop, s t = g.eval (r t)) → g ≠ 0 →
      ∃ (j : ℕ) (M : ℝ), M ≠ 0 ∧ Tendsto (fun t => t ^ (k * j) * s t) atTop (𝓝 M) := by
    intro k r s L hk hL hr hs g0
    obtain ⟨w, hw, nd⟩ := exists_eq_pow_rootMultiplicity_mul_and_not_dvd g g0 0
    set j := g.rootMultiplicity 0
    rw [C_0, sub_zero] at hw nd
    have w0 : w.eval 0 ≠ 0 := by rwa [← coeff_zero_eq_eval_zero, ne_eq, ← X_dvd_iff]
    refine ⟨j, L ^ j * w.eval 0, mul_ne_zero (pow_ne_zero _ hL) w0, ?_⟩
    have cont : Tendsto (fun t => w.eval (r t)) atTop (𝓝 (w.eval 0)) :=
      (w.continuous.tendsto 0).comp (vanish k r L hk hr)
    refine ((hr.pow j).mul cont).congr' ?_
    filter_upwards [hs] with t ht
    rw [ht]; conv_rhs => rw [hw]
    rw [eval_mul, eval_pow, eval_X, pow_mul]; ring
  constructor
  · intro h
    have g0 : g ≠ 0 := by
      rintro rfl
      refine hA (tendsto_nhds_unique hp ?_)
      refine tendsto_const_nhds.congr' ?_
      filter_upwards [h] with t ht; rw [ht]; simp
    obtain ⟨j, M, hM, hj⟩ := order (2 * n - 1) q p B (by omega) hB hq h g0
    have e := one_order p n _ A M hA hM hp hj
    rcases Nat.eq_zero_or_pos j with rfl | j0
    · omega
    · have : (2 * n - 1) * 1 ≤ (2 * n - 1) * j := Nat.mul_le_mul_left _ j0
      omega
  · intro h
    have g0 : g ≠ 0 := by
      rintro rfl
      refine hB (tendsto_nhds_unique hq ?_)
      refine tendsto_const_nhds.congr' ?_
      filter_upwards [h] with t ht; rw [ht]; simp
    obtain ⟨j, M, hM, hj⟩ := order n p q A (by omega) hA hp h g0
    have e := one_order q _ _ B M hB hM hq hj
    have d1 : n ∣ 2 * n - 1 := ⟨j, e⟩
    have d2 : n ∣ 1 := by
      have := Nat.dvd_sub (Dvd.intro_left 2 rfl : n ∣ 2 * n) d1
      rwa [show 2 * n - (2 * n - 1) = 1 by omega] at this
    have := Nat.le_of_dvd one_pos d2
    omega

/-- A rational identity that holds at infinitely many parameters holds wherever it makes sense. -/
theorem spread (N M D g : ℝ[X]) (S : Set ℝ) (hS : S.Infinite)
    (h : ∀ t ∈ S, D.eval t ≠ 0 ∧ N.eval t / D.eval t = g.eval (M.eval t / D.eval t)) (t : ℝ)
    (ht : D.eval t ≠ 0) : N.eval t / D.eval t = g.eval (M.eval t / D.eval t) := by
  let G : ℝ[X] := ∑ i ∈ range (g.natDegree + 1), C (g.coeff i) * M ^ i * D ^ (g.natDegree - i)
  have eG : ∀ x, D.eval x ≠ 0 → G.eval x = D.eval x ^ g.natDegree * g.eval (M.eval x / D.eval x) := by
    intro x hx
    rw [eval_eq_sum_range (p := g), mul_sum]
    have push : G.eval x = ∑ i ∈ range (g.natDegree + 1),
        (C (g.coeff i) * M ^ i * D ^ (g.natDegree - i)).eval x := map_sum (evalRingHom x) _ _
    rw [push]
    simp only [eval_mul, eval_pow, eval_C]
    refine sum_congr rfl fun i hi => ?_
    have : D.eval x ^ g.natDegree = D.eval x ^ (g.natDegree - i) * D.eval x ^ i := by
      rw [← pow_add]; congr 1; have := mem_range.mp hi; omega
    rw [this, div_pow]; field_simp
  have z : D ^ g.natDegree * N - D * G = 0 := by
    refine eq_zero_of_infinite_isRoot _ (hS.mono fun x hx => ?_)
    obtain ⟨d, e⟩ := h x hx
    change eval x _ = 0
    rw [eval_sub, eval_mul, eval_mul, eval_pow, eG x d, ← e]; field_simp; ring
  have e := congrArg (eval t) z
  rw [eval_sub, eval_mul, eval_mul, eval_pow, eG t ht, eval_zero] at e
  have dp := pow_ne_zero g.natDegree ht
  rw [div_eq_iff ht]
  apply mul_left_cancel₀ dp; linear_combination e

/-- **Infinity stays fixed.** A bow of degree n ≥ 2, over either coordinate, is moved by a fractional
linear map whose lower left entry is not zero. Then no piece of its image lies on a polynomial graph
over either coordinate. -/
theorem infinity_fixed (a b c d : ℝ) (hc : c ≠ 0) (det : a * d - b * c ≠ 0) (F : ℝ[X])
    (hn : 2 ≤ F.natDegree) (x y : ℝ[X]) (xy : x = X ∧ y = F ∨ x = F ∧ y = X) (g : ℝ[X]) (S : Set ℝ)
    (hS : S.Infinite) (hD : ∀ t ∈ S, (c * x.eval t + d) ^ 2 + c ^ 2 * y.eval t ^ 2 ≠ 0) :
    ¬ (∀ t ∈ S, y.eval t / ((c * x.eval t + d) ^ 2 + c ^ 2 * y.eval t ^ 2) =
        g.eval (((a * x.eval t + b) * (c * x.eval t + d) + a * c * y.eval t ^ 2) /
          ((c * x.eval t + d) ^ 2 + c ^ 2 * y.eval t ^ 2))) ∧
    ¬ ∀ t ∈ S, ((a * x.eval t + b) * (c * x.eval t + d) + a * c * y.eval t ^ 2) /
          ((c * x.eval t + d) ^ 2 + c ^ 2 * y.eval t ^ 2) =
        g.eval (y.eval t / ((c * x.eval t + d) ^ 2 + c ^ 2 * y.eval t ^ 2)) := by
  set n := F.natDegree with hnF
  have F0 : F ≠ 0 := by rintro rfl; simp at hnF; omega
  have l0 : F.coeff n ≠ 0 := leadingCoeff_ne_zero.mpr F0
  set l := F.coeff n
  let D : ℝ[X] := (C c * x + C d) ^ 2 + C (c ^ 2) * y ^ 2
  let N : ℝ[X] := (C a * x + C b) * (C c * x + C d) + C (a * c) * y ^ 2
  have eD : ∀ t, D.eval t = (c * x.eval t + d) ^ 2 + c ^ 2 * y.eval t ^ 2 := fun t => by simp [D]
  have eN : ∀ t, N.eval t = (a * x.eval t + b) * (c * x.eval t + d) + a * c * y.eval t ^ 2 :=
    fun t => by simp [N]
  simp only [← eD, ← eN] at hD ⊢
  have gF := growth F n le_rfl
  have gX : Tendsto (fun t : ℝ => (X : ℝ[X]).eval t / t ^ n) atTop (𝓝 0) := by
    have := growth X n (by rw [natDegree_X]; omega)
    rwa [coeff_X_of_ne_one (by omega)] at this
  have gd : Tendsto (fun t : ℝ => d / t ^ n) atTop (𝓝 0) := by
    have := growth (C d) n (by simp)
    rw [coeff_C_of_ne_zero (by omega)] at this; simpa using this
  have lim : Tendsto (fun t => D.eval t / t ^ (2 * n)) atTop (𝓝 (c ^ 2 * l ^ 2)) := by
    have form : ∀ t : ℝ, D.eval t / t ^ (2 * n) = (c * (x.eval t / t ^ n) + d / t ^ n) ^ 2 +
        c ^ 2 * (y.eval t / t ^ n) ^ 2 := by
      intro t; rw [eD, show t ^ (2 * n) = (t ^ n) ^ 2 by rw [← pow_mul, mul_comm], div_pow,
        ← mul_div_assoc, ← add_div, div_pow, ← mul_div_assoc, ← add_div]
    rw [tendsto_congr form]
    rcases xy with ⟨rfl, rfl⟩ | ⟨rfl, rfl⟩
    · have := (((gX.const_mul c).add gd).pow 2).add ((gF.pow 2).const_mul (c ^ 2))
      convert this using 2; ring
    · have := (((gF.const_mul c).add gd).pow 2).add ((gX.pow 2).const_mul (c ^ 2))
      convert this using 2; ring
  have L0 : c ^ 2 * l ^ 2 ≠ 0 := by positivity
  have evD : ∀ᶠ t in atTop, D.eval t ≠ 0 := by
    filter_upwards [lim.eventually_ne L0] with t ht e
    exact ht (by rw [e, zero_div])
  -- the horizontal coordinate, measured from the image of infinity
  let e : ℝ := (b * c - a * d) / c
  have e0 : e ≠ 0 := div_ne_zero (fun h => det (by linarith)) hc
  have shift : ∀ t, D.eval t ≠ 0 → N.eval t / D.eval t - a / c = e * (c * x.eval t + d) / D.eval t := by
    intro t ht
    rw [div_sub_div _ _ ht hc, div_eq_div_iff (mul_ne_zero ht hc) ht, eN, eD]
    simp only [e]; field_simp; ring
  let u : ℝ → ℝ := fun t => y.eval t / D.eval t
  let v : ℝ → ℝ := fun t => N.eval t / D.eval t - a / c
  have small : ∀ (r : ℝ → ℝ) (A : ℝ), Tendsto (fun t => r t / t) atTop (𝓝 A) →
      Tendsto (fun t => t ^ (2 * n - 1) * (r t / D.eval t)) atTop (𝓝 (A / (c ^ 2 * l ^ 2))) := by
    intro r A h
    refine (h.div lim L0).congr' ?_
    filter_upwards [eventually_gt_atTop 0, evD] with t ht hd
    have : t ^ (2 * n) = t ^ (2 * n - 1) * t := by rw [← pow_succ]; congr 1; omega
    rw [Pi.div_apply, this]; field_simp
  have large : ∀ (r : ℝ → ℝ) (A : ℝ), Tendsto (fun t => r t / t ^ n) atTop (𝓝 A) →
      Tendsto (fun t => t ^ n * (r t / D.eval t)) atTop (𝓝 (A / (c ^ 2 * l ^ 2))) := by
    intro r A h
    refine (h.div lim L0).congr' ?_
    filter_upwards [eventually_gt_atTop 0, evD] with t ht hd
    have : t ^ (2 * n) = t ^ n * t ^ n := by rw [← pow_add]; congr 1; omega
    rw [Pi.div_apply, this]; field_simp
  have vform : ∀ᶠ t in atTop, e * (c * x.eval t + d) / D.eval t = v t := by
    filter_upwards [evD] with t ht; exact (shift t ht).symm
  have rule1 : (∀ t ∈ S, y.eval t / D.eval t = g.eval (N.eval t / D.eval t)) →
      ∀ᶠ t in atTop, u t = (g.comp (X + C (a / c))).eval (v t) := by
    intro h
    filter_upwards [evD] with t ht
    have := spread y N D g S hS (fun t ht => ⟨hD t ht, h t ht⟩) t ht
    simp only [u, v, eval_comp, eval_add, eval_X, eval_C, sub_add_cancel]; exact this
  have rule2 : (∀ t ∈ S, N.eval t / D.eval t = g.eval (y.eval t / D.eval t)) →
      ∀ᶠ t in atTop, v t = (g - C (a / c)).eval (u t) := by
    intro h
    filter_upwards [evD] with t ht
    have := spread N y D g S hS (fun t ht => ⟨hD t ht, h t ht⟩) t ht
    simp only [u, v, eval_sub, eval_C]; rw [this]
  rcases xy with ⟨rfl, rfl⟩ | ⟨rfl, rfl⟩
  · have hu := large (fun t => y.eval t) l gF
    have lin : Tendsto (fun t : ℝ => e * (c * (X : ℝ[X]).eval t + d) / t) atTop (𝓝 (e * c)) := by
      have := (tendsto_const_nhds (x := e * c)).add ((tendsto_inv_atTop_zero (𝕜 := ℝ)).const_mul (e * d))
      rw [mul_zero, add_zero] at this
      refine this.congr' ?_
      filter_upwards [eventually_gt_atTop 0] with t ht
      rw [eval_X]; field_simp
    have hv := small _ _ lin
    have hv : Tendsto (fun t => t ^ (2 * n - 1) * v t) atTop (𝓝 (e * c / (c ^ 2 * l ^ 2))) := by
      refine hv.congr' ?_; filter_upwards [vform] with t ht; rw [ht]
    have A := div_ne_zero l0 L0
    have B := div_ne_zero (mul_ne_zero e0 hc) L0
    exact ⟨fun h => (no_graph n hn u v _ _ A B hu hv _).1 (rule1 h),
      fun h => (no_graph n hn u v _ _ A B hu hv _).2 (rule2 h)⟩
  · have hu := small (fun t => (X : ℝ[X]).eval t) 1 (by
      refine tendsto_const_nhds.congr' ?_
      filter_upwards [eventually_gt_atTop 0] with t ht
      rw [eval_X, div_self ht.ne'])
    have lin : Tendsto (fun t : ℝ => e * (c * x.eval t + d) / t ^ n) atTop (𝓝 (e * (c * l))) := by
      have := ((gF.const_mul c).add gd).const_mul e
      rw [add_zero] at this
      refine this.congr fun t => ?_
      rw [← mul_div_assoc, ← add_div, ← mul_div_assoc]
    have hv := large _ _ lin
    have hv : Tendsto (fun t => t ^ n * v t) atTop (𝓝 (e * (c * l) / (c ^ 2 * l ^ 2))) := by
      refine hv.congr' ?_; filter_upwards [vform] with t ht; rw [ht]
    have A := div_ne_zero (mul_ne_zero e0 (mul_ne_zero hc l0)) L0
    have B := div_ne_zero one_ne_zero L0
    exact ⟨fun h => (no_graph n hn v u _ _ A B hv hu _).2 (rule1 h),
      fun h => (no_graph n hn v u _ _ A B hv hu _).1 (rule2 h)⟩

/-! ## Three boxes around a corner recover the labels -/

/-- Small digits in base 32 cannot add up to a whole number unless all of them vanish. -/
theorem separated (N : ℕ) (c : ℕ → ℤ) (hc : ∀ r, |c r| ≤ 10) (z : ℤ)
    (h : ∑ r ∈ range N, c r * 32 ^ (N - 1 - r) = z * 32 ^ N) : ∀ r < N, c r = 0 := by
  induction N generalizing z with
  | zero => intro r hr; omega
  | succ N ih =>
    have shift : ∑ r ∈ range N, c r * 32 ^ (N + 1 - 1 - r) =
        32 * ∑ r ∈ range N, c r * 32 ^ (N - 1 - r) := by
      rw [mul_sum]
      refine sum_congr rfl fun r hr => ?_
      have := mem_range.mp hr
      rw [show N + 1 - 1 - r = N - 1 - r + 1 by omega, pow_succ]; ring
    rw [sum_range_succ, shift, show N + 1 - 1 - N = 0 by omega, pow_zero, mul_one, pow_succ] at h
    have last : c N = 0 := by
      have b := abs_le.mp (hc N)
      generalize ∑ r ∈ range N, c r * 32 ^ (N - 1 - r) = X at h
      have : c N = 32 * (z * 32 ^ N - X) := by linear_combination h
      omega
    rw [last, add_zero] at h
    have rest := ih z (by linarith)
    intro r hr
    rcases Nat.lt_succ_iff_lt_or_eq.mp hr with hr | rfl
    · exact rest r hr
    · exact last

/-- Doubled images of the vertical unit vector at the three boxes of each needed triangle. -/
def triangles : List (Fin 3 → ℤ × ℤ) :=
  [![(0, 2), (-1, 4), (0, 4)], ![(0, 2), (0, 4), (1, 4)], ![(0, 2), (1, 4), (2, 4)],
    ![(0, 2), (2, 4), (3, 4)], ![(0, 2), (3, 4), (4, 4)], ![(0, 2), (2, 2), (3, 4)],
    ![(0, 2), (2, 2), (4, 4)]]
theorem triangle_signs : ∀ v ∈ triangles, ∀ a ∈ Icc (-1 : ℤ) 1, ∀ b ∈ Icc (-1 : ℤ) 1, ∀ c ∈ Icc (-1 : ℤ) 1,
    a * (v 0).1 + b * (v 1).1 + c * (v 2).1 = 0 → a * (v 0).2 + b * (v 1).2 + c * (v 2).2 = 0 →
    a = 0 ∧ b = 0 ∧ c = 0 := by decide +kernel
theorem triangle_size : ∀ v ∈ triangles, |(v 0).1| + |(v 1).1| + |(v 2).1| ≤ 10 ∧
    |(v 0).2| + |(v 1).2| + |(v 2).2| ≤ 10 := by decide

/-- The sign with which a code occurs at one vertex. -/
def sign (r s x : ℕ) : ℤ := (if r = x then 1 else 0) - if s = x then 1 else 0
theorem sign_mem (r s x : ℕ) : sign r s x ∈ Icc (-1 : ℤ) 1 := by
  unfold sign; split_ifs <;> simp

/-- **The records agree.** Record x + 1 has the code 32 ^ (-(x + 1)). If the three differences of
codes around a triangle add up to an integer vector, both edges at every vertex carry the same
record. -/
theorem labels_agree (v : Fin 3 → ℤ × ℤ) (hv : v ∈ triangles) (r s : Fin 3 → ℕ) (hr : ∀ i, r i < 65)
    (hs : ∀ i, s i < 65) (z₁ z₂ : ℤ)
    (h₁ : ∑ i, ((v i).1 : ℝ) * ((1 / 32) ^ (r i + 1) - (1 / 32) ^ (s i + 1)) = z₁)
    (h₂ : ∑ i, ((v i).2 : ℝ) * ((1 / 32) ^ (r i + 1) - (1 / 32) ^ (s i + 1)) = z₂) : r = s := by
  have code : ∀ x < 65, (32 : ℝ) ^ 65 * (1 / 32) ^ (x + 1) = 32 ^ (65 - 1 - x) := by
    intro x hx
    have : (32 : ℝ) ^ 65 = 32 ^ (65 - 1 - x) * 32 ^ (x + 1) := by rw [← pow_add]; congr 1; omega
    rw [this, mul_assoc, ← mul_pow]; norm_num
  have pick : ∀ x < 65, ∑ y ∈ range 65, (if x = y then (1 : ℤ) else 0) * 32 ^ (65 - 1 - y) =
      32 ^ (65 - 1 - x) := by
    intro x hx; simp [hx]
  have zero : ∀ (w : Fin 3 → ℤ) (z : ℤ), |w 0| + |w 1| + |w 2| ≤ 10 →
      ∑ i, (w i : ℝ) * ((1 / 32) ^ (r i + 1) - (1 / 32) ^ (s i + 1)) = z →
      ∀ x < 65, sign (r 0) (s 0) x * w 0 + sign (r 1) (s 1) x * w 1 + sign (r 2) (s 2) x * w 2 = 0 := by
    intro w z hw h
    refine separated 65 _ (fun x => ?_) z ?_
    · have b : ∀ i, |sign (r i) (s i) x * w i| ≤ |w i| := fun i => by
        have := mem_Icc.mp (sign_mem (r i) (s i) x)
        rw [abs_mul]
        have : |sign (r i) (s i) x| ≤ 1 := abs_le.mpr this
        nlinarith [abs_nonneg (w i)]
      have t1 := abs_add_le (sign (r 0) (s 0) x * w 0 + sign (r 1) (s 1) x * w 1) (sign (r 2) (s 2) x * w 2)
      have t2 := abs_add_le (sign (r 0) (s 0) x * w 0) (sign (r 1) (s 1) x * w 1)
      linarith [b 0, b 1, b 2]
    · have one : ∀ i, ∑ x ∈ range 65, sign (r i) (s i) x * w i * 32 ^ (65 - 1 - x) =
          w i * (32 ^ (65 - 1 - r i) - 32 ^ (65 - 1 - s i)) := by
        intro i
        rw [← pick _ (hr i), ← pick _ (hs i), ← sum_sub_distrib, mul_sum]
        refine sum_congr rfl fun x _ => ?_
        unfold sign; ring
      simp only [add_mul, sum_add_distrib]
      rw [one, one, one]
      have e := congrArg ((32 : ℝ) ^ 65 * ·) h
      rw [mul_sum, Fin.sum_univ_three] at e
      have f : ∀ i, (32 : ℝ) ^ 65 * ((w i : ℝ) * ((1 / 32) ^ (r i + 1) - (1 / 32) ^ (s i + 1))) =
          w i * (32 ^ (65 - 1 - r i) - 32 ^ (65 - 1 - s i)) := by
        intro i; rw [← code _ (hr i), ← code _ (hs i)]; ring
      rw [f, f, f, mul_comm ((32 : ℝ) ^ 65)] at e
      exact_mod_cast e
  obtain ⟨b1, b2⟩ := triangle_size v hv
  have z1 := zero (fun i => (v i).1) z₁ b1 h₁
  have z2 := zero (fun i => (v i).2) z₂ b2 h₂
  have all : ∀ i, ∀ x < 65, sign (r i) (s i) x = 0 := by
    intro i x hx
    obtain ⟨a, b, c⟩ := triangle_signs v hv _ (sign_mem (r 0) (s 0) x) _ (sign_mem (r 1) (s 1) x) _
      (sign_mem (r 2) (s 2) x) (z1 x hx) (z2 x hx)
    fin_cases i
    · exact a
    · exact b
    · exact c
  funext i
  have := all i (r i) (hr i)
  unfold sign at this
  by_contra ne
  simp [Ne.symm ne] at this

/-! ## Why the one-shape conversion fails -/

/-- The code of a record, as a shift of the second fiber coordinate. -/
noncomputable def code (r : ℕ) : ℝ := (1 / 32) ^ r

theorem code_add (a b : ℕ) : code a = 32 ^ b * code (a + b) := by
  unfold code
  rw [pow_add, mul_left_comm, ← mul_pow]; norm_num
theorem code_multiple (r : ℕ) (hr : r ≤ 65) : ∃ z : ℤ, code r - code 65 = z * (code 64 - code 65) := by
  refine ⟨∑ i ∈ range (65 - r), 32 ^ i, ?_⟩
  have g : (∑ i ∈ range (65 - r), (32 : ℝ) ^ i) * (32 - 1) = 32 ^ (65 - r) - 1 := geom_sum_mul _ _
  have e := code_add r (65 - r)
  rw [show r + (65 - r) = 65 by omega] at e
  have f := code_add 64 1
  rw [pow_one, show 64 + 1 = 65 by norm_num] at f
  push_cast
  rw [e, f]; linear_combination (-code 65) * g

attribute [local irreducible] code in
/-- **The obstruction.** If one wall profile fits a child at the offsets of records 64 and 65, it
fits the child at the offset of every record. -/
theorem profile_fits {X : Type*} (F G : ℝ → X) (o : ℝ) (h64 : ∀ w, F (w + (o - code 64)) = G w)
    (h65 : ∀ w, F (w + (o - code 65)) = G w) (r : ℕ) (hr : r ≤ 65) (w : ℝ) : F (w + (o - code r)) = G w := by
  have period : Function.Periodic F (code 64 - code 65) := by
    intro w
    have a := h65 (w - (o - code 64))
    have b := h64 (w - (o - code 64))
    rw [sub_add_cancel] at b
    rw [b, ← a]; congr 1; ring
  obtain ⟨z, hz⟩ := code_multiple r hr
  have := (period.int_mul z) (w + (o - code r))
  rw [← this, ← h65 w]; congr 1; linear_combination -hz

/-- The three records of the obstruction are legal, and record 16 fits itself to the right and in
three slots, while records 64 and 65 accept it in the last slot. -/
theorem three_records : Test 5 1 0 0 1 1 1 2 ∧ Test 5 1 4 4 1 2 1 1 ∧ Test 5 1 4 4 2 1 1 1 := by
  decide +kernel

/-! ## The witness inside the example -/

/-- Numerators of the slopes: the slope of row n is this number over 4 ^ n. -/
def top : ℕ → ℤ
  | 0 => 1
  | n + 1 => if 3 * top n < 4 * 4 ^ n then 5 * top n else 3 * top n

theorem slope_top (n : ℕ) : slope n = top n / 4 ^ n := by
  induction n with
  | zero => simp [slope, top]
  | succ n ih =>
    have p : (0 : ℝ) < 4 ^ n := by positivity
    have c : slope n < 4 / 3 ↔ 3 * top n < 4 * 4 ^ n := by
      rw [ih, div_lt_div_iff₀ p (by norm_num)]
      rw [show (top n : ℝ) * 3 < 4 * 4 ^ n ↔ ((3 * top n : ℤ) : ℝ) < ((4 * 4 ^ n : ℤ) : ℝ) by
        push_cast; rw [mul_comm]]
      exact Int.cast_lt
    push_cast
    rw [slope_step]; unfold step
    by_cases h : 3 * top n < 4 * 4 ^ n
    · rw [ite_eq_left (c.mpr h), ih]; simp only [top, ite_eq_left h]; push_cast; rw [pow_succ]; field_simp
    · rw [ite_eq_right (fun q => h (c.mp q)), ih]; simp only [top, ite_eq_right h]; push_cast
      rw [pow_succ]; field_simp

/-- The floor of a position times the slope, with integers only. -/
def fl (n : ℕ) (i : ℤ) : ℤ := i * top n / 4 ^ n
theorem fl_eq (n : ℕ) (i : ℤ) : ⌊(i : ℝ) * slope n⌋ = fl n i := by
  have p : (0 : ℤ) < 4 ^ n := by positivity
  have pr : (0 : ℝ) < 4 ^ n := by positivity
  have a := Int.emod_nonneg (i * top n) p.ne'
  have b := Int.emod_lt_of_pos (i * top n) p
  have e := Int.mul_ediv_add_emod (i * top n) (4 ^ n)
  rw [slope_top, ← mul_div_assoc, Int.floor_eq_iff, le_div_iff₀ pr, div_lt_iff₀ pr]
  unfold fl
  constructor
  · have : i * top n / 4 ^ n * 4 ^ n ≤ i * top n := by linarith
    exact_mod_cast this
  · have : i * top n < (i * top n / 4 ^ n + 1) * 4 ^ n := by linarith
    exact_mod_cast this

/-- The record of a box of the example: factor, top digit, carries and four lower digits. -/
noncomputable def record (n i : ℤ) : List ℤ :=
  [factor n, digit n i, carry n i, carry n (i + 1), digit (n + 1) (4 * i), digit (n + 1) (4 * i + 1),
    digit (n + 1) (4 * i + 2), digit (n + 1) (4 * i + 3)]
/-- The same record, computed with integers. -/
def computed (n : ℕ) (i : ℤ) : List ℤ :=
  let k : ℤ := if 3 * top n < 4 * 4 ^ n then 5 else 3
  let f := fl (n + 1)
  [k, fl n (i + 1) - fl n i, f (4 * i) - k * fl n i, f (4 * (i + 1)) - k * fl n (i + 1),
    f (4 * i + 1) - f (4 * i), f (4 * i + 1 + 1) - f (4 * i + 1), f (4 * i + 2 + 1) - f (4 * i + 2),
    f (4 * i + 3 + 1) - f (4 * i + 3)]
theorem record_eq (n : ℕ) (i : ℤ) : record n i = computed n i := by
  have k : factor n = if 3 * top n < 4 * 4 ^ n then 5 else 3 := by
    unfold factor; rw [slope_top]
    congr 1
    rw [div_lt_div_iff₀ (by positivity) (by norm_num), eq_iff_iff]
    rw [show (top n : ℝ) * 3 < 4 * 4 ^ n ↔ ((3 * top n : ℤ) : ℝ) < ((4 * 4 ^ n : ℤ) : ℝ) by
      push_cast; rw [mul_comm]]
    exact Int.cast_lt
  have s : ∀ i : ℤ, ⌊(factor n : ℝ) * (i * slope n)⌋ = fl (n + 1) (4 * i) := by
    intro i
    rw [← fl_eq]; congr 1
    have := slots n i 0
    push_cast at this ⊢; linarith
  unfold record computed digit carry
  have c : ((n : ℤ) + 1) = ((n + 1 : ℕ) : ℤ) := by push_cast; rfl
  rw [s, s, c]
  simp only [fl_eq, ← k]

set_option maxRecDepth 100000 in
/-- **The witness.** In the example itself, boxes -8 and -5 of row 86 have the same record. All four
children of the first have record 64 and all four children of the second have record 65. In row 55,
box -4 and its right neighbor both have record 65. -/
theorem witness : record 86 (-8) = record 86 (-5) ∧
    (∀ j ∈ Icc (-32 : ℤ) (-29), record 87 j = [5, 1, 4, 4, 1, 2, 1, 1]) ∧
    (∀ j ∈ Icc (-20 : ℤ) (-17), record 87 j = [5, 1, 4, 4, 2, 1, 1, 1]) ∧
    record 55 (-4) = [5, 1, 4, 4, 2, 1, 1, 1] ∧ record 55 (-3) = [5, 1, 4, 4, 2, 1, 1, 1] := by
  have e := fun (n : ℕ) (i : ℤ) => record_eq n i
  have e86 := e 86; have e87 := e 87; have e55 := e 55
  push_cast at e86 e87 e55
  simp only [e86, e87, e55]
  decide +kernel

#print axioms displaced
#print axioms H_period
#print axioms H_no_turn
#print axioms translation_zero
#print axioms recognize
#print axioms infinity_fixed
#print axioms labels_agree
#print axioms profile_fits
#print axioms witness
end FourChildrenFull
