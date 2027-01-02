import Mathlib

/- Companion to bounded-monotile-F4.pdf. Theorem A at every scale b ≥ 2, and Theorem C: the symmetry group
   and the rule that the contact list is finite exactly when b is a square. Not formalized: Theorem B,
   which cites published theorems, the Riemannian metric and the claim that the tile is a ball.
   Lean 4.37.1 with Mathlib v4.37.1. Written by Claude (Anthropic), 2 January 2027. Not peer reviewed. -/

/-! # Every scale, the symmetries and the contacts -/

namespace AllScales
open Set Topology

/-- A point (x, y, w₁, w₂). The space F⁴ is the part with y > 0. -/
abbrev Pt := ℝ × ℝ × ℝ × ℝ

/-- A motion (v, A) with det A = ±1. -/
@[ext] structure Mo where
  v₁ : ℝ
  v₂ : ℝ
  p : ℝ
  q : ℝ
  r : ℝ
  s : ℝ
  unit : (p * s - q * r) ^ 2 = 1

namespace Mo
/-- The common denominator of the action on the half-plane. -/
def den (g : Mo) (x y : ℝ) : ℝ := (g.r * x + g.s) ^ 2 + g.r ^ 2 * y ^ 2

/-- The motion: a fractional linear map on z = x + iy, using the conjugate when det A = -1, and an
affine map of the plane. Both signs give the same real formulas. -/
noncomputable def act (g : Mo) (P : Pt) : Pt :=
  (((g.p * P.1 + g.q) * (g.r * P.1 + g.s) + g.p * g.r * P.2.1 ^ 2) / g.den P.1 P.2.1,
    P.2.1 / g.den P.1 P.2.1,
    g.p * P.2.2.1 + g.q * P.2.2.2 + g.v₁, g.r * P.2.2.1 + g.s * P.2.2.2 + g.v₂)

theorem den_pos (g : Mo) (x y : ℝ) (hy : 0 < y) : 0 < g.den x y := by
  unfold den
  by_cases h : g.r = 0
  · have hs : g.s ≠ 0 := by
      intro hs; have := g.unit; rw [h, hs] at this; norm_num at this
    rw [h]; have : 0 < g.s ^ 2 := by positivity
    nlinarith
  · have : 0 < g.r ^ 2 * y ^ 2 := by positivity
    nlinarith [sq_nonneg (g.r * x + g.s)]

/-- The product of motions. -/
def mul (g h : Mo) : Mo where
  v₁ := g.p * h.v₁ + g.q * h.v₂ + g.v₁
  v₂ := g.r * h.v₁ + g.s * h.v₂ + g.v₂
  p := g.p * h.p + g.q * h.r
  q := g.p * h.q + g.q * h.s
  r := g.r * h.p + g.s * h.r
  s := g.r * h.q + g.s * h.s
  unit := by linear_combination (h.p * h.s - h.q * h.r) ^ 2 * g.unit + h.unit

/-- The product acts as one motion after the other. -/
theorem act_mul (g h : Mo) (P : Pt) (hy : 0 < P.2.1) : (g.mul h).act P = g.act (h.act P) := by
  obtain ⟨x, y, w, u⟩ := P
  have hy : 0 < y := hy
  set D := h.den x y with hD
  set X := (h.p * x + h.q) * (h.r * x + h.s) + h.p * h.r * y ^ 2 with hX
  have d1 : D ≠ 0 := (den_pos h x y hy).ne'
  have norm : X ^ 2 + y ^ 2 = ((h.p * x + h.q) ^ 2 + h.p ^ 2 * y ^ 2) * D := by
    rw [hX, hD]; unfold den; linear_combination (-y ^ 2) * h.unit
  have quot : (X ^ 2 + y ^ 2) / D = (h.p * x + h.q) ^ 2 + h.p ^ 2 * y ^ 2 := by
    rw [norm, mul_div_cancel_right₀ _ d1]
  have y' : 0 < y / D := div_pos hy (den_pos h x y hy)
  have d2 := (den_pos g (X / D) (y / D) y').ne'
  have key : (g.mul h).den x y = D * g.den (X / D) (y / D) := by
    have e : D * ((g.r * (X / D) + g.s) ^ 2 + g.r ^ 2 * (y / D) ^ 2) =
        g.r ^ 2 * ((X ^ 2 + y ^ 2) / D) + 2 * g.r * g.s * X + g.s ^ 2 * D := by field_simp; ring
    change _ = D * ((g.r * (X / D) + g.s) ^ 2 + g.r ^ 2 * (y / D) ^ 2)
    rw [e, quot, hX, hD]; unfold den mul; ring
  have top : ((g.p * h.p + g.q * h.r) * x + (g.p * h.q + g.q * h.s)) *
      ((g.r * h.p + g.s * h.r) * x + (g.r * h.q + g.s * h.s)) +
      (g.p * h.p + g.q * h.r) * (g.r * h.p + g.s * h.r) * y ^ 2 =
      D * ((g.p * (X / D) + g.q) * (g.r * (X / D) + g.s) + g.p * g.r * (y / D) ^ 2) := by
    have e : D * ((g.p * (X / D) + g.q) * (g.r * (X / D) + g.s) + g.p * g.r * (y / D) ^ 2) =
        g.p * g.r * ((X ^ 2 + y ^ 2) / D) + (g.p * g.s + g.q * g.r) * X + g.q * g.s * D := by
      field_simp; ring
    rw [e, quot, hX, hD]; unfold den; ring
  refine Prod.ext ?_ (Prod.ext ?_ (Prod.ext ?_ ?_))
  · change (((g.p * h.p + g.q * h.r) * x + (g.p * h.q + g.q * h.s)) *
      ((g.r * h.p + g.s * h.r) * x + (g.r * h.q + g.s * h.s)) +
      (g.p * h.p + g.q * h.r) * (g.r * h.p + g.s * h.r) * y ^ 2) / (g.mul h).den x y =
      ((g.p * (X / D) + g.q) * (g.r * (X / D) + g.s) + g.p * g.r * (y / D) ^ 2) / g.den (X / D) (y / D)
    rw [key, top, mul_div_mul_left _ _ d1]
  · change y / (g.mul h).den x y = y / D / g.den (X / D) (y / D)
    rw [key, div_div]
  · change (g.p * h.p + g.q * h.r) * w + (g.p * h.q + g.q * h.s) * u + _ = _
    simp only [act, mul]; ring
  · change (g.r * h.p + g.s * h.r) * w + (g.r * h.q + g.s * h.s) * u + _ = _
    simp only [act, mul]; ring
end Mo

/-! ## Theorem A for every scale -/

section Tiling
variable (b : ℕ)

/-- The tile: a box of the half-plane times a unit square. -/
def T : Set Pt := Icc 0 1 ×ˢ Icc 1 (b : ℝ) ×ˢ Icc 0 1 ×ˢ Icc 0 1

/-- The square root of the scale. -/
noncomputable def S : ℝ := Real.sqrt b
variable {b}
theorem S_pos (hb : 2 ≤ b) : 0 < S b := Real.sqrt_pos.mpr (by exact_mod_cast (by omega : 0 < b))
theorem S_sq : S b ^ 2 = b := Real.sq_sqrt (Nat.cast_nonneg b)
theorem S_gt (hb : 2 ≤ b) : 1 < S b := by
  have : (1 : ℝ) < S b ^ 2 := by rw [S_sq]; exact_mod_cast (by omega : 1 < b)
  nlinarith [S_pos hb]
theorem S_two (k : ℤ) : S b ^ k * S b ^ k = (b : ℝ) ^ k := by
  rw [← mul_zpow, ← sq, S_sq]
theorem S_inv (hb : 2 ≤ b) (k : ℤ) : S b ^ k * S b ^ (-k) = 1 := by
  rw [← zpow_add₀ (S_pos hb).ne']; simp

/-- The motion with indices k, m, n. -/
noncomputable def g (hb : 2 ≤ b) (k m n₁ n₂ : ℤ) : Mo where
  p := S b ^ k
  q := m * S b ^ k
  r := 0
  s := S b ^ (-k)
  v₁ := S b ^ k * (n₁ + m * n₂)
  v₂ := S b ^ (-k) * n₂
  unit := by rw [S_inv hb]; norm_num

/-- Coordinates in which a tile of strip k and column m is a cube of the integer grid. -/
noncomputable def straight (hb : 2 ≤ b) (k m : ℤ) : Pt ≃ₜ Pt where
  toFun P := (P.1 * b ^ (-k) - m, P.2.1 * b ^ (-k), P.2.2.1 * S b ^ (-k) - m * (P.2.2.2 * S b ^ k),
    P.2.2.2 * S b ^ k)
  invFun P := ((P.1 + m) * b ^ k, P.2.1 * b ^ k, (P.2.2.1 + m * P.2.2.2) * S b ^ k,
    P.2.2.2 * S b ^ (-k))
  left_inv P := by
    have b0 : (b : ℝ) ≠ 0 := by exact_mod_cast (by omega : b ≠ 0)
    have h1 : (b : ℝ) ^ (-k) * b ^ k = 1 := by rw [← zpow_add₀ b0]; simp
    have h2 := S_inv hb k
    refine Prod.ext ?_ (Prod.ext ?_ (Prod.ext ?_ ?_)) <;> dsimp only
    · linear_combination P.1 * h1
    · linear_combination P.2.1 * h1
    · linear_combination P.2.2.1 * h2
    · linear_combination P.2.2.2 * h2
  right_inv P := by
    have b0 : (b : ℝ) ≠ 0 := by exact_mod_cast (by omega : b ≠ 0)
    have h1 : (b : ℝ) ^ (-k) * b ^ k = 1 := by rw [← zpow_add₀ b0]; simp
    have h2 := S_inv hb k
    refine Prod.ext ?_ (Prod.ext ?_ (Prod.ext ?_ ?_)) <;> dsimp only
    · linear_combination (P.1 + m) * h1
    · linear_combination P.2.1 * h1
    · linear_combination P.2.2.1 * h2
    · linear_combination P.2.2.2 * h2
  continuous_toFun := by fun_prop
  continuous_invFun := by fun_prop

/-- The cell of the integer grid that the tile becomes. -/
def cell (b : ℕ) (n₁ n₂ : ℤ) : Set Pt :=
  Icc 0 1 ×ˢ Icc 1 (b : ℝ) ×ˢ Icc (n₁ : ℝ) (n₁ + 1) ×ˢ Icc (n₂ : ℝ) (n₂ + 1)

theorem act_g (hb : 2 ≤ b) (k m n₁ n₂ : ℤ) (P : Pt) :
    (g hb k m n₁ n₂).act P = (straight hb k m).symm (P.1, P.2.1, P.2.2.1 + n₁, P.2.2.2 + n₂) := by
  have sp := (zpow_pos (S_pos hb) k).ne'
  have i := S_inv hb k
  have e : (S b ^ (-k)) = (S b ^ k)⁻¹ := zpow_neg _ _
  have t := S_two (b := b) k
  refine Prod.ext ?_ (Prod.ext ?_ (Prod.ext ?_ ?_))
  · change ((S b ^ k * P.1 + m * S b ^ k) * (0 * P.1 + S b ^ (-k)) + S b ^ k * 0 * P.2.1 ^ 2) /
      ((0 * P.1 + S b ^ (-k)) ^ 2 + 0 ^ 2 * P.2.1 ^ 2) = (P.1 + m) * b ^ k
    rw [← t, e]; field_simp; ring
  · change P.2.1 / ((0 * P.1 + S b ^ (-k)) ^ 2 + 0 ^ 2 * P.2.1 ^ 2) = P.2.1 * b ^ k
    rw [← t, e]; field_simp; ring
  · change S b ^ k * P.2.2.1 + m * S b ^ k * P.2.2.2 + S b ^ k * (n₁ + m * n₂) =
      (P.2.2.1 + n₁ + m * (P.2.2.2 + n₂)) * S b ^ k
    ring
  · change 0 * P.2.2.1 + S b ^ (-k) * P.2.2.2 + S b ^ (-k) * n₂ = (P.2.2.2 + n₂) * S b ^ (-k)
    ring

/-- The image of the tile, described by the grid cell. -/
theorem image_tile (hb : 2 ≤ b) (k m n₁ n₂ : ℤ) :
    (g hb k m n₁ n₂).act '' T b = straight hb k m ⁻¹' cell b n₁ n₂ := by
  ext P
  constructor
  · rintro ⟨Q, ⟨h1, h2, h3, h4⟩, rfl⟩
    rw [act_g, mem_preimage, Homeomorph.apply_symm_apply]
    exact ⟨h1, h2, ⟨by linarith [h3.1], by linarith [h3.2]⟩, ⟨by linarith [h4.1], by linarith [h4.2]⟩⟩
  · rintro ⟨h1, h2, h3, h4⟩
    set R := straight hb k m P with hR
    refine ⟨(R.1, R.2.1, R.2.2.1 - n₁, R.2.2.2 - n₂), ⟨h1, h2, ⟨by linarith [h3.1], by linarith [h3.2]⟩,
      ⟨by linarith [h4.1], by linarith [h4.2]⟩⟩, ?_⟩
    rw [act_g]
    have : (R.1, R.2.1, R.2.2.1 - n₁ + n₁, R.2.2.2 - n₂ + n₂) = R := by simp
    dsimp only
    rw [this, hR, Homeomorph.symm_apply_apply]

/-- Every positive height lies in one strip. -/
theorem strip (hb : 2 ≤ b) (y : ℝ) (hy : 0 < y) : ∃ k : ℤ, (b : ℝ) ^ k ≤ y ∧ y < (b : ℝ) ^ (k + 1) :=
  exists_mem_Ico_zpow hy (by exact_mod_cast (by omega : 1 < b))

/-- **Theorem A, covering.** -/
theorem covers (hb : 2 ≤ b) (P : Pt) (hy : 0 < P.2.1) :
    ∃ k m n₁ n₂, P ∈ (g hb k m n₁ n₂).act '' T b := by
  obtain ⟨k, k1, k2⟩ := strip hb _ hy
  have b0 : (0 : ℝ) < b := by exact_mod_cast (by omega : 0 < b)
  have bk : (0 : ℝ) < (b : ℝ) ^ k := zpow_pos b0 k
  set m := ⌊P.1 * (b : ℝ) ^ (-k)⌋
  set R := straight hb k m P with hR
  refine ⟨k, m, ⌊R.2.2.1⌋, ⌊R.2.2.2⌋, ?_⟩
  rw [image_tile]
  refine ⟨⟨?_, ?_⟩, ⟨?_, ?_⟩, ⟨Int.floor_le _, (Int.lt_floor_add_one _).le⟩,
    ⟨Int.floor_le _, (Int.lt_floor_add_one _).le⟩⟩
  · change 0 ≤ P.1 * (b : ℝ) ^ (-k) - m; linarith [Int.floor_le (P.1 * (b : ℝ) ^ (-k))]
  · change P.1 * (b : ℝ) ^ (-k) - m ≤ 1; linarith [Int.lt_floor_add_one (P.1 * (b : ℝ) ^ (-k))]
  · change 1 ≤ P.2.1 * (b : ℝ) ^ (-k)
    rw [zpow_neg, ← div_eq_mul_inv, le_div_iff₀ bk]; linarith
  · change P.2.1 * (b : ℝ) ^ (-k) ≤ b
    rw [zpow_neg, ← div_eq_mul_inv, div_le_iff₀ bk]
    rw [zpow_add_one₀ b0.ne'] at k2; linarith

theorem int_eq (a : ℝ) (m n : ℤ) (h1 : (m : ℝ) < a) (h2 : a < m + 1) (h3 : (n : ℝ) < a)
    (h4 : a < n + 1) : m = n := by
  have a1 : m < n + 1 := by exact_mod_cast h1.trans h4
  have a2 : n < m + 1 := by exact_mod_cast h3.trans h2
  omega

theorem strip_unique (hb : 2 ≤ b) (y : ℝ) (k j : ℤ) (h1 : (b : ℝ) ^ k < y) (h2 : y < (b : ℝ) ^ (k + 1))
    (h3 : (b : ℝ) ^ j < y) (h4 : y < (b : ℝ) ^ (j + 1)) : k = j := by
  have b1 : (1 : ℝ) < b := by exact_mod_cast (by omega : 1 < b)
  have a1 := (zpow_lt_zpow_iff_right₀ b1).mp (h1.trans h4)
  have a2 := (zpow_lt_zpow_iff_right₀ b1).mp (h3.trans h2)
  omega

theorem interior_image (hb : 2 ≤ b) (k m n₁ n₂ : ℤ) (P : Pt)
    (h : P ∈ interior ((g hb k m n₁ n₂).act '' T b)) :
    (0 < P.1 * (b : ℝ) ^ (-k) - m ∧ P.1 * (b : ℝ) ^ (-k) - m < 1) ∧
    ((b : ℝ) ^ k < P.2.1 ∧ P.2.1 < (b : ℝ) ^ (k + 1)) ∧
    ((n₁ : ℝ) < (straight hb k m P).2.2.1 ∧ (straight hb k m P).2.2.1 < n₁ + 1) ∧
    ((n₂ : ℝ) < (straight hb k m P).2.2.2 ∧ (straight hb k m P).2.2.2 < n₂ + 1) := by
  rw [image_tile, ← (straight hb k m).preimage_interior, cell, interior_prod_eq, interior_prod_eq,
    interior_prod_eq, interior_Icc, interior_Icc, interior_Icc, interior_Icc] at h
  obtain ⟨h1, h2, h3, h4⟩ := h
  have b0 : (0 : ℝ) < b := by exact_mod_cast (by omega : 0 < b)
  have bk : (0 : ℝ) < (b : ℝ) ^ k := zpow_pos b0 k
  refine ⟨h1, ⟨?_, ?_⟩, h3, h4⟩
  · have : 1 < P.2.1 * (b : ℝ) ^ (-k) := h2.1
    rw [zpow_neg, ← div_eq_mul_inv, lt_div_iff₀ bk] at this; linarith
  · have : P.2.1 * (b : ℝ) ^ (-k) < b := h2.2
    rw [zpow_neg, ← div_eq_mul_inv, div_lt_iff₀ bk] at this
    rw [zpow_add_one₀ b0.ne']; linarith

/-- **Theorem A, disjoint interiors.** -/
theorem disjoint_interiors (hb : 2 ≤ b) (k m n₁ n₂ k' m' n₁' n₂' : ℤ) (P : Pt)
    (h : P ∈ interior ((g hb k m n₁ n₂).act '' T b))
    (h' : P ∈ interior ((g hb k' m' n₁' n₂').act '' T b)) :
    k = k' ∧ m = m' ∧ n₁ = n₁' ∧ n₂ = n₂' := by
  obtain ⟨a1, a2, a3, a4⟩ := interior_image hb _ _ _ _ P h
  obtain ⟨c1, c2, c3, c4⟩ := interior_image hb _ _ _ _ P h'
  obtain rfl := strip_unique hb _ _ _ a2.1 a2.2 c2.1 c2.2
  obtain rfl := int_eq (P.1 * (b : ℝ) ^ (-k)) m m' (by linarith) (by linarith) (by linarith) (by linarith)
  exact ⟨rfl, rfl, int_eq _ _ _ a3.1 a3.2 c3.1 c3.2, int_eq _ _ _ a4.1 a4.2 c4.1 c4.2⟩

/-- Only finitely many strips meet a bounded range of heights. -/
theorem strips_finite (hb : 2 ≤ b) (lo hi : ℝ) (h0 : 0 < lo) :
    {k : ℤ | lo ≤ (b : ℝ) ^ (k + 1) ∧ (b : ℝ) ^ k ≤ hi}.Finite := by
  have b1 : (1 : ℝ) < b := by exact_mod_cast (by omega : 1 < b)
  have hi0 : 0 < max hi 1 := by positivity
  obtain ⟨j, j1, _⟩ := strip hb lo h0
  obtain ⟨l, _, l2⟩ := strip hb (max hi 1) hi0
  refine (finite_Icc (j - 1) (l + 1)).subset ?_
  rintro k ⟨k1, k2⟩
  have a := (zpow_le_zpow_iff_right₀ b1).mp (j1.trans k1)
  have c := (zpow_lt_zpow_iff_right₀ b1).mp ((k2.trans (le_max_left _ _)).trans_lt l2)
  constructor <;> omega

/-- **Theorem A, local finiteness.** Every point of F⁴ has a neighborhood that meets finitely many
tiles. -/
theorem locally_finite (hb : 2 ≤ b) (P : Pt) (hy : 0 < P.2.1) :
    ∃ U, IsOpen U ∧ P ∈ U ∧
      {i : ℤ × ℤ × ℤ × ℤ | ((g hb i.1 i.2.1 i.2.2.1 i.2.2.2).act '' T b ∩ U).Nonempty}.Finite := by
  have b0 : (0 : ℝ) < b := by exact_mod_cast (by omega : 0 < b)
  refine ⟨Ioo (P.1 - 1) (P.1 + 1) ×ˢ Ioo (P.2.1 / 2) (2 * P.2.1) ×ˢ Ioo (P.2.2.1 - 1) (P.2.2.1 + 1) ×ˢ
    Ioo (P.2.2.2 - 1) (P.2.2.2 + 1), isOpen_Ioo.prod (isOpen_Ioo.prod (isOpen_Ioo.prod isOpen_Ioo)),
    ⟨⟨by linarith, by linarith⟩, ⟨by linarith, by linarith⟩, ⟨by linarith, by linarith⟩,
      ⟨by linarith, by linarith⟩⟩, ?_⟩
  -- a closed box whose straightened coordinates are bounded for every fixed pair k, m
  let C : Set Pt := Icc (P.1 - 1) (P.1 + 1) ×ˢ Icc (P.2.1 / 2) (2 * P.2.1) ×ˢ
    Icc (P.2.2.1 - 1) (P.2.2.1 + 1) ×ˢ Icc (P.2.2.2 - 1) (P.2.2.2 + 1)
  have Cc : IsCompact C := isCompact_Icc.prod (isCompact_Icc.prod (isCompact_Icc.prod isCompact_Icc))
  have bounded : ∀ f : Pt → ℝ, Continuous f → ∃ N : ℕ, ∀ Q ∈ C, |f Q| ≤ N := by
    intro f hf
    obtain ⟨B, hB⟩ := (Cc.image hf.abs).bddAbove
    obtain ⟨N, hN⟩ := exists_nat_ge B
    exact ⟨N, fun Q hQ => (hB ⟨Q, hQ, rfl⟩).trans hN⟩
  have near : ∀ (a : ℝ) (n : ℤ) (N : ℕ), |a| ≤ N → (n : ℝ) ≤ a → a ≤ n + 1 →
      n ∈ Icc (-(N : ℤ) - 1) N := by
    intro a n N h h1 h2
    have := abs_le.mp h
    constructor
    · have : ((-(N : ℤ) - 1 : ℤ) : ℝ) ≤ n := by push_cast; linarith
      exact_mod_cast this
    · have : (n : ℝ) ≤ (N : ℤ) := by push_cast; linarith
      exact_mod_cast this
  choose M hM using fun k : ℤ => bounded (fun Q => Q.1 * (b : ℝ) ^ (-k)) (by fun_prop)
  choose N₁ hN₁ using fun (k m : ℤ) => bounded (fun Q => (straight hb k m Q).2.2.1)
    (by exact (continuous_fst.comp (continuous_snd.comp continuous_snd)).comp (straight hb k m).continuous)
  choose N₂ hN₂ using fun (k m : ℤ) => bounded (fun Q => (straight hb k m Q).2.2.2)
    (by exact (continuous_snd.comp (continuous_snd.comp continuous_snd)).comp (straight hb k m).continuous)
  have K := strips_finite hb (P.2.1 / 2) (2 * P.2.1) (by linarith)
  refine (K.biUnion fun k _ => (finite_Icc (-(M k : ℤ) - 1) (M k)).biUnion fun m _ =>
    ((finite_Icc (-(N₁ k m : ℤ) - 1) (N₁ k m)).prod (finite_Icc (-(N₂ k m : ℤ) - 1) (N₂ k m))).image
      fun n : ℤ × ℤ => ((k, m, n.1, n.2) : ℤ × ℤ × ℤ × ℤ)).subset ?_
  rintro ⟨k, m, n₁, n₂⟩ ⟨Q, hQ, hU⟩
  have QC : Q ∈ C := ⟨Ioo_subset_Icc_self hU.1, Ioo_subset_Icc_self hU.2.1,
    Ioo_subset_Icc_self hU.2.2.1, Ioo_subset_Icc_self hU.2.2.2⟩
  dsimp only at hQ
  rw [image_tile] at hQ
  obtain ⟨⟨h1, h1'⟩, ⟨h2, h2'⟩, ⟨h3, h3'⟩, ⟨h4, h4'⟩⟩ := hQ
  have bk : (0 : ℝ) < (b : ℝ) ^ k := zpow_pos b0 k
  have h1 : 0 ≤ Q.1 * (b : ℝ) ^ (-k) - m := h1
  have h1' : Q.1 * (b : ℝ) ^ (-k) - m ≤ 1 := h1'
  have h2 : 1 ≤ Q.2.1 * (b : ℝ) ^ (-k) := h2
  have h2' : Q.2.1 * (b : ℝ) ^ (-k) ≤ b := h2'
  rw [zpow_neg, ← div_eq_mul_inv, le_div_iff₀ bk] at h2
  rw [zpow_neg, ← div_eq_mul_inv, div_le_iff₀ bk] at h2'
  have u1 : P.2.1 / 2 ≤ Q.2.1 := QC.2.1.1
  have u2 : Q.2.1 ≤ 2 * P.2.1 := QC.2.1.2
  simp only [mem_iUnion]
  refine ⟨k, ⟨by rw [zpow_add_one₀ b0.ne']; linarith, by linarith⟩, m,
    near _ m (M k) (hM k Q QC) (by linarith) (by linarith), (n₁, n₂),
    ⟨near _ n₁ _ (hN₁ k m Q QC) h3 h3', near _ n₂ _ (hN₂ k m Q QC) h4 h4'⟩, rfl⟩

/-! ## Theorem C, the symmetries -/

/-- A motion that carries every tile to a tile. -/
def Symmetry (hb : 2 ≤ b) (φ : Mo) : Prop :=
  ∀ k m n₁ n₂, ∃ k' m' n₁' n₂', φ.act '' ((g hb k m n₁ n₂).act '' T b) = (g hb k' m' n₁' n₂').act '' T b

/-- An integer multiple structure at every scale forces zero. -/
theorem all_scales (c a : ℝ) (hc : 1 < c) (h : ∀ k : ℤ, ∃ z : ℤ, a * c ^ k = z) : a = 0 := by
  by_contra ha
  have c0 : 0 < c := by linarith
  obtain ⟨j, j1, _⟩ := exists_mem_Ico_zpow (x := 1 / (2 * |a|)) (y := c) (by positivity) hc
  obtain ⟨z, hz⟩ := h j
  have cj : 0 < c ^ j := zpow_pos c0 j
  have small : |a * c ^ j| < 1 := by
    rw [abs_mul, abs_of_pos cj]
    have : |a| * c ^ j ≤ |a| * (1 / (2 * |a|)) := by gcongr
    have e : |a| * (1 / (2 * |a|)) = 1/2 := by
      have := abs_pos.mpr ha; field_simp
    linarith
  rw [hz] at small
  have z0 : z = 0 := Int.abs_lt_one_iff.mp (by exact_mod_cast small)
  rw [z0, Int.cast_zero] at hz
  exact (mul_ne_zero ha cj.ne') hz

/-- A unit interval with both ends in an interval between neighboring integers starts at an
integer. -/
theorem ends_integral (a d : ℝ) (n : ℤ) (hd : d = 1 ∨ d = -1) (h1 : (n : ℝ) ≤ a) (h2 : a ≤ n + 1)
    (h3 : (n : ℝ) ≤ a + d) (h4 : a + d ≤ n + 1) : ∃ z : ℤ, a = z := by
  rcases hd with rfl | rfl
  · exact ⟨n, by linarith⟩
  · exact ⟨n + 1, by push_cast; linarith⟩

theorem mem_tile (hb : 2 ≤ b) (k m n₁ n₂ : ℤ) (t u v w : ℝ) (ht : t ∈ Icc (0 : ℝ) 1)
    (hu : u ∈ Icc (1 : ℝ) b) (hv : v ∈ Icc (n₁ : ℝ) (n₁ + 1)) (hw : w ∈ Icc (n₂ : ℝ) (n₂ + 1)) :
    ((t + m) * (b : ℝ) ^ k, u * (b : ℝ) ^ k, (v + m * w) * S b ^ k, w * S b ^ (-k)) ∈
      (g hb k m n₁ n₂).act '' T b := by
  rw [image_tile, mem_preimage]
  have : ((t + m) * (b : ℝ) ^ k, u * (b : ℝ) ^ k, (v + m * w) * S b ^ k, w * S b ^ (-k)) =
      (straight hb k m).symm (t, u, v, w) := rfl
  rw [this, Homeomorph.apply_symm_apply]
  exact ⟨ht, hu, hv, hw⟩

theorem of_mem (hb : 2 ≤ b) (k m n₁ n₂ : ℤ) (P : Pt) (h : P ∈ (g hb k m n₁ n₂).act '' T b) :
    (m * (b : ℝ) ^ k ≤ P.1 ∧ P.1 ≤ (m + 1) * (b : ℝ) ^ k) ∧
    ((b : ℝ) ^ k ≤ P.2.1 ∧ P.2.1 ≤ (b : ℝ) ^ (k + 1)) ∧
    ((n₁ : ℝ) ≤ P.2.2.1 * S b ^ (-k) - m * (P.2.2.2 * S b ^ k) ∧
      P.2.2.1 * S b ^ (-k) - m * (P.2.2.2 * S b ^ k) ≤ n₁ + 1) ∧
    ((n₂ : ℝ) ≤ P.2.2.2 * S b ^ k ∧ P.2.2.2 * S b ^ k ≤ n₂ + 1) := by
  rw [image_tile] at h
  obtain ⟨⟨h1, h1'⟩, ⟨h2, h2'⟩, h3, h4⟩ := h
  have b0 : (0 : ℝ) < b := by exact_mod_cast (by omega : 0 < b)
  have bk : (0 : ℝ) < (b : ℝ) ^ k := zpow_pos b0 k
  have h1 : 0 ≤ P.1 * (b : ℝ) ^ (-k) - m := h1
  have h1' : P.1 * (b : ℝ) ^ (-k) - m ≤ 1 := h1'
  have h2 : 1 ≤ P.2.1 * (b : ℝ) ^ (-k) := h2
  have h2' : P.2.1 * (b : ℝ) ^ (-k) ≤ b := h2'
  rw [zpow_neg, ← div_eq_mul_inv] at h1 h1' h2 h2'
  rw [le_div_iff₀ bk] at h2
  rw [div_le_iff₀ bk] at h2'
  have h1 := (le_div_iff₀ bk).mp (show (m : ℝ) ≤ P.1 / (b : ℝ) ^ k by linarith)
  have h1' := (div_le_iff₀ bk).mp (show P.1 / (b : ℝ) ^ k ≤ m + 1 by linarith)
  exact ⟨⟨h1, h1'⟩, ⟨by linarith, by rw [zpow_add_one₀ b0.ne']; linarith⟩, h3, h4⟩

/-- A symmetry keeps the point at infinity of the half-plane. -/
theorem keeps_infinity (hb : 2 ≤ b) (φ : Mo) (h : Symmetry hb φ) : φ.r = 0 := by
  by_contra r0
  have b2 : (2 : ℝ) ≤ b := by exact_mod_cast hb
  have r2 : 0 < φ.r ^ 2 := by positivity
  set c := -φ.s / φ.r with hc
  have cr : φ.r * c + φ.s = 0 := by rw [hc]; field_simp; ring
  set m := ⌊c⌋ with hm
  have f1 := Int.floor_le c
  have f2 := Int.lt_floor_add_one c
  obtain ⟨k', m', n₁', n₂', e⟩ := h 0 m 0 0
  -- the center of the isometric circle lies on the lower side of a box
  have A := mem_tile hb 0 m 0 0 (c - m) 1 0 0 ⟨by linarith, by linarith⟩ ⟨le_refl _, by linarith⟩
    (by norm_num) (by norm_num)
  have A' := (of_mem hb _ _ _ _ _ (e ▸ mem_image_of_mem φ.act A)).2.1
  obtain ⟨t, ht, far⟩ : ∃ t ∈ Icc (0 : ℝ) 1, t + m ≠ c := by
    by_cases q : (m : ℝ) = c
    · exact ⟨1, by norm_num, by rw [← q]; linarith [show (0 : ℝ) < 1 from one_pos]⟩
    · exact ⟨0, by norm_num, by rwa [zero_add]⟩
  have B := mem_tile hb 0 m 0 0 t b 0 0 ht ⟨by linarith, le_refl _⟩ (by norm_num) (by norm_num)
  have B' := (of_mem hb _ _ _ _ _ (e ▸ mem_image_of_mem φ.act B)).2.1
  have hA : (φ.act ((c - m + m) * (b : ℝ) ^ (0 : ℤ), 1 * (b : ℝ) ^ (0 : ℤ), (0 + m * 0) * S b ^ (0 : ℤ),
      0 * S b ^ (-0 : ℤ))).2.1 = 1 / φ.r ^ 2 := by
    change 1 * (b : ℝ) ^ (0 : ℤ) / ((φ.r * ((c - m + m) * (b : ℝ) ^ (0 : ℤ)) + φ.s) ^ 2 +
      φ.r ^ 2 * (1 * (b : ℝ) ^ (0 : ℤ)) ^ 2) = _
    rw [zpow_zero, mul_one, mul_one, sub_add_cancel, cr]; norm_num
  have hB : (φ.act ((t + m) * (b : ℝ) ^ (0 : ℤ), b * (b : ℝ) ^ (0 : ℤ), (0 + m * 0) * S b ^ (0 : ℤ),
      0 * S b ^ (-0 : ℤ))).2.1 = b / (φ.r ^ 2 * ((t + m - c) ^ 2 + b ^ 2)) := by
    change b * (b : ℝ) ^ (0 : ℤ) / ((φ.r * ((t + m) * (b : ℝ) ^ (0 : ℤ)) + φ.s) ^ 2 +
      φ.r ^ 2 * (b * (b : ℝ) ^ (0 : ℤ)) ^ 2) = _
    rw [zpow_zero, mul_one, mul_one]
    congr 1
    linear_combination (φ.r * (t + m) + φ.s + φ.r * (t + m - c)) * cr
  rw [hA] at A'
  rw [hB] at B'
  have b0 : (0 : ℝ) < b := by linarith
  rw [zpow_add_one₀ b0.ne'] at A'
  have ineq : 1 / φ.r ^ 2 ≤ b / (φ.r ^ 2 * ((t + m - c) ^ 2 + b ^ 2)) * b :=
    A'.2.trans (by gcongr; exact B'.1)
  have pos : 0 < (t + m - c) ^ 2 := by
    have : t + m - c ≠ 0 := sub_ne_zero.mpr far
    positivity
  rw [div_mul_eq_mul_div, div_le_div_iff₀ r2 (by positivity)] at ineq
  nlinarith

/-- The scaling symmetries and their products with -I. -/
noncomputable def scaling (hb : 2 ≤ b) (σ : ℝ) (hσ : σ = 1 ∨ σ = -1) (j : ℤ) : Mo where
  v₁ := 0
  v₂ := 0
  p := σ * S b ^ j
  q := 0
  r := 0
  s := σ * S b ^ (-j)
  unit := by
    have : σ * σ = 1 := by rcases hσ with rfl | rfl <;> norm_num
    have e : σ * S b ^ j * (σ * S b ^ (-j)) - 0 * 0 = 1 := by
      linear_combination (S b ^ j * S b ^ (-j)) * this + S_inv hb j
    rw [e]; norm_num

/-- **Theorem C, one direction.** Every symmetry is a power of the scaling, up to sign. -/
theorem symmetry_form (hb : 2 ≤ b) (φ : Mo) (h : Symmetry hb φ) :
    ∃ (σ : ℝ) (hσ : σ = 1 ∨ σ = -1) (j : ℤ), φ = scaling hb σ hσ j := by
  have r0 := keeps_infinity hb φ h
  have b1 : (1 : ℝ) < b := by exact_mod_cast (by omega : 1 < b)
  have b0 : (0 : ℝ) < b := by linarith
  have S0 := S_pos hb
  have un := φ.unit
  rw [r0, mul_zero, sub_zero] at un
  have s0 : φ.s ≠ 0 := by rintro e; rw [e] at un; norm_num at un
  have p0 : φ.p ≠ 0 := by rintro e; rw [e] at un; norm_num at un
  obtain ⟨δ, hδ, ps⟩ : ∃ δ : ℝ, (δ = 1 ∨ δ = -1) ∧ φ.p * φ.s = δ := ⟨_, (by
    have : (φ.p * φ.s - 1) * (φ.p * φ.s + 1) = 0 := by linear_combination un
    rcases mul_eq_zero.mp this with h | h
    · left; linarith
    · right; linarith), rfl⟩
  have δ2 : δ * δ = 1 := by rcases hδ with rfl | rfl <;> norm_num
  have actx : ∀ P : Pt, (φ.act P).1 = δ * (φ.p ^ 2 * P.1 + φ.p * φ.q) := by
    intro P
    change ((φ.p * P.1 + φ.q) * (φ.r * P.1 + φ.s) + φ.p * φ.r * P.2.1 ^ 2) /
      ((φ.r * P.1 + φ.s) ^ 2 + φ.r ^ 2 * P.2.1 ^ 2) = _
    rw [r0, div_eq_iff (by simp [s0])]
    linear_combination (-(φ.p * P.1 + φ.q) * φ.s * δ) * ps - (φ.p * P.1 + φ.q) * φ.s * δ2
  have acty : ∀ P : Pt, (φ.act P).2.1 = φ.p ^ 2 * P.2.1 := by
    intro P
    change P.2.1 / ((φ.r * P.1 + φ.s) ^ 2 + φ.r ^ 2 * P.2.1 ^ 2) = _
    rw [r0, div_eq_iff (by simp [s0])]
    linear_combination (-P.2.1) * un
  have act1 : ∀ P : Pt, (φ.act P).2.2.1 = φ.p * P.2.2.1 + φ.q * P.2.2.2 + φ.v₁ := fun _ => rfl
  have act2 : ∀ P : Pt, (φ.act P).2.2.2 = φ.s * P.2.2.2 + φ.v₂ := fun P => by
    change φ.r * P.2.2.1 + φ.s * P.2.2.2 + φ.v₂ = _
    rw [r0]; ring
  have bp : ∀ k : ℤ, (0 : ℝ) < (b : ℝ) ^ k := fun k => zpow_pos b0 k
  -- the strips move by a fixed number of steps
  have strips : ∀ k k' m m' n₁ n₂ n₁' n₂',
      φ.act '' ((g hb k m n₁ n₂).act '' T b) = (g hb k' m' n₁' n₂').act '' T b →
      φ.p ^ 2 * (b : ℝ) ^ k = (b : ℝ) ^ k' := by
    intro k k' m m' n₁ n₂ n₁' n₂' e
    have lo := (of_mem hb _ _ _ _ _ (e ▸ mem_image_of_mem φ.act (mem_tile hb k m n₁ n₂ 0 1 n₁ n₂
      (by norm_num) ⟨le_refl _, b1.le⟩ ⟨le_refl _, by linarith⟩ ⟨le_refl _, by linarith⟩))).2.1
    have hi := (of_mem hb _ _ _ _ _ (e ▸ mem_image_of_mem φ.act (mem_tile hb k m n₁ n₂ 0 b n₁ n₂
      (by norm_num) ⟨b1.le, le_refl _⟩ ⟨le_refl _, by linarith⟩ ⟨le_refl _, by linarith⟩))).2.1
    rw [acty] at lo hi
    dsimp only at lo hi
    rw [zpow_add_one₀ b0.ne'] at hi
    refine le_antisymm ?_ (by linarith [lo.1])
    have : φ.p ^ 2 * (b : ℝ) ^ k * b ≤ (b : ℝ) ^ k' * b := by linarith [hi.2]
    exact le_of_mul_le_mul_right this b0
  obtain ⟨j, _, _, _, e0⟩ := h 0 0 0 0
  have pj : φ.p ^ 2 = (b : ℝ) ^ j := by
    have := strips _ _ _ _ _ _ _ _ e0
    rwa [zpow_zero, mul_one] at this
  have index : ∀ k k' m m' n₁ n₂ n₁' n₂',
      φ.act '' ((g hb k m n₁ n₂).act '' T b) = (g hb k' m' n₁' n₂').act '' T b → k' = k + j := by
    intro k k' m m' n₁ n₂ n₁' n₂' e
    have := strips _ _ _ _ _ _ _ _ e
    rw [pj, ← zpow_add₀ b0.ne'] at this
    have := zpow_right_injective₀ b0 b1.ne' this
    omega
  obtain ⟨σ, hσ, pσ⟩ : ∃ σ : ℝ, (σ = 1 ∨ σ = -1) ∧ φ.p = σ * S b ^ j := by
    have : (φ.p - S b ^ j) * (φ.p + S b ^ j) = 0 := by
      linear_combination pj - S_two (b := b) j
    rcases mul_eq_zero.mp this with h | h
    · exact ⟨1, Or.inl rfl, by linarith⟩
    · exact ⟨-1, Or.inr rfl, by linarith⟩
  have σ2 : σ * σ = 1 := by rcases hσ with rfl | rfl <;> norm_num
  have sσ : φ.s = δ * σ * S b ^ (-j) := by
    have a := S_inv hb j
    apply mul_left_cancel₀ p0
    rw [ps, pσ]
    linear_combination (-δ * σ * σ) * a - δ * σ2
  have q0 : φ.q = 0 := by
    have : δ * (φ.p * φ.q) = 0 := by
      refine all_scales b _ b1 fun k => ?_
      -- use the strip whose image is strip -k
      obtain ⟨k', m', n₁', n₂', e⟩ := h (-k - j) 0 0 0
      have hk : k' = -k := by have := index _ _ _ _ _ _ _ _ e; omega
      subst hk
      have l := (of_mem hb _ _ _ _ _ (e ▸ mem_image_of_mem φ.act (mem_tile hb (-k - j) 0 0 0 0 1 0 0
        (by norm_num) ⟨le_refl _, b1.le⟩ (by norm_num) (by norm_num)))).1
      have r := (of_mem hb _ _ _ _ _ (e ▸ mem_image_of_mem φ.act (mem_tile hb (-k - j) 0 0 0 1 1 0 0
        (by norm_num) ⟨le_refl _, b1.le⟩ (by norm_num) (by norm_num)))).1
      rw [actx, pj] at l r
      dsimp only at l r
      have e1 : (b : ℝ) ^ j * ((1 + ((0 : ℤ) : ℝ)) * (b : ℝ) ^ (-k - j)) = (b : ℝ) ^ (-k) := by
        rw [Int.cast_zero, add_zero, one_mul, ← zpow_add₀ b0.ne']; congr 1; ring
      have e2 : (b : ℝ) ^ j * ((0 + ((0 : ℤ) : ℝ)) * (b : ℝ) ^ (-k - j)) = 0 := by
        rw [Int.cast_zero, add_zero, zero_mul, mul_zero]
      rw [e1] at r
      rw [e2, zero_add] at l
      have inv : (b : ℝ) ^ (-k) * (b : ℝ) ^ k = 1 := by rw [← zpow_add₀ b0.ne']; simp
      have up : ∀ a c : ℝ, a ≤ c → a * (b : ℝ) ^ k ≤ c * (b : ℝ) ^ k := fun a c hac => by
        have := bp k; gcongr
      have l1 := up _ _ l.1
      have l2 := up _ _ l.2
      have r1 := up _ _ r.1
      have r2 := up _ _ r.2
      have back : ∀ a : ℝ, a * (b : ℝ) ^ (-k) * (b : ℝ) ^ k = a := fun a => by rw [mul_assoc, inv, mul_one]
      rw [back] at l1 l2 r1 r2
      refine ends_integral _ δ m' hδ (by linarith) (by linarith) ?_ ?_
      · refine r1.trans (le_of_eq ?_); linear_combination δ * inv
      · refine (le_of_eq ?_).trans r2; linear_combination (-δ) * inv
    have d0 : δ ≠ 0 := by rintro rfl; norm_num at δ2
    rcases mul_eq_zero.mp this with h | h
    · exact absurd h d0
    · exact (mul_eq_zero.mp h).resolve_left p0
  -- two lower corners of a tile in the column m = 0
  have corners : ∀ k : ℤ, ∃ n₁' n₂' m' : ℤ,
      ((n₂' : ℝ) ≤ φ.v₂ * S b ^ k ∧ φ.v₂ * S b ^ k ≤ n₂' + 1) ∧
      ((n₂' : ℝ) ≤ φ.v₂ * S b ^ k + δ * σ ∧ φ.v₂ * S b ^ k + δ * σ ≤ n₂' + 1) ∧
      ((n₁' : ℝ) ≤ φ.v₁ * S b ^ (-k) - m' * (φ.v₂ * S b ^ k) ∧
        φ.v₁ * S b ^ (-k) - m' * (φ.v₂ * S b ^ k) ≤ n₁' + 1) ∧
      ((n₁' : ℝ) ≤ φ.v₁ * S b ^ (-k) - m' * (φ.v₂ * S b ^ k) + σ ∧
        φ.v₁ * S b ^ (-k) - m' * (φ.v₂ * S b ^ k) + σ ≤ n₁' + 1) := by
    intro k
    obtain ⟨k', m', n₁', n₂', e⟩ := h (k - j) 0 0 0
    have hk : k' = k := by have := index _ _ _ _ _ _ _ _ e; omega
    subst hk
    have at0 := (of_mem hb _ _ _ _ _ (e ▸ mem_image_of_mem φ.act (mem_tile hb (k' - j) 0 0 0 0 1 0 0
      (by norm_num) ⟨le_refl _, b1.le⟩ (by norm_num) (by norm_num)))).2.2
    have at1 := (of_mem hb _ _ _ _ _ (e ▸ mem_image_of_mem φ.act (mem_tile hb (k' - j) 0 0 0 0 1 1 0
      (by norm_num) ⟨le_refl _, b1.le⟩ (by norm_num) (by norm_num)))).2.2
    have at2 := (of_mem hb _ _ _ _ _ (e ▸ mem_image_of_mem φ.act (mem_tile hb (k' - j) 0 0 0 0 1 0 1
      (by norm_num) ⟨le_refl _, b1.le⟩ (by norm_num) (by norm_num)))).2.2
    rw [act1, act2, q0] at at0 at1 at2
    dsimp only at at0 at1 at2
    have c1 : φ.p * S b ^ (k' - j) * S b ^ (-k') = σ := by
      rw [pσ, mul_assoc, mul_assoc, ← zpow_add₀ S0.ne', ← zpow_add₀ S0.ne']
      rw [show j + (k' - j + -k') = 0 by ring, zpow_zero, mul_one]
    have c2 : φ.s * S b ^ (-(k' - j)) * S b ^ k' = δ * σ := by
      rw [sσ, mul_assoc, mul_assoc, ← zpow_add₀ S0.ne', ← zpow_add₀ S0.ne']
      rw [show -j + (-(k' - j) + k') = 0 by ring, zpow_zero, mul_one]
    refine ⟨n₁', n₂', m', ?_, ?_, ?_, ?_⟩
    · have := at0.2
      rw [show (φ.s * (0 * S b ^ (-(k' - j))) + φ.v₂) * S b ^ k' = φ.v₂ * S b ^ k' by ring] at this
      exact this
    · have := at2.2
      rw [show (φ.s * (1 * S b ^ (-(k' - j))) + φ.v₂) * S b ^ k' = φ.v₂ * S b ^ k' + δ * σ by
        rw [← c2]; ring] at this
      exact this
    · have := at0.1
      rw [show (φ.p * ((0 + ((0 : ℤ) : ℝ) * 0) * S b ^ (k' - j)) + 0 * (0 * S b ^ (-(k' - j))) + φ.v₁) *
          S b ^ (-k') - m' * ((φ.s * (0 * S b ^ (-(k' - j))) + φ.v₂) * S b ^ k') =
          φ.v₁ * S b ^ (-k') - m' * (φ.v₂ * S b ^ k') by ring] at this
      exact this
    · have := at1.1
      rw [show (φ.p * ((1 + ((0 : ℤ) : ℝ) * 0) * S b ^ (k' - j)) + 0 * (0 * S b ^ (-(k' - j))) + φ.v₁) *
          S b ^ (-k') - m' * ((φ.s * (0 * S b ^ (-(k' - j))) + φ.v₂) * S b ^ k') =
          φ.v₁ * S b ^ (-k') - m' * (φ.v₂ * S b ^ k') + σ by rw [← c1]; ring] at this
      exact this
  have v2 : φ.v₂ = 0 := by
    refine all_scales (S b) _ (S_gt hb) fun k => ?_
    obtain ⟨_, n₂', _, a, c, _, _⟩ := corners k
    refine ends_integral _ (δ * σ) n₂' ?_ a.1 a.2 c.1 c.2
    rcases hδ with rfl | rfl <;> rcases hσ with rfl | rfl <;> norm_num
  have v1 : φ.v₁ = 0 := by
    refine all_scales (S b) _ (S_gt hb) fun k => ?_
    obtain ⟨n₁', _, m', _, _, a, c⟩ := corners (-k)
    rw [v2, zero_mul, mul_zero, sub_zero, neg_neg] at a c
    exact ends_integral _ σ n₁' hσ a.1 a.2 c.1 c.2
  -- a reflection would shear the squares the wrong way
  have δ1 : δ = 1 := by
    rcases hδ with h1 | h1
    · exact h1
    exfalso
    obtain ⟨k', m', n₁', n₂', e⟩ := h 0 1 0 0
    have hk : k' = j := by have := index _ _ _ _ _ _ _ _ e; omega
    subst hk
    have pt : ∀ t v w : ℝ, t ∈ Icc (0 : ℝ) 1 → v ∈ Icc (0 : ℝ) 1 → w ∈ Icc (0 : ℝ) 1 →
        (m' ≤ -(t + 1) ∧ -(t + 1) ≤ (m' : ℝ) + 1) ∧
        ((n₁' : ℝ) ≤ σ * (v + w) + m' * (σ * w) ∧ σ * (v + w) + m' * (σ * w) ≤ n₁' + 1) := by
      intro t v w ht hv hw
      have q := of_mem hb _ _ _ _ _ (e ▸ mem_image_of_mem φ.act (mem_tile hb 0 1 0 0 t 1 v w ht
        ⟨le_refl _, b1.le⟩ (by simpa using hv) (by simpa using hw)))
      rw [actx, act1, act2, q0, v1, v2, pj, h1] at q
      dsimp only at q
      have i := S_inv hb k'
      constructor
      · have bk := bp k'
        have a := q.1
        have e1 : -1 * ((b : ℝ) ^ k' * ((t + ((1 : ℤ) : ℝ)) * (b : ℝ) ^ (0 : ℤ)) + φ.p * 0) =
            -(t + 1) * (b : ℝ) ^ k' := by push_cast; rw [zpow_zero]; ring
        rw [e1] at a
        exact ⟨le_of_mul_le_mul_right a.1 bk, le_of_mul_le_mul_right a.2 bk⟩
      · have a := q.2.2.1
        have e1 : (φ.p * ((v + ((1 : ℤ) : ℝ) * w) * S b ^ (0 : ℤ)) + 0 * (w * S b ^ (-0 : ℤ)) + 0) *
            S b ^ (-k') - m' * ((φ.s * (w * S b ^ (-0 : ℤ)) + 0) * S b ^ k') =
            σ * (v + w) + m' * (σ * w) := by
          rw [pσ, sσ, h1]; push_cast; rw [zpow_zero]
          linear_combination (σ * (v + w) + m' * σ * w) * i
        rwa [e1] at a
    have z0 : (0 : ℝ) ∈ Icc (0 : ℝ) 1 := by norm_num
    have z1 : (1 : ℝ) ∈ Icc (0 : ℝ) 1 := by norm_num
    have a := pt 0 1 0 z0 z1 z0
    have c := pt 1 0 1 z1 z0 z1
    have m2 : (m' : ℝ) = -2 := by linarith [a.1.1, a.1.2, c.1.1, c.1.2]
    have a2 := a.2
    have c2 := c.2
    rw [m2] at a2 c2
    rcases hσ with rfl | rfl <;> linarith [a2.1, a2.2, c2.1, c2.2]
  refine ⟨σ, hσ, j, Mo.ext v1 v2 pσ q0 r0 ?_⟩
  rw [sσ, δ1, one_mul]; rfl

theorem straight_scaling (hb : 2 ≤ b) (σ : ℝ) (hσ : σ = 1 ∨ σ = -1) (j k m : ℤ) (P : Pt) :
    straight hb (k + j) m ((scaling hb σ hσ j).act P) =
      ((straight hb k m P).1, (straight hb k m P).2.1, σ * (straight hb k m P).2.2.1,
        σ * (straight hb k m P).2.2.2) := by
  have b0 : (0 : ℝ) < b := by exact_mod_cast (by omega : 0 < b)
  have S0 := S_pos hb
  have σ2 : σ * σ = 1 := by rcases hσ with rfl | rfl <;> norm_num
  have i := S_inv hb j
  have t := S_two (b := b) j
  have sp := (zpow_pos S0 j).ne'
  have bj : (b : ℝ) ^ (-(k + j)) = (b : ℝ) ^ (-k) * ((S b ^ (-j)) * S b ^ (-j)) := by
    rw [S_two, ← zpow_add₀ b0.ne']; congr 1; ring
  have nn : S b ^ (-j) ≠ 0 := (zpow_pos S0 _).ne'
  have σ0 : σ ≠ 0 := by rintro rfl; norm_num at σ2
  have x : ((scaling hb σ hσ j).act P).1 = P.1 * (S b ^ j * S b ^ j) := by
    change ((σ * S b ^ j * P.1 + 0) * (0 * P.1 + σ * S b ^ (-j)) + σ * S b ^ j * 0 * P.2.1 ^ 2) /
      ((0 * P.1 + σ * S b ^ (-j)) ^ 2 + 0 ^ 2 * P.2.1 ^ 2) = _
    rw [div_eq_iff (by simp [σ0, sp])]
    linear_combination (-(σ * σ) * P.1 * S b ^ j * S b ^ (-j)) * i
  have y : ((scaling hb σ hσ j).act P).2.1 = P.2.1 * (S b ^ j * S b ^ j) := by
    change P.2.1 / ((0 * P.1 + σ * S b ^ (-j)) ^ 2 + 0 ^ 2 * P.2.1 ^ 2) = _
    rw [div_eq_iff (by simp [σ0, sp])]
    linear_combination (-P.2.1 * (S b ^ j * S b ^ (-j)) ^ 2) * σ2 - P.2.1 * (S b ^ j * S b ^ (-j) + 1) * i
  have w1 : ((scaling hb σ hσ j).act P).2.2.1 = σ * S b ^ j * P.2.2.1 := by
    change σ * S b ^ j * P.2.2.1 + 0 * P.2.2.2 + 0 = _; ring
  have w2 : ((scaling hb σ hσ j).act P).2.2.2 = σ * S b ^ (-j) * P.2.2.2 := by
    change 0 * P.2.2.1 + σ * S b ^ (-j) * P.2.2.2 + 0 = _; ring
  have s1 : S b ^ (-(k + j)) = S b ^ (-k) * S b ^ (-j) := by
    rw [← zpow_add₀ S0.ne']; congr 1; ring
  have s2 : S b ^ (k + j) = S b ^ k * S b ^ j := zpow_add₀ S0.ne' _ _
  refine Prod.ext ?_ (Prod.ext ?_ (Prod.ext ?_ ?_))
  · change ((scaling hb σ hσ j).act P).1 * (b : ℝ) ^ (-(k + j)) - m = P.1 * (b : ℝ) ^ (-k) - m
    rw [x, bj]; linear_combination P.1 * (b : ℝ) ^ (-k) * (S b ^ j * S b ^ (-j) + 1) * i
  · change ((scaling hb σ hσ j).act P).2.1 * (b : ℝ) ^ (-(k + j)) = P.2.1 * (b : ℝ) ^ (-k)
    rw [y, bj]; linear_combination P.2.1 * (b : ℝ) ^ (-k) * (S b ^ j * S b ^ (-j) + 1) * i
  · change ((scaling hb σ hσ j).act P).2.2.1 * S b ^ (-(k + j)) -
      m * (((scaling hb σ hσ j).act P).2.2.2 * S b ^ (k + j)) =
      σ * (P.2.2.1 * S b ^ (-k) - m * (P.2.2.2 * S b ^ k))
    rw [w1, w2, s1, s2]
    linear_combination (σ * P.2.2.1 * S b ^ (-k) - m * σ * P.2.2.2 * S b ^ k) * i
  · change ((scaling hb σ hσ j).act P).2.2.2 * S b ^ (k + j) = σ * (P.2.2.2 * S b ^ k)
    rw [w2, s2]; linear_combination (σ * P.2.2.2 * S b ^ k) * i

theorem scaling_back (hb : 2 ≤ b) (σ : ℝ) (hσ : σ = 1 ∨ σ = -1) (j : ℤ) (P : Pt) :
    (scaling hb σ hσ j).act ((scaling hb σ hσ (-j)).act P) = P := by
  have σ2 : σ * σ = 1 := by rcases hσ with rfl | rfl <;> norm_num
  have a := straight_scaling hb σ hσ j (-j) 0 ((scaling hb σ hσ (-j)).act P)
  have c := straight_scaling hb σ hσ (-j) 0 0 P
  rw [zero_add] at c
  rw [c, show -j + j = 0 by ring] at a
  apply (straight hb 0 0).injective
  rw [a]
  refine Prod.ext rfl (Prod.ext rfl (Prod.ext ?_ ?_)) <;> dsimp only
  · linear_combination (straight hb 0 0 P).2.2.1 * σ2
  · linear_combination (straight hb 0 0 P).2.2.2 * σ2

/-- **Theorem C, the other direction.** Each power of the scaling, with either sign, is a
symmetry. -/
theorem scaling_symmetry (hb : 2 ≤ b) (σ : ℝ) (hσ : σ = 1 ∨ σ = -1) (j : ℤ) :
    Symmetry hb (scaling hb σ hσ j) := by
  have into : ∀ (j k m n₁ n₂ : ℤ), ∃ n₁' n₂' : ℤ, (∀ P ∈ (g hb k m n₁ n₂).act '' T b,
      (scaling hb σ hσ j).act P ∈ (g hb (k + j) m n₁' n₂').act '' T b) ∧
      ∀ P ∈ (g hb (k + j) m n₁' n₂').act '' T b,
        (scaling hb σ hσ (-j)).act P ∈ (g hb k m n₁ n₂).act '' T b := by
    intro j k m n₁ n₂
    have back := fun P => straight_scaling hb σ hσ (-j) (k + j) m P
    rw [show k + j + -j = k by ring] at back
    rcases hσ with h | h
    · refine ⟨n₁, n₂, fun P hP => ?_, fun P hP => ?_⟩
      · rw [image_tile, mem_preimage] at hP ⊢
        rw [straight_scaling, h, one_mul, one_mul]; exact hP
      · rw [image_tile, mem_preimage] at hP ⊢
        rw [back, h, one_mul, one_mul]; exact hP
    · refine ⟨-n₁ - 1, -n₂ - 1, fun P hP => ?_, fun P hP => ?_⟩
      · rw [image_tile, mem_preimage] at hP ⊢
        obtain ⟨a, c, d, e⟩ := hP
        rw [straight_scaling, h]
        refine ⟨a, c, ⟨?_, ?_⟩, ⟨?_, ?_⟩⟩ <;> push_cast <;>
          linarith [d.1, d.2, e.1, e.2]
      · rw [image_tile, mem_preimage] at hP ⊢
        obtain ⟨a, c, d, e⟩ := hP
        have d1 := d.1
        have d2 := d.2
        have e1 := e.1
        have e2 := e.2
        push_cast at d1 d2 e1 e2
        rw [back, h]
        refine ⟨a, c, ⟨?_, ?_⟩, ⟨?_, ?_⟩⟩ <;> dsimp only <;> linarith
  intro k m n₁ n₂
  obtain ⟨n₁', n₂', a, c⟩ := into j k m n₁ n₂
  refine ⟨k + j, m, n₁', n₂', Subset.antisymm ?_ fun P hP => ?_⟩
  · rintro _ ⟨P, hP, rfl⟩; exact a P hP
  · exact ⟨_, c P hP, scaling_back hb σ hσ j P⟩

/-- Different signs or powers give different symmetries, so the group is ℤ × C₂. -/
theorem scaling_injective (hb : 2 ≤ b) (σ τ : ℝ) (hσ : σ = 1 ∨ σ = -1) (hτ : τ = 1 ∨ τ = -1)
    (i j : ℤ) (h : scaling hb σ hσ i = scaling hb τ hτ j) : σ = τ ∧ i = j := by
  have e : σ * S b ^ i = τ * S b ^ j := congrArg Mo.p h
  have a := zpow_pos (S_pos hb) i
  have c := zpow_pos (S_pos hb) j
  have inj := zpow_right_injective₀ (S_pos hb) (S_gt hb).ne'
  rcases hσ with rfl | rfl <;> rcases hτ with rfl | rfl
  · exact ⟨rfl, inj (by simpa using e)⟩
  · exfalso; linarith
  · exfalso; linarith
  · exact ⟨rfl, inj (by simpa using e)⟩
theorem scaling_mul (hb : 2 ≤ b) (σ τ : ℝ) (hσ : σ = 1 ∨ σ = -1) (hτ : τ = 1 ∨ τ = -1)
    (hστ : σ * τ = 1 ∨ σ * τ = -1) (i j : ℤ) :
    (scaling hb σ hσ i).mul (scaling hb τ hτ j) = scaling hb (σ * τ) hστ (i + j) := by
  have S0 := (S_pos hb).ne'
  ext
  · simp [scaling, Mo.mul]
  · simp [scaling, Mo.mul]
  · change σ * S b ^ i * (τ * S b ^ j) + 0 * 0 = σ * τ * S b ^ (i + j)
    rw [zpow_add₀ S0]; ring
  · simp [scaling, Mo.mul]
  · simp [scaling, Mo.mul]
  · change 0 * 0 + σ * S b ^ (-i) * (τ * S b ^ (-j)) = σ * τ * S b ^ (-(i + j))
    rw [neg_add, zpow_add₀ S0]; ring

/-! ## Theorem C, the contacts -/

/-- The relative motions of pairs of touching tiles. -/
def Contacts (hb : 2 ≤ b) : Set Mo :=
  {h | ∃ k m n₁ n₂ k' m' n₁' n₂', (g hb k m n₁ n₂).mul h = g hb k' m' n₁' n₂' ∧
    ((g hb k m n₁ n₂).act '' T b ∩ (g hb k' m' n₁' n₂').act '' T b).Nonempty}

/-- If the scale is not a square, the grids above and below a wall slide past each other in
infinitely many ways. -/
theorem contacts_infinite (hb : 2 ≤ b) (ns : ¬ IsSquare b) : (Contacts hb).Infinite := by
  have irr : Irrational (S b) := irrational_sqrt_natCast_iff.mpr ns
  have S0 := S_pos hb
  have b1 : (1 : ℝ) < b := by exact_mod_cast (by omega : 1 < b)
  let H : ℕ → Mo := fun t => ⟨t / S b - ⌊t / S b⌋, 0, (S b)⁻¹, 0, 0, S b, by field_simp; norm_num⟩
  have inj : Function.Injective H := by
    intro t u e
    have e : (t : ℝ) / S b - ⌊(t : ℝ) / S b⌋ = u / S b - ⌊(u : ℝ) / S b⌋ := congrArg Mo.v₁ e
    by_contra hne
    set z := ⌊(t : ℝ) / S b⌋ - ⌊(u : ℝ) / S b⌋ with hz
    have e2 : ((t : ℝ) - u) = z * S b := by
      rw [hz]; push_cast; field_simp at e; linarith
    have tu : (t : ℝ) - u ≠ 0 := sub_ne_zero.mpr (by exact_mod_cast hne)
    have z0 : (z : ℝ) ≠ 0 := by rintro h; rw [h, zero_mul] at e2; exact tu e2
    refine irr ⟨((t : ℚ) - u) / z, ?_⟩
    push_cast
    rw [e2]; field_simp
  refine (infinite_range_of_injective inj).mono ?_
  rintro _ ⟨t, rfl⟩
  refine ⟨0, 0, ⌊(t : ℝ) / S b⌋, 0, -1, 0, t, 0, ?_, ((0, 1, (t : ℝ) / S b, 0) : Pt), ?_, ?_⟩
  · ext <;> simp [Mo.mul, g, H]
    ring
  · have := mem_tile hb 0 0 ⌊(t : ℝ) / S b⌋ 0 0 1 ((t : ℝ) / S b) 0 (by norm_num) ⟨le_refl _, b1.le⟩
      ⟨Int.floor_le _, (Int.lt_floor_add_one _).le⟩ (by norm_num)
    simpa using this
  · have := mem_tile hb (-1) 0 t 0 0 b t 0 (by norm_num) ⟨b1.le, le_refl _⟩
      ⟨by simp, by simp⟩ (by norm_num)
    have b0 : (b : ℝ) ≠ 0 := by linarith
    simpa [b0, div_eq_mul_inv] using this

/-- If the scale is a square, only finitely many relative motions occur. -/
theorem contacts_finite (hb : 2 ≤ b) (c : ℕ) (hc : b = c * c) : (Contacts hb).Finite := by
  have c0 : 0 < c := Nat.pos_of_ne_zero (by rintro rfl; omega)
  have cr : (1 : ℝ) ≤ c := by exact_mod_cast c0
  have Sc : S b = c := by rw [S, hc]; push_cast; exact Real.sqrt_mul_self (Nat.cast_nonneg c)
  have b1 : (1 : ℝ) < b := by exact_mod_cast (by omega : 1 < b)
  have b0 : (0 : ℝ) < b := by linarith
  have bc : (b : ℝ) = c * c := by exact_mod_cast hc
  set N : ℕ := c * (c + b * c + 1) with hN
  let D : Set ℝ := (fun z : ℤ => (z : ℝ) / c) '' Icc (-(N : ℤ)) N
  have Df : D.Finite := (finite_Icc _ _).image _
  have inD : ∀ (x : ℝ) (z : ℤ), x * c = z → |x| ≤ c + b * c + 1 → x ∈ D := by
    intro x z h1 h2
    have bound : |(z : ℝ)| ≤ N := by
      rw [← h1, abs_mul, abs_of_pos (by linarith : (0 : ℝ) < c), hN]; push_cast
      nlinarith
    have := abs_le.mp bound
    refine ⟨z, ⟨by exact_mod_cast this.1, by exact_mod_cast this.2⟩, ?_⟩
    dsimp only
    rw [← h1]; field_simp
  let E : Set ℝ := {(c : ℝ)⁻¹, 1, (c : ℝ)}
  have Ef : E.Finite := by simp [E]
  let F : Mo → ℝ × ℝ × ℝ × ℝ × ℝ × ℝ := fun h => (h.p, h.q, h.r, h.s, h.v₁, h.v₂)
  have Fi : Function.Injective F := by
    intro h h' e
    simp only [F, Prod.mk.injEq] at e
    obtain ⟨e1, e2, e3, e4, e5, e6⟩ := e
    exact Mo.ext e5 e6 e1 e2 e3 e4
  refine Finite.of_finite_image ((Ef.prod (Df.prod ((finite_singleton (0 : ℝ)).prod
    (Ef.prod (Df.prod Df))))).subset ?_) Fi.injOn
  rintro _ ⟨h, ⟨k, m, n₁, n₂, k', m', n₁', n₂', e, P, hP, hP'⟩, rfl⟩
  obtain ⟨⟨x1, x2⟩, ⟨y1, y2⟩, ⟨u1, u2⟩, ⟨t1, t2⟩⟩ := of_mem hb _ _ _ _ _ hP
  obtain ⟨⟨x1', x2'⟩, ⟨y1', y2'⟩, ⟨u1', u2'⟩, ⟨t1', t2'⟩⟩ := of_mem hb _ _ _ _ _ hP'
  have i1 := (zpow_le_zpow_iff_right₀ b1).mp (y1.trans y2')
  have i2 := (zpow_le_zpow_iff_right₀ b1).mp (y1'.trans y2)
  rw [Sc] at u1 u2 t1 t2 u1' u2' t1' t2'
  have cz : (c : ℝ) ≠ 0 := by positivity
  obtain ⟨d, rfl⟩ : ∃ d, k' = k + d := ⟨k' - k, by ring⟩
  have cp : ∀ i : ℤ, (c : ℝ) ^ i * (c : ℝ) ^ (-i) = 1 := fun i => by rw [← zpow_add₀ cz]; simp
  have ck : ((c : ℝ) ^ k) ≠ 0 := (zpow_pos (by linarith) k).ne'
  have ck' : ((c : ℝ) ^ (-k)) ≠ 0 := (zpow_pos (by linarith) _).ne'
  -- solve for the entries of the relative motion
  have er : h.r = 0 := by
    have : 0 * h.p + S b ^ (-k) * h.r = 0 := congrArg Mo.r e
    rw [Sc, zero_mul, zero_add] at this
    exact (mul_eq_zero.mp this).resolve_left ck'
  have es : h.s = (c : ℝ) ^ (-d) := by
    have : 0 * h.q + S b ^ (-k) * h.s = S b ^ (-(k + d)) := congrArg Mo.s e
    rw [Sc, neg_add, zpow_add₀ cz, zero_mul, zero_add] at this
    exact mul_left_cancel₀ ck' this
  have ep : h.p = (c : ℝ) ^ d := by
    have : S b ^ k * h.p + m * S b ^ k * h.r = S b ^ (k + d) := congrArg Mo.p e
    rw [Sc, zpow_add₀ cz, er, mul_zero, add_zero] at this
    exact mul_left_cancel₀ ck this
  have eq' : h.q = m' * (c : ℝ) ^ d - m * (c : ℝ) ^ (-d) := by
    have : S b ^ k * h.q + m * S b ^ k * h.s = m' * S b ^ (k + d) := congrArg Mo.q e
    rw [Sc, zpow_add₀ cz, es] at this
    apply mul_left_cancel₀ ck; linarith
  have ev2 : h.v₂ = (c : ℝ) ^ (-d) * n₂' - n₂ := by
    have : 0 * h.v₁ + S b ^ (-k) * h.v₂ + S b ^ (-k) * n₂ = S b ^ (-(k + d)) * n₂' := congrArg Mo.v₂ e
    rw [Sc, neg_add, zpow_add₀ cz] at this
    apply mul_left_cancel₀ ck'; linarith
  have ev1 : h.v₁ = (c : ℝ) ^ d * n₁' + h.q * n₂' - n₁ := by
    have : S b ^ k * h.v₁ + m * S b ^ k * h.v₂ + S b ^ k * (n₁ + m * n₂) =
      S b ^ (k + d) * (n₁' + m' * n₂') := congrArg Mo.v₁ e
    rw [Sc, zpow_add₀ cz, ev2] at this
    rw [eq']
    apply mul_left_cancel₀ ck; linear_combination this
  -- the boxes touch, which bounds the shear
  have bk : (0 : ℝ) < (b : ℝ) ^ k := zpow_pos b0 k
  rw [zpow_add₀ b0.ne'] at x1' x2'
  have sh1 : (m' : ℝ) * (b : ℝ) ^ d ≤ m + 1 := le_of_mul_le_mul_right (by linarith) bk
  have sh2 : (m : ℝ) ≤ (m' + 1) * (b : ℝ) ^ d := le_of_mul_le_mul_right (by linarith) bk
  have dd : d = -1 ∨ d = 0 ∨ d = 1 := by omega
  -- straightened coordinates of the common point
  set U₁ := P.2.2.1 * (c : ℝ) ^ (-k) - m * (P.2.2.2 * (c : ℝ) ^ k) with hU₁
  set U₂ := P.2.2.2 * (c : ℝ) ^ k with hU₂
  set V₁ := P.2.2.1 * (c : ℝ) ^ (-(k + d)) - m' * (P.2.2.2 * (c : ℝ) ^ (k + d)) with hV₁
  set V₂ := P.2.2.2 * (c : ℝ) ^ (k + d) with hV₂
  have r2 : U₂ = (c : ℝ) ^ (-d) * V₂ := by
    rw [hU₂, hV₂, zpow_add₀ cz]; linear_combination (-P.2.2.2 * (c : ℝ) ^ k) * cp d
  have r1 : U₁ = (c : ℝ) ^ d * V₁ + h.q * V₂ := by
    rw [hU₁, hV₁, hV₂, eq', neg_add, zpow_add₀ cz, zpow_add₀ cz]
    linear_combination (-P.2.2.1 * (c : ℝ) ^ (-k) + m * P.2.2.2 * (c : ℝ) ^ k) * cp d
  have f2 : h.v₂ = (U₂ - n₂) - (c : ℝ) ^ (-d) * (V₂ - n₂') := by rw [ev2, r2]; ring
  have f1 : h.v₁ = (U₁ - n₁) - (c : ℝ) ^ d * (V₁ - n₁') - h.q * (V₂ - n₂') := by rw [ev1, r1]; ring
  have small : ∀ i : ℤ, (i = -1 ∨ i = 0 ∨ i = 1) → (c : ℝ) ^ i ∈ E ∧ 0 < (c : ℝ) ^ i ∧
      (c : ℝ) ^ i ≤ c ∧ ∃ z : ℤ, (c : ℝ) ^ i * c = z := by
    intro i hi
    refine ⟨?_, zpow_pos (by linarith) i, ?_, ?_⟩
    · rcases hi with rfl | rfl | rfl <;> simp [E]
    · rcases hi with rfl | rfl | rfl
      · rw [zpow_neg_one]; exact (inv_le_one_of_one_le₀ cr).trans cr
      · rw [zpow_zero]; exact cr
      · rw [zpow_one]
    · rcases hi with rfl | rfl | rfl
      · exact ⟨1, by rw [zpow_neg_one, inv_mul_cancel₀ cz]; norm_num⟩
      · exact ⟨c, by simp⟩
      · exact ⟨c * c, by rw [zpow_one]; push_cast; rfl⟩
  obtain ⟨E1, pos1, le1, z1, hz1⟩ := small d dd
  obtain ⟨E2, pos2, le2, z2, hz2⟩ := small (-d) (by omega)
  have qz : h.q * c = ((m' * z1 - m * z2 : ℤ) : ℝ) := by
    rw [eq']; push_cast; rw [← hz1, ← hz2]; ring
  have q_bound : |h.q| ≤ b * c := by
    have e1 : h.q = (m' * (b : ℝ) ^ d - m) * (c : ℝ) ^ (-d) := by
      have : (b : ℝ) ^ d = (c : ℝ) ^ d * (c : ℝ) ^ d := by rw [bc, mul_zpow]
      rw [eq', this]; linear_combination (-m' * (c : ℝ) ^ d) * cp d
    have bd : (b : ℝ) ^ d ≤ b := by
      rcases dd with rfl | rfl | rfl
      · rw [zpow_neg_one]; exact (inv_le_one_of_one_le₀ b1.le).trans b1.le
      · rw [zpow_zero]; exact b1.le
      · rw [zpow_one]
    have a : |m' * (b : ℝ) ^ d - m| ≤ b := abs_le.mpr ⟨by linarith, by linarith⟩
    rw [e1, abs_mul, abs_of_pos pos2]
    exact mul_le_mul a le2 pos2.le b0.le
  have unit1 : ∀ (U : ℝ) (n : ℤ), (n : ℝ) ≤ U → U ≤ n + 1 → |U - n| ≤ 1 := fun U n a c =>
    abs_le.mpr ⟨by linarith, by linarith⟩
  have w1 := unit1 _ _ u1 u2
  have w2 := unit1 _ _ t1 t2
  have w1' := unit1 _ _ u1' u2'
  have w2' := unit1 _ _ t1' t2'
  refine ⟨show h.p ∈ E by rw [ep]; exact E1, inD _ _ qz (by nlinarith), er,
    show h.s ∈ E by rw [es]; exact E2, ?_, ?_⟩
  · refine inD _ (z1 * n₁' + (m' * z1 - m * z2) * n₂' - n₁ * c) ?_ ?_
    · change h.v₁ * c = _
      rw [ev1]; push_cast at qz ⊢; linear_combination (n₁' : ℝ) * hz1 + (n₂' : ℝ) * qz
    · change |h.v₁| ≤ _
      rw [f1]
      have a1 : |(c : ℝ) ^ d * (V₁ - n₁')| ≤ c * 1 := by
        rw [abs_mul, abs_of_pos pos1]; exact mul_le_mul le1 w1' (abs_nonneg _) (by linarith)
      have a2 : |h.q * (V₂ - n₂')| ≤ b * c * 1 := by
        rw [abs_mul]; exact mul_le_mul q_bound w2' (abs_nonneg _) (by positivity)
      have t1 := abs_sub (U₁ - n₁ - (c : ℝ) ^ d * (V₁ - n₁')) (h.q * (V₂ - n₂'))
      have t2 := abs_sub (U₁ - n₁) ((c : ℝ) ^ d * (V₁ - n₁'))
      linarith
  · refine inD _ (z2 * n₂' - n₂ * c) ?_ ?_
    · change h.v₂ * c = _
      rw [ev2]; push_cast; linear_combination (n₂' : ℝ) * hz2
    · change |h.v₂| ≤ _
      rw [f2]
      have a1 : |(c : ℝ) ^ (-d) * (V₂ - n₂')| ≤ c * 1 := by
        rw [abs_mul, abs_of_pos pos2]; exact mul_le_mul le2 w2' (abs_nonneg _) (by linarith)
      have t2 := abs_sub (U₂ - n₂) ((c : ℝ) ^ (-d) * (V₂ - n₂'))
      have : (0 : ℝ) ≤ b * c := by positivity
      linarith

/-- **Theorem C, the contacts.** Finitely many relative motions occur exactly for square scales. -/
theorem contacts_iff (hb : 2 ≤ b) : (Contacts hb).Finite ↔ IsSquare b :=
  ⟨fun f => by_contra fun ns => contacts_infinite hb ns f,
    fun ⟨c, hc⟩ => contacts_finite hb c hc⟩
end Tiling

#print axioms Mo.act_mul
#print axioms covers
#print axioms disjoint_interiors
#print axioms locally_finite
#print axioms symmetry_form
#print axioms scaling_symmetry
#print axioms contacts_iff
end AllScales
