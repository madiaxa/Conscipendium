import Mathlib

/- Companion to finite-contacts.pdf. No period in any degree, the finite contact list and the forced columns.
   Not formalized: the Poincaré polyhedron theorem, the cited aperiodic labelings and the assembly of Theorem A.
   Lean 4.37.1 with Mathlib v4.37.1. Written by Claude (Anthropic), 2 January 2027. Not peer reviewed. -/

open MvPolynomial Set Topology
set_option linter.unusedSectionVars false

namespace FiniteContactsFull

/-! ### The fiber representation in every degree -/

/-- Real polynomials in the two basis vectors X = X 0 and Y = X 1. -/
abbrev Poly := MvPolynomial (Fin 2) ℝ

/-- The matrix A sends the two basis vectors to its columns and multiplies polynomials. -/
noncomputable def R (A : Matrix (Fin 2) (Fin 2) ℝ) : Poly →ₐ[ℝ] Poly :=
  aeval fun j => C (A 0 j) * X 0 + C (A 1 j) * X 1

theorem R_X (A : Matrix (Fin 2) (Fin 2) ℝ) (j : Fin 2) :
    R A (X j) = C (A 0 j) * X 0 + C (A 1 j) * X 1 := aeval_X _ _

theorem R_mul (A B : Matrix (Fin 2) (Fin 2) ℝ) (u : Poly) : R (A * B) u = R A (R B u) := by
  have : R (A * B) = (R A).comp (R B) := by
    ext j : 1
    rw [AlgHom.comp_apply, R_X, R_X, map_add, map_mul, map_mul, R_X, R_X,
      show R A (C (B 0 j)) = C (B 0 j) from AlgHom.commutes _ _,
      show R A (C (B 1 j)) = C (B 1 j) from AlgHom.commutes _ _,
      Matrix.mul_apply, Matrix.mul_apply, Fin.sum_univ_two, Fin.sum_univ_two]
    simp only [C_add, C_mul]; ring
  rw [this]; rfl

theorem R_one (u : Poly) : R 1 u = u := by
  have : R 1 = AlgHom.id ℝ Poly := by
    ext j : 1
    rw [R_X]
    revert j
    rw [Fin.forall_fin_two]
    constructor <;> simp
  rw [this]; rfl

theorem coeff_sum (m : Fin 2 →₀ ℕ) (p q : Poly) : (p + q).coeff m = p.coeff m + q.coeff m := by simp

theorem R_hom (M : Matrix (Fin 2) (Fin 2) ℝ) {d : ℕ} {u : Poly} (h : u.IsHomogeneous d) :
    (R M u).IsHomogeneous d := by
  have := h.aeval (fun j : Fin 2 => (C (M 0 j) * X 0 + C (M 1 j) * X 1 : Poly)) (n := 1) (fun j => by
    refine IsHomogeneous.add ?_ ?_
    · simpa using (isHomogeneous_C (Fin 2) (M 0 j)).mul (isHomogeneous_X ℝ (0 : Fin 2))
    · simpa using (isHomogeneous_C (Fin 2) (M 1 j)).mul (isHomogeneous_X ℝ (1 : Fin 2)))
  rwa [one_mul] at this

/-- A multiple by the integer N has integer coefficients. -/
def Grid (N : ℕ) (u : Poly) : Prop := ∀ m, ∃ z : ℤ, (N : ℝ) * u.coeff m = z

theorem Grid.add {N : ℕ} {u v : Poly} (hu : Grid N u) (hv : Grid N v) : Grid N (u + v) := by
  intro m
  obtain ⟨a, ha⟩ := hu m
  obtain ⟨b, hb⟩ := hv m
  exact ⟨a + b, by rw [coeff_sum, mul_add, ha, hb]; push_cast; rfl⟩
theorem Grid.mul {N M : ℕ} {u v : Poly} (hu : Grid N u) (hv : Grid M v) : Grid (N * M) (u * v) := by
  classical
  intro m
  choose a ha using hu
  choose b hb using hv
  refine ⟨∑ x ∈ Finset.HasAntidiagonal.antidiagonal m, a x.1 * b x.2, ?_⟩
  rw [coeff_mul, Finset.mul_sum]
  push_cast
  refine Finset.sum_congr rfl fun x _ => ?_
  rw [← ha, ← hb]; ring
theorem Grid.scale {N : ℕ} (M : ℕ) {u : Poly} (hu : Grid N u) : Grid (M * N) u := by
  intro m
  obtain ⟨a, ha⟩ := hu m
  exact ⟨M * a, by push_cast; rw [mul_assoc, ha]⟩
theorem grid_const (c : ℝ) (N : ℕ) (z : ℤ) (h : N * c = z) : Grid N (C c : Poly) := by
  classical
  intro m
  rw [coeff_C]
  split_ifs
  · exact ⟨z, h⟩
  · exact ⟨0, by simp⟩
theorem Grid.pow {N : ℕ} {u : Poly} (hu : Grid N u) (k : ℕ) : Grid (N ^ k) (u ^ k) := by
  induction k with
  | zero => simpa using grid_const 1 1 1 (by norm_num)
  | succ k ih => rw [pow_succ, pow_succ]; exact ih.mul hu
theorem grid_sum {ι : Type*} (s : Finset ι) (f : ι → Poly) (N : ℕ) (h : ∀ i ∈ s, Grid N (f i)) :
    Grid N (∑ i ∈ s, f i) := by
  classical
  induction s using Finset.induction_on with
  | empty => intro m; exact ⟨0, by simp⟩
  | insert a s ha ih =>
    rw [Finset.sum_insert ha]
    exact (h a (by simp)).add (ih fun i hi => h i (by simp [hi]))

/-- Coordinates in the eigenvectors p = 4X + Y and q = -4X + Y. The new X and Y stand for p
and q. -/
noncomputable def coords : Poly →ₐ[ℝ] Poly :=
  R !![1/8, 1/2; -1/8, 1/2]
noncomputable def back : Poly →ₐ[ℝ] Poly := R !![4, -4; 1, 1]

theorem back_coords (u : Poly) : back (coords u) = u := by
  unfold back coords
  rw [← R_mul, show !![4, -4; 1, 1] * !![1/8, 1/2; -1/8, 1/2] = (1 : Matrix (Fin 2) (Fin 2) ℝ) by
    ext i j; fin_cases i <;> fin_cases j <;> norm_num [Matrix.mul_apply], R_one]

/-- One fixed denominator serves every lattice vector of degree d. -/
theorem coords_grid (d : ℕ) (u : Poly) (hom : u.IsHomogeneous d) (hu : Grid 1 u) :
    Grid (8 ^ d) (coords u) := by
  have g : ∀ j : Fin 2, Grid 8 (coords (X j)) := by
    intro j
    rw [coords, R_X]
    have c : ∀ (c : ℝ) (z : ℤ) (i : Fin 2), 8 * c = z → Grid 8 (C c * X i : Poly) := by
      intro c z i h
      have := (grid_const c 8 z h).mul (N := 8) (M := 1) (v := X i) (by
        classical
        intro m; rw [coeff_X]; split_ifs
        · exact ⟨1, by simp⟩
        · exact ⟨0, by simp⟩)
      simpa using this
    fin_cases j
    · exact (c _ 1 _ (by norm_num)).add (c _ (-1) _ (by norm_num))
    · exact (c _ 4 _ (by norm_num)).add (c _ 4 _ (by norm_num))
  rw [u.as_sum, map_sum]
  refine grid_sum _ _ _ fun m hm => ?_
  have deg : m 0 + m 1 = d := by
    have := hom (mem_support_iff.mp hm)
    rw [Finsupp.weight_apply, Finsupp.sum_fintype _ _ (by simp), Fin.sum_univ_two] at this
    simpa using this
  rw [monomial_eq, Finsupp.prod_fintype _ _ (by simp), Fin.prod_univ_two, map_mul, map_mul, map_pow,
    map_pow, show coords (C (u.coeff m)) = C (u.coeff m) from AlgHom.commutes _ _]
  obtain ⟨z, hz⟩ := hu m
  have := (grid_const _ 1 z hz).mul (((g 0).pow (m 0)).mul ((g 1).pow (m 1)))
  rwa [← pow_add, deg, one_mul] at this

/-- The product of two mirrors used in the period test. -/
noncomputable def A : Matrix (Fin 2) (Fin 2) ℝ := !![5/3, 16/3; 1/3, 5/3]
noncomputable def A' : Matrix (Fin 2) (Fin 2) ℝ := !![5/3, -16/3; -1/3, 5/3]

/-- In the eigenvector coordinates the matrix multiplies p by 3 and q by 1/3. -/
theorem coords_A (u : Poly) : coords (R A u) = R !![3, 0; 0, 1/3] (coords u) := by
  unfold coords A
  rw [← R_mul, ← R_mul]
  congr 2
  ext i j; fin_cases i <;> fin_cases j <;> norm_num [Matrix.mul_apply]
theorem coords_A' (u : Poly) : coords (R A' u) = R !![1/3, 0; 0, 3] (coords u) := by
  unfold coords A'
  rw [← R_mul, ← R_mul]
  congr 2
  ext i j; fin_cases i <;> fin_cases j <;> norm_num [Matrix.mul_apply]

/-- A diagonal matrix multiplies each monomial by a product of powers. -/
theorem coeff_diagonal (s t : ℝ) (u : Poly) (m : Fin 2 →₀ ℕ) :
    (R !![s, 0; 0, t] u).coeff m = s ^ m 0 * t ^ m 1 * u.coeff m := by
  classical
  induction u using MvPolynomial.induction_on' with
  | monomial k c =>
    rw [monomial_eq, map_mul, show R !![s, 0; 0, t] (C c) = C c from AlgHom.commutes _ _,
      Finsupp.prod_fintype _ _ (by simp), map_prod, Fin.prod_univ_two, Fin.prod_univ_two, map_pow,
      map_pow, R_X, R_X]
    have e : (C c : Poly) * ((C (!![s, 0; 0, t] 0 0) * X 0 + C (!![s, 0; 0, t] 1 0) * X 1) ^ k 0 *
        (C (!![s, 0; 0, t] 0 1) * X 0 + C (!![s, 0; 0, t] 1 1) * X 1) ^ k 1) =
        C (s ^ k 0 * t ^ k 1) * (C c * (X 0 ^ k 0 * X 1 ^ k 1)) := by
      simp only [Matrix.of_apply, Matrix.cons_val', Matrix.cons_val_zero, Matrix.cons_val_one,
        Matrix.cons_val_fin_one, map_zero, zero_mul, add_zero, zero_add, mul_pow, C_mul, C_pow]
      ring
    rw [e, coeff_C_mul]
    have e2 : (C c : Poly) * (X 0 ^ k 0 * X 1 ^ k 1) = monomial k c := by
      rw [monomial_eq, Finsupp.prod_fintype _ _ (by simp), Fin.prod_univ_two]
    rw [e2, coeff_monomial]
    split_ifs with h
    · rw [h]
    · simp
  | add p q hp hq => rw [map_add, coeff_sum, coeff_sum, hp, hq]; ring

/-- **The eigenvector test.** If all forward and backward iterates of u are lattice vectors then
only the balanced monomials pⁱqⁱ survive. -/
theorem survives (d : ℕ) (u : Poly)
    (hom : u.IsHomogeneous d)
    (f : ∀ k : ℕ, Grid 1 (R (A ^ k) u)) (b : ∀ k : ℕ, Grid 1 (R (A' ^ k) u))
    (m : Fin 2 →₀ ℕ) (hm : m 0 ≠ m 1) : (coords u).coeff m = 0 := by
  have N0 : 0 < 8 ^ d := by positivity
  have fk : ∀ k : ℕ, (coords (R (A ^ k) u)).coeff m = (3 ^ m 0 * (1/3) ^ m 1) ^ k * (coords u).coeff m := by
    intro k
    induction k with
    | zero => rw [pow_zero, R_one]; simp
    | succ k ih => rw [pow_succ', R_mul, coords_A, coeff_diagonal, ih, pow_succ']; ring
  have bk : ∀ k : ℕ, (coords (R (A' ^ k) u)).coeff m = ((1/3) ^ m 0 * 3 ^ m 1) ^ k * (coords u).coeff m := by
    intro k
    induction k with
    | zero => rw [pow_zero, R_one]; simp
    | succ k ih => rw [pow_succ', R_mul, coords_A', coeff_diagonal, ih, pow_succ']; ring
  have third : ∀ a : ℕ, (1/3 : ℝ) ^ a * 3 ^ a = 1 := fun a => by rw [← mul_pow]; norm_num
  -- one of the two directions shrinks by at least a factor three at every step
  have finish : ∀ (e : ℕ) (e0 : e ≠ 0),
      (∀ k : ℕ, ∃ z : ℤ, ((8 ^ d : ℕ) : ℝ) * (((1/3) ^ e) ^ k * (coords u).coeff m) = z) →
      (coords u).coeff m = 0 := by
    intro e e0 h
    by_contra hc
    have Nr : (0 : ℝ) < ((8 ^ d : ℕ) : ℝ) := by exact_mod_cast N0
    have lt1 : ((1/3 : ℝ) ^ e) < 1 := pow_lt_one₀ (by norm_num) (by norm_num) e0
    obtain ⟨k, hk⟩ := exists_pow_lt_of_lt_one
      (show (0 : ℝ) < 1 / (((8 ^ d : ℕ) : ℝ) * |(coords u).coeff m|) by positivity) lt1
    obtain ⟨z, hz⟩ := h k
    have small : |((8 ^ d : ℕ) : ℝ) * (((1/3) ^ e) ^ k * (coords u).coeff m)| < 1 := by
      rw [abs_mul, abs_mul, abs_of_pos Nr, abs_of_pos (by positivity : (0 : ℝ) < ((1/3) ^ e) ^ k)]
      rw [lt_div_iff₀ (by positivity)] at hk
      linarith
    rw [hz] at small
    have z0 : z = 0 := Int.abs_lt_one_iff.mp (by exact_mod_cast small)
    rw [z0, Int.cast_zero] at hz
    have pk : (0 : ℝ) < ((1/3) ^ e) ^ k := by positivity
    exact (mul_ne_zero Nr.ne' (mul_ne_zero pk.ne' hc)) hz
  rcases lt_or_gt_of_ne hm with h | h
  · refine finish (m 1 - m 0) (by omega) fun k => ?_
    obtain ⟨z, hz⟩ := coords_grid d _ (R_hom _ hom) (f k) m
    refine ⟨z, ?_⟩
    rw [← hz, fk]
    congr 3
    obtain ⟨e, he⟩ := Nat.exists_eq_add_of_lt h
    rw [he, show m 0 + e + 1 - m 0 = e + 1 by omega, add_assoc, pow_add _ (m 0)]
    linear_combination (-(1/3 : ℝ) ^ (e + 1)) * third (m 0)
  · refine finish (m 0 - m 1) (by omega) fun k => ?_
    obtain ⟨z, hz⟩ := coords_grid d _ (R_hom _ hom) (b k) m
    refine ⟨z, ?_⟩
    rw [← hz, bk]
    congr 3
    obtain ⟨e, he⟩ := Nat.exists_eq_add_of_lt h
    rw [he, show m 1 + e + 1 - m 1 = e + 1 by omega, add_assoc, pow_add _ (m 1)]
    linear_combination (-(1/3 : ℝ) ^ (e + 1)) * third (m 1)

/-- The matrix of reflection in the circle with center a and radius r. -/
noncomputable def M (a r : ℝ) : Matrix (Fin 2) (Fin 2) ℝ := !![a / r, (r ^ 2 - a ^ 2) / r; 1 / r, -a / r]
/-- The vertical mirror. -/
def J : Matrix (Fin 2) (Fin 2) ℝ := !![-1, 0; 0, 1]
/-- The six mirrors of the chamber. Each is its own inverse, so products form the whole group. -/
noncomputable def Mirrors : Set (Matrix (Fin 2) (Fin 2) ℝ) :=
  {M 0 4, M 5 3, M 10 4, M (105/4) (63/4), M 0 21, J}
noncomputable def W : Submonoid (Matrix (Fin 2) (Fin 2) ℝ) := Submonoid.closure Mirrors

theorem mirror_twice (a r : ℝ) (hr : r ≠ 0) : M a r * M a r = 1 := by
  ext i j; fin_cases i <;> fin_cases j <;> simp [M, Matrix.mul_apply] <;> field_simp <;> ring
theorem J_twice : J * J = 1 := by
  ext i j; fin_cases i <;> fin_cases j <;> norm_num [J, Matrix.mul_apply]

/-- The chamber data: consecutive sides are orthogonal, the listed vertices lie on both of their
circles, and the excluded disks cover the bounded part of the boundary line. -/
theorem chamber :
    ((5 : ℚ) - 0) ^ 2 = 4 ^ 2 + 3 ^ 2 ∧ ((10 : ℚ) - 5) ^ 2 = 3 ^ 2 + 4 ^ 2 ∧
    ((105/4 : ℚ) - 10) ^ 2 = 4 ^ 2 + (63/4) ^ 2 ∧ ((105/4 : ℚ) - 0) ^ 2 = (63/4) ^ 2 + 21 ^ 2 ∧
    (16/5 : ℚ) ^ 2 + (12/5) ^ 2 = 4 ^ 2 ∧ (16/5 - 5 : ℚ) ^ 2 + (12/5) ^ 2 = 3 ^ 2 ∧
    (34/5 - 5 : ℚ) ^ 2 + (12/5) ^ 2 = 3 ^ 2 ∧ (34/5 - 10 : ℚ) ^ 2 + (12/5) ^ 2 = 4 ^ 2 ∧
    (714/65 - 10 : ℚ) ^ 2 + (252/65) ^ 2 = 4 ^ 2 ∧
    (714/65 - 105/4 : ℚ) ^ 2 + (252/65) ^ 2 = (63/4) ^ 2 ∧
    (84/5 - 105/4 : ℚ) ^ 2 + (63/5) ^ 2 = (63/4) ^ 2 ∧ (84/5 : ℚ) ^ 2 + (63/5) ^ 2 = 21 ^ 2 ∧
    (5 - 3 : ℚ) < 0 + 4 ∧ (10 - 4 : ℚ) < 5 + 3 ∧ (105/4 - 63/4 : ℚ) < 10 + 4 ∧
    (21 : ℚ) < 105/4 + 63/4 := by norm_num

theorem neg_grid (N : Matrix (Fin 2) (Fin 2) ℝ) (u : Poly) (h : Grid 1 (R (-N) u)) :
    Grid 1 (R N u) := by
  intro m
  have e : -N = !![-1, 0; 0, -1] * N := by
    ext i j; fin_cases i <;> fin_cases j <;> simp [Matrix.mul_apply]
  obtain ⟨z, hz⟩ := h m
  rw [e, R_mul, coeff_diagonal, ← pow_add] at hz
  rcases neg_one_pow_eq_or ℝ (m 0 + m 1) with s | s <;> rw [s] at hz
  · exact ⟨z, by rw [← hz, one_mul]⟩
  · exact ⟨-z, by push_cast; rw [← hz]; ring⟩

theorem signed_pow (N T : Matrix (Fin 2) (Fin 2) ℝ) (u : Poly)
    (h : ∀ k : ℕ, Grid 1 (R ((-N) ^ k * T) u)) (k : ℕ) : Grid 1 (R (N ^ k * T) u) := by
  have := h k
  rcases Nat.even_or_odd k with e | e
  · rwa [e.neg_pow] at this
  · rw [e.neg_pow, neg_mul] at this; exact neg_grid _ _ this

/-- A balanced polynomial is a multiple of a power of the product of the two eigenvectors. -/
theorem balanced (d : ℕ) (u : Poly) (hom : u.IsHomogeneous d)
    (h : ∀ m : Fin 2 →₀ ℕ, m 0 ≠ m 1 → (coords u).coeff m = 0) :
    ∃ (c : ℝ) (k : ℕ), (u = 0 ∨ 2 * k = d) ∧ u = C c * ((C 4 * X 0 + X 1) * (-C 4 * X 0 + X 1)) ^ k := by
  have hc : (coords u).IsHomogeneous d := R_hom _ hom
  by_cases z : coords u = 0
  · have : u = 0 := by rw [← back_coords u, z, map_zero]
    exact ⟨0, 0, Or.inl this, by simp [this]⟩
  · obtain ⟨m, hm⟩ := ne_zero_iff.mp z
    have bal : ∀ n : Fin 2 →₀ ℕ, (coords u).coeff n ≠ 0 → n = m := by
      have deg : ∀ n : Fin 2 →₀ ℕ, (coords u).coeff n ≠ 0 → n 0 + n 1 = d ∧ n 0 = n 1 := by
        intro n hn
        refine ⟨?_, by_contra fun e => hn (h n e)⟩
        have := hc hn
        rw [Finsupp.weight_apply, Finsupp.sum_fintype _ _ (by simp), Fin.sum_univ_two] at this
        simpa using this
      intro n hn
      have a := deg n hn
      have b := deg m hm
      ext i; fin_cases i
      · change n 0 = m 0; omega
      · change n 1 = m 1; omega
    have e : coords u = monomial m ((coords u).coeff m) := by
      classical
      ext n
      rw [coeff_monomial]
      split_ifs with q
      · rw [q]
      · by_contra hn; exact q (bal n hn)
    have mm : m 0 = m 1 := by_contra fun e => hm (h m e)
    have dm : 2 * m 0 = d := by
      have := hc hm
      rw [Finsupp.weight_apply, Finsupp.sum_fintype _ _ (by simp), Fin.sum_univ_two] at this
      simp at this; omega
    refine ⟨(coords u).coeff m, m 0, Or.inr dm, ?_⟩
    conv_lhs => rw [← back_coords u, e]
    rw [monomial_eq, Finsupp.prod_fintype _ _ (by simp), Fin.prod_univ_two, map_mul, map_mul, map_pow,
      map_pow, show back (C _) = C _ from AlgHom.commutes _ _, ← mm, ← mul_pow, back, R_X, R_X]
    congr 3 <;> simp

/-- **No period in any degree.** For d at least one, a homogeneous polynomial whose image under
every product of the six mirrors has integer coefficients is zero. This is the algebraic part of
Theorem A, Sections 7 and 8, for every fiber at once. -/
theorem no_period (d : ℕ) (hd : 1 ≤ d) (u : Poly) (hom : u.IsHomogeneous d)
    (h : ∀ g ∈ W, Grid 1 (R g u)) : u = 0 := by
  have mem : ∀ x ∈ Mirrors, x ∈ W := fun x hx => Submonoid.subset_closure hx
  have m5 : M 5 3 ∈ W := mem _ (by simp [Mirrors])
  have mJ : J ∈ W := mem _ (by simp [Mirrors])
  have mH : M 10 4 ∈ W := mem _ (by simp [Mirrors])
  have eA : -A = M 5 3 * J := by
    ext i j; fin_cases i <;> fin_cases j <;> norm_num [A, M, J, Matrix.mul_apply]
  have eA' : -A' = J * M 5 3 := by
    ext i j; fin_cases i <;> fin_cases j <;> norm_num [A', M, J, Matrix.mul_apply]
  have test : ∀ T ∈ W, ∀ m : Fin 2 →₀ ℕ, m 0 ≠ m 1 → (coords (R T u)).coeff m = 0 := by
    intro T hT
    refine survives d (R T u) (R_hom _ hom) (fun k => ?_) fun k => ?_
    · rw [← R_mul]
      refine signed_pow A T u (fun k => h _ ?_) k
      rw [eA]; exact W.mul_mem (W.pow_mem (W.mul_mem m5 mJ) k) hT
    · rw [← R_mul]
      refine signed_pow A' T u (fun k => h _ ?_) k
      rw [eA']; exact W.mul_mem (W.pow_mem (W.mul_mem mJ m5) k) hT
  have t1 := test 1 W.one_mem
  rw [R_one] at t1
  obtain ⟨c, k, hk, e⟩ := balanced d u hom t1
  obtain ⟨c', k', hk', e'⟩ := balanced d (R (M 10 4) u) (R_hom _ hom) (test _ mH)
  have inv : R (M 10 4) (R (M 10 4) u) = u := by rw [← R_mul, mirror_twice _ _ (by norm_num), R_one]
  rcases hk with hk | hk
  · exact hk
  rcases hk' with hk' | hk'
  · rw [← inv, hk', map_zero]
  have k0 : k ≠ 0 := by omega
  -- evaluate both descriptions where the first eigenvector vanishes
  have v1 : eval ![1, -4] u = 0 := by
    rw [e]; simp [k0]
  have v2 : eval ![1, -4] u = c' * 85 ^ k' := by
    rw [← inv, e', map_mul (R (M 10 4)), map_pow (R (M 10 4)), map_mul (R (M 10 4)),
      map_add (R (M 10 4)), map_add (R (M 10 4)), map_mul (R (M 10 4)), map_mul (R (M 10 4)),
      map_neg (R (M 10 4)), show R (M 10 4) (C c') = C c' from AlgHom.commutes _ _,
      show R (M 10 4) (C 4) = C 4 from AlgHom.commutes _ _, R_X, R_X]
    simp only [M, map_mul, map_pow, map_add, map_neg, eval_C, eval_X]
    norm_num
  rw [v1] at v2
  have c0 : c' = 0 := by
    rcases mul_eq_zero.mp v2.symm with h | h
    · exact h
    · exact absurd h (by positivity)
  rw [← inv, e', c0]; simp

/-! ### The finite contact list -/

/-- **Finitely many contacts.** For every rational linear change M of the cube, only finitely many
translations in the sum of the two lattices let the cube meet its moved copy. -/
theorem contacts_finite (n : ℕ) (N : Matrix (Fin n) (Fin n) ℚ) :
    {t : Fin n → ℝ | (∃ x y : Fin n → ℤ, ∀ i, t i = x i + ∑ j, (N i j : ℝ) * y j) ∧
      ∃ a b : Fin n → ℝ, (∀ i, a i ∈ Icc (0 : ℝ) 1) ∧ (∀ i, b i ∈ Icc (0 : ℝ) 1) ∧
        ∀ i, a i = ∑ j, (N i j : ℝ) * b j + t i}.Finite := by
  classical
  set D : ℕ := ∏ i, ∏ j, (N i j).den with hD
  have D0 : 0 < D := Finset.prod_pos fun i _ => Finset.prod_pos fun j _ => (N i j).den_pos
  have Dr : (0 : ℝ) < D := by exact_mod_cast D0
  have clear : ∀ i j, ∃ z : ℤ, (D : ℝ) * (N i j : ℝ) = z := by
    intro i j
    obtain ⟨k, hk⟩ : (N i j).den ∣ D := (Finset.dvd_prod_of_mem (fun j => (N i j).den) (Finset.mem_univ j)).trans
      (Finset.dvd_prod_of_mem (fun i => ∏ j, (N i j).den) (Finset.mem_univ i))
    refine ⟨k * (N i j).num, ?_⟩
    have : (N i j) * (N i j).den = (N i j).num := Rat.mul_den_eq_num _
    have : (N i j : ℝ) * (N i j).den = (N i j).num := by exact_mod_cast this
    rw [hk]; push_cast; rw [← this]; ring
  choose z hz using clear
  set b : Fin n → ℝ := fun i => 1 + ∑ j, |(N i j : ℝ)| with hb
  have fin : (Set.pi univ fun i : Fin n => (Icc (-⌈(D : ℝ) * b i⌉) ⌈(D : ℝ) * b i⌉ : Set ℤ)).Finite :=
    Set.Finite.pi fun i => finite_Icc _ _
  refine (fin.image fun (w : Fin n → ℤ) i => (w i : ℝ) / D).subset ?_
  rintro t ⟨⟨x, y, hxy⟩, p, q, hp, hq, e⟩
  refine ⟨fun i => D * x i + ∑ j, z i j * y j, fun i _ => ?_, ?_⟩
  · have val : ((D * x i + ∑ j, z i j * y j : ℤ) : ℝ) = D * t i := by
      rw [hxy i]; push_cast
      rw [mul_add, Finset.mul_sum]
      congr 1
      exact Finset.sum_congr rfl fun j _ => by rw [← hz]; ring
    have bound : |t i| ≤ b i := by
      have ti : t i = p i - ∑ j, (N i j : ℝ) * q j := by rw [e i]; ring
      rw [ti, hb]
      refine (abs_sub _ _).trans (add_le_add ?_ ?_)
      · rw [abs_of_nonneg (hp i).1]; exact (hp i).2
      · refine (Finset.abs_sum_le_sum_abs _ _).trans (Finset.sum_le_sum fun j _ => ?_)
        rw [abs_mul, abs_of_nonneg (hq j).1]
        exact mul_le_of_le_one_right (abs_nonneg _) (hq j).2
    obtain ⟨b1, b2⟩ := abs_le.mp bound
    have c := Int.le_ceil ((D : ℝ) * b i)
    constructor
    · have : ((-⌈(D : ℝ) * b i⌉ : ℤ) : ℝ) ≤ ((D * x i + ∑ j, z i j * y j : ℤ) : ℝ) := by
        rw [val]; push_cast; nlinarith
      exact_mod_cast this
    · have : ((D * x i + ∑ j, z i j * y j : ℤ) : ℝ) ≤ ((⌈(D : ℝ) * b i⌉ : ℤ) : ℝ) := by
        rw [val]; nlinarith
      exact_mod_cast this
  · funext i
    dsimp only
    rw [div_eq_iff Dr.ne', hxy i]; push_cast
    rw [add_mul, Finset.sum_mul]
    congr 1
    · ring
    · exact Finset.sum_congr rfl fun j _ => by rw [← hz]; ring

/-! ### Forcing a column of cubes -/

/-- **One grid per chamber.** Cubes that cover the fiber, with finitely many near each point, and
whose touching pairs differ by integers of size at most one, form a single translate of the
integer grid. The offset is free. -/
theorem grid_forced (n : ℕ) (T : Set (Fin n → ℝ))
    (cover : ∀ w : Fin n → ℝ, ∃ t ∈ T, ∀ i, w i ∈ Icc (t i) (t i + 1))
    (fin : LocallyFinite fun t : T => {w : Fin n → ℝ | ∀ i, w i ∈ Icc (t.1 i) (t.1 i + 1)})
    (rule : ∀ t ∈ T, ∀ s ∈ T, (∃ w : Fin n → ℝ, (∀ i, w i ∈ Icc (t i) (t i + 1)) ∧
      ∀ i, w i ∈ Icc (s i) (s i + 1)) → ∀ i, s i - t i = -1 ∨ s i - t i = 0 ∨ s i - t i = 1)
    (t : Fin n → ℝ) (ht : t ∈ T) : T = range fun z : Fin n → ℤ => fun i => t i + z i := by
  classical
  have closed : ∀ s : Fin n → ℝ, IsClosed {w : Fin n → ℝ | ∀ i, w i ∈ Icc (s i) (s i + 1)} := by
    intro s
    have : {w : Fin n → ℝ | ∀ i, w i ∈ Icc (s i) (s i + 1)} = Set.pi univ fun i => Icc (s i) (s i + 1) := by
      ext w; simp only [mem_ofPred_eq, mem_univ_pi]
    rw [this]; exact isClosed_set_pi fun i _ => isClosed_Icc
  -- the neighbor across the middle of a facet, on either side
  have step : ∀ t ∈ T, ∀ i, ∀ σ : ℝ, (σ = 1 ∨ σ = -1) → Function.update t i (t i + σ) ∈ T := by
    intro t ht i σ hσ
    let c : ℝ → Fin n → ℝ := fun ε j => if j = i then t i + 1/2 + σ * (1/2 + ε) else t j + 1/2
    have cont : Continuous c := by
      refine continuous_pi fun j => ?_
      by_cases h : j = i <;> simp only [c, h, ite_true, ite_false] <;> fun_prop
    let U : Set (Fin n → ℝ) := ⋃ s : {s : T // s.1 ≠ t}, {w | ∀ i, w i ∈ Icc (s.1.1 i) (s.1.1 i + 1)}
    have Uc : IsClosed U := (fin.comp_injective (g := fun s : {s : T // s.1 ≠ t} => s.1)
      Subtype.val_injective).isClosed_iUnion fun s => closed _
    have out : ∀ ε > 0, c ε ∈ U := by
      intro ε hε
      obtain ⟨s, hs, hw⟩ := cover (c ε)
      refine mem_iUnion.mpr ⟨⟨⟨s, hs⟩, ?_⟩, hw⟩
      rintro rfl
      have := hw i
      change (if i = i then s i + 1/2 + σ * (1/2 + ε) else s i + 1/2) ∈ Icc (s i) (s i + 1) at this
      rw [ite_eq_left rfl] at this
      rcases hσ with rfl | rfl
      · linarith [this.2]
      · linarith [this.1]
    have lim : c 0 ∈ U := by
      have nw : (𝓝[>] (0 : ℝ)).NeBot := inferInstance
      exact Uc.mem_of_tendsto (cont.continuousWithinAt (s := Ioi 0) (x := 0)).tendsto
        (Filter.eventually_of_mem self_mem_nhdsWithin out)
    obtain ⟨⟨⟨s, hs⟩, ne⟩, hw⟩ := mem_iUnion.mp lim
    dsimp only at ne hw
    have inT : ∀ j, c 0 j ∈ Icc (t j) (t j + 1) := by
      intro j
      by_cases h : j = i
      · subst h; simp only [c, ite_true]; rcases hσ with rfl | rfl <;> constructor <;> linarith
      · simp only [c, h, ite_false]; constructor <;> linarith
    have r := rule t ht s hs ⟨c 0, inT, hw⟩
    have other : ∀ j, j ≠ i → s j = t j := by
      intro j h
      have a := hw j
      simp only [c, h, ite_false] at a
      rcases r j with e | e | e <;> linarith [a.1, a.2]
    have self : s i = t i + σ := by
      have a := hw i
      simp only [c, ite_true] at a
      have nz : s i ≠ t i := fun e => ne (funext fun j => by
        by_cases h : j = i
        · rw [h, e]
        · exact other j h)
      rcases hσ with rfl | rfl <;> rcases r i with e | e | e
      · linarith [a.2]
      · exact absurd (by linarith) nz
      · linarith
      · linarith
      · exact absurd (by linarith) nz
      · linarith [a.1]
    have : s = Function.update t i (t i + σ) := by
      funext j
      by_cases h : j = i
      · subst h; rw [Function.update_self, self]
      · rw [Function.update_of_ne h, other j h]
    exact this ▸ hs
  have line : ∀ t ∈ T, ∀ i, ∀ k : ℤ, Function.update t i (t i + k) ∈ T := by
    intro t ht i k
    induction k with
    | zero => simpa using ht
    | succ m ih =>
      have := step _ ih i 1 (Or.inl rfl)
      rw [Function.update_self, Function.update_idem] at this
      convert this using 2; push_cast; ring
    | pred m ih =>
      have := step _ ih i (-1) (Or.inr rfl)
      rw [Function.update_self, Function.update_idem] at this
      convert this using 2; push_cast; ring
  have all : ∀ (z : Fin n → ℤ) (F : Finset (Fin n)), (fun i => if i ∈ F then t i + z i else t i) ∈ T := by
    intro z F
    induction F using Finset.induction_on with
    | empty => simpa using ht
    | insert a F ha ih =>
      have := line _ ih a (z a)
      convert this using 1
      funext j
      by_cases h : j = a
      · subst h; simp [ha]
      · rw [Function.update_of_ne h]; simp [h]
  refine Subset.antisymm (fun s hs => ?_) ?_
  · have g := all (fun i => ⌊s i - t i⌋) Finset.univ
    simp only [Finset.mem_univ, ite_true] at g
    have r := rule _ g s hs ⟨s, fun i => ⟨by linarith [Int.floor_le (s i - t i)],
      by linarith [Int.lt_floor_add_one (s i - t i)]⟩, fun i => ⟨le_refl _, by linarith⟩⟩
    have : ∀ i, ∃ z : ℤ, t i + z = s i := by
      intro i
      rcases r i with e | e | e
      · exact ⟨⌊s i - t i⌋ - 1, by push_cast; linarith⟩
      · exact ⟨⌊s i - t i⌋, by linarith⟩
      · exact ⟨⌊s i - t i⌋ + 1, by push_cast; linarith⟩
    choose z hz using this
    exact ⟨z, funext hz⟩
  · rintro _ ⟨z, rfl⟩
    simpa using all z Finset.univ

#print axioms no_period
#print axioms contacts_finite
#print axioms grid_forced
end FiniteContactsFull
