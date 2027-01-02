import Mathlib

/- Companion to algebraiccurves-nagata.pdf. The whole argument over the complex numbers:
   `rank_criterion` (both halves of the Proposition), `nagata` (Σ mᵢ < d√r at very general points, r ≥ 10)
   and `thirteen_lists` (the thirteen-point example). Nagata.lean holds the other finite examples.
   Lean 4.37.1 with Mathlib v4.37.1. Written by Claude (Anthropic), 2 January 2027. Not peer reviewed. -/

/-! # Part one. Column counts and the rank of the limiting system -/

namespace NagataFull
open Finset Polynomial

/-! ## The column test -/

/-- The diagram for the slope p/q. Row j holds the lattice points between (p/q - 3)(d - 3j) and
(p/q)(d - 3j), and the apex is a single point. -/
def diagram (d p q : ℕ) : Finset (ℕ × ℕ) :=
  ((range (p * d + 1)) ×ˢ range (d / 3 + 1)).filter fun x =>
    if d = 3 * x.2 then x.1 = 0
    else p * (d - 3 * x.2) ≤ q * x.1 + 3 * q * (d - 3 * x.2) ∧ q * x.1 < p * (d - 3 * x.2)
/-- The number of points in a column. -/
def height (E : Finset (ℕ × ℕ)) (l : ℕ) : ℕ := (E.filter fun x => x.1 = l).card
/-- The columns with more than a points. -/
def tall (E : Finset (ℕ × ℕ)) (a : ℕ) : Finset ℕ := (E.image Prod.fst).filter fun l => a < height E l
/-- The Taylor conditions that remain at order a. -/
def demand {r : ℕ} (m : Fin r → ℕ) (a : ℕ) : ℕ := ∑ i, (m i - a)

/-- More than a points in a column span at least a rows. -/
theorem spread_rows (E : Finset (ℕ × ℕ)) (l a : ℕ) (h : a < height E l) :
    ∃ i j, (l, i) ∈ E ∧ (l, j) ∈ E ∧ i + a ≤ j := by
  set F := (E.filter fun x => x.1 = l).image Prod.snd with hF
  have cF : F.card = height E l := by
    rw [hF, card_image_of_injOn]; · rfl
    rintro ⟨x1, x2⟩ hx ⟨y1, y2⟩ hy e
    have hx := (mem_filter.mp hx).2
    have hy := (mem_filter.mp hy).2
    simp only at hx hy e
    rw [hx, hy, e]
  have ne : F.Nonempty := card_pos.mp (by omega)
  have mem : ∀ x ∈ F, (l, x) ∈ E := by
    intro x hx
    obtain ⟨⟨y1, y2⟩, hy, rfl⟩ := mem_image.mp hx
    obtain ⟨h1, h2⟩ := mem_filter.mp hy
    simp only at h2; rw [← h2]; exact h1
  refine ⟨F.min' ne, F.max' ne, mem _ (min'_mem _ _), mem _ (max'_mem _ _), ?_⟩
  have sub : F ⊆ Icc (F.min' ne) (F.max' ne) := fun x hx => mem_Icc.mpr ⟨min'_le _ _ hx, le_max' _ _ hx⟩
  have := card_le_card sub
  rw [Nat.card_Icc] at this
  omega

/-- **The column test succeeds at the Nagata bound.** With r ≥ 10 points, unequal orders and a total
order M with M² ≥ r d², every column count is at most the number of remaining conditions. -/
theorem columns_le (r d : ℕ) (hr : 10 ≤ r) (hd : 1 ≤ d) (m : Fin r → ℕ)
    (h : r * d ^ 2 ≤ (∑ i, m i) ^ 2) (a : ℕ) :
    (tall (diagram d (∑ i, m i) d) a).card ≤ demand m a := by
  set M := ∑ i, m i with hM
  have big : 3 * d < M := by
    by_contra hc
    have h1 : M ^ 2 ≤ (3 * d) ^ 2 := Nat.pow_le_pow_left (by omega) 2
    have h2 : 0 < d ^ 2 := by positivity
    nlinarith
  have mem : ∀ l j, (l, j) ∈ diagram d M d → j ≤ d / 3 ∧ (if d = 3 * j then l = 0 else
      M * (d - 3 * j) ≤ d * l + 3 * d * (d - 3 * j) ∧ d * l < M * (d - 3 * j)) := by
    intro l j hl
    obtain ⟨h1, h2⟩ := mem_filter.mp hl
    have := mem_range.mp (mem_product.mp h1).2
    exact ⟨by simp only at this; omega, h2⟩
  rcases Nat.eq_zero_or_pos a with rfl | a0
  · have e : demand m 0 = (range M).card := by simp [demand, hM]
    rw [e]
    refine card_le_card fun l hl => ?_
    obtain ⟨⟨l', j⟩, hj, rfl⟩ := mem_image.mp (mem_filter.mp hl).1
    have h1 := (mem _ _ hj).2
    rw [mem_range]
    split_ifs at h1 with h2
    · simp only [h1]; omega
    · have h3 : M * (d - 3 * j) ≤ M * d := Nat.mul_le_mul_left _ (by omega)
      have h4 : d * l' < d * M := by linarith [h1.2, mul_comm M d]
      exact lt_of_mul_lt_mul_left h4 (Nat.zero_le _)
  · -- an open interval of length at most M - a r
    have dR : (0 : ℝ) < d := by exact_mod_cast hd
    have bR : (3 * d : ℝ) < M := by exact_mod_cast big
    set x : ℝ := a * (M / d) ^ 2 - 3 * a * (M / d) with hx
    have inside : ∀ l ∈ tall (diagram d M d) a, x < l ∧ (l : ℝ) < M - 3 * a * (M / d) := by
      intro l hl
      obtain ⟨i, j, hi, hj, hij⟩ := spread_rows _ l a (mem_filter.mp hl).2
      obtain ⟨i3, hi⟩ := mem _ _ hi
      obtain ⟨j3, hj⟩ := mem _ _ hj
      have di : ¬ d = 3 * i := by omega
      rw [ite_eq_right di] at hi
      have dj : ¬ d = 3 * j := by
        intro e
        rw [ite_eq_left e] at hj
        rw [hj] at hi
        have : 0 < d - 3 * i := by omega
        have := Nat.mul_lt_mul_of_pos_right big this
        omega
      rw [ite_eq_right dj] at hj
      obtain ⟨u, hu⟩ : ∃ u, d - 3 * i = u := ⟨_, rfl⟩
      obtain ⟨v, hv⟩ : ∃ v, d - 3 * j = v := ⟨_, rfl⟩
      rw [hu] at hi
      rw [hv] at hj
      have uv : v + 3 * a ≤ u := by omega
      have ud : u ≤ d := by omega
      have h1 : (M : ℝ) * u ≤ d * l + 3 * d * u := by exact_mod_cast hi.1
      have h2 : (d : ℝ) * l < M * v := by exact_mod_cast hj.2
      have h3 : (v : ℝ) + 3 * a ≤ u := by exact_mod_cast uv
      have h4 : (u : ℝ) ≤ d := by exact_mod_cast ud
      have M0 : (0 : ℝ) < M := by linarith
      set s : ℝ := M / d with hs
      have sM : (M : ℝ) = s * d := by rw [hs]; field_simp
      have s0 : 0 < s := by rw [hs]; positivity
      have s3 : 3 < s := by rw [hs, lt_div_iff₀ dR]; exact bR
      have g1 : s * u ≤ l + 3 * u := by
        have : d * (s * u) ≤ d * ((l : ℝ) + 3 * u) := by rw [sM] at h1; linarith
        exact le_of_mul_le_mul_left this dR
      have g2 : (l : ℝ) < s * v := by
        have : d * (l : ℝ) < d * (s * v) := by rw [sM] at h2; linarith
        exact lt_of_mul_lt_mul_left this dR.le
      constructor
      · -- (s - 3) u ≤ l and l < s v ≤ s (u - 3 a)
        have g3 : s * v ≤ s * (u - 3 * a) := mul_le_mul_of_nonneg_left (by linarith) s0.le
        have g4 : (s - 3) * l < (s - 3) * (s * (u - 3 * a)) :=
          mul_lt_mul_of_pos_left (by linarith) (by linarith)
        have g5 : s * ((s - 3) * u) ≤ s * l := mul_le_mul_of_nonneg_left (by linarith) s0.le
        rw [hx]; nlinarith
      · have g3 : s * v ≤ s * (d - 3 * a) := mul_le_mul_of_nonneg_left (by linarith) s0.le
        rw [sM]; linarith
    have len : M - 3 * a * (M / d) - x ≤ ((M - a * r : ℤ) : ℝ) := by
      have : (r : ℝ) ≤ (M / d) ^ 2 := by
        rw [div_pow, le_div_iff₀ (by positivity)]; exact_mod_cast h
      have a0R : (0 : ℝ) ≤ a := Nat.cast_nonneg a
      rw [hx]; push_cast; nlinarith
    have sub : (tall (diagram d M d) a).image (fun l : ℕ => (l : ℤ)) ⊆
        Ico (⌊x⌋ + 1) (⌊x⌋ + 1 + (M - a * r)) := by
      intro z hz
      obtain ⟨l, hl, rfl⟩ := mem_image.mp hz
      obtain ⟨h1, h2⟩ := inside l hl
      rw [mem_Ico]
      constructor
      · have : ⌊x⌋ < (l : ℤ) := Int.floor_lt.mpr (by exact_mod_cast h1)
        omega
      · have f := Int.lt_floor_add_one x
        have : ((l : ℤ) : ℝ) < ((⌊x⌋ + 1 + (M - a * r) : ℤ) : ℝ) := by
          push_cast at len ⊢; linarith
        exact_mod_cast this
    have c := card_le_card sub
    rw [card_image_of_injective _ Nat.cast_injective, Int.card_Ico] at c
    have dem : (M : ℤ) - a * r ≤ demand m a := by
      unfold demand
      have : ∀ i, (m i : ℤ) - a ≤ ((m i - a : ℕ) : ℤ) := fun i => by omega
      have s := sum_le_sum fun i (_ : i ∈ univ) => this i
      rw [sum_sub_distrib, sum_const, card_univ, Fintype.card_fin, nsmul_eq_mul] at s
      push_cast; rw [hM]; push_cast; linarith
    omega

/-! ## Few terms, few positive roots -/

theorem coeff_total {ι : Type*} (s : Finset ι) (f : ι → ℝ[X]) (n : ℕ) :
    (∑ i ∈ s, f i).coeff n = ∑ i ∈ s, (f i).coeff n := map_sum (lcoeff ℝ n) f s
theorem order_taylor (x : ℝ) (k : ℕ) (f : ℝ[X]) : X ^ k ∣ taylor x f ↔ (X - C x) ^ k ∣ f := by
  constructor
  · rintro ⟨w, hw⟩
    have back : f = (taylor x f).comp (X - C x) := by
      rw [taylor_apply, comp_assoc, add_comp, X_comp, C_comp, sub_add_cancel, comp_X]
    rw [back, hw, mul_comp, pow_comp, X_comp]
    exact Dvd.intro _ rfl
  · rintro ⟨w, rfl⟩
    exact ⟨taylor x w, by rw [taylor_mul]; congr 1; simp [taylor_apply]⟩

theorem nonzero_count (n : ℕ) : ∀ p : ℝ[X], p.support.card = n →
    ((p.coeffList.map SignType.sign).filter (· ≠ 0)).length = n := by
  induction n with
  | zero =>
    intro p h
    have : p = 0 := by simpa using h
    simp [this]
  | succ n ih =>
    intro p h
    have p0 : p ≠ 0 := by rintro rfl; simp at h
    have e := ih p.eraseLead (card_support_eraseLead' h)
    have lead : SignType.sign p.leadingCoeff ≠ 0 := by simp [p0]
    have zeros : ∀ k, ((List.replicate k (0 : ℝ)).map SignType.sign).filter (· ≠ 0) = [] := by
      intro k; simp
    rw [coeffList_eraseLead p0, List.map_cons, List.map_append, List.filter_cons_of_pos (by simpa using p0),
      List.filter_append, zeros, List.nil_append, List.length_cons, e]

/-- A nonzero real polynomial has fewer positive roots, with multiplicity, than terms. -/
theorem few_roots (p : ℝ[X]) (hp : p ≠ 0) : p.roots.countP (0 < ·) < p.support.card := by
  refine lt_of_le_of_lt (roots_countP_pos_le_signVariations p) ?_
  have c := nonzero_count _ p rfl
  have l := (List.destutter_sublist (· ≠ ·) ((p.coeffList.map SignType.sign).filter (· ≠ 0))).length_le
  have pos : 0 < p.support.card := card_pos.mpr (support_nonempty.mpr hp)
  unfold signVariations List.signVariations
  omega

/-- Prescribed orders at distinct positive points are counted by the positive roots. -/
theorem orders_le {r : ℕ} (x : Fin r → ℝ) (inj : Function.Injective x) (pos : ∀ i, 0 < x i)
    (m : Fin r → ℕ) (p : ℝ[X]) (hp : p ≠ 0) (h : ∀ i, (X - C (x i)) ^ m i ∣ p) :
    ∑ i, m i < p.support.card := by
  refine lt_of_le_of_lt ?_ (few_roots p hp)
  have le : ∑ i, Multiset.replicate (m i) (x i) ≤ p.roots := by
    rw [Multiset.le_iff_count]
    intro y
    rw [Multiset.count_sum']
    by_cases hy : ∃ i, x i = y
    · obtain ⟨i, rfl⟩ := hy
      rw [sum_eq_single i]
      · rw [Multiset.count_replicate_self, count_roots]
        exact (le_rootMultiplicity_iff hp).mpr (h i)
      · intro j _ hj
        rw [Multiset.count_replicate, ite_eq_right (fun e => hj (inj e))]
      · intro hi; exact absurd (mem_univ i) hi
    · rw [sum_eq_zero]
      · exact Nat.zero_le _
      · intro j _
        rw [Multiset.count_replicate, ite_eq_right (fun e => hy ⟨j, e⟩)]
  refine le_trans (le_of_eq ?_) (Multiset.countP_le_of_le _ le)
  have : ∀ s : Finset (Fin r), (∑ i ∈ s, Multiset.replicate (m i) (x i)).countP (0 < ·) =
      ∑ i ∈ s, m i := by
    intro s
    induction s using Finset.induction_on with
    | empty => simp
    | insert i s hi ih =>
      rw [sum_insert hi, sum_insert hi, Multiset.countP_add, ih]
      congr 1
      have := (Multiset.countP_eq_card (p := (0 < ·)) (s := Multiset.replicate (m i) (x i))).mpr
        fun a ha => by rw [Multiset.eq_of_mem_replicate ha]; exact pos i
      rw [this, Multiset.card_replicate]
  exact (this univ).symm

/-! ## The limiting system has full rank -/

/-- **Rank of the limiting system, over the reals.** A combination of the monomials uˡ vʲ of the
diagram that vanishes to order mᵢ at the points (xᵢ, 1) is zero, when every column count is at most
the number of remaining conditions. -/
theorem limit_rank_real {r : ℕ} (E : Finset (ℕ × ℕ)) (x : Fin r → ℝ) (inj : Function.Injective x)
    (pos : ∀ i, 0 < x i) (m : Fin r → ℕ) (test : ∀ a, (tall E a).card ≤ demand m a)
    (c : ℕ × ℕ → ℝ)
    (h : ∀ i α β, α + β < m i → ∑ e ∈ E, c e * (e.1.choose α * x i ^ (e.1 - α)) * e.2.choose β = 0) :
    ∀ e ∈ E, c e = 0 := by
  by_contra hne
  push Not at hne
  obtain ⟨⟨l₀, j₀⟩, he, ce⟩ := hne
  -- a column as a polynomial in v and an order as a polynomial in u
  let g : ℕ → ℝ[X] := fun l => ∑ e ∈ E.filter (fun e => e.1 = l), C (c e) * X ^ e.2
  let φ : ℕ → ℝ[X] := fun β => ∑ e ∈ E, C (c e * e.2.choose β) * X ^ e.1
  have gφ : ∀ l β, (taylor 1 (g l)).coeff β = (φ β).coeff l := by
    intro l β
    rw [taylor_coeff]
    have a1 : (hasseDeriv β (g l)).eval 1 = ∑ e ∈ E.filter (fun e => e.1 = l), c e * e.2.choose β := by
      simp only [g, map_sum]
      rw [← coe_evalRingHom, map_sum]
      refine sum_congr rfl fun e _ => ?_
      rw [coe_evalRingHom, ← smul_eq_C_mul, map_smul, ← monomial_one_right_eq_X_pow, hasseDeriv_monomial]
      simp [eval_monomial]
    have a2 : (φ β).coeff l = ∑ e ∈ E, if e.1 = l then c e * e.2.choose β else 0 := by
      simp only [φ, coeff_total, coeff_C_mul, coeff_X_pow]
      refine sum_congr rfl fun e _ => ?_
      by_cases q : e.1 = l
      · simp [q]
      · simp [q, Ne.symm q]
    rw [a1, a2, sum_filter]
  have gcoeff : ∀ l j, (g l).coeff j = if (l, j) ∈ E then c (l, j) else 0 := by
    intro l j
    simp only [g, coeff_total, coeff_C_mul, coeff_X_pow]
    by_cases q : (l, j) ∈ E
    · rw [ite_eq_left q, sum_eq_single (l, j)]
      · simp
      · rintro ⟨e1, e2⟩ hb hne
        have := (mem_filter.mp hb).2
        simp only at this
        have : j ≠ e2 := by rintro rfl; exact hne (by rw [this])
        simp [this]
      · intro hn; exact absurd (show (l, j) ∈ E.filter (fun e => e.1 = l) from mem_filter.mpr ⟨q, rfl⟩) hn
    · rw [ite_eq_right q]
      refine sum_eq_zero ?_
      rintro ⟨e1, e2⟩ hb
      obtain ⟨b1, b2⟩ := mem_filter.mp hb
      simp only at b2
      have : j ≠ e2 := by rintro rfl; exact q (by rw [← b2]; exact b1)
      simp [this]
  have some : ∃ β, φ β ≠ 0 := by
    by_contra hz
    push Not at hz
    have : taylor 1 (g l₀) = 0 := by
      ext β; rw [gφ, hz, coeff_zero, coeff_zero]
    have : g l₀ = 0 := taylor_injective 1 (by rw [this, map_zero])
    have := gcoeff l₀ j₀
    rw [‹g l₀ = 0›, coeff_zero, ite_eq_left he] at this
    exact ce this.symm
  classical
  let a := Nat.find some
  have ha : φ a ≠ 0 := Nat.find_spec some
  have below : ∀ β < a, φ β = 0 := fun β hβ => not_not.mp (Nat.find_min some hβ)
  -- the terms of the first nonzero order sit in tall columns
  have supp : (φ a).support ⊆ tall E a := by
    intro l hl
    have hl : (φ a).coeff l ≠ 0 := mem_support_iff.mp hl
    have g0 : g l ≠ 0 := by
      intro e; rw [← gφ, e, map_zero, coeff_zero] at hl; exact hl rfl
    have d : (X - C 1) ^ a ∣ g l := by
      have t : X ^ a ∣ taylor 1 (g l) := X_pow_dvd_iff.mpr fun β hβ => by
        rw [gφ, below β hβ, coeff_zero]
      rwa [order_taylor] at t
    have few := orders_le (r := 1) (fun _ => 1) (fun _ _ _ => Subsingleton.elim _ _)
      (fun _ => one_pos) (fun _ => a) (g l) g0 (fun _ => d)
    have sup : (g l).support.card ≤ height E l := by
      unfold height
      have : (g l).support ⊆ (E.filter fun x => x.1 = l).image Prod.snd := by
        intro j hj
        have hj := mem_support_iff.mp hj
        rw [gcoeff] at hj
        have q : (l, j) ∈ E := by by_contra q; rw [ite_eq_right q] at hj; exact hj rfl
        exact mem_image.mpr ⟨(l, j), mem_filter.mpr ⟨q, rfl⟩, rfl⟩
      exact (card_le_card this).trans card_image_le
    simp only [univ_unique, sum_const, card_singleton, one_smul] at few
    refine mem_filter.mpr ⟨?_, by omega⟩
    have : ((E.filter fun x => x.1 = l)).Nonempty := card_pos.mp (by unfold height at sup; omega)
    obtain ⟨y, hy⟩ := this
    exact mem_image.mpr ⟨y, (mem_filter.mp hy).1, (mem_filter.mp hy).2⟩
  have roots : ∀ i, (X - C (x i)) ^ (m i - a) ∣ φ a := by
    intro i
    rw [← order_taylor, X_pow_dvd_iff]
    intro α hα
    rw [taylor_coeff]
    have := h i α a (by omega)
    rw [← this]
    simp only [φ, map_sum]
    rw [← coe_evalRingHom, map_sum]
    refine sum_congr rfl fun e _ => ?_
    rw [coe_evalRingHom, ← smul_eq_C_mul, map_smul, ← monomial_one_right_eq_X_pow, hasseDeriv_monomial]
    simp [eval_monomial]; ring
  have := orders_le x inj pos (fun i => m i - a) (φ a) ha roots
  have := card_le_card supp
  have := test a
  unfold demand at this
  omega

/-- **Rank of the limiting system, over the complex numbers.** -/
theorem limit_rank {r : ℕ} (E : Finset (ℕ × ℕ)) (x : Fin r → ℝ) (inj : Function.Injective x)
    (pos : ∀ i, 0 < x i) (m : Fin r → ℕ) (test : ∀ a, (tall E a).card ≤ demand m a)
    (c : ℕ × ℕ → ℂ)
    (h : ∀ i α β, α + β < m i →
      ∑ e ∈ E, c e * (e.1.choose α * (x i : ℂ) ^ (e.1 - α)) * e.2.choose β = 0) :
    ∀ e ∈ E, c e = 0 := by
  have re : ∀ e ∈ E, (c e).re = 0 := limit_rank_real E x inj pos m test (fun e => (c e).re) (by
    intro i α β hab
    have := congrArg Complex.re (h i α β hab)
    rw [Complex.re_sum, Complex.zero_re] at this
    rw [← this]
    refine sum_congr rfl fun e _ => ?_
    have q : c e * (e.1.choose α * (x i : ℂ) ^ (e.1 - α)) * e.2.choose β =
        c e * ((e.1.choose α * x i ^ (e.1 - α) * e.2.choose β : ℝ) : ℂ) := by push_cast; ring
    rw [q, Complex.re_mul_ofReal]; ring)
  have im : ∀ e ∈ E, (c e).im = 0 := limit_rank_real E x inj pos m test (fun e => (c e).im) (by
    intro i α β hab
    have := congrArg Complex.im (h i α β hab)
    rw [Complex.im_sum, Complex.zero_im] at this
    rw [← this]
    refine sum_congr rfl fun e _ => ?_
    have q : c e * (e.1.choose α * (x i : ℂ) ^ (e.1 - α)) * e.2.choose β =
        c e * ((e.1.choose α * x i ^ (e.1 - α) * e.2.choose β : ℝ) : ℂ) := by push_cast; ring
    rw [q, Complex.im_mul_ofReal]; ring)
  exact fun e he => Complex.ext (re e he) (im e he)
end NagataFull

/-! # Part two. The cubic curve given by formal series -/

namespace NagataFull
open HahnSeries

/-- Formal Laurent series in t. -/
abbrev K := HahnSeries ℤ ℂ
/-- Laurent polynomials in z. -/
abbrev B := LaurentPolynomial ℂ

section Series
variable {A A' : Type*} [CommRing A] [CommRing A']

theorem conv_finite (x y : HahnSeries ℤ A) (a : ℤ) :
    (Function.support fun b => x.coeff b * y.coeff (a - b)).Finite := by
  refine ((Finset.antidiagonal x.isPWO_support y.isPWO_support a).image Prod.fst).finite_toSet.subset ?_
  intro b hb
  have h1 : x.coeff b ≠ 0 := left_ne_zero_of_mul hb
  have h2 : y.coeff (a - b) ≠ 0 := right_ne_zero_of_mul hb
  exact Finset.mem_coe.mpr (Finset.mem_image.mpr ⟨(b, a - b),
    Finset.mem_antidiagonal.mpr ⟨h1, h2, by simp⟩, rfl⟩)

/-- The coefficients of a product. -/
theorem conv (x y : HahnSeries ℤ A) (a : ℤ) :
    (x * y).coeff a = ∑ᶠ b, x.coeff b * y.coeff (a - b) := by
  classical
  rw [coeff_mul, finsum_eq_sum_of_support_subset
    (s := (Finset.antidiagonal x.isPWO_support y.isPWO_support a).image Prod.fst)]
  · rw [Finset.sum_image]
    · refine Finset.sum_congr rfl fun ij h => ?_
      have := (Finset.mem_antidiagonal.mp h).2.2
      rw [← this, add_sub_cancel_left]
    · rintro ⟨i, j⟩ hi ⟨i', j'⟩ hi' e
      have h1 := (Finset.mem_antidiagonal.mp hi).2.2
      have h2 := (Finset.mem_antidiagonal.mp hi').2.2
      simp only at h1 h2 e
      subst e
      exact Prod.ext rfl (by simp only; omega)
  · intro b hb
    have h1 : x.coeff b ≠ 0 := left_ne_zero_of_mul hb
    have h2 : y.coeff (a - b) ≠ 0 := right_ne_zero_of_mul hb
    exact Finset.mem_coe.mpr (Finset.mem_image.mpr ⟨(b, a - b),
      Finset.mem_antidiagonal.mpr ⟨h1, h2, by simp⟩, rfl⟩)

/-- Apply a ring homomorphism to every coefficient. -/
def push (f : A →+* A') : HahnSeries ℤ A →+* HahnSeries ℤ A' where
  toFun x := x.map f
  map_zero' := by ext; simp
  map_one' := by
    ext a; simp only [map_coeff, coeff_one]; split_ifs <;> simp
  map_add' x y := by ext; simp
  map_mul' x y := by
    ext a
    rw [map_coeff, conv, conv]
    have := (f : A →+ A').map_finsum (conv_finite x y a)
    simp only [AddMonoidHom.coe_ofClass] at this
    rw [this]
    exact finsum_congr fun b => by rw [map_mul, map_coeff, map_coeff]
theorem push_coeff (f : A →+* A') (x : HahnSeries ℤ A) (a : ℤ) : (push f x).coeff a = f (x.coeff a) := rfl

/-- All terms below order m vanish and the term of order m is a. -/
def Has (m : ℤ) (x : HahnSeries ℤ A) (a : A) : Prop := (∀ e < m, x.coeff e = 0) ∧ x.coeff m = a

theorem Has.mul {m n : ℤ} {x y : HahnSeries ℤ A} {a b : A} (hx : Has m x a) (hy : Has n y b) :
    Has (m + n) (x * y) (a * b) := by
  have key : ∀ e ≤ m + n, ∀ c, c ≠ m ∨ e < m + n → x.coeff c * y.coeff (e - c) = 0 := by
    intro e he c hc
    rcases lt_or_ge c m with h | h
    · rw [hx.1 c h, zero_mul]
    · rw [hy.1 (e - c) (by omega), mul_zero]
  constructor
  · intro e he
    rw [conv]
    exact finsum_eq_zero_of_forall_eq_zero fun c => key e he.le c (Or.inr he)
  · rw [conv, finsum_eq_single _ m fun c hc => key _ le_rfl c (Or.inl hc), hx.2,
      add_sub_cancel_left, hy.2]

theorem Has.add {m : ℤ} {x y : HahnSeries ℤ A} {a b : A} (hx : Has m x a) (hy : Has m y b) :
    Has m (x + y) (a + b) :=
  ⟨fun e he => by rw [coeff_add, hx.1 e he, hy.1 e he, add_zero], by rw [coeff_add, hx.2, hy.2]⟩
theorem Has.zero (m : ℤ) : Has m (0 : HahnSeries ℤ A) 0 := ⟨fun _ _ => rfl, rfl⟩
theorem Has.one : Has 0 (1 : HahnSeries ℤ A) 1 :=
  ⟨fun _ he => by rw [coeff_one, ite_eq_right he.ne], by rw [coeff_one, ite_eq_left rfl]⟩
theorem Has.pow {m : ℤ} {x : HahnSeries ℤ A} {a : A} (hx : Has m x a) (k : ℕ) :
    Has (k * m) (x ^ k) (a ^ k) := by
  induction k with
  | zero => simpa using Has.one (A := A)
  | succ k ih =>
    have := ih.mul hx
    rw [pow_succ, pow_succ]; convert this using 1; push_cast; ring
theorem Has.sum {ι : Type*} (s : Finset ι) {m : ℤ} {x : ι → HahnSeries ℤ A} {a : ι → A}
    (h : ∀ i ∈ s, Has m (x i) (a i)) : Has m (∑ i ∈ s, x i) (∑ i ∈ s, a i) := by
  classical
  induction s using Finset.induction_on with
  | empty => exact Has.zero m
  | insert i s hi ih =>
    rw [Finset.sum_insert hi, Finset.sum_insert hi]
    exact (h i (Finset.mem_insert_self _ _)).add (ih fun j hj => h j (Finset.mem_insert_of_mem hj))
theorem Has.push {m : ℤ} {x : HahnSeries ℤ A} {a : A} (f : A →+* A') (h : Has m x a) :
    Has m (push f x) (f a) :=
  ⟨fun e he => by rw [push_coeff, h.1 e he, map_zero], by rw [push_coeff, h.2]⟩
theorem has_single (m : ℤ) (a : A) : Has m (single m a) a :=
  ⟨fun _ he => coeff_single_of_ne he.ne, coeff_single_same m a⟩

/-- Every series vanishes below some order. -/
theorem bounded (x : HahnSeries ℤ A) : ∃ m : ℤ, ∀ e < m, x.coeff e = 0 := by
  by_cases h : x = 0
  · exact ⟨0, fun e _ => by rw [h]; rfl⟩
  · exact ⟨x.order, fun e he => coeff_eq_zero_of_lt_order he⟩

/-- A finite family that is not zero has a common lowest order. -/
theorem lowest {ι : Type*} (s : Finset ι) (c : ι → HahnSeries ℤ A) (h : ∃ i ∈ s, c i ≠ 0) :
    ∃ m : ℤ, (∀ i ∈ s, ∀ e < m, (c i).coeff e = 0) ∧ ∃ i ∈ s, (c i).coeff m ≠ 0 := by
  classical
  obtain ⟨i, hi, i0⟩ := h
  obtain ⟨j, hj, hm⟩ := Finset.exists_min_image (s.filter fun i => c i ≠ 0) (fun i => (c i).order)
    ⟨i, Finset.mem_filter.mpr ⟨hi, i0⟩⟩
  obtain ⟨js, j0⟩ := Finset.mem_filter.mp hj
  refine ⟨(c j).order, fun l hl e he => ?_, j, js, ?_⟩
  · by_cases l0 : c l = 0
    · rw [l0]; rfl
    · exact coeff_eq_zero_of_lt_order (he.trans_le (hm l (Finset.mem_filter.mpr ⟨hl, l0⟩)))
  · rw [← leadingCoeff_eq]; exact leadingCoeff_ne_zero.mpr j0
end Series

/-! ## Twisted relations between series in two variables -/

/-- The coefficient at t to the e and z to the i. -/
def val (F : HahnSeries ℤ B) (e i : ℤ) : ℂ := (F.coeff e).coeff i

theorem val_ext {F G : HahnSeries ℤ B} (h : ∀ e i, val F e i = val G e i) : F = G := by
  ext e i; exact h e i

theorem laurent_conv (p q : B) (i : ℤ) : (p * q).coeff i = ∑ᶠ j, p.coeff j * q.coeff (i - j) := by
  rw [finsum_eq_sum_of_support_subset (s := p.coeff.support)]
  · rw [AddMonoidAlgebra.coeff_mul, Finsupp.sum]
    refine Finset.sum_congr rfl fun j _ => ?_
    rw [Finsupp.sum, Finset.sum_eq_single (i - j)]
    · rw [ite_eq_left (by ring)]
    · intro l _ hl
      rw [ite_eq_right (by omega)]
    · intro h
      rw [Finsupp.notMem_support_iff.mp h, mul_zero, ite_self]
  · intro j hj
    exact Finset.mem_coe.mpr (Finsupp.mem_support_iff.mpr (left_ne_zero_of_mul hj))

/-- Reading off one coefficient of a Laurent polynomial. -/
def at_ (i : ℤ) : B →+ ℂ where
  toFun p := p.coeff i
  map_zero' := rfl
  map_add' _ _ := rfl

theorem pair_finite (F G : HahnSeries ℤ B) (e i : ℤ) :
    (Function.support fun x : ℤ × ℤ => val F x.1 x.2 * val G (e - x.1) (i - x.2)).Finite := by
  have fin : (Function.support fun b => if F.coeff b = 0 ∨ G.coeff (e - b) = 0 then (0 : ℂ) else 1).Finite := by
    refine ((Finset.antidiagonal F.isPWO_support G.isPWO_support e).image Prod.fst).finite_toSet.subset ?_
    intro b hb
    have h : ¬ (F.coeff b = 0 ∨ G.coeff (e - b) = 0) := fun h => hb (ite_eq_left h)
    push Not at h
    exact Finset.mem_coe.mpr (Finset.mem_image.mpr ⟨(b, e - b),
      Finset.mem_antidiagonal.mpr ⟨h.1, h.2, by simp⟩, rfl⟩)
  refine (fin.biUnion fun b _ => ((F.coeff b).coeff.support.finite_toSet).image fun j => (b, j)).subset ?_
  rintro ⟨b, j⟩ h
  have h1 : val F b j ≠ 0 := left_ne_zero_of_mul h
  have h2 : val G (e - b) (i - j) ≠ 0 := right_ne_zero_of_mul h
  refine Set.mem_biUnion (x := b) ?_ ⟨j, Finset.mem_coe.mpr (Finsupp.mem_support_iff.mpr h1), rfl⟩
  have : ¬ (F.coeff b = 0 ∨ G.coeff (e - b) = 0) := by
    rintro (q | q)
    · exact h1 (by unfold val; rw [q]; rfl)
    · exact h2 (by unfold val; rw [q]; rfl)
  change (if _ then (0 : ℂ) else 1) ≠ 0
  rw [ite_eq_right this]; exact one_ne_zero

theorem val_mul (F G : HahnSeries ℤ B) (e i : ℤ) :
    val (F * G) e i = ∑ᶠ x : ℤ × ℤ, val F x.1 x.2 * val G (e - x.1) (i - x.2) := by
  rw [finsum_curry _ (pair_finite F G e i)]
  have := (at_ i).map_finsum (conv_finite F G e)
  unfold val
  rw [conv]
  refine this.trans (finsum_congr fun b => ?_)
  exact laurent_conv _ _ i

/-- The second series is the first one, moved by n in z and by αi + β in t. -/
def Tw (α β n : ℤ) (F F' : HahnSeries ℤ B) : Prop :=
  ∀ e i, val F' (e + α * i + β) (i + n) = val F e i

theorem Tw.mul {α β β' n n' : ℤ} {F F' G G' : HahnSeries ℤ B} (h : Tw α β n F F')
    (h' : Tw α β' n' G G') : Tw α (β + β') (n + n') (F * G) (F' * G') := by
  intro e i
  rw [val_mul, val_mul]
  let σ : ℤ × ℤ ≃ ℤ × ℤ :=
    { toFun := fun x => (x.1 + α * x.2 + β, x.2 + n)
      invFun := fun x => (x.1 - α * (x.2 - n) - β, x.2 - n)
      left_inv := fun x => Prod.ext (by dsimp only; ring) (by dsimp only; ring)
      right_inv := fun x => Prod.ext (by dsimp only; ring) (by dsimp only; ring) }
  rw [← finsum_comp_equiv σ]
  refine finsum_congr fun x => ?_
  change val F' (x.1 + α * x.2 + β) (x.2 + n) * _ = _
  rw [h x.1 x.2, ← h' (e - x.1) (i - x.2)]
  congr 2
  · change e + α * i + (β + β') - (x.1 + α * x.2 + β) = _; ring
  · change i + (n + n') - (x.2 + n) = _; ring
theorem Tw.add {α β n : ℤ} {F F' G G' : HahnSeries ℤ B} (h : Tw α β n F F') (h' : Tw α β n G G') :
    Tw α β n (F + G) (F' + G') := by
  intro e i
  have a := h e i
  have b := h' e i
  unfold val at a b ⊢
  rw [coeff_add, coeff_add]
  exact congrArg₂ (· + ·) a b
theorem Tw.zero (α β n : ℤ) : Tw α β n 0 0 := fun _ _ => rfl
theorem Tw.sum {ι : Type*} (s : Finset ι) {α β n : ℤ} {F F' : ι → HahnSeries ℤ B}
    (h : ∀ i ∈ s, Tw α β n (F i) (F' i)) : Tw α β n (∑ i ∈ s, F i) (∑ i ∈ s, F' i) := by
  classical
  induction s using Finset.induction_on with
  | empty => exact Tw.zero _ _ _
  | insert i s hi ih =>
    rw [Finset.sum_insert hi, Finset.sum_insert hi]
    exact (h i (Finset.mem_insert_self _ _)).add (ih fun j hj => h j (Finset.mem_insert_of_mem hj))
/-- The moved series is determined. -/
theorem Tw.unique {α β n : ℤ} {F F' F'' : HahnSeries ℤ B} (h : Tw α β n F F') (h' : Tw α β n F F'') :
    F' = F'' := val_ext fun e i => by
  have a := h (e - α * (i - n) - β) (i - n)
  have b := h' (e - α * (i - n) - β) (i - n)
  rw [show e - α * (i - n) - β + α * (i - n) + β = e by ring, sub_add_cancel] at a b
  rw [a, b]
/-- The original series is determined. -/
theorem Tw.unique' {α β n : ℤ} {F F' G : HahnSeries ℤ B} (h : Tw α β n F G) (h' : Tw α β n F' G) :
    F = F' := val_ext fun e i => by rw [← h e i, ← h' e i]

/-- Series in t as constants in z. -/
noncomputable def con (A : Type*) [CommRing A] [Algebra ℂ A] : K →+* HahnSeries ℤ A := push (algebraMap ℂ A)

theorem val_con (c : K) (e i : ℤ) : val (con B c) e i = if i = 0 then c.coeff e else 0 := by
  unfold val con
  rw [push_coeff]
  change (LaurentPolynomial.C (c.coeff e)).coeff i = _
  rw [LaurentPolynomial.C_apply]
theorem Tw.con (α : ℤ) (c : K) : Tw α 0 0 (con B c) (con B c) := by
  intro e i
  rw [val_con, val_con, add_zero, add_zero]
  by_cases h : i = 0
  · rw [ite_eq_left h, ite_eq_left h, h, mul_zero, add_zero]
  · rw [ite_eq_right h, ite_eq_right h]
theorem Tw.one (α : ℤ) : Tw α 0 0 1 1 := by
  have := Tw.con α 1
  rwa [map_one] at this
theorem Tw.pow {α β n : ℤ} {F F' : HahnSeries ℤ B} (h : Tw α β n F F') (k : ℕ) :
    Tw α (k * β) (k * n) (F ^ k) (F' ^ k) := by
  induction k with
  | zero => simpa using Tw.one α
  | succ k ih =>
    have := ih.mul h
    rw [pow_succ, pow_succ]; convert this using 1 <;> push_cast <;> ring

/-- The z to the i part of a series, as a series in t. -/
noncomputable def row (F : HahnSeries ℤ B) (i : ℤ) : K := F.map (at_ i)
theorem row_coeff (F : HahnSeries ℤ B) (i e : ℤ) : (row F i).coeff e = val F e i := rfl
theorem row_add (F G : HahnSeries ℤ B) (i : ℤ) : row (F + G) i = row F i + row G i := by
  ext e; rw [coeff_add, row_coeff, row_coeff, row_coeff]; rfl
theorem row_con (c : K) (F : HahnSeries ℤ B) (i : ℤ) : row (con B c * F) i = c * row F i := by
  ext e
  rw [row_coeff, conv]
  unfold val
  rw [conv]
  refine ((at_ i).map_finsum (conv_finite _ _ e)).trans (finsum_congr fun b => ?_)
  change ((con B c).coeff b * F.coeff (e - b)).coeff i = c.coeff b * (F.coeff (e - b)).coeff i
  unfold con
  rw [push_coeff, ← Algebra.smul_def]; rfl
theorem row_sum {ι : Type*} (s : Finset ι) (F : ι → HahnSeries ℤ B) (i : ℤ) :
    row (∑ x ∈ s, F x) i = ∑ x ∈ s, row (F x) i := by
  classical
  induction s using Finset.induction_on with
  | empty => ext e; rfl
  | insert x s hx ih => rw [Finset.sum_insert hx, Finset.sum_insert hx, row_add, ih]

/-- A self-related series of level n is determined by its rows 0 to n - 1. -/
theorem level_zero (α β : ℤ) (n : ℕ) (hn : 0 < n) (F : HahnSeries ℤ B) (h : Tw α β n F F)
    (z : ∀ i : Fin n, row F (i : ℕ) = 0) : F = 0 := by
  have up : ∀ i, (∀ e, val F e i = 0) ↔ ∀ e, val F e (i + n) = 0 := by
    intro i
    constructor
    · intro q e
      have := h (e - α * i - β) i
      rw [show e - α * i - β + α * i + β = e by ring] at this
      rw [this, q]
    · intro q e; rw [← h, q]
  have all : ∀ (r q : ℤ), (∀ e, val F e r = 0) → ∀ e, val F e (r + n * q) = 0 := by
    intro r q h0
    induction q using Int.induction_on with
    | zero => simpa using h0
    | succ q ih => have := (up _).mp ih; rwa [add_assoc, ← mul_add_one] at this
    | pred q ih =>
      refine (up _).mpr ?_
      rwa [show r + n * (-(q : ℤ) - 1) + n = r + n * (-(q : ℤ)) by ring]
  refine val_ext fun e i => ?_
  have n0 : (0 : ℤ) < n := by exact_mod_cast hn
  have r0 := Int.emod_nonneg i n0.ne'
  have r1 := Int.emod_lt_of_pos i n0
  have base : ∀ e, val F e (i % n) = 0 := by
    intro e
    have := z ⟨(i % n).toNat, by omega⟩
    have := congrArg (fun c : K => c.coeff e) this
    simp only [row_coeff] at this
    rwa [Int.toNat_of_nonneg r0] at this
  have := all _ (i / n) base e
  rw [Int.emod_add_mul_ediv] at this
  exact this

/-! ## Theta series -/

/-- Triangular numbers, for all integers. -/
def tri (p : ℤ) : ℤ := p * (p - 1) / 2
theorem two_tri (p : ℤ) : 2 * tri p = p * (p - 1) :=
  Int.mul_ediv_cancel' (by
    have := Int.even_mul_pred_self p
    exact this.two_dvd)
/-- The exponent of t in term p. -/
def expo (Q b n l p : ℤ) : ℤ := Q * (p * l + n * tri p) + b * (l + n * p)

theorem expo_bound (Q b n l : ℤ) (hQ : 0 < Q) (hn : 0 < n) (M : ℤ) : ∃ R : ℤ, ∀ p, expo Q b n l p ≤ M → |p| ≤ R := by
  set c := Q * (2 * l - n) + 2 * b * n with hc
  refine ⟨|c| + 2 * |b * l| + 2 * |M|, fun p hp => ?_⟩
  by_contra far
  push Not at far
  have t := two_tri p
  have e : 2 * expo Q b n l p = Q * n * p ^ 2 + c * p + 2 * (b * l) := by
    unfold expo; rw [hc]; linear_combination Q * n * t
  have qn : 1 ≤ Q * n := by nlinarith
  have a1 : -(|c| * |p|) ≤ c * p := by rw [← abs_mul]; exact neg_abs_le _
  have a2 := neg_abs_le (b * l)
  have a3 := le_abs_self M
  have a4 : p ^ 2 = |p| * |p| := by rw [← sq, sq_abs]
  have p0 := abs_nonneg p
  have p1 : 1 ≤ |p| := by
    have := abs_nonneg c; have := abs_nonneg (b * l); have := abs_nonneg M; omega
  have a5 : |p| * |p| ≤ Q * n * p ^ 2 := by rw [a4]; nlinarith [mul_nonneg p0 p0]
  have a6 : |p| * (|c| + 2 * |b * l| + 2 * |M| + 1) ≤ |p| * |p| := mul_le_mul_of_nonneg_left (by omega) p0
  have a7 : 2 * |b * l| + 2 * |M| + 1 ≤ |p| * (2 * |b * l| + 2 * |M| + 1) := by
    have := abs_nonneg (b * l); have := abs_nonneg M; nlinarith
  nlinarith

theorem fiber_finite (Q b n l : ℤ) (hQ : 0 < Q) (hn : 0 < n) (e : ℤ) : {p | expo Q b n l p = e}.Finite := by
  obtain ⟨R, hR⟩ := expo_bound Q b n l hQ hn e
  exact (Set.finite_Icc (-R) R).subset fun p hp => abs_le.mp (hR p (le_of_eq hp))

theorem expo_below (Q b n l : ℤ) (hQ : 0 < Q) (hn : 0 < n) : ∃ L, ∀ p, L ≤ expo Q b n l p := by
  obtain ⟨R, hR⟩ := expo_bound Q b n l hQ hn 0
  obtain ⟨L, hL⟩ := ((Set.finite_Icc (-R) R).image (expo Q b n l)).bddBelow
  refine ⟨min L 0, fun p => ?_⟩
  by_cases h : expo Q b n l p ≤ 0
  · exact (min_le_left _ _).trans (hL ⟨p, abs_le.mp (hR p h), rfl⟩)
  · exact (min_le_right _ _).trans (not_le.mp h).le

open Classical in
/-- The theta series of level n and label l, with z replaced by z times t to the b. -/
noncomputable def theta (Q b n l : ℤ) (hQ : 0 < Q) (hn : 0 < n) : HahnSeries ℤ B :=
  ofSuppBddBelow (fun e => ∑ p ∈ (fiber_finite Q b n l hQ hn e).toFinset, LaurentPolynomial.T (l + n * p)) (by
    obtain ⟨L, hL⟩ := expo_below Q b n l hQ hn
    refine ⟨L, fun e he => ?_⟩
    by_contra h
    refine he (Finset.sum_eq_zero fun p hp => ?_)
    have : expo Q b n l p = e := (Set.Finite.mem_toFinset _).mp hp
    exact absurd (hL p) (by rw [this]; exact h))

theorem val_theta (Q b n l : ℤ) (hQ : 0 < Q) (hn : 0 < n) (e i : ℤ) :
    val (theta Q b n l hQ hn) e i = ∑ p ∈ (fiber_finite Q b n l hQ hn e).toFinset,
      if l + n * p = i then 1 else 0 := by
  unfold val theta
  rw [coeff_ofSuppBddBelow]
  refine (map_sum (at_ i) _ _).trans (Finset.sum_congr rfl fun p _ => ?_)
  change (LaurentPolynomial.T (l + n * p) : B).coeff i = _
  rw [LaurentPolynomial.T, AddMonoidAlgebra.coeff_single, Finsupp.single_apply]; simp only [eq_comm]

theorem val_theta_on (Q b n l : ℤ) (hQ : 0 < Q) (hn : 0 < n) (e p : ℤ) :
    val (theta Q b n l hQ hn) e (l + n * p) = if expo Q b n l p = e then 1 else 0 := by
  rw [val_theta]
  have inj : ∀ q, l + n * q = l + n * p ↔ q = p := fun q => by
    constructor
    · intro h; exact mul_left_cancel₀ hn.ne' (by linarith)
    · rintro rfl; rfl
  simp only [inj]
  rw [Finset.sum_ite_eq']
  simp only [Set.Finite.mem_toFinset, Set.mem_ofPred_eq]
theorem val_theta_off (Q b n l : ℤ) (hQ : 0 < Q) (hn : 0 < n) (e i : ℤ) (h : ∀ p, l + n * p ≠ i) :
    val (theta Q b n l hQ hn) e i = 0 := by
  rw [val_theta]; exact Finset.sum_eq_zero fun p _ => ite_eq_right (h p)

/-- The functional equation. -/
theorem theta_level (Q b n l : ℤ) (hQ : 0 < Q) (hn : 0 < n) :
    Tw Q (b * n) n (theta Q b n l hQ hn) (theta Q b n l hQ hn) := by
  intro e i
  by_cases h : ∃ p, l + n * p = i
  · obtain ⟨p, rfl⟩ := h
    rw [show l + n * p + n = l + n * (p + 1) by ring, val_theta_on, val_theta_on]
    have t : tri (p + 1) = tri p + p := by
      have := two_tri (p + 1); have := two_tri p
      have : 2 * tri (p + 1) = 2 * (tri p + p) := by linarith
      omega
    have : expo Q b n l (p + 1) = expo Q b n l p + Q * (l + n * p) + b * n := by
      unfold expo; rw [t]; ring
    rw [this]
    by_cases q : expo Q b n l p = e
    · rw [ite_eq_left q, ite_eq_left (by rw [q])]
    · rw [ite_eq_right q, ite_eq_right (fun r => q (by linarith))]
  · push Not at h
    rw [val_theta_off _ _ _ _ _ _ _ _ h, val_theta_off]
    intro p hp; exact h (p - 1) (by linarith)

/-- Replacing z by z times t to the b. -/
theorem theta_shift (Q b n l : ℤ) (hQ : 0 < Q) (hn : 0 < n) :
    Tw b 0 0 (theta Q 0 n l hQ hn) (theta Q b n l hQ hn) := by
  intro e i
  rw [add_zero, add_zero]
  by_cases h : ∃ p, l + n * p = i
  · obtain ⟨p, rfl⟩ := h
    rw [val_theta_on, val_theta_on]
    have : expo Q b n l p = expo Q 0 n l p + b * (l + n * p) := by unfold expo; ring
    rw [this]
    by_cases q : expo Q 0 n l p = e
    · rw [ite_eq_left q, ite_eq_left (by rw [q])]
    · rw [ite_eq_right q, ite_eq_right (fun r => q (by linarith))]
  · push Not at h
    rw [val_theta_off _ _ _ _ _ _ _ _ h, val_theta_off _ _ _ _ _ _ _ _ h]

/-- The leading term of a theta series when term zero has the smallest exponent. -/
theorem theta_lead (Q b n l : ℤ) (hQ : 0 < Q) (hn : 0 < n) (h1 : 0 < Q * l + b * n)
    (h2 : Q * l + b * n < n * Q) :
    Has (b * l) (theta Q b n l hQ hn) (LaurentPolynomial.T l) := by
  have pos : ∀ p, p ≠ 0 → b * l < expo Q b n l p := by
    intro p hp
    have t := two_tri p
    have e : 2 * (expo Q b n l p - b * l) = 2 * p * (Q * l + b * n) + n * Q * (p * (p - 1)) := by
      unfold expo; linear_combination n * Q * t
    have nq : 0 < n * Q := mul_pos hn hQ
    rcases lt_or_gt_of_ne hp with h | h
    · have : 0 < (-p) * (2 * (n * Q - (Q * l + b * n)) + n * Q * (-p - 1)) := by
        have a : 0 ≤ n * Q * (-p - 1) := mul_nonneg nq.le (by omega)
        exact mul_pos (by omega) (by linarith)
      nlinarith
    · have a : 0 ≤ n * Q * (p * (p - 1)) := mul_nonneg nq.le (mul_nonneg h.le (by omega))
      have c : 0 < 2 * p * (Q * l + b * n) := by positivity
      linarith
  have zero : expo Q b n l 0 = b * l := by unfold expo tri; simp
  constructor
  · intro e he
    ext i
    by_cases h : ∃ p, l + n * p = i
    · obtain ⟨p, rfl⟩ := h
      have := val_theta_on Q b n l hQ hn e p
      refine this.trans (ite_eq_right ?_)
      rintro rfl
      by_cases p0 : p = 0
      · rw [p0, zero] at he; exact lt_irrefl _ he
      · exact lt_asymm he (pos p p0)
    · push Not at h; exact val_theta_off Q b n l hQ hn e i h
  · ext i
    have r : (LaurentPolynomial.T l : B).coeff i = if l = i then 1 else 0 := by
      rw [LaurentPolynomial.T, AddMonoidAlgebra.coeff_single, Finsupp.single_apply]; simp only [eq_comm]
    rw [r]
    by_cases h : ∃ p, l + n * p = i
    · obtain ⟨p, rfl⟩ := h
      refine (val_theta_on Q b n l hQ hn _ p).trans ?_
      by_cases p0 : p = 0
      · subst p0; rw [ite_eq_left zero, ite_eq_left (by ring)]
      · rw [ite_eq_right (pos p p0).ne', ite_eq_right]
        intro q; have : n * p = 0 := by linarith
        rcases mul_eq_zero.mp this with q | q
        · exact hn.ne' q
        · exact p0 q
    · push Not at h
      refine (val_theta_off Q b n l hQ hn _ i h).trans (ite_eq_right ?_).symm
      intro q; exact h 0 (by rw [mul_zero, add_zero]; exact q)
end NagataFull

namespace NagataFull
open HahnSeries

/-! ## Monomials of the cubic curve -/

/-- The monomials of degree k without a factor XYZ, arranged along the three sides. -/
def mono {R : Type*} [CommRing R] (k : ℕ) (X Y Z : R) (x : Fin 3 × Fin k) : R :=
  match x.1 with
  | 0 => X ^ (x.2 : ℕ) * Y ^ (k - x.2)
  | 1 => X ^ (k - x.2) * Z ^ (x.2 : ℕ)
  | 2 => Y ^ (x.2 : ℕ) * Z ^ (k - x.2)
theorem mono_map {R R' : Type*} [CommRing R] [CommRing R'] (f : R →+* R') (k : ℕ) (X Y Z : R)
    (x : Fin 3 × Fin k) : f (mono k X Y Z x) = mono k (f X) (f Y) (f Z) x := by
  obtain ⟨a, n⟩ := x
  fin_cases a <;> simp [mono]

section Independent
open Polynomial Finset
/-- The reductions (1 + z³, z, z²) satisfy no relation among the monomials without XYZ. -/
theorem reduced_independent (k : ℕ) (c : Fin 3 × Fin k → ℂ)
    (h : ∑ x, C (c x) * mono k (1 + X ^ 3 : ℂ[X]) X (X ^ 2) x = 0) : c = 0 := by
  have total : ∀ (n : ℕ), ∑ x, c x * (mono k (1 + X ^ 3 : ℂ[X]) X (X ^ 2) x).coeff n = 0 := by
    intro n
    have := congrArg (lcoeff ℂ n) h
    rw [map_sum, map_zero] at this
    rw [← this]
    exact sum_congr rfl fun x _ => by rw [lcoeff_apply, coeff_C_mul]
  have cube : (1 + X ^ 3 : ℂ[X]).natDegree = 3 := by
    rw [add_comm]; exact natDegree_X_pow_add_C (n := 3) (r := (1 : ℂ))
  have mon : (1 + X ^ 3 : ℂ[X]).Monic := by
    rw [add_comm]; simpa using monic_X_pow_add_C (1 : ℂ) (n := 3) (by norm_num)
  have deg : ∀ a b : ℕ, ((1 + X ^ 3 : ℂ[X]) ^ a * X ^ b).natDegree = 3 * a + b ∧
      ((1 + X ^ 3 : ℂ[X]) ^ a * X ^ b).coeff (3 * a + b) = 1 := by
    intro a b
    have m := (mon.pow a).mul (monic_X_pow (R := ℂ) b)
    have d : ((1 + X ^ 3 : ℂ[X]) ^ a * X ^ b).natDegree = 3 * a + b := by
      rw [(mon.pow a).natDegree_mul (monic_X_pow b), mon.natDegree_pow, cube, natDegree_X_pow]; ring
    exact ⟨d, by rw [← d]; exact m.coeff_natDegree⟩
  have high : ∀ a b n : ℕ, 3 * a + b < n → ((1 + X ^ 3 : ℂ[X]) ^ a * X ^ b).coeff n = 0 := by
    intro a b n hn; exact coeff_eq_zero_of_natDegree_lt (by rw [(deg a b).1]; exact hn)
  have lowc : ∀ a b n : ℕ, n < b → ((1 + X ^ 3 : ℂ[X]) ^ a * X ^ b).coeff n = 0 := by
    intro a b n hn; rw [coeff_mul_X_pow', ite_eq_right (by omega)]
  have low1 : ∀ a b : ℕ, ((1 + X ^ 3 : ℂ[X]) ^ a * X ^ b).coeff b = 1 := by
    intro a b; rw [coeff_mul_X_pow', ite_eq_left le_rfl, Nat.sub_self, coeff_zero_eq_eval_zero]; simp
  have form0 : ∀ n : Fin k, mono k (1 + X ^ 3 : ℂ[X]) X (X ^ 2) (0, n) =
      (1 + X ^ 3) ^ (n : ℕ) * X ^ (k - n) := fun n => rfl
  have form1 : ∀ n : Fin k, mono k (1 + X ^ 3 : ℂ[X]) X (X ^ 2) (1, n) =
      (1 + X ^ 3) ^ (k - n) * X ^ (2 * (n : ℕ)) := fun n => by
    change (1 + X ^ 3 : ℂ[X]) ^ (k - n) * (X ^ 2) ^ (n : ℕ) = _; rw [← pow_mul]
  have form2 : ∀ n : Fin k, mono k (1 + X ^ 3 : ℂ[X]) X (X ^ 2) (2, n) =
      (1 + X ^ 3) ^ 0 * X ^ (2 * k - n) := fun n => by
    change (X : ℂ[X]) ^ (n : ℕ) * (X ^ 2) ^ (k - n) = _
    rw [← pow_mul, ← _root_.pow_add, pow_zero, one_mul]; congr 1; omega
  let f0 : ℕ → Fin k → ℂ := fun n i => c (0, i) * ((1 + X ^ 3 : ℂ[X]) ^ (i : ℕ) * X ^ (k - i)).coeff n
  let f1 : ℕ → Fin k → ℂ := fun n i => c (1, i) * ((1 + X ^ 3 : ℂ[X]) ^ (k - i) * X ^ (2 * (i : ℕ))).coeff n
  let f2 : ℕ → Fin k → ℂ := fun n i => c (2, i) * ((1 + X ^ 3 : ℂ[X]) ^ 0 * X ^ (2 * k - i)).coeff n
  have split : ∀ n, ∑ i, f0 n i + ∑ i, f1 n i + ∑ i, f2 n i = 0 := by
    intro n
    have := total n
    rw [Fintype.sum_prod_type, Fin.sum_univ_three] at this
    simp only [form0, form1, form2] at this
    exact this
  have out0 : ∀ (n : ℕ) (i : Fin k), n < k - i ∨ 3 * i + (k - i) < n → f0 n i = 0 := by
    intro n i h
    rcases h with h | h
    · simp only [f0]; rw [lowc _ _ _ h, mul_zero]
    · simp only [f0]; rw [high _ _ _ h, mul_zero]
  have out1 : ∀ (n : ℕ) (i : Fin k), n < 2 * i ∨ 3 * (k - i) + 2 * i < n → f1 n i = 0 := by
    intro n i h
    rcases h with h | h
    · simp only [f1]; rw [lowc _ _ _ h, mul_zero]
    · simp only [f1]; rw [high _ _ _ h, mul_zero]
  have out2 : ∀ (n : ℕ) (i : Fin k), n < 2 * k - i ∨ 3 * 0 + (2 * k - i) < n → f2 n i = 0 := by
    intro n i h
    rcases h with h | h
    · simp only [f2]; rw [lowc _ _ _ h, mul_zero]
    · simp only [f2]; rw [high _ _ _ h, mul_zero]
  have off0 : ∀ (n : ℕ) (i : Fin k), c (0, i) = 0 → f0 n i = 0 := fun n i h => by
    simp only [f0]; rw [h, zero_mul]
  have off1 : ∀ (n : ℕ) (i : Fin k), c (1, i) = 0 → f1 n i = 0 := fun n i h => by
    simp only [f1]; rw [h, zero_mul]
  have off2 : ∀ (n : ℕ) (i : Fin k), c (2, i) = 0 → f2 n i = 0 := fun n i h => by
    simp only [f2]; rw [h, zero_mul]
  have one : ∀ (f : Fin k → ℂ) (i : Fin k), (∀ j : Fin k, (j : ℕ) ≠ i → f j = 0) → ∑ j, f j = f i := by
    intro f i h
    exact sum_eq_single i (fun j _ ne => h j fun q => ne (Fin.ext q)) fun q => absurd (mem_univ i) q
  have steps : ∀ s : ℕ, (∀ i : Fin k, (i : ℕ) = s → c (1, i) = 0) ∧
      (∀ i : Fin k, 1 ≤ s → (i : ℕ) + s = k → c (0, i) = 0) := by
    intro s
    induction s using Nat.strong_induction_on with
    | _ s ih =>
      have low0 : ∀ i : Fin k, 1 ≤ s → (i : ℕ) + s = k → c (0, i) = 0 := by
        intro i hs hi
        have e := split s
        have a0 := one (f0 s) i fun j ne => by
          have := j.2
          by_cases q : k - (j : ℕ) < s
          · exact off0 _ _ ((ih _ q).2 j (by omega) (by omega))
          · exact out0 _ _ (Or.inl (by omega))
        have a1 : ∑ j, f1 s j = 0 := sum_eq_zero fun j _ => by
          by_cases q : (j : ℕ) < s
          · exact off1 _ _ ((ih j q).1 j rfl)
          · exact out1 _ _ (Or.inl (by omega))
        have a2 : ∑ j, f2 s j = 0 := sum_eq_zero fun j _ => by
          have := j.2
          exact out2 _ _ (Or.inl (by omega))
        rw [a0, a1, a2, add_zero, add_zero] at e
        simp only [f0] at e
        rwa [show k - (i : ℕ) = s by omega, low1, mul_one] at e
      refine ⟨fun i hi => ?_, low0⟩
      have ik := i.2
      have e := split (3 * (k - i) + 2 * i)
      have a0 : ∑ j, f0 (3 * (k - i) + 2 * i) j = 0 := sum_eq_zero fun j _ => by
        have := j.2
        by_cases q : k - (j : ℕ) < s
        · exact off0 _ _ ((ih _ q).2 j (by omega) (by omega))
        · by_cases q2 : k - (j : ℕ) = s ∧ 1 ≤ s
          · exact off0 _ _ (low0 j q2.2 (by omega))
          · exact out0 _ _ (Or.inr (by omega))
      have a1 := one (f1 (3 * (k - i) + 2 * i)) i fun j ne => by
        have := j.2
        by_cases q : (j : ℕ) < s
        · exact off1 _ _ ((ih j q).1 j rfl)
        · exact out1 _ _ (Or.inr (by omega))
      have a2 : ∑ j, f2 (3 * (k - i) + 2 * i) j = 0 := sum_eq_zero fun j _ => by
        have := j.2
        exact out2 _ _ (Or.inr (by omega))
      rw [a0, a1, a2, zero_add, add_zero] at e
      simp only [f1] at e
      rwa [(deg _ _).2, mul_one] at e
  have z1 : ∀ i, c (1, i) = 0 := fun i => (steps i).1 i rfl
  have z0 : ∀ i : Fin k, 1 ≤ (i : ℕ) → c (0, i) = 0 := fun i hi => by
    have := i.2; exact (steps (k - i)).2 i (by omega) (by omega)
  have b1 : ∀ n, ∑ j, f1 n j = 0 := fun n => sum_eq_zero fun j _ => off1 _ _ (z1 j)
  have z2 : ∀ i, c (2, i) = 0 := by
    intro i
    have e := split (2 * k - i)
    have a0 : ∑ j, f0 (2 * k - i) j = 0 := sum_eq_zero fun j _ => by
      have := j.2; have := i.2
      by_cases q : 1 ≤ (j : ℕ)
      · exact off0 _ _ (z0 j q)
      · exact out0 _ _ (Or.inr (by omega))
    have a2 := one (f2 (2 * k - i)) i fun j ne => by
      have := j.2; have := i.2
      rcases lt_or_gt_of_ne ne with q | q
      · exact out2 _ _ (Or.inl (by omega))
      · exact out2 _ _ (Or.inr (by omega))
    rw [a0, b1, a2, zero_add, zero_add] at e
    simp only [f2] at e
    rwa [low1, mul_one] at e
  have z00 : ∀ i, c (0, i) = 0 := by
    intro i
    by_cases q : 1 ≤ (i : ℕ)
    · exact z0 i q
    · have e := split (k - i)
      have a0 := one (f0 (k - i)) i fun j ne => off0 _ _ (z0 j (by omega))
      have a2 : ∑ j, f2 (k - i) j = 0 := sum_eq_zero fun j _ => off2 _ _ (z2 j)
      rw [a0, b1, a2, add_zero, add_zero] at e
      simp only [f0] at e
      rwa [low1, mul_one] at e
  funext ⟨a, i⟩
  fin_cases a
  · exact z00 i
  · exact z1 i
  · exact z2 i
end Independent

/-- The three coordinates. -/
noncomputable def co (Q b : ℤ) (hQ : 0 < Q) (l : ℤ) : HahnSeries ℤ B := theta Q b 3 l hQ (by norm_num)
theorem co_level (Q b : ℤ) (hQ : 0 < Q) (l : ℤ) : Tw Q (b * 3) 3 (co Q b hQ l) (co Q b hQ l) :=
  theta_level _ _ _ _ _ _
theorem co_shift (Q b : ℤ) (hQ : 0 < Q) (l : ℤ) : Tw b 0 0 (co Q 0 hQ l) (co Q b hQ l) :=
  theta_shift _ _ _ _ _ _

theorem mono_level (Q b : ℤ) (hQ : 0 < Q) (k : ℕ) (x : Fin 3 × Fin k) :
    Tw Q (b * (3 * k : ℕ)) (3 * k : ℕ) (mono k (co Q b hQ 0) (co Q b hQ 1) (co Q b hQ 2) x)
      (mono k (co Q b hQ 0) (co Q b hQ 1) (co Q b hQ 2) x) := by
  have two : ∀ (i j : ℕ) (l l' : ℤ), i + j = k → Tw Q (b * (3 * k : ℕ)) (3 * k : ℕ)
      (co Q b hQ l ^ i * co Q b hQ l' ^ j) (co Q b hQ l ^ i * co Q b hQ l' ^ j) := by
    intro i j l l' h
    have := ((co_level Q b hQ l).pow i).mul ((co_level Q b hQ l').pow j)
    convert this using 1 <;> rw [← h] <;> push_cast <;> ring
  obtain ⟨a, n⟩ := x
  have := n.2
  fin_cases a
  · exact two _ _ 0 1 (by omega)
  · exact two _ _ 0 2 (by omega)
  · exact two _ _ 1 2 (by omega)
theorem mono_shift (Q b : ℤ) (hQ : 0 < Q) (k : ℕ) (x : Fin 3 × Fin k) :
    Tw b 0 0 (mono k (co Q 0 hQ 0) (co Q 0 hQ 1) (co Q 0 hQ 2) x)
      (mono k (co Q b hQ 0) (co Q b hQ 1) (co Q b hQ 2) x) := by
  have two : ∀ (i j : ℕ) (l l' : ℤ), Tw b 0 0
      (co Q 0 hQ l ^ i * co Q 0 hQ l' ^ j) (co Q b hQ l ^ i * co Q b hQ l' ^ j) := by
    intro i j l l'
    have := ((co_shift Q b hQ l).pow i).mul ((co_shift Q b hQ l').pow j)
    simpa using this
  obtain ⟨a, n⟩ := x
  fin_cases a
  · exact two _ _ 0 1
  · exact two _ _ 0 2
  · exact two _ _ 1 2

theorem tri_small : tri 0 = 0 ∧ tri 1 = 0 ∧ tri (-1) = 1 := by decide
/-- Without the substitution the coordinates reduce to 1 + z³, z and z². -/
theorem co_lead (Q : ℤ) (hQ : 0 < Q) :
    Has 0 (co Q 0 hQ 0) (Polynomial.toLaurent (1 + Polynomial.X ^ 3 : Polynomial ℂ)) ∧
    Has 0 (co Q 0 hQ 1) (Polynomial.toLaurent (Polynomial.X : Polynomial ℂ)) ∧
    Has 0 (co Q 0 hQ 2) (Polynomial.toLaurent (Polynomial.X ^ 2 : Polynomial ℂ)) := by
  refine ⟨?_, ?_, ?_⟩
  · have ex : ∀ p, 2 * expo Q 0 3 0 p = 3 * Q * (p * (p - 1)) := fun p => by
      unfold expo; linear_combination 3 * Q * two_tri p
    have sq : ∀ p : ℤ, 0 ≤ p * (p - 1) := fun p => by
      rcases le_or_gt p 0 with h | h
      · exact mul_nonneg_of_nonpos_of_nonpos h (by omega)
      · exact mul_nonneg h.le (by omega)
    have iff : ∀ p, expo Q 0 3 0 p = 0 ↔ p = 0 ∨ p = 1 := by
      intro p
      constructor
      · intro h
        have := ex p
        rw [h, mul_zero] at this
        rcases mul_eq_zero.mp this.symm with q | q
        · omega
        · rcases mul_eq_zero.mp q with q | q
          · exact Or.inl q
          · right; omega
      · rintro (rfl | rfl) <;> unfold expo <;> simp [tri_small.1, tri_small.2.1]
    constructor
    · intro e he
      ext i
      by_cases h : ∃ p, 0 + 3 * p = i
      · obtain ⟨p, rfl⟩ := h
        refine (val_theta_on Q 0 3 0 hQ _ e p).trans (ite_eq_right ?_)
        have := ex p
        have := mul_nonneg (mul_nonneg (by norm_num : (0 : ℤ) ≤ 3) hQ.le) (sq p)
        omega
      · push Not at h; exact val_theta_off Q 0 3 0 hQ _ e i h
    · ext i
      have r : (Polynomial.toLaurent (1 + Polynomial.X ^ 3 : Polynomial ℂ)).coeff i =
          (if i = 0 then 1 else 0) + if i = 3 then 1 else 0 := by
        rw [map_add, map_one, Polynomial.toLaurent_X_pow, ← LaurentPolynomial.T_zero]
        change ((LaurentPolynomial.T 0 : B).coeff + (LaurentPolynomial.T _ : B).coeff) i = _
        change (LaurentPolynomial.T 0 : B).coeff i + (LaurentPolynomial.T _ : B).coeff i = _
        rw [LaurentPolynomial.T, LaurentPolynomial.T, AddMonoidAlgebra.coeff_single,
          AddMonoidAlgebra.coeff_single, Finsupp.single_apply, Finsupp.single_apply]
        simp only [eq_comm]; rfl
      rw [r]
      by_cases h : ∃ p, 0 + 3 * p = i
      · obtain ⟨p, rfl⟩ := h
        refine (val_theta_on Q 0 3 0 hQ _ 0 p).trans ?_
        simp only [iff]
        by_cases p0 : p = 0
        · subst p0; simp
        · by_cases p1 : p = 1
          · subst p1; simp
          · rw [ite_eq_right (by tauto), ite_eq_right (by omega), ite_eq_right (by omega), add_zero]
      · push Not at h
        refine (val_theta_off Q 0 3 0 hQ _ 0 i h).trans ?_
        have := h 0; have := h 1
        rw [ite_eq_right (by omega), ite_eq_right (by omega), add_zero]
  · have := theta_lead Q 0 3 1 hQ (by norm_num) (by linarith) (by linarith)
    rw [zero_mul] at this
    rw [Polynomial.toLaurent_X]; exact this
  · have := theta_lead Q 0 3 2 hQ (by norm_num) (by linarith) (by linarith)
    rw [zero_mul] at this
    rw [Polynomial.toLaurent_X_pow]; exact this

theorem has_con {A : Type*} [CommRing A] [Algebra ℂ A] {m : ℤ} {c : K} (h : ∀ e < m, c.coeff e = 0) :
    Has m (con A c) (algebraMap ℂ A (c.coeff m)) := Has.push _ ⟨h, rfl⟩

/-- The monomials without XYZ satisfy no relation over the formal series. -/
theorem independent (Q : ℤ) (hQ : 0 < Q) (k : ℕ) (c : Fin 3 × Fin k → K)
    (h : ∑ x, con B (c x) * mono k (co Q 0 hQ 0) (co Q 0 hQ 1) (co Q 0 hQ 2) x = 0) : c = 0 := by
  by_contra hne
  obtain ⟨x₀, hx₀⟩ := Function.ne_iff.mp hne
  obtain ⟨m, low, x, _, hx⟩ := lowest Finset.univ c ⟨x₀, Finset.mem_univ _, hx₀⟩
  have lead : ∀ x, Has 0 (mono k (co Q 0 hQ 0) (co Q 0 hQ 1) (co Q 0 hQ 2) x)
      (Polynomial.toLaurent (mono k (1 + Polynomial.X ^ 3 : Polynomial ℂ) Polynomial.X (Polynomial.X ^ 2) x)) := by
    obtain ⟨h0, h1, h2⟩ := co_lead Q hQ
    rintro ⟨a, n⟩
    rw [mono_map]
    have two : ∀ {F G : HahnSeries ℤ B} {p q : B} (i j : ℕ), Has 0 F p → Has 0 G q →
        Has 0 (F ^ i * G ^ j) (p ^ i * q ^ j) := by
      intro F G p q i j hF hG
      have := (hF.pow i).mul (hG.pow j)
      simpa using this
    fin_cases a
    · exact two _ _ h0 h1
    · exact two _ _ h0 h2
    · exact two _ _ h1 h2
  have s := Has.sum Finset.univ fun x _ => (has_con (A := B) (low x (Finset.mem_univ x))).mul (lead x)
  rw [h] at s
  have e := s.2
  rw [coeff_zero] at e
  have e2 : Polynomial.toLaurent (∑ x, Polynomial.C ((c x).coeff m) *
      mono k (1 + Polynomial.X ^ 3 : Polynomial ℂ) Polynomial.X (Polynomial.X ^ 2) x) = 0 := by
    rw [map_sum, e]
    refine Finset.sum_congr rfl fun x _ => ?_
    rw [map_mul, Polynomial.toLaurent_C]; rfl
  have z := reduced_independent k (fun x => (c x).coeff m) (Polynomial.toLaurent_injective (by rw [e2, map_zero]))
  exact hx (congrFun z x)

/-- **Spanning.** Every series of level 3k is a combination of the monomials of degree k. -/
theorem spanning (Q : ℤ) (hQ : 0 < Q) (k : ℕ) (hk : 0 < k) (F : HahnSeries ℤ B)
    (hF : Tw Q 0 (3 * k : ℕ) F F) :
    ∃ c : Fin 3 × Fin k → K, F = ∑ x, con B (c x) * mono k (co Q 0 hQ 0) (co Q 0 hQ 1) (co Q 0 hQ 2) x := by
  let M := mono k (co Q 0 hQ 0) (co Q 0 hQ 1) (co Q 0 hQ 2)
  let Φ : HahnSeries ℤ B → (Fin (3 * k) → K) := fun F i => row F (i : ℕ)
  have Φsum : ∀ c : Fin 3 × Fin k → K, Φ (∑ x, con B (c x) * M x) = ∑ x, c x • Φ (M x) := by
    intro c; funext i
    rw [Finset.sum_apply]
    change row _ _ = _
    rw [row_sum]
    exact Finset.sum_congr rfl fun x _ => row_con _ _ _
  have lev : ∀ c : Fin 3 × Fin k → K, Tw Q 0 (3 * k : ℕ) (∑ x, con B (c x) * M x) (∑ x, con B (c x) * M x) := by
    intro c
    refine Tw.sum _ fun x _ => ?_
    have := (Tw.con Q (c x)).mul (mono_level Q 0 hQ k x)
    simpa using this
  have sub : ∀ {F G : HahnSeries ℤ B}, Tw Q 0 (3 * k : ℕ) F F → Tw Q 0 (3 * k : ℕ) G G → Φ F = Φ G → F = G := by
    intro F G hF hG e
    have hG' : Tw Q 0 (3 * k : ℕ) (con B (-1) * G) (con B (-1) * G) := by
      have := (Tw.con Q (-1)).mul hG
      rwa [zero_add, zero_add] at this
    have z := level_zero Q 0 (3 * k) (by omega) _ (hF.add hG') fun i => by
      rw [row_add, row_con]
      have := congrFun e i
      change row F _ = row G _ at this
      rw [this]; ring
    rw [map_neg, map_one] at z
    linear_combination z
  have ind : LinearIndependent K fun x => Φ (M x) := by
    rw [Fintype.linearIndependent_iff]
    intro c hc
    rw [← Φsum] at hc
    have := sub (lev c) (Tw.zero _ _ _) (hc.trans (by funext i; ext e; rfl))
    exact congrFun (independent Q hQ k c this)
  have top := ind.span_eq_top_of_card_eq_finrank' (by simp)
  have mem : Φ F ∈ Submodule.span K (Set.range fun x => Φ (M x)) := by rw [top]; trivial
  obtain ⟨c, hc⟩ := (Submodule.mem_span_range_iff_exists_fun K).mp mem
  refine ⟨c, sub hF (lev c) ?_⟩
  rw [Φsum, hc]

/-- The same statement after the substitution in z, with the same coefficients. -/
theorem carried (Q b : ℤ) (hQ : 0 < Q) (k : ℕ) (c : Fin 3 × Fin k → K) (F F' : HahnSeries ℤ B)
    (h : F = ∑ x, con B (c x) * mono k (co Q 0 hQ 0) (co Q 0 hQ 1) (co Q 0 hQ 2) x) (hF : Tw b 0 0 F F') :
    F' = ∑ x, con B (c x) * mono k (co Q b hQ 0) (co Q b hQ 1) (co Q b hQ 2) x := by
  refine hF.unique ?_
  rw [h]
  refine Tw.sum _ fun x _ => ?_
  have := (Tw.con b (c x)).mul (mono_shift Q b hQ k x)
  simpa using this

/-- **The cubic.** The three coordinates satisfy a cubic relation that expresses XYZ. -/
theorem cubic (Q b : ℤ) (hQ : 0 < Q) : ∃ c : Fin 3 × Fin 3 → K,
    co Q b hQ 0 * co Q b hQ 1 * co Q b hQ 2 =
      ∑ x, con B (c x) * mono 3 (co Q b hQ 0) (co Q b hQ 1) (co Q b hQ 2) x ∧
    co Q b hQ 1 * co Q b hQ 2 - (con B (c (0, 1)) * co Q b hQ 1 ^ 2 +
      2 * con B (c (0, 2)) * co Q b hQ 0 * co Q b hQ 1 + 3 * con B (c (1, 0)) * co Q b hQ 0 ^ 2 +
      2 * con B (c (1, 1)) * co Q b hQ 0 * co Q b hQ 2 + con B (c (1, 2)) * co Q b hQ 2 ^ 2) ≠ 0 := by
  have lev := ((co_level Q 0 hQ 0).mul (co_level Q 0 hQ 1)).mul (co_level Q 0 hQ 2)
  obtain ⟨c, hc⟩ := spanning Q hQ 3 (by norm_num) (co Q 0 hQ 0 * co Q 0 hQ 1 * co Q 0 hQ 2) (by
    convert lev using 1 <;> norm_num)
  have sh := ((co_shift Q b hQ 0).mul (co_shift Q b hQ 1)).mul (co_shift Q b hQ 2)
  refine ⟨c, carried Q b hQ 3 c _ _ hc (by simpa using sh), ?_⟩
  -- the partial derivative as a combination of monomials of degree two
  let a : Fin 3 × Fin 2 → K := fun x => match x with
    | (0, 0) => -c (0, 1)
    | (0, 1) => -(2 * c (0, 2))
    | (1, 0) => -(3 * c (1, 0))
    | (1, 1) => -(2 * c (1, 1))
    | (2, 0) => -c (1, 2)
    | (2, 1) => 1
  have form : ∀ b : ℤ, co Q b hQ 1 * co Q b hQ 2 - (con B (c (0, 1)) * co Q b hQ 1 ^ 2 +
      2 * con B (c (0, 2)) * co Q b hQ 0 * co Q b hQ 1 + 3 * con B (c (1, 0)) * co Q b hQ 0 ^ 2 +
      2 * con B (c (1, 1)) * co Q b hQ 0 * co Q b hQ 2 + con B (c (1, 2)) * co Q b hQ 2 ^ 2) =
      ∑ x, con B (a x) * mono 2 (co Q b hQ 0) (co Q b hQ 1) (co Q b hQ 2) x := by
    intro b
    rw [Fintype.sum_prod_type, Fin.sum_univ_three]
    simp only [Fin.sum_univ_two, a, mono, map_neg, map_mul, map_ofNat, map_one, Fin.val_zero, Fin.val_one]
    norm_num
    ring
  rw [form b]
  intro z
  have t : Tw b 0 0 (∑ x, con B (a x) * mono 2 (co Q 0 hQ 0) (co Q 0 hQ 1) (co Q 0 hQ 2) x) 0 := by
    rw [← z]
    refine Tw.sum _ fun x _ => ?_
    have := (Tw.con b (a x)).mul (mono_shift Q b hQ 2 x)
    simpa using this
  have z0 := t.unique' (Tw.zero _ _ _)
  have := congrFun (independent Q hQ 2 a z0) (2, 1)
  exact one_ne_zero this

/-- Every theta series of level 3k is a form of degree k in the coordinates, and the coefficients do
not depend on the substitution. -/
theorem theta_form (Q b : ℤ) (hQ : 0 < Q) (k : ℕ) (hk : 0 < k) (l : ℤ) : ∃ c : Fin 3 × Fin k → K,
    theta Q b (3 * k : ℕ) l hQ (by exact_mod_cast (by omega : 0 < 3 * k)) =
      ∑ x, con B (c x) * mono k (co Q b hQ 0) (co Q b hQ 1) (co Q b hQ 2) x := by
  have lev := theta_level Q 0 (3 * k : ℕ) l hQ (by exact_mod_cast (by omega : 0 < 3 * k))
  rw [zero_mul] at lev
  obtain ⟨c, hc⟩ := spanning Q hQ k hk _ lev
  exact ⟨c, carried Q b hQ k c _ _ hc (theta_shift _ _ _ _ _ _)⟩
end NagataFull

namespace NagataFull

/-! ## Taylor order at a point of the plane -/

/-- The polynomial written in coordinates centered at P. -/
noncomputable def shift {R : Type*} [CommRing R] (P : Fin 2 → R) (f : MvPolynomial (Fin 2) R) :
    MvPolynomial (Fin 2) R := MvPolynomial.eval₂ MvPolynomial.C (fun i => MvPolynomial.C (P i) + MvPolynomial.X i) f
/-- The polynomial vanishes to order at least m at P. -/
def OrderGE {R : Type*} [CommRing R] (m : ℕ) (P : Fin 2 → R) (f : MvPolynomial (Fin 2) R) : Prop :=
  ∀ s : Fin 2 →₀ ℕ, s 0 + s 1 < m → (shift P f).coeff s = 0

end NagataFull

namespace NagataFull
open HahnSeries

/-! ## Two nilpotent directions -/

/-- Power series in ξ and η. -/
abbrev A := PowerSeries (PowerSeries ℂ)
/-- No terms of total order below m. -/
def J (m : ℕ) (a : A) : Prop := ∀ α β, α + β < m → PowerSeries.coeff α (PowerSeries.coeff β a) = 0
theorem J.add {m : ℕ} {a b : A} (h : J m a) (h' : J m b) : J m (a + b) := fun α β q => by
  rw [map_add, map_add, h _ _ q, h' _ _ q, add_zero]
theorem J.zero (m : ℕ) : J m 0 := fun α β _ => by rw [map_zero, map_zero]
theorem J.mul {m n : ℕ} {a b : A} (h : J m a) (h' : J n b) : J (m + n) (a * b) := by
  intro α β q
  rw [PowerSeries.coeff_mul, map_sum]
  refine Finset.sum_eq_zero fun x hx => ?_
  rw [PowerSeries.coeff_mul]
  refine Finset.sum_eq_zero fun y hy => ?_
  have hx := Finset.HasAntidiagonal.mem_antidiagonal.mp hx
  have hy := Finset.HasAntidiagonal.mem_antidiagonal.mp hy
  by_cases c : y.1 + x.1 < m
  · rw [h _ _ c, zero_mul]
  · rw [h' y.2 x.2 (by omega), mul_zero]
/-- The same condition for every coefficient of a series in t. -/
def JH (m : ℕ) (x : HahnSeries ℤ A) : Prop := ∀ e, J m (x.coeff e)
theorem JH.mul {m n : ℕ} {x y : HahnSeries ℤ A} (h : JH m x) (h' : JH n y) : JH (m + n) (x * y) := by
  intro e
  rw [conv]
  exact finsum_induction (J (m + n)) (J.zero _) (fun _ _ => J.add) fun b => (h _).mul (h' _)
theorem JH.any (x : HahnSeries ℤ A) : JH 0 x := fun _ _ _ q => absurd q (Nat.not_lt_zero _)
theorem JH.mono {m n : ℕ} {x : HahnSeries ℤ A} (h : JH n x) (le : m ≤ n) : JH m x :=
  fun e α β q => h e α β (q.trans_le le)
theorem JH.left {m : ℕ} {y : HahnSeries ℤ A} (x : HahnSeries ℤ A) (h : JH m y) : JH m (x * y) := by
  have := (JH.any x).mul h; rwa [zero_add] at this
theorem JH.sum {ι : Type*} (s : Finset ι) {m : ℕ} {x : ι → HahnSeries ℤ A} (h : ∀ i ∈ s, JH m (x i)) :
    JH m (∑ i ∈ s, x i) := by
  classical
  induction s using Finset.induction_on with
  | empty => exact fun _ => J.zero m
  | insert i s hi ih =>
    rw [Finset.sum_insert hi]
    exact fun e => (h i (Finset.mem_insert_self _ _) e).add (ih (fun j hj => h j (Finset.mem_insert_of_mem hj)) e)
theorem JH.pow {m : ℕ} {x : HahnSeries ℤ A} (h : JH m x) (k : ℕ) : JH (m * k) (x ^ k) := by
  induction k with
  | zero => exact JH.any _
  | succ k ih => rw [pow_succ, Nat.mul_succ]; exact ih.mul h

/-- The value at ξ = η = 0. -/
noncomputable def eps : A →+* ℂ := (PowerSeries.constantCoeff (R := ℂ)).comp (PowerSeries.constantCoeff (R := PowerSeries ℂ))
theorem eps_alg (c : ℂ) : eps (algebraMap ℂ A c) = c := by
  simp [eps, PowerSeries.algebraMap_apply]
theorem eps_coeff (a : A) : PowerSeries.coeff 0 (PowerSeries.coeff 0 a) = eps a := by
  simp [eps]
theorem unit_iff (a : A) : IsUnit a ↔ eps a ≠ 0 := by
  rw [PowerSeries.isUnit_iff_constantCoeff, PowerSeries.isUnit_iff_constantCoeff, isUnit_iff_ne_zero]; rfl

/-- A series minus its value at ξ = η = 0 has order at least one. -/
theorem near_reduction (x : HahnSeries ℤ A) : JH 1 (x - con A (push eps x)) := by
  intro e α β q
  obtain ⟨rfl, rfl⟩ : α = 0 ∧ β = 0 := by omega
  have : (x - con A (push eps x)).coeff e = x.coeff e - algebraMap ℂ A (eps (x.coeff e)) := by
    rw [coeff_sub]; rfl
  rw [eps_coeff, this, map_sub, eps_alg, sub_self]

/-- Values near the reduced point through the shifted polynomial. -/
theorem eval_shift (p : Fin 2 → HahnSeries ℤ A) (f : MvPolynomial (Fin 2) K) :
    MvPolynomial.eval₂ (con A) p f = MvPolynomial.eval₂ (con A) (fun i => p i - con A (push eps (p i)))
      (shift (fun i => push eps (p i)) f) := by
  set P : Fin 2 → K := fun i => push eps (p i) with hP
  set d : Fin 2 → HahnSeries ℤ A := fun i => p i - con A (P i) with hd
  have := MvPolynomial.eval₂_comp_left (MvPolynomial.eval₂Hom (con A) d) MvPolynomial.C
    (fun i => MvPolynomial.C (P i) + MvPolynomial.X i) f
  rw [MvPolynomial.coe_eval₂Hom] at this
  unfold shift
  rw [this]
  have h1 : (MvPolynomial.eval₂Hom (con A) d).comp MvPolynomial.C = con A := by ext1 c; simp
  have h2 : MvPolynomial.eval₂ (con A) d ∘ (fun i => MvPolynomial.C (P i) + MvPolynomial.X i) = p := by
    funext i
    simp only [Function.comp, MvPolynomial.eval₂_add, MvPolynomial.eval₂_C, MvPolynomial.eval₂_X, d]
    ring
  rw [h1, h2]

/-- A polynomial that vanishes to order m at the reduced point takes values of order m nearby. -/
theorem order_eval (m : ℕ) (p : Fin 2 → HahnSeries ℤ A) (f : MvPolynomial (Fin 2) K)
    (h : OrderGE m (fun i => push eps (p i)) f) : JH m (MvPolynomial.eval₂ (con A) p f) := by
  rw [eval_shift, MvPolynomial.eval₂_eq']
  refine JH.sum _ fun s _ => ?_
  by_cases q : s 0 + s 1 < m
  · rw [h s q, map_zero, zero_mul]; exact fun _ => J.zero m
  · rw [Fin.prod_univ_two]
    have := ((near_reduction (p 0)).pow (s 0)).mul ((near_reduction (p 1)).pow (s 1))
    exact (this.mono (by omega)).left _

/-! ## Small changes of the first coordinate -/

/-- Multiplication by a high power of t pushes every nonconstant term up. -/
theorem eventually_small (p : Polynomial (HahnSeries ℤ A)) (w : HahnSeries ℤ A) (L : ℤ) :
    ∀ᶠ N : ℕ in Filter.atTop, ∀ e < L, (p.eval (single (N : ℤ) 1 * w) - p.eval 0).coeff e = 0 := by
  induction p using Polynomial.induction_on' with
  | add p q hp hq =>
    filter_upwards [hp, hq] with N h1 h2 e he
    have : (p + q).eval (single (N : ℤ) 1 * w) - (p + q).eval 0 =
        (p.eval (single (N : ℤ) 1 * w) - p.eval 0) + (q.eval (single (N : ℤ) 1 * w) - q.eval 0) := by
      rw [Polynomial.eval_add, Polynomial.eval_add]; ring
    rw [this, coeff_add, h1 e he, h2 e he, add_zero]
  | monomial n a =>
    rcases Nat.eq_zero_or_pos n with rfl | n0
    · refine Filter.Eventually.of_forall fun N e _ => ?_
      simp
    · obtain ⟨R, hR⟩ := bounded (a * w ^ n)
      filter_upwards [Filter.eventually_ge_atTop (L - R).toNat] with N hN e he
      have N1 : (N : ℤ) ≤ n * N := by
        have : (1 : ℤ) ≤ n := by exact_mod_cast n0
        nlinarith [Int.natCast_nonneg N]
      have : (Polynomial.monomial n a).eval (single (N : ℤ) 1 * w) - (Polynomial.monomial n a).eval 0 =
          single ((n : ℤ) * N) 1 * (a * w ^ n) := by
        rw [Polynomial.eval_monomial, Polynomial.eval_monomial, zero_pow n0.ne', mul_zero, sub_zero,
          mul_pow, single_pow, one_pow, nsmul_eq_mul]; ring
      rw [this, coeff_single_mul, one_mul]
      exact hR _ (by omega)

/-! ## Evaluation at a positive node -/

/-- The unit x + ξ. -/
noncomputable def node (x : ℂ) : A := PowerSeries.C (PowerSeries.C x + PowerSeries.X)
/-- The unit 1 + η. -/
noncomputable def normal : A := 1 + PowerSeries.X
theorem eps_node (x : ℂ) : eps (node x) = x := by simp [eps, node]
/-- Substitute x + ξ for z. -/
noncomputable def ev (x : ℂ) (hx : x ≠ 0) : B →+* A :=
  LaurentPolynomial.eval₂ (algebraMap ℂ A) ((unit_iff (node x)).mpr (by rw [eps_node]; exact hx)).unit
theorem ev_poly (x : ℂ) (hx : x ≠ 0) (p : Polynomial ℂ) :
    ev x hx (Polynomial.toLaurent p) = p.eval₂ (algebraMap ℂ A) (node x) := by
  unfold ev; rw [LaurentPolynomial.eval₂_toLaurent]; rfl
theorem ev_T (x : ℂ) (hx : x ≠ 0) (l : ℕ) : ev x hx (LaurentPolynomial.T l) = node x ^ l := by
  rw [← Polynomial.toLaurent_X_pow, ev_poly]; simp
theorem ev_alg (x : ℂ) (hx : x ≠ 0) : (ev x hx).comp (algebraMap ℂ B) = algebraMap ℂ A := by
  ext1 c
  change ev x hx (LaurentPolynomial.C c) = _
  unfold ev; rw [LaurentPolynomial.eval₂_C]
theorem push_con (x : ℂ) (hx : x ≠ 0) : (push (ev x hx)).comp (con B) = con A := by
  refine RingHom.ext fun c => ?_
  ext1; funext e
  exact RingHom.congr_fun (ev_alg x hx) (c.coeff e)

/-- A nonzero series becomes a unit at all but finitely many nodes. -/
theorem unit_at (F : HahnSeries ℤ B) (hF : F ≠ 0) : ∃ q : Polynomial ℂ, q ≠ 0 ∧
    ∀ (x : ℂ) (hx : x ≠ 0), q.eval x ≠ 0 → IsUnit (push (ev x hx) F) := by
  have l0 : F.coeff F.order ≠ 0 := by rw [← leadingCoeff_eq]; exact leadingCoeff_ne_zero.mpr hF
  obtain ⟨n, q, hq⟩ := LaurentPolynomial.exists_T_pow (F.coeff F.order)
  have tn : ∀ n : ℤ, (LaurentPolynomial.T n : B) * LaurentPolynomial.T (-n) = 1 := fun n => by
    rw [← LaurentPolynomial.T_add, add_neg_cancel, LaurentPolynomial.T_zero]
  refine ⟨q, ?_, fun x hx ne => ?_⟩
  · rintro rfl
    rw [map_zero] at hq
    refine l0 ?_
    have := congrArg (· * LaurentPolynomial.T (-(n : ℤ))) hq
    simp only [zero_mul, mul_assoc, tn, mul_one] at this
    exact this.symm
  · have c0 : eps (ev x hx (F.coeff F.order)) ≠ 0 := by
      intro z
      have e := congrArg (fun p => eps (ev x hx p)) hq
      simp only [map_mul, z, zero_mul, ev_poly] at e
      rw [Polynomial.hom_eval₂, eps_node] at e
      have id : eps.comp (algebraMap ℂ A) = RingHom.id ℂ := RingHom.ext eps_alg
      rw [id] at e
      exact ne e
    have co : (push (ev x hx) F).coeff F.order = ev x hx (F.coeff F.order) := rfl
    have nz : (push (ev x hx) F).coeff F.order ≠ 0 := by
      rw [co]; intro z; rw [z, map_zero] at c0; exact c0 rfl
    have ne0 : push (ev x hx) F ≠ 0 := by intro z; rw [z] at nz; exact nz rfl
    have or : (push (ev x hx) F).order = F.order := by
      refine le_antisymm (order_le_of_coeff_ne_zero nz) ?_
      by_contra lt
      push Not at lt
      have : (push (ev x hx) F).coeff (push (ev x hx) F).order = 0 := by
        rw [push_coeff, coeff_eq_zero_of_lt_order lt, map_zero]
      rw [← leadingCoeff_eq] at this
      exact leadingCoeff_ne_zero.mpr ne0 this
    rw [isUnit_iff, leadingCoeff_eq, or, co, unit_iff]
    exact c0

/-- Distinct positive nodes avoiding the roots of two polynomials. -/
theorem nodes (r : ℕ) (q q' : Polynomial ℂ) (hq : q ≠ 0) (hq' : q' ≠ 0) : ∃ x : Fin r → ℝ,
    Function.Injective x ∧ (∀ i, 0 < x i) ∧ ∀ i, q.eval (x i : ℂ) ≠ 0 ∧ q'.eval (x i : ℂ) ≠ 0 := by
  have fin : {x : ℝ | (q * q').eval (x : ℂ) = 0}.Finite := by
    refine Set.Finite.preimage Complex.ofReal_injective.injOn (s := {z : ℂ | (q * q').eval z = 0}) ?_
    exact (q * q').roots.toFinset.finite_toSet.subset fun z hz => by
      simpa [hq, hq'] using hz
  have inf := (Set.Ioi_infinite (0 : ℝ)).sdiff fin
  let e := inf.natEmbedding
  refine ⟨fun i => e i, fun i j h => Fin.ext (e.injective (Subtype.ext h)), fun i => (e i).2.1, fun i => ?_⟩
  have h : ¬ (q * q').eval ((e i : ℝ) : ℂ) = 0 := (e i).2.2
  rw [Polynomial.eval_mul] at h
  exact ⟨left_ne_zero_of_mul h, right_ne_zero_of_mul h⟩

/-- The Taylor coefficients of a monomial at the point (x, 1). -/
theorem taylor_monomial (c x : ℂ) (l j α β : ℕ) :
    PowerSeries.coeff α (PowerSeries.coeff β (algebraMap ℂ A c * (normal ^ j * node x ^ l))) =
      c * (l.choose α * x ^ (l - α)) * j.choose β := by
  have h1 : PowerSeries.coeff β (normal ^ j) = (j.choose β : PowerSeries ℂ) := by
    have : normal = ((1 + Polynomial.X : Polynomial (PowerSeries ℂ)) : PowerSeries (PowerSeries ℂ)) := by
      simp [normal]
    rw [this, ← Polynomial.coe_pow, Polynomial.coeff_coe, Polynomial.coeff_one_add_X_pow]
  have h2 : PowerSeries.coeff α ((PowerSeries.C x + PowerSeries.X) ^ l) = x ^ (l - α) * (l.choose α : ℂ) := by
    have : (PowerSeries.C x + PowerSeries.X : PowerSeries ℂ) =
        ((Polynomial.X + Polynomial.C x : Polynomial ℂ) : PowerSeries ℂ) := by simp [add_comm]
    rw [this, ← Polynomial.coe_pow, Polynomial.coeff_coe, Polynomial.coeff_X_add_C_pow]
  have h3 : algebraMap ℂ A c = PowerSeries.C (PowerSeries.C c) := by
    rw [PowerSeries.algebraMap_apply]; rfl
  rw [h3, PowerSeries.coeff_C_mul, node, ← map_pow, PowerSeries.coeff_mul_C, h1, PowerSeries.coeff_C_mul]
  have h4 : (j.choose β : PowerSeries ℂ) = PowerSeries.C (j.choose β : ℂ) := by simp
  rw [h4, PowerSeries.coeff_C_mul, h2]; ring

/-! ## The forms attached to the diagram -/

theorem mono_scale {R : Type*} [CommRing R] (k : ℕ) (X Y Z : R) (x : Fin 3 × Fin k) :
    mono k (Z * X) (Z * Y) Z x = Z ^ k * mono k X Y 1 x := by
  obtain ⟨a, n⟩ := x
  have := n.2
  have e : Z ^ k = Z ^ (n : ℕ) * Z ^ (k - n) := by rw [← _root_.pow_add]; congr 1; omega
  fin_cases a <;> simp only [mono, mul_pow, one_pow, mul_one, e] <;> ring

open MvPolynomial in
theorem mono_degree (k : ℕ) (x : Fin 3 × Fin k) :
    (mono k (X 0 : MvPolynomial (Fin 2) K) (X 1) 1 x).totalDegree ≤ k := by
  obtain ⟨a, n⟩ := x
  have := n.2
  have p : ∀ (i : Fin 2) (j : ℕ), ((X i : MvPolynomial (Fin 2) K) ^ j).totalDegree ≤ j := fun i j => by
    rw [totalDegree_X_pow]
  fin_cases a
  · exact (totalDegree_mul _ _).trans ((Nat.add_le_add (p _ _) (p _ _)).trans (by simp only; omega))
  · change ((X 0 : MvPolynomial (Fin 2) K) ^ (k - n) * 1 ^ (n : ℕ)).totalDegree ≤ k
    rw [one_pow, mul_one]; exact (p _ _).trans (by omega)
  · change ((X 1 : MvPolynomial (Fin 2) K) ^ (n : ℕ) * 1 ^ (k - n)).totalDegree ≤ k
    rw [one_pow, mul_one]; exact (p _ _).trans (by omega)

/-- A form of degree k in three coordinates, with its affine polynomial. -/
structure Form (k : ℕ) where
  f : MvPolynomial (Fin 3) K
  a : MvPolynomial (Fin 2) K
  deg : a.totalDegree ≤ k
  scale : ∀ X Y Z Z' : HahnSeries ℤ A, Z * Z' = 1 →
    MvPolynomial.eval₂ (con A) ![X, Y, Z] f = Z ^ k * MvPolynomial.eval₂ (con A) ![X * Z', Y * Z'] a

open MvPolynomial in
/-- The form with given coefficients at the monomials without XYZ. -/
noncomputable def formOf (k : ℕ) (c : Fin 3 × Fin k → K) : Form k where
  f := ∑ x, C (c x) * mono k (X 0) (X 1) (X 2) x
  a := ∑ x, C (c x) * mono k (X 0) (X 1) 1 x
  deg := by
    refine totalDegree_finsetSum_le fun x _ => (totalDegree_mul _ _).trans ?_
    rw [totalDegree_C, zero_add]; exact mono_degree k x
  scale := by
    intro X Y Z Z' h
    have h1 : ∀ x, eval₂ (con A) ![X, Y, Z] (mono k (MvPolynomial.X 0) (MvPolynomial.X 1) (MvPolynomial.X 2) x) =
        mono k X Y Z x := fun x => by
      have := mono_map (R := MvPolynomial (Fin 3) K) (eval₂Hom (con A) ![X, Y, Z]) k (MvPolynomial.X 0) (MvPolynomial.X 1) (MvPolynomial.X 2) x
      simpa using this
    have h2 : ∀ x, eval₂ (con A) ![X * Z', Y * Z'] (mono k (MvPolynomial.X 0) (MvPolynomial.X 1) 1 x) =
        mono k (X * Z') (Y * Z') 1 x := fun x => by
      have := mono_map (R := MvPolynomial (Fin 2) K) (eval₂Hom (con A) ![X * Z', Y * Z']) k (MvPolynomial.X 0) (MvPolynomial.X 1) 1 x
      simpa using this
    rw [eval₂_sum, eval₂_sum, Finset.mul_sum]
    refine Finset.sum_congr rfl fun x _ => ?_
    rw [eval₂_mul, eval₂_mul, eval₂_C, eval₂_C, h1, h2]
    have s := mono_scale k (X * Z') (Y * Z') Z x
    rw [show Z * (X * Z') = X by linear_combination X * h, show Z * (Y * Z') = Y by linear_combination Y * h] at s
    rw [s]; ring
theorem formOf_eval {R : Type*} [CommRing R] (κ : K →+* R) (k : ℕ) (c : Fin 3 × Fin k → K) (X Y Z : R) :
    MvPolynomial.eval₂ κ ![X, Y, Z] (formOf k c).f = ∑ x, κ (c x) * mono k X Y Z x := by
  change MvPolynomial.eval₂ κ ![X, Y, Z] (∑ x, _) = _
  rw [MvPolynomial.eval₂_sum]
  refine Finset.sum_congr rfl fun x _ => ?_
  rw [MvPolynomial.eval₂_mul, MvPolynomial.eval₂_C]
  have := mono_map (R := MvPolynomial (Fin 3) K) (MvPolynomial.eval₂Hom κ ![X, Y, Z]) k (MvPolynomial.X 0) (MvPolynomial.X 1) (MvPolynomial.X 2) x
  simp only [MvPolynomial.coe_eval₂Hom, MvPolynomial.eval₂_X] at this
  rw [this]; rfl

/-- For each point of the diagram there is a form whose restriction starts with z to the l. -/
theorem row_form (d M q : ℕ) (hd : 1 ≤ d) (Q b : ℤ) (hQ : 0 < Q)
    (eQ : Q = 6 * q * d) (eb : b = 1 - 2 * d * (M - 3 * q)) (e : ℕ × ℕ) (he : e ∈ diagram d M q) :
    ∃ F : Form (d - 3 * e.2), Has (b * e.1)
      (MvPolynomial.eval₂ (con B) ![co Q b hQ 0, co Q b hQ 1, co Q b hQ 2] F.f) (LaurentPolynomial.T e.1) := by
  obtain ⟨l, j⟩ := e
  obtain ⟨h1, h2⟩ := Finset.mem_filter.mp he
  have hj := Finset.mem_range.mp (Finset.mem_product.mp h1).2
  simp only at h2 hj ⊢
  by_cases k0 : d = 3 * j
  · rw [ite_eq_left k0] at h2
    refine ⟨⟨1, 1, by rw [MvPolynomial.totalDegree_one]; exact Nat.zero_le _, fun X Y Z Z' _ => ?_⟩, ?_⟩
    · rw [show d - 3 * j = 0 by omega, MvPolynomial.eval₂_one, MvPolynomial.eval₂_one]; simp
    · rw [MvPolynomial.eval₂_one, h2]
      simpa using Has.one (A := B)
  · rw [ite_eq_right k0] at h2
    obtain ⟨k, hk⟩ : ∃ k, d - 3 * j = k := ⟨_, rfl⟩
    rw [hk] at h2 ⊢
    have kpos : 0 < k := by omega
    have kd : k ≤ d := by omega
    obtain ⟨c, hc⟩ := theta_form Q b hQ k kpos l
    refine ⟨formOf k c, ?_⟩
    rw [formOf_eval, ← hc]
    have g1 : (M : ℤ) * k ≤ q * l + 3 * q * k := by exact_mod_cast h2.1
    have g2 : (q : ℤ) * l + 1 ≤ M * k := by exact_mod_cast h2.2
    have d0 : (0 : ℤ) < d := by exact_mod_cast hd
    have k1 : (0 : ℤ) < k := by exact_mod_cast kpos
    have k2 : (k : ℤ) ≤ d := by exact_mod_cast kd
    have u : Q * l + b * (3 * k : ℕ) = 6 * d * (q * l + 3 * q * k - M * k) + 3 * k := by
      rw [eQ, eb]; push_cast; ring
    have n1 : 0 ≤ (d : ℤ) * (q * l + 3 * q * k - M * k) := mul_nonneg d0.le (by linarith)
    have n2 : (d : ℤ) * (q * l + 1 - M * k) ≤ 0 := mul_nonpos_of_nonneg_of_nonpos d0.le (by linarith)
    refine theta_lead Q b (3 * k : ℕ) l hQ _ ?_ ?_
    · rw [u]; nlinarith
    · rw [u, eQ]; push_cast; nlinarith
end NagataFull

namespace NagataFull
open MvPolynomial

/-! ## From one configuration to very general points -/

theorem shift_map {R R' : Type*} [CommRing R] [CommRing R'] (φ : R →+* R') (P : Fin 2 → R)
    (f : MvPolynomial (Fin 2) R) : map φ (shift P f) = shift (fun i => φ (P i)) (map φ f) := by
  unfold shift
  induction f using MvPolynomial.induction_on with
  | C a => simp
  | add p q hp hq => simp only [eval₂_add, map_add, hp, hq]
  | mul_X p i hp => simp only [eval₂_mul, eval₂_X, map_mul, map_add, map_C, map_X, hp]

/-- Exponents with both entries at most d and total at most d. -/
noncomputable def expos (d : ℕ) : Finset (Fin 2 →₀ ℕ) :=
  (((Finset.range (d + 1)) ×ˢ Finset.range (d + 1)).image fun x =>
    Finsupp.single 0 x.1 + Finsupp.single 1 x.2).filter fun s => s 0 + s 1 ≤ d
theorem mem_expos (d : ℕ) (s : Fin 2 →₀ ℕ) : s ∈ expos d ↔ s 0 + s 1 ≤ d := by
  unfold expos
  rw [Finset.mem_filter]
  refine ⟨And.right, fun h => ⟨Finset.mem_image.mpr ⟨(s 0, s 1), ?_, ?_⟩, h⟩⟩
  · rw [Finset.mem_product, Finset.mem_range, Finset.mem_range]; constructor <;> simp only <;> omega
  · ext i; fin_cases i <;> simp
theorem degree_two (s : Fin 2 →₀ ℕ) : (s.sum fun _ e => e) = s 0 + s 1 := by
  rw [Finsupp.sum_fintype _ _ (fun _ => rfl), Fin.sum_univ_two]
theorem poly_expos {R : Type*} [CommRing R] (d : ℕ) (f : MvPolynomial (Fin 2) R) (h : f.totalDegree ≤ d) :
    f = ∑ s : expos d, monomial (s : Fin 2 →₀ ℕ) (f.coeff s) := by
  rw [Finset.sum_coe_sort (expos d) fun s => monomial s (f.coeff s)]
  conv_lhs => rw [f.as_sum]
  refine Finset.sum_subset (fun s hs => ?_) fun s _ hs => ?_
  · have := le_totalDegree hs
    rw [degree_two] at this
    exact (mem_expos _ _).mpr (this.trans h)
  · rw [notMem_support_iff.mp hs, monomial_zero]

/-- If a matrix over a field acts injectively, some square selection of its rows is invertible. -/
theorem select_rows {Ω : Type*} [Field Ω] {I T : Type*} [Fintype I] [Fintype T] [DecidableEq T] [DecidableEq I]
    (M : Matrix I T Ω) (h : Function.Injective M.mulVec) : ∃ f : T → I, (M.submatrix f id).det ≠ 0 := by
  obtain ⟨g, hg⟩ := M.mulVecLin.exists_leftInverse_of_injective (LinearMap.ker_eq_bot.mpr h)
  set N := LinearMap.toMatrix' g with hN
  have NM : N * M = 1 := by
    have := congrArg LinearMap.toMatrix' hg
    rw [LinearMap.toMatrix'_comp, LinearMap.toMatrix'_id] at this
    rw [hN]; convert this using 2; exact (Matrix.toMatrix'_mulVecLin M).symm
  by_contra hne
  push Not at hne
  have e : (N * M).det = ∑ f : T → I, (∏ i, N i (f i)) * (M.submatrix f id).det := by
    have rows : N * M = fun i => ∑ k, N i k • M k := by
      funext i; funext j; rw [Matrix.mul_apply, Finset.sum_apply]; rfl
    change Matrix.detRowAlternating (N * M) = _
    rw [rows]
    have := (Matrix.detRowAlternating (R := Ω) (n := T)).toMultilinearMap.map_sum fun i k => N i k • M k
    refine this.trans (Finset.sum_congr rfl fun f _ => ?_)
    exact (Matrix.detRowAlternating (R := Ω) (n := T)).toMultilinearMap.map_smul_univ
      (fun i => N i (f i)) fun i => M (f i)
  rw [NM, Matrix.det_one, Finset.sum_eq_zero fun f _ => by rw [hne f, mul_zero]] at e
  exact one_ne_zero e

/-- The matrix of all Taylor conditions at the points P. -/
noncomputable def conditions {R : Type*} [CommRing R] {r : ℕ} (d : ℕ) (m : Fin r → ℕ) (P : Fin r → Fin 2 → R) :
    Matrix (Fin r × expos (∑ i, m i)) (expos d) R := fun x t =>
  if (x.2 : Fin 2 →₀ ℕ) 0 + (x.2 : Fin 2 →₀ ℕ) 1 < m x.1 then
    (shift (P x.1) (monomial (t : Fin 2 →₀ ℕ) 1)).coeff x.2 else 0

theorem conditions_map {R R' : Type*} [CommRing R] [CommRing R'] (φ : R →+* R') {r : ℕ} (d : ℕ)
    (m : Fin r → ℕ) (P : Fin r → Fin 2 → R) :
    (conditions d m P).map φ = conditions d m fun i j => φ (P i j) := by
  ext x t
  rw [Matrix.map_apply]
  unfold conditions
  split_ifs
  · rw [← coeff_map, shift_map, map_monomial, map_one]
  · exact map_zero φ

theorem conditions_apply {R : Type*} [CommRing R] {r : ℕ} (d : ℕ) (m : Fin r → ℕ) (P : Fin r → Fin 2 → R)
    (c : expos d → R) (x : Fin r × expos (∑ i, m i)) : (conditions d m P).mulVec c x =
      if (x.2 : Fin 2 →₀ ℕ) 0 + (x.2 : Fin 2 →₀ ℕ) 1 < m x.1 then
        (shift (P x.1) (∑ s : expos d, monomial (s : Fin 2 →₀ ℕ) (c s))).coeff x.2 else 0 := by
  rw [Matrix.mulVec, dotProduct]
  unfold conditions
  split_ifs
  · have lin : shift (P x.1) (∑ s : expos d, monomial (s : Fin 2 →₀ ℕ) (c s)) =
        ∑ s : expos d, C (c s) * shift (P x.1) (monomial (s : Fin 2 →₀ ℕ) 1) := by
      unfold shift
      rw [eval₂_sum]
      refine Finset.sum_congr rfl fun s _ => ?_
      rw [show monomial (s : Fin 2 →₀ ℕ) (c s) = C (c s) * monomial (s : Fin 2 →₀ ℕ) 1 by
        rw [C_mul_monomial, mul_one], eval₂_mul, eval₂_C]
    rw [lin, coeff_sum]
    refine Finset.sum_congr rfl fun s _ => ?_
    rw [coeff_C_mul, mul_comm]
  · simp

theorem order_iff {R : Type*} [CommRing R] {r : ℕ} (d : ℕ) (m : Fin r → ℕ) (P : Fin r → Fin 2 → R)
    (c : expos d → R) : (conditions d m P).mulVec c = 0 ↔
      ∀ i, OrderGE (m i) (P i) (∑ s : expos d, monomial (s : Fin 2 →₀ ℕ) (c s)) := by
  constructor
  · intro h i s hs
    have le : m i ≤ ∑ i, m i := Finset.single_le_sum (fun _ _ => Nat.zero_le _) (Finset.mem_univ i)
    have := congrFun h (i, ⟨s, (mem_expos _ _).mpr (by omega)⟩)
    rw [conditions_apply, ite_eq_left hs] at this
    exact this
  · intro h; funext x
    rw [conditions_apply]
    split_ifs with q
    · exact h _ _ q
    · rfl

/-- **One good configuration is enough.** If the Taylor conditions are independent at one
configuration over some larger field, they are independent wherever one fixed polynomial in the
coordinates of the points does not vanish. -/
theorem generic {Ω : Type*} [Field Ω] [Algebra ℂ Ω] {r : ℕ} (d : ℕ) (m : Fin r → ℕ) (P : Fin r → Fin 2 → Ω)
    (h : ∀ f : MvPolynomial (Fin 2) Ω, f.totalDegree ≤ d → (∀ i, OrderGE (m i) (P i) f) → f = 0) :
    ∃ F : MvPolynomial (Fin r × Fin 2) ℂ, F ≠ 0 ∧ ∀ p : Fin r × Fin 2 → ℂ, eval p F ≠ 0 →
      ∀ f : MvPolynomial (Fin 2) ℂ, f.totalDegree ≤ d → (∀ i, OrderGE (m i) (fun j => p (i, j)) f) → f = 0 := by
  classical
  have coeffs : ∀ {R : Type _} [CommRing R] (c : expos d → R), (∑ s : expos d, monomial (s : Fin 2 →₀ ℕ) (c s)) = 0 →
      c = 0 := by
    intro R _ c hc
    funext t
    have := congrArg (fun p => p.coeff (t : Fin 2 →₀ ℕ)) hc
    rw [coeff_sum, AddMonoidAlgebra.coeff_zero, Finset.sum_eq_single t] at this
    · rwa [coeff_monomial, ite_eq_left rfl] at this
    · intro s _ hs; rw [coeff_monomial, ite_eq_right (fun q => hs (Subtype.ext q.symm))]
    · intro q; exact absurd (Finset.mem_univ t) q
  have degs : ∀ c : expos d → Ω, (∑ s : expos d, monomial (s : Fin 2 →₀ ℕ) (c s)).totalDegree ≤ d := by
    intro c
    refine totalDegree_finsetSum_le fun s _ => (totalDegree_monomial_le _ _).trans ?_
    exact (degree_two (s : Fin 2 →₀ ℕ)).le.trans ((mem_expos _ _).mp s.2)
  have inj : Function.Injective (conditions d m P).mulVec := by
    intro c c' e
    have z : (conditions d m P).mulVec (c - c') = 0 := by rw [Matrix.mulVec_sub, e, sub_self]
    exact sub_eq_zero.mp (coeffs _ (h _ (degs _) ((order_iff d m P _).mp z)))
  obtain ⟨f, hf⟩ := select_rows _ inj
  let U : Matrix (Fin r × expos (∑ i, m i)) (expos d) (MvPolynomial (Fin r × Fin 2) ℂ) :=
    conditions d m fun i j => X (i, j)
  refine ⟨(U.submatrix f id).det, ?_, fun p hp g hg ho => ?_⟩
  · intro z
    refine hf ?_
    have := congrArg (aeval fun x : Fin r × Fin 2 => P x.1 x.2) z
    rw [map_zero, AlgHom.map_det] at this
    rw [← this]
    congr 1
    have e := conditions_map ((aeval fun x : Fin r × Fin 2 => P x.1 x.2 : MvPolynomial (Fin r × Fin 2) ℂ →ₐ[ℂ] Ω) :
      MvPolynomial (Fin r × Fin 2) ℂ →+* Ω) d m fun i j => X (i, j)
    simp only [RingHom.coe_coe, aeval_X] at e
    rw [← e]; rfl
  · have e := conditions_map (eval p) d m fun i j => X (i, j)
    simp only [eval_X] at e
    have det : ((conditions d m fun i j => p (i, j)).submatrix f id).det ≠ 0 := by
      rw [← e]
      have := RingHom.map_det (eval p) (U.submatrix f id)
      rw [this] at hp
      exact hp
    have z : (conditions d m fun i j => p (i, j)).mulVec (fun s => g.coeff s) = 0 := by
      rw [order_iff]
      intro i; rw [← poly_expos d g hg]; exact ho i
    have z2 : ((conditions d m fun i j => p (i, j)).submatrix f id).mulVec (fun s => g.coeff s) = 0 := by
      funext t; exact congrFun z (f t)
    have c0 := Matrix.eq_zero_of_mulVec_eq_zero det z2
    rw [poly_expos d g hg]
    exact Finset.sum_eq_zero fun s _ => by rw [congrFun c0 s]; exact monomial_zero

/-- Points that avoid countably many hypersurfaces are dense. -/
theorem very_general {ι : Type*} [Finite ι] (𝓕 : Set (MvPolynomial ι ℂ)) (hc : 𝓕.Countable) (h0 : 0 ∉ 𝓕) :
    Dense {p : ι → ℂ | ∀ F ∈ 𝓕, eval p F ≠ 0} := by
  have : Fintype ι := Fintype.ofFinite ι
  have e : {p : ι → ℂ | ∀ F ∈ 𝓕, eval p F ≠ 0} = ⋂ F ∈ 𝓕, {p | eval p F ≠ 0} := by
    ext p; simp
  rw [e]
  refine dense_biInter_of_isOpen (fun F _ => ?_) hc fun F hF => ?_
  · exact isOpen_ne_fun (MvPolynomial.continuous_eval F) continuous_const
  · rw [dense_iff_inter_open]
    intro V hV ⟨p, hp⟩
    by_contra hne
    rw [Set.not_nonempty_iff_eq_empty] at hne
    obtain ⟨ε, ε0, hε⟩ := Metric.isOpen_iff.mp hV p hp
    have inf : ∀ i, (Metric.ball (p i) ε).Infinite := fun i => by
      intro fin
      exact (Metric.isOpen_ball.measure_pos MeasureTheory.volume ⟨p i, Metric.mem_ball_self ε0⟩).ne'
        (fin.measure_zero _)
    have : F = 0 := by
      refine MvPolynomial.funext_set (fun i => Metric.ball (p i) ε) inf fun q hq => ?_
      rw [map_zero]
      by_contra ne
      have : q ∈ V := hε (by
        rw [Metric.mem_ball, dist_pi_lt_iff ε0]
        intro i; exact hq i (Set.mem_univ i))
      have : q ∈ V ∩ {p | eval p F ≠ 0} := ⟨this, ne⟩
      rw [hne] at this; exact this
    exact h0 (this ▸ hF)
end NagataFull

namespace NagataFull
open HahnSeries

/-! ## The number of points in the diagram -/

theorem rows_total (d : ℕ) : 2 * ∑ j ∈ Finset.range (d / 3 + 1), (if d = 3 * j then 1 else 3 * (d - 3 * j)) =
    (d + 1) * (d + 2) := by
  induction d using Nat.strong_induction_on with
  | _ d ih =>
    rcases Nat.lt_or_ge d 3 with h | h
    · interval_cases d <;> decide
    · obtain ⟨e, rfl⟩ : ∃ e, d = e + 3 := ⟨d - 3, by omega⟩
      have := ih e (by omega)
      rw [show (e + 3) / 3 + 1 = (e / 3 + 1) + 1 by omega, Finset.sum_range_succ']
      have same : ∀ j, (if e + 3 = 3 * (j + 1) then 1 else 3 * (e + 3 - 3 * (j + 1))) =
          if e = 3 * j then 1 else 3 * (e - 3 * j) := by
        intro j; split_ifs <;> omega
      rw [Finset.sum_congr rfl fun j _ => same j, mul_add, this, ite_eq_right (by omega)]
      simp only [mul_zero, Nat.sub_zero]; ring

theorem expos_card (d : ℕ) : 2 * (expos d).card ≤ (d + 1) * (d + 2) := by
  have le : (expos d).card ≤ ((Finset.range (d + 1)).sigma fun a => Finset.range (d + 1 - a)).card := by
    refine Finset.card_le_card_of_injOn (fun s => (⟨s 0, s 1⟩ : Σ _ : ℕ, ℕ)) (fun s hs => ?_) fun s _ t _ h => ?_
    · have := (mem_expos d s).mp hs
      refine Finset.mem_coe.mpr (Finset.mem_sigma.mpr ⟨Finset.mem_range.mpr ?_, Finset.mem_range.mpr ?_⟩) <;>
        dsimp only <;> omega
    · have h0 : s 0 = t 0 := congrArg Sigma.fst h
      have h1 : s 1 = t 1 := congrArg (fun z : Σ _ : ℕ, ℕ => z.2) h
      ext i; fin_cases i
      · exact h0
      · exact h1
  have sum : ∀ n : ℕ, 2 * ∑ a ∈ Finset.range n, (n - a) = n * (n + 1) := by
    intro n
    induction n with
    | zero => rfl
    | succ n ih =>
      rw [Finset.sum_range_succ']
      simp only [Nat.add_sub_add_right, Nat.sub_zero]
      rw [mul_add, ih]; ring
  rw [Finset.card_sigma] at le
  simp only [Finset.card_range] at le
  have := sum (d + 1)
  calc 2 * (expos d).card ≤ 2 * ∑ a ∈ Finset.range (d + 1), (d + 1 - a) := Nat.mul_le_mul_left 2 le
    _ = _ := this

theorem diagram_card (d M q : ℕ) (hq : 1 ≤ q) (h3 : 3 * q ≤ M) : (expos d).card ≤ (diagram d M q).card := by
  have maps : ∀ x ∈ diagram d M q, x.2 ∈ Finset.range (d / 3 + 1) := fun x hx =>
    (Finset.mem_product.mp (Finset.mem_filter.mp hx).1).2
  have rows : ∀ j ∈ Finset.range (d / 3 + 1), (if d = 3 * j then 1 else 3 * (d - 3 * j)) ≤
      ((diagram d M q).filter fun x => x.2 = j).card := by
    intro j hj
    have hj' := Finset.mem_range.mp hj
    split_ifs with k0
    · refine Finset.card_pos.mpr ⟨(0, j), Finset.mem_filter.mpr ⟨Finset.mem_filter.mpr ⟨?_, ?_⟩, rfl⟩⟩
      · exact Finset.mem_product.mpr ⟨Finset.mem_range.mpr (Nat.succ_pos _), hj⟩
      · rw [ite_eq_left k0]
    · obtain ⟨k, hk⟩ : ∃ k, d - 3 * j = k := ⟨_, rfl⟩
      rw [hk]
      set C := (M * k + q - 1) / q with hC
      have c1 : M * k + q - 1 < q * C + q := by
        have := Nat.lt_div_mul_add (a := M * k + q - 1) hq
        rw [← hC, mul_comm C q] at this; exact this
      have c2 : q * C ≤ M * k + q - 1 := Nat.mul_div_le _ _
      have c3 : 3 * k ≤ C := by
        rw [hC, Nat.le_div_iff_mul_le hq]
        have : 3 * q * k ≤ M * k := Nat.mul_le_mul_right k h3
        have e : 3 * k * q = 3 * q * k := by ring
        omega
      have kd : M * k ≤ M * d := Nat.mul_le_mul_left M (by omega)
      have inj := Finset.card_le_card_of_injOn (s := Finset.range (3 * k))
        (t := (diagram d M q).filter fun x => x.2 = j) (fun t => (C - 3 * k + t, j)) (fun t ht => ?_)
        fun t _ t' _ h => by have := congrArg Prod.fst h; dsimp only at this; omega
      · rwa [Finset.card_range] at inj
      · have ht := Finset.mem_range.mp (Finset.mem_coe.mp ht)
        obtain ⟨y, hy⟩ : ∃ y, C = 3 * k + y := ⟨C - 3 * k, by omega⟩
        have e1 : C - 3 * k + t = y + t := by omega
        have e2 : q * C = 3 * q * k + q * y := by rw [hy]; ring
        have e3 : q * (y + t) = q * y + q * t := by ring
        have e4 : q * t + q ≤ 3 * q * k := by
          have := Nat.mul_le_mul_left q (show t + 1 ≤ 3 * k by omega)
          calc q * t + q = q * (t + 1) := by ring
            _ ≤ q * (3 * k) := this
            _ = _ := by ring
        have up : q * (y + t) < M * k := by omega
        refine Finset.mem_coe.mpr (Finset.mem_filter.mpr ⟨Finset.mem_filter.mpr ⟨?_, ?_⟩, rfl⟩)
        · refine Finset.mem_product.mpr ⟨Finset.mem_range.mpr ?_, hj⟩
          change C - 3 * k + t < _
          rw [e1]
          have : y + t ≤ q * (y + t) := Nat.le_mul_of_pos_left _ hq
          omega
        · rw [ite_eq_right k0]
          change M * (d - 3 * j) ≤ q * (C - 3 * k + t) + 3 * q * (d - 3 * j) ∧ q * (C - 3 * k + t) < M * (d - 3 * j)
          rw [hk, e1]
          constructor <;> omega
  have tot := Finset.card_eq_sum_card_fiberwise maps
  have := rows_total d
  have := expos_card d
  have := Finset.sum_le_sum rows
  omega

/-! ## Values near the curve -/

/-- A form restricted to the line through a point in the first direction. -/
noncomputable def line (f : MvPolynomial (Fin 3) K) (U0 U1 U2 : HahnSeries ℤ A) : Polynomial (HahnSeries ℤ A) :=
  MvPolynomial.eval₂ (Polynomial.C.comp (con A)) ![Polynomial.C U0 + Polynomial.X, Polynomial.C U1, Polynomial.C U2] f
theorem line_eval (f : MvPolynomial (Fin 3) K) (U0 U1 U2 s : HahnSeries ℤ A) :
    (line f U0 U1 U2).eval s = MvPolynomial.eval₂ (con A) ![U0 + s, U1, U2] f := by
  unfold line
  rw [← Polynomial.coe_evalRingHom, MvPolynomial.eval₂_comp_left]
  congr 1
  · ext1 c; simp
  · funext i; fin_cases i <;> simp

/-- Moving the first coordinate by a high power of t keeps the leading term of a form. -/
theorem near_row (f : MvPolynomial (Fin 3) K) (U0 U1 U2 w : HahnSeries ℤ A) (m : ℤ) (a : A)
    (h : Has m (MvPolynomial.eval₂ (con A) ![U0, U1, U2] f) a) : ∀ᶠ N : ℕ in Filter.atTop,
      Has m (MvPolynomial.eval₂ (con A) ![U0 + single (N : ℤ) 1 * w, U1, U2] f) a := by
  filter_upwards [eventually_small (line f U0 U1 U2) w (m + 1)] with N hN
  rw [line_eval, line_eval, add_zero] at hN
  have e : ∀ e ≤ m, (MvPolynomial.eval₂ (con A) ![U0 + single (N : ℤ) 1 * w, U1, U2] f).coeff e =
      (MvPolynomial.eval₂ (con A) ![U0, U1, U2] f).coeff e := fun e he => by
    have := hN e (by omega)
    rw [coeff_sub] at this; exact sub_eq_zero.mp this
  exact ⟨fun x hx => by rw [e x hx.le]; exact h.1 x hx, by rw [e m le_rfl]; exact h.2⟩

/-- The value of the cubic just off the curve. -/
theorem near_cubic (c : Fin 3 × Fin 3 → K) (U0 U1 U2 D' : HahnSeries ℤ A)
    (h : U0 * U1 * U2 = ∑ x, con A (c x) * mono 3 U0 U1 U2 x)
    (hD : (U1 * U2 - (con A (c (0, 1)) * U1 ^ 2 + 2 * con A (c (0, 2)) * U0 * U1 + 3 * con A (c (1, 0)) * U0 ^ 2 +
      2 * con A (c (1, 1)) * U0 * U2 + con A (c (1, 2)) * U2 ^ 2)) * D' = 1) :
    ∀ᶠ N : ℕ in Filter.atTop,
      Has N ((U0 + single (N : ℤ) 1 * (single 0 normal * D')) * U1 * U2 -
        ∑ x, con A (c x) * mono 3 (U0 + single (N : ℤ) 1 * (single 0 normal * D')) U1 U2 x) normal := by
  set w : HahnSeries ℤ A := single 0 normal * D' with hw
  let R : HahnSeries ℤ A := -(con A (c (0, 2)) * U1 + 3 * con A (c (1, 0)) * U0 + con A (c (1, 1)) * U2)
  let p : Polynomial (HahnSeries ℤ A) := Polynomial.X * Polynomial.C (w * R) -
    Polynomial.X ^ 2 * Polynomial.C (con A (c (1, 0)) * w)
  filter_upwards [eventually_small p w 1] with N hN
  set s : HahnSeries ℤ A := single (N : ℤ) 1 * w with hs
  have pe : p.eval s - p.eval 0 = s * (w * R) - s ^ 2 * (con A (c (1, 0)) * w) := by simp [p]
  rw [pe] at hN
  have expand : ∀ Y0 : HahnSeries ℤ A, ∑ x, con A (c x) * mono 3 Y0 U1 U2 x =
      con A (c (0, 0)) * U1 ^ 3 + con A (c (0, 1)) * (Y0 * U1 ^ 2) + con A (c (0, 2)) * (Y0 ^ 2 * U1) +
      (con A (c (1, 0)) * Y0 ^ 3 + con A (c (1, 1)) * (Y0 ^ 2 * U2) + con A (c (1, 2)) * (Y0 * U2 ^ 2)) +
      (con A (c (2, 0)) * U2 ^ 3 + con A (c (2, 1)) * (U1 * U2 ^ 2) + con A (c (2, 2)) * (U1 ^ 2 * U2)) := by
    intro Y0
    rw [Fintype.sum_prod_type, Fin.sum_univ_three]
    simp [Fin.sum_univ_three, mono]
  have val : (U0 + s) * U1 * U2 - ∑ x, con A (c x) * mono 3 (U0 + s) U1 U2 x =
      single (N : ℤ) 1 * (single 0 normal + (s * (w * R) - s ^ 2 * (con A (c (1, 0)) * w))) := by
    rw [expand] at h ⊢
    have wD : w * (U1 * U2 - (con A (c (0, 1)) * U1 ^ 2 + 2 * con A (c (0, 2)) * U0 * U1 +
        3 * con A (c (1, 0)) * U0 ^ 2 + 2 * con A (c (1, 1)) * U0 * U2 + con A (c (1, 2)) * U2 ^ 2)) =
        single 0 normal := by rw [hw]; linear_combination single 0 normal * hD
    simp only [R]
    rw [← wD]
    have hs' : single (N : ℤ) 1 * w = s := rfl
    linear_combination h + (s * (con A (c (0, 2)) * U1 + 3 * con A (c (1, 0)) * U0 + con A (c (1, 1)) * U2) +
      s ^ 2 * con A (c (1, 0)) - (U1 * U2 - (con A (c (0, 1)) * U1 ^ 2 + 2 * con A (c (0, 2)) * U0 * U1 +
        3 * con A (c (1, 0)) * U0 ^ 2 + 2 * con A (c (1, 1)) * U0 * U2 + con A (c (1, 2)) * U2 ^ 2))) * hs'
  rw [val]
  have lead : Has 0 (single 0 normal + (s * (w * R) - s ^ 2 * (con A (c (1, 0)) * w))) (normal + 0) :=
    (has_single 0 normal).add ⟨fun e he => hN e (by omega), hN 0 (by omega)⟩
  have := (has_single (N : ℤ) (1 : A)).mul lead
  rwa [add_zero, add_zero, one_mul] at this

open MvPolynomial in
/-- The cubic as a form. -/
noncomputable def cubicForm (c : Fin 3 × Fin 3 → K) : Form 3 where
  f := X 0 * X 1 * X 2 - (formOf 3 c).f
  a := X 0 * X 1 - (formOf 3 c).a
  deg := by
    refine (totalDegree_sub _ _).trans (max_le ?_ (formOf 3 c).deg)
    refine (totalDegree_mul _ _).trans ?_
    rw [totalDegree_X, totalDegree_X]; norm_num
  scale := by
    intro X Y Z Z' h
    rw [eval₂_sub, eval₂_sub, mul_sub, (formOf 3 c).scale X Y Z Z' h]
    simp only [eval₂_mul, eval₂_X, Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val]
    linear_combination (-(X * Y * Z) * (Z * Z' + 1)) * h
theorem cubicForm_eval (c : Fin 3 × Fin 3 → K) (X Y Z : HahnSeries ℤ A) :
    MvPolynomial.eval₂ (con A) ![X, Y, Z] (cubicForm c).f = X * Y * Z - ∑ x, con A (c x) * mono 3 X Y Z x := by
  change MvPolynomial.eval₂ (con A) ![X, Y, Z] (_ - _) = _
  rw [MvPolynomial.eval₂_sub, formOf_eval]
  simp

/-- **The degeneration.** For any slope M/q there are points near the cubic over the formal series and
one polynomial for each dot of the diagram. After scaling, the value at the point with node x i starts
with the monomial of that dot. -/
theorem stage (r d M q : ℕ) (hd : 1 ≤ d) (hq : 1 ≤ q) : ∃ (x : Fin r → ℝ) (p : Fin r → Fin 2 → HahnSeries ℤ A)
    (u : Fin r → HahnSeries ℤ A) (g : diagram d M q → MvPolynomial (Fin 2) K) (τ : diagram d M q → ℤ),
    Function.Injective x ∧ (∀ i, 0 < x i) ∧ (∀ e, (g e).totalDegree ≤ d) ∧
    ∀ i e, Has (τ e) (u i * MvPolynomial.eval₂ (con A) (p i) (g e)) (normal ^ e.1.2 * node (x i) ^ e.1.1) := by
  classical
  set E := diagram d M q with hE
  obtain ⟨Q, eQ⟩ : ∃ Q : ℤ, Q = 6 * q * d := ⟨_, rfl⟩
  obtain ⟨b, eb⟩ : ∃ b : ℤ, b = 1 - 2 * d * (M - 3 * q) := ⟨_, rfl⟩
  have d0 : (0 : ℤ) < d := by exact_mod_cast hd
  have q0 : (0 : ℤ) < q := by exact_mod_cast hq
  have hQ : 0 < Q := by rw [eQ]; positivity
  have forms := fun e : E => row_form d M q hd Q b hQ eQ eb e.1 e.2
  choose F hF using forms
  obtain ⟨c, hc, hD⟩ := cubic Q b hQ
  have h2 : co Q b hQ 2 ≠ 0 := by
    intro z
    have := (co_lead Q hQ).2.2.2
    have s := (co_shift Q b hQ 2)
    rw [z] at s
    rw [s.unique' (Tw.zero _ _ _), coeff_zero] at this
    have := Polynomial.toLaurent_injective (this.symm.trans (map_zero _).symm)
    exact pow_ne_zero 2 Polynomial.X_ne_zero this
  obtain ⟨q1, q10, u1⟩ := unit_at _ h2
  obtain ⟨q2, q20, u2⟩ := unit_at _ hD
  obtain ⟨x, inj, pos, avoid⟩ := nodes r q1 q2 q10 q20
  have x0 : ∀ i, (x i : ℂ) ≠ 0 := fun i => Complex.ofReal_ne_zero.mpr (pos i).ne'
  let U : Fin r → ℤ → HahnSeries ℤ A := fun i l => push (ev (x i) (x0 i)) (co Q b hQ l)
  have inv2 : ∀ i, ∃ Z', U i 2 * Z' = 1 := fun i => (u1 _ (x0 i) (avoid i).1).exists_right_inv
  choose Z' hZ using inv2
  have invD : ∀ i, ∃ D', (U i 1 * U i 2 - (con A (c (0, 1)) * U i 1 ^ 2 + 2 * con A (c (0, 2)) * U i 0 * U i 1 +
      3 * con A (c (1, 0)) * U i 0 ^ 2 + 2 * con A (c (1, 1)) * U i 0 * U i 2 + con A (c (1, 2)) * U i 2 ^ 2)) * D' = 1 := by
    intro i
    obtain ⟨D', hD'⟩ := (u2 _ (x0 i) (avoid i).2).exists_right_inv
    refine ⟨D', ?_⟩
    have pc : ∀ y, push (ev (x i) (x0 i)) (con B y) = con A y := RingHom.congr_fun (push_con (x i) (x0 i))
    simpa only [map_sub, map_add, map_mul, map_pow, map_ofNat, pc] using hD'
  choose D' hD' using invD
  have curve : ∀ i, U i 0 * U i 1 * U i 2 = ∑ x, con A (c x) * mono 3 (U i 0) (U i 1) (U i 2) x := by
    intro i
    have pc : ∀ y, push (ev (x i) (x0 i)) (con B y) = con A y := RingHom.congr_fun (push_con (x i) (x0 i))
    have := congrArg (push (ev (x i) (x0 i))) hc
    simpa only [map_sum, map_mul, mono_map, pc] using this
  have rowlead : ∀ i (e : E), Has (b * e.1.1) (MvPolynomial.eval₂ (con A) ![U i 0, U i 1, U i 2] (F e).f)
      (node (x i) ^ e.1.1) := by
    intro i e
    have := (hF e).push (ev (x i) (x0 i))
    rw [ev_T, MvPolynomial.eval₂_comp_left, push_con] at this
    convert this using 2
    funext j; fin_cases j <;> rfl
  let w : Fin r → HahnSeries ℤ A := fun i => single 0 normal * D' i
  obtain ⟨N, hN⟩ : ∃ N : ℕ, ∀ i, (∀ e : E, Has (b * e.1.1)
      (MvPolynomial.eval₂ (con A) ![U i 0 + single (N : ℤ) 1 * w i, U i 1, U i 2] (F e).f) (node (x i) ^ e.1.1)) ∧
      Has N (MvPolynomial.eval₂ (con A) ![U i 0 + single (N : ℤ) 1 * w i, U i 1, U i 2] (cubicForm c).f) normal := by
    refine Filter.Eventually.exists (f := Filter.atTop) ?_
    rw [Filter.eventually_all]
    intro i
    refine Filter.Eventually.and (Filter.eventually_all.mpr fun e => near_row _ _ _ _ _ _ _ (rowlead i e)) ?_
    simp only [cubicForm_eval]
    exact near_cubic c _ _ _ _ (curve i) (hD' i)
  let p : Fin r → Fin 2 → HahnSeries ℤ A := fun i =>
    ![(U i 0 + single (N : ℤ) 1 * w i) * Z' i, U i 1 * Z' i]
  let g : E → MvPolynomial (Fin 2) K := fun e => (cubicForm c).a ^ e.1.2 * (F e).a
  have row3 : ∀ e : E, 3 * e.1.2 ≤ d := fun e => by
    have := Finset.mem_range.mp (Finset.mem_product.mp (Finset.mem_filter.mp e.2).1).2
    omega
  have gdeg : ∀ e, (g e).totalDegree ≤ d := by
    intro e
    refine (MvPolynomial.totalDegree_mul _ _).trans ?_
    have a1 := (MvPolynomial.totalDegree_pow (cubicForm c).a e.1.2).trans (Nat.mul_le_mul_left _ (cubicForm c).deg)
    have a2 := (F e).deg
    have := row3 e
    omega
  have value : ∀ i (e : E), U i 2 ^ d * MvPolynomial.eval₂ (con A) (p i) (g e) =
      MvPolynomial.eval₂ (con A) ![U i 0 + single (N : ℤ) 1 * w i, U i 1, U i 2] (cubicForm c).f ^ e.1.2 *
      MvPolynomial.eval₂ (con A) ![U i 0 + single (N : ℤ) 1 * w i, U i 1, U i 2] (F e).f := by
    intro i e
    rw [(cubicForm c).scale _ _ _ _ (hZ i), (F e).scale _ _ _ _ (hZ i), MvPolynomial.eval₂_mul, MvPolynomial.eval₂_pow]
    have : U i 2 ^ d = (U i 2 ^ 3) ^ e.1.2 * U i 2 ^ (d - 3 * e.1.2) := by
      rw [← pow_mul, ← _root_.pow_add]; congr 1; have := row3 e; omega
    rw [this, mul_pow]; ring
  have glead : ∀ i (e : E), Has (e.1.2 * N + b * e.1.1) (U i 2 ^ d * MvPolynomial.eval₂ (con A) (p i) (g e))
      (normal ^ e.1.2 * node (x i) ^ e.1.1) := by
    intro i e; rw [value]; exact ((hN i).2.pow _).mul ((hN i).1 e)
  exact ⟨x, p, fun i => U i 2 ^ d, g, _, inj, pos, gdeg, glead⟩

/-- **The injective half of the rank criterion.** If every column count is at most the number of
remaining conditions, there are points at which only the zero polynomial has the requested orders. -/
theorem injective_points (r d M q : ℕ) (hd : 1 ≤ d) (hq : 1 ≤ q) (h3 : 3 * q ≤ M) (m : Fin r → ℕ)
    (test : ∀ a, (tall (diagram d M q) a).card ≤ demand m a) :
    ∃ P : Fin r → Fin 2 → K, ∀ f : MvPolynomial (Fin 2) K, f.totalDegree ≤ d →
      (∀ i, OrderGE (m i) (P i) f) → f = 0 := by
  classical
  obtain ⟨x, p, u, g, τ, inj, pos, gdeg, glead⟩ := stage r d M q hd hq
  -- a combination with the requested orders has zero coefficients
  have key : ∀ k : (diagram d M q) → K, (∀ i, JH (m i) (MvPolynomial.eval₂ (con A) (p i) (∑ e, MvPolynomial.C (k e) * g e))) →
      k = 0 := by
    intro k hk
    by_contra ne
    obtain ⟨e0, he0⟩ := Function.ne_iff.mp ne
    have mv : ∀ (e : (diagram d M q)) (y : ℤ), (single (τ e) (1 : ℂ) * k e).coeff y = (k e).coeff (y - τ e) := fun e y => by
      rw [coeff_single_mul, one_mul]
    obtain ⟨μ, low, e1, _, he1⟩ := lowest Finset.univ (fun e => single (τ e) (1 : ℂ) * k e) ⟨e0, Finset.mem_univ _,
      mul_ne_zero (single_ne_zero one_ne_zero) he0⟩
    have klead : ∀ e, Has (μ - τ e) (con A (k e)) (algebraMap ℂ A ((k e).coeff (μ - τ e))) := fun e =>
      has_con fun y hy => by
        have := low e (Finset.mem_univ e) (y + τ e) (by linarith)
        rwa [mv, add_sub_cancel_right] at this
    let c0 : ℕ × ℕ → ℂ := fun e => if q : e ∈ (diagram d M q) then (k ⟨e, q⟩).coeff (μ - τ ⟨e, q⟩) else 0
    have c0e : ∀ e : (diagram d M q), c0 e.1 = (k e).coeff (μ - τ e) := fun e => dite_eq_left e.2
    have zero := limit_rank (diagram d M q) x inj pos m test c0 (by
      intro i α β hab
      have orders : ∀ e : (diagram d M q), μ - τ e + τ e = μ := fun e => by ring
      have s : Has μ (∑ e, con A (k e) * (u i * MvPolynomial.eval₂ (con A) (p i) (g e)))
          (∑ e : (diagram d M q), algebraMap ℂ A ((k e).coeff (μ - τ e)) * (normal ^ e.1.2 * node (x i) ^ e.1.1)) :=
        Has.sum Finset.univ fun e _ => by
          have := (klead e).mul (glead i e); rwa [orders] at this
      have total : ∑ e, con A (k e) * (u i * MvPolynomial.eval₂ (con A) (p i) (g e)) =
          u i * MvPolynomial.eval₂ (con A) (p i) (∑ e, MvPolynomial.C (k e) * g e) := by
        rw [MvPolynomial.eval₂_sum, Finset.mul_sum]
        refine Finset.sum_congr rfl fun e _ => ?_
        have : MvPolynomial.eval₂ (con A) (p i) (MvPolynomial.C (k e) * g e) =
            con A (k e) * MvPolynomial.eval₂ (con A) (p i) (g e) := by
          rw [MvPolynomial.eval₂_mul, MvPolynomial.eval₂_C]
        rw [this]; ring
      have z := (hk i).left (u i) μ α β hab
      rw [← total, s.2, map_sum, map_sum] at z
      rw [← Finset.sum_coe_sort (diagram d M q) fun e => c0 e * (e.1.choose α * (x i : ℂ) ^ (e.1 - α)) * e.2.choose β, ← z]
      refine Finset.sum_congr rfl fun e _ => ?_
      rw [taylor_monomial, c0e])
    have := zero e1.1 e1.2
    rw [c0e] at this
    rw [mv] at he1
    exact he1 this
  refine ⟨fun i j => push eps (p i j), fun f hf ho => ?_⟩
  -- the products span all polynomials of degree at most d
  let v : (diagram d M q) → expos d → K := fun e s => (g e).coeff s
  have comb : ∀ k : (diagram d M q) → K, (∑ e, MvPolynomial.C (k e) * g e).totalDegree ≤ d := fun k =>
    MvPolynomial.totalDegree_finsetSum_le fun e _ => (MvPolynomial.totalDegree_mul _ _).trans (by
      rw [MvPolynomial.totalDegree_C, zero_add]; exact gdeg e)
  have cf : ∀ (k : (diagram d M q) → K) (s : expos d), (∑ e, MvPolynomial.C (k e) * g e).coeff (s : Fin 2 →₀ ℕ) =
      (∑ e, k e • v e) s := by
    intro k s
    rw [MvPolynomial.coeff_sum, Finset.sum_apply]
    exact Finset.sum_congr rfl fun e _ => by rw [MvPolynomial.coeff_C_mul]; rfl
  have ind : LinearIndependent K v := by
    rw [Fintype.linearIndependent_iff]
    intro k hk
    have z : ∑ e, MvPolynomial.C (k e) * g e = 0 := by
      rw [poly_expos d _ (comb k)]
      refine Finset.sum_eq_zero fun s _ => ?_
      rw [cf, hk]; exact MvPolynomial.monomial_zero
    exact congrFun (key k fun i => by rw [z, MvPolynomial.eval₂_zero]; exact fun _ => J.zero _)
  have card : Fintype.card (diagram d M q) = Module.finrank K (expos d → K) := by
    refine le_antisymm ind.fintype_card_le_finrank ?_
    rw [Module.finrank_fintype_fun_eq_card, Fintype.card_coe, Fintype.card_coe]
    exact diagram_card d M q hq h3
  have mem : (fun s : expos d => f.coeff (s : Fin 2 →₀ ℕ)) ∈ Submodule.span K (Set.range v) := by
    rw [ind.span_eq_top_of_card_eq_finrank' card]; trivial
  obtain ⟨k, hk⟩ := (Submodule.mem_span_range_iff_exists_fun K).mp mem
  have fk : f = ∑ e, MvPolynomial.C (k e) * g e := by
    rw [poly_expos d f hf, poly_expos d _ (comb k)]
    exact Finset.sum_congr rfl fun s _ => by rw [cf, hk]
  have k0 := key k fun i => by rw [← fk]; exact order_eval (m i) (p i) f (ho i)
  rw [fk, k0]
  exact Finset.sum_eq_zero fun e _ => by rw [Pi.zero_apply, map_zero, zero_mul]

/-- At the Nagata bound the criterion applies with slope M/d. -/
theorem nagata_points (r d : ℕ) (hr : 10 ≤ r) (hd : 1 ≤ d) (m : Fin r → ℕ) (h : r * d ^ 2 ≤ (∑ i, m i) ^ 2) :
    ∃ P : Fin r → Fin 2 → K, ∀ f : MvPolynomial (Fin 2) K, f.totalDegree ≤ d →
      (∀ i, OrderGE (m i) (P i) f) → f = 0 := by
  refine injective_points r d (∑ i, m i) d hd hd ?_ m (columns_le r d hr hd m h)
  by_contra lt
  push Not at lt
  have a1 : (∑ i, m i) ^ 2 < (3 * d) ^ 2 := Nat.pow_lt_pow_left lt (by norm_num)
  have a2 : 10 * d ^ 2 ≤ r * d ^ 2 := Nat.mul_le_mul_right _ hr
  have a3 : (3 * d) ^ 2 = 9 * d ^ 2 := by ring
  omega

/-- **The Nagata inequality.** For r ≥ 10 there is a countable family of nonzero polynomials in the
coordinates of r points. At every configuration where none of them vanishes, and these are dense,
each nonzero polynomial of degree at most d ≥ 1 with orders at least m i has Σ m i < d √r. -/
theorem nagata (r : ℕ) (hr : 10 ≤ r) : ∃ 𝓕 : Set (MvPolynomial (Fin r × Fin 2) ℂ), 𝓕.Countable ∧ 0 ∉ 𝓕 ∧
    Dense {p : Fin r × Fin 2 → ℂ | ∀ F ∈ 𝓕, MvPolynomial.eval p F ≠ 0} ∧
    ∀ p : Fin r × Fin 2 → ℂ, (∀ F ∈ 𝓕, MvPolynomial.eval p F ≠ 0) →
      ∀ (d : ℕ) (_ : 1 ≤ d) (m : Fin r → ℕ) (f : MvPolynomial (Fin 2) ℂ), f ≠ 0 → f.totalDegree ≤ d →
        (∀ i, OrderGE (m i) (fun j => p (i, j)) f) → (∑ i, m i : ℝ) < d * √r := by
  let T := {x : ℕ × (Fin r → ℕ) // 1 ≤ x.1 ∧ r * x.1 ^ 2 ≤ (∑ i, x.2 i) ^ 2}
  have each : ∀ x : T, ∃ F : MvPolynomial (Fin r × Fin 2) ℂ, F ≠ 0 ∧ ∀ p : Fin r × Fin 2 → ℂ,
      MvPolynomial.eval p F ≠ 0 → ∀ f : MvPolynomial (Fin 2) ℂ, f.totalDegree ≤ x.1.1 →
        (∀ i, OrderGE (x.1.2 i) (fun j => p (i, j)) f) → f = 0 := by
    rintro ⟨⟨d, m⟩, hd, h⟩
    obtain ⟨P, hP⟩ := nagata_points r d hr hd m h
    exact generic d m P hP
  choose F F0 hF using each
  have count : (Set.range F).Countable := Set.countable_range F
  have nz : (0 : MvPolynomial (Fin r × Fin 2) ℂ) ∉ Set.range F := by
    rintro ⟨x, hx⟩; exact F0 x hx
  refine ⟨Set.range F, count, nz, very_general _ count nz, fun p hp d hd m f f0 hf ho => ?_⟩
  by_contra ge
  push Not at ge
  refine f0 (hF ⟨(d, m), hd, ?_⟩ p (hp _ ⟨_, rfl⟩) f hf ho)
  have sq2 := mul_self_le_mul_self (by positivity) ge
  have e : (d * √r) * (d * √r) = (r : ℝ) * d ^ 2 := by
    have := Real.mul_self_sqrt (Nat.cast_nonneg (α := ℝ) r)
    linear_combination (d : ℝ) ^ 2 * this
  rw [e, ← sq] at sq2
  exact_mod_cast sq2
end NagataFull

namespace NagataFull

/-! # Part three. The surjective half of the rank criterion -/

section LimitRows
open Polynomial Finset

/-- Values and Hasse derivatives at positive nodes give independent conditions on enough powers. -/
theorem vander {r : ℕ} (x : Fin r → ℝ) (inj : Function.Injective x) (pos : ∀ i, 0 < x i) (n : Fin r → ℕ)
    (L : Finset ℕ) (hL : ∑ i, n i ≤ L.card) (ν : (Σ i, Fin (n i)) → ℝ)
    (h : ∀ l ∈ L, ∑ y, ν y * (l.choose y.2 * x y.1 ^ (l - y.2)) = 0) : ν = 0 := by
  classical
  obtain ⟨S, SL, hS⟩ := exists_subset_card_eq hL
  let I := Σ i, Fin (n i)
  have cI : Fintype.card I = Fintype.card S := by rw [Fintype.card_coe, hS]; simp [I]
  let σ : I ≃ S := Fintype.equivOfCardEq cI
  let W : Matrix I I ℝ := fun y z => ((σ z : ℕ).choose y.2 : ℝ) * x y.1 ^ ((σ z : ℕ) - y.2)
  have det : W.det ≠ 0 := by
    intro z
    obtain ⟨c, c0, hc⟩ := Matrix.exists_mulVec_eq_zero_iff.mpr z
    let p : ℝ[X] := ∑ z, monomial (σ z : ℕ) (c z)
    have pc : ∀ z, p.coeff (σ z) = c z := by
      intro z
      change (lcoeff ℝ (σ z : ℕ)) (∑ z, _) = _
      rw [map_sum, sum_eq_single z]
      · simp
      · intro w _ hw
        rw [lcoeff_apply]
        exact coeff_monomial_of_ne _ fun e => hw (σ.injective (Subtype.ext e.symm))
      · intro q; exact absurd (mem_univ z) q
    have p0 : p ≠ 0 := by
      intro e
      refine c0 (funext fun z => ?_)
      rw [← pc, e, coeff_zero]; rfl
    have sup : p.support ⊆ S := by
      intro l hl
      by_contra lS
      refine mem_support_iff.mp hl ?_
      change (lcoeff ℝ l) (∑ z, _) = _
      rw [map_sum]
      refine sum_eq_zero fun z _ => ?_
      rw [lcoeff_apply]
      exact coeff_monomial_of_ne _ fun e => lS (e ▸ (σ z).2)
    have roots : ∀ i, (X - C (x i)) ^ n i ∣ p := by
      intro i
      rw [← order_taylor, X_pow_dvd_iff]
      intro α hα
      rw [taylor_coeff]
      have := congrFun hc ⟨i, ⟨α, hα⟩⟩
      rw [Matrix.mulVec, dotProduct] at this
      simp only [p, map_sum]
      rw [← coe_evalRingHom, map_sum, ← (show _ = (0 : ℝ) from this)]
      refine sum_congr rfl fun z _ => ?_
      rw [coe_evalRingHom, hasseDeriv_monomial, eval_monomial]
      simp only [W]; ring
    have a1 := orders_le x inj pos n p p0 roots
    have a2 := card_le_card sup
    omega
  refine Matrix.eq_zero_of_vecMul_eq_zero det (funext fun z => ?_)
  rw [Matrix.vecMul, dotProduct]
  exact h _ (SL (σ z).2)

/-- **Independence of the limiting conditions, over the reals.** -/
theorem limit_rows_real {r : ℕ} (E : Finset (ℕ × ℕ)) (x : Fin r → ℝ) (inj : Function.Injective x)
    (pos : ∀ i, 0 < x i) (m : Fin r → ℕ) (test : ∀ a, demand m a ≤ (tall E a).card) (B : ℕ)
    (hB : ∀ i, m i ≤ B) (ν : Fin r → ℕ → ℕ → ℝ) (sup : ∀ i α β, m i ≤ α + β → ν i α β = 0)
    (h : ∀ e ∈ E, ∑ β ∈ range B, (∑ i, ∑ α ∈ range B, ν i α β * (e.1.choose α * x i ^ (e.1 - α))) *
      e.2.choose β = 0) : ∀ i α β, ν i α β = 0 := by
  have main : ∀ n a : ℕ, B ≤ a + n → ∀ i α, ν i α a = 0 := by
    intro n
    induction n with
    | zero => intro a ha i α; exact sup _ _ _ (by have := hB i; omega)
    | succ n ih =>
      intro a ha
      by_cases aB : B ≤ a
      · exact fun i α => sup _ _ _ (by have := hB i; omega)
      push Not at aB
      let T : ℕ → ℕ → ℝ := fun l β => ∑ i, ∑ α ∈ range B, ν i α β * (l.choose α * x i ^ (l - α))
      have high : ∀ l β, a < β → T l β = 0 := fun l β hβ =>
        sum_eq_zero fun i _ => sum_eq_zero fun α _ => by rw [ih β (by omega), zero_mul]
      -- a column with more than a dots forces the coefficient at height a to vanish
      have col : ∀ l ∈ tall E a, T l a = 0 := by
        intro l hl
        have big := (mem_filter.mp hl).2
        let p : ℝ[X] := ∑ β ∈ range (a + 1), C (T l β / β.factorial) * descPochhammer ℝ β
        have deg : p.natDegree ≤ a := by
          refine natDegree_sum_le_of_forall_le _ _ fun β hβ => (natDegree_C_mul_le _ _).trans ?_
          rw [descPochhammer_natDegree]; have := mem_range.mp hβ; omega
        have value : ∀ j : ℕ, p.eval (j : ℝ) = ∑ β ∈ range (a + 1), T l β * j.choose β := by
          intro j
          simp only [p]
          rw [← coe_evalRingHom, map_sum]
          refine sum_congr rfl fun β _ => ?_
          rw [coe_evalRingHom, eval_mul, eval_C, descPochhammer_eval_eq_descFactorial,
            Nat.descFactorial_eq_factorial_mul_choose, Nat.cast_mul]
          have : (β.factorial : ℝ) ≠ 0 := Nat.cast_ne_zero.mpr β.factorial_ne_zero
          field_simp
        have zero : p = 0 := by
          refine eq_zero_of_natDegree_lt_card_of_eval_eq_zero' p
            ((E.filter fun e => e.1 = l).image fun e => (e.2 : ℝ)) ?_ ?_
          · intro y hy
            obtain ⟨e, he, rfl⟩ := mem_image.mp hy
            obtain ⟨eE, rfl⟩ := mem_filter.mp he
            rw [value]
            refine Eq.trans ?_ (h e eE)
            refine sum_subset (fun β hβ => ?_) fun β _ hβ => ?_
            · rw [mem_range] at hβ ⊢; omega
            · have : a < β := by rw [mem_range] at hβ; omega
              have := high e.1 β this
              exact mul_eq_zero_of_left this _
          · rw [card_image_of_injOn]
            · exact deg.trans_lt big
            · intro e he e' he' q
              have h1 := (mem_filter.mp (mem_coe.mp he)).2
              have h2 := (mem_filter.mp (mem_coe.mp he')).2
              exact Prod.ext (h1.trans h2.symm) (Nat.cast_injective q)
        have top : (lcoeff ℝ a) p = T l a / a.factorial := by
          simp only [p]
          rw [map_sum, sum_eq_single a]
          · have := (monic_descPochhammer ℝ a).coeff_natDegree
            rw [descPochhammer_natDegree] at this
            rw [lcoeff_apply, coeff_C_mul, this, mul_one]
          · intro β hβ ne
            rw [lcoeff_apply, coeff_C_mul, coeff_eq_zero_of_natDegree_lt, mul_zero]
            rw [descPochhammer_natDegree]; have := mem_range.mp hβ; omega
          · intro q; exact absurd (mem_range.mpr (Nat.lt_succ_self a)) q
        rw [zero, map_zero] at top
        rcases div_eq_zero_iff.mp top.symm with q | q
        · exact q
        · exact absurd q (Nat.cast_ne_zero.mpr a.factorial_ne_zero)
      have van := vander x inj pos (fun i => m i - a) (tall E a) (test a) (fun y => ν y.1 y.2 a) (by
        intro l hl
        rw [Fintype.sum_sigma, ← col l hl]
        refine sum_congr rfl fun i _ => ?_
        rw [Fin.sum_univ_eq_sum_range fun α => ν i α a * (l.choose α * x i ^ (l - α))]
        refine sum_subset (fun α hα => ?_) fun α _ hα => ?_
        · have := hB i; rw [mem_range] at hα ⊢; omega
        · rw [sup i α a (by rw [mem_range] at hα; omega), zero_mul])
      intro i α
      by_cases q : α < m i - a
      · exact congrFun van ⟨i, ⟨α, q⟩⟩
      · exact sup _ _ _ (by omega)
  exact fun i α β => main B β (by omega) i α

/-- **Independence of the limiting conditions, over the complex numbers.** -/
theorem limit_rows {r : ℕ} (E : Finset (ℕ × ℕ)) (x : Fin r → ℝ) (inj : Function.Injective x)
    (pos : ∀ i, 0 < x i) (m : Fin r → ℕ) (test : ∀ a, demand m a ≤ (tall E a).card) (B : ℕ)
    (hB : ∀ i, m i ≤ B) (ν : Fin r → ℕ → ℕ → ℂ) (sup : ∀ i α β, m i ≤ α + β → ν i α β = 0)
    (h : ∀ e ∈ E, ∑ β ∈ range B, (∑ i, ∑ α ∈ range B, ν i α β * (e.1.choose α * (x i : ℂ) ^ (e.1 - α))) *
      e.2.choose β = 0) : ∀ i α β, ν i α β = 0 := by
  have cast : ∀ (e : ℕ × ℕ) (i : Fin r) (α : ℕ), ((e.1.choose α : ℂ) * (x i : ℂ) ^ (e.1 - α)) =
      ((e.1.choose α * x i ^ (e.1 - α) : ℝ) : ℂ) := fun e i α => by push_cast; rfl
  have castc : ∀ (e : ℕ × ℕ) (β : ℕ), (e.2.choose β : ℂ) = ((e.2.choose β : ℝ) : ℂ) := fun e β => by push_cast; rfl
  have re := limit_rows_real E x inj pos m test B hB (fun i α β => (ν i α β).re)
    (fun i α β q => by rw [sup i α β q]; rfl) (by
      intro e he
      have := congrArg Complex.re (h e he)
      rw [Complex.re_sum, Complex.zero_re] at this
      rw [← this]
      refine sum_congr rfl fun β _ => ?_
      rw [castc, Complex.re_mul_ofReal, Complex.re_sum]
      congr 1
      refine sum_congr rfl fun i _ => ?_
      rw [Complex.re_sum]
      exact sum_congr rfl fun α _ => by rw [cast, Complex.re_mul_ofReal])
  have im := limit_rows_real E x inj pos m test B hB (fun i α β => (ν i α β).im)
    (fun i α β q => by rw [sup i α β q]; rfl) (by
      intro e he
      have := congrArg Complex.im (h e he)
      rw [Complex.im_sum, Complex.zero_im] at this
      rw [← this]
      refine sum_congr rfl fun β _ => ?_
      rw [castc, Complex.im_mul_ofReal, Complex.im_sum]
      congr 1
      refine sum_congr rfl fun i _ => ?_
      rw [Complex.im_sum]
      exact sum_congr rfl fun α _ => by rw [cast, Complex.im_mul_ofReal])
  exact fun i α β => Complex.ext (re i α β) (im i α β)
end LimitRows

open HahnSeries

/-- One Taylor coefficient in ξ and η. -/
noncomputable def coef (α β : ℕ) : A →+ ℂ where
  toFun a := PowerSeries.coeff α (PowerSeries.coeff β a)
  map_zero' := by rw [map_zero, map_zero]
  map_add' a b := by rw [map_add, map_add]
/-- The same coefficient of a series in t. -/
noncomputable def jet (α β : ℕ) (x : HahnSeries ℤ A) : K := x.map (coef α β)
theorem jet_coeff (α β : ℕ) (x : HahnSeries ℤ A) (e : ℤ) : (jet α β x).coeff e = coef α β (x.coeff e) := rfl
theorem jet_add (α β : ℕ) (x y : HahnSeries ℤ A) : jet α β (x + y) = jet α β x + jet α β y := by
  ext e; rw [coeff_add, jet_coeff, jet_coeff, jet_coeff, coeff_add, map_add]
theorem jet_sum (α β : ℕ) {ι : Type*} (s : Finset ι) (f : ι → HahnSeries ℤ A) :
    jet α β (∑ i ∈ s, f i) = ∑ i ∈ s, jet α β (f i) := by
  classical
  induction s using Finset.induction_on with
  | empty => ext e; exact (coef α β).map_zero
  | insert i s hi ih => rw [Finset.sum_insert hi, Finset.sum_insert hi, jet_add, ih]
theorem jet_con (α β : ℕ) (c : K) (x : HahnSeries ℤ A) : jet α β (con A c * x) = c * jet α β x := by
  ext e
  rw [jet_coeff, conv, conv]
  refine ((coef α β).map_finsum (conv_finite _ _ e)).trans (finsum_congr fun b => ?_)
  have q : ∀ (z : ℂ) (a : A), coef α β (algebraMap ℂ A z * a) = z * coef α β a := by
    intro z a
    have h3 : algebraMap ℂ A z = PowerSeries.C (PowerSeries.C z) := by
      rw [PowerSeries.algebraMap_apply]; rfl
    change PowerSeries.coeff α (PowerSeries.coeff β (algebraMap ℂ A z * a)) = z * PowerSeries.coeff α (PowerSeries.coeff β a)
    rw [h3, PowerSeries.coeff_C_mul, PowerSeries.coeff_C_mul]
  exact q _ _
theorem jet_has (α β : ℕ) {μ : ℤ} {x : HahnSeries ℤ A} {a : A} (h : Has μ x a) : Has μ (jet α β x) (coef α β a) :=
  ⟨fun e he => by rw [jet_coeff, h.1 e he, map_zero], by rw [jet_coeff, h.2]⟩

/-- The requested Taylor coefficients: a point and an exponent of total degree below its order. -/
abbrev Row {r : ℕ} (m : Fin r → ℕ) := {x : Fin r × expos (∑ i, m i) // (x.2 : Fin 2 →₀ ℕ) 0 + (x.2 : Fin 2 →₀ ℕ) 1 < m x.1}

/-- Summing over the rows at one point is summing over its exponents. -/
theorem row_sum_at {r : ℕ} (m : Fin r → ℕ) (i : Fin r) {R : Type*} [CommRing R] (f : (Fin 2 →₀ ℕ) → R) (S : Finset (Fin 2 →₀ ℕ))
    (h0 : ∀ s, m i ≤ s 0 + s 1 → f s = 0) (hS : ∀ s, s ∉ S → f s = 0) :
    ∑ y : Row m, (if i = y.1.1 then f y.1.2 else 0) = ∑ s ∈ S, f s := by
  classical
  have le : m i ≤ ∑ i, m i := Finset.single_le_sum (fun _ _ => Nat.zero_le _) (Finset.mem_univ i)
  have e1 : ∑ s ∈ S, f s = ∑ s ∈ (expos (∑ i, m i)).filter (fun s => s 0 + s 1 < m i), f s := by
    have a : ∑ s ∈ S, f s = ∑ s ∈ S ∪ (expos (∑ i, m i)).filter (fun s => s 0 + s 1 < m i), f s :=
      Finset.sum_subset Finset.subset_union_left fun s _ hs => hS s hs
    rw [a]
    refine (Finset.sum_subset Finset.subset_union_right fun s _ hs => h0 s ?_).symm
    by_contra lt
    push Not at lt
    exact hs (Finset.mem_filter.mpr ⟨(mem_expos _ _).mpr (by omega), lt⟩)
  rw [e1, ← Finset.sum_filter]
  refine Finset.sum_bij (fun y _ => (y.1.2 : Fin 2 →₀ ℕ)) ?_ ?_ ?_ ?_
  · intro y hy
    have := (Finset.mem_filter.mp hy).2
    exact Finset.mem_filter.mpr ⟨y.1.2.2, by rw [this]; exact y.2⟩
  · intro y hy z hz e
    have h1 := (Finset.mem_filter.mp hy).2
    have h2 := (Finset.mem_filter.mp hz).2
    exact Subtype.ext (Prod.ext (h1.symm.trans h2) (Subtype.ext e))
  · intro s hs
    obtain ⟨h1, h2⟩ := Finset.mem_filter.mp hs
    exact ⟨⟨(i, ⟨s, h1⟩), h2⟩, Finset.mem_filter.mpr ⟨Finset.mem_univ _, rfl⟩, rfl⟩
  · intro y _; rfl

/-- **The surjective half over the formal series.** If every column count is at least the number of
remaining conditions, there are points at which the requested Taylor coefficients are independent. -/
theorem surjective_points (r d M q : ℕ) (hd : 1 ≤ d) (hq : 1 ≤ q) (m : Fin r → ℕ)
    (test : ∀ a, demand m a ≤ (tall (diagram d M q) a).card) :
    ∃ P : Fin r → Fin 2 → K, ∀ ν : Row m → K,
      (∀ f : MvPolynomial (Fin 2) K, f.totalDegree ≤ d → ∑ y, ν y * (shift (P y.1.1) f).coeff y.1.2 = 0) → ν = 0 := by
  classical
  obtain ⟨x, p, u, g, τ, inj, pos, gdeg, glead⟩ := stage r d M q hd hq
  let P : Fin r → Fin 2 → K := fun i j => push eps (p i j)
  let D : Fin r → Fin 2 → HahnSeries ℤ A := fun i j => p i j - con A (P i j)
  have small : ∀ i j, JH 1 (D i j) := fun i j => near_reduction (p i j)
  let Y : Matrix (Row m) (diagram d M q) K := fun y e =>
    jet ((y.1.2 : Fin 2 →₀ ℕ) 0) ((y.1.2 : Fin 2 →₀ ℕ) 1) (u y.1.1 * MvPolynomial.eval₂ (con A) (p y.1.1) (g e))
  let J' : Matrix (Row m) (diagram d M q) K := fun y e => (shift (P y.1.1) (g e)).coeff y.1.2
  let T : Matrix (Row m) (Row m) K := fun y z => if y.1.1 = z.1.1 then
    jet ((y.1.2 : Fin 2 →₀ ℕ) 0) ((y.1.2 : Fin 2 →₀ ℕ) 1)
      (u y.1.1 * (D y.1.1 0 ^ (z.1.2 : Fin 2 →₀ ℕ) 0 * D y.1.1 1 ^ (z.1.2 : Fin 2 →₀ ℕ) 1)) else 0
  have factor : Y = T * J' := by
    ext1 y e
    rw [Matrix.mul_apply]
    let F : (Fin 2 →₀ ℕ) → K := fun s => jet ((y.1.2 : Fin 2 →₀ ℕ) 0) ((y.1.2 : Fin 2 →₀ ℕ) 1)
      (u y.1.1 * (D y.1.1 0 ^ s 0 * D y.1.1 1 ^ s 1)) * (shift (P y.1.1) (g e)).coeff s
    have r1 := row_sum_at m y.1.1 F (shift (P y.1.1) (g e)).support (by
      intro s hs
      have := ((small y.1.1 0).pow (s 0)).mul ((small y.1.1 1).pow (s 1))
      have := (this.mono (m := m y.1.1) (by omega)).left (u y.1.1)
      have z : jet ((y.1.2 : Fin 2 →₀ ℕ) 0) ((y.1.2 : Fin 2 →₀ ℕ) 1)
          (u y.1.1 * (D y.1.1 0 ^ s 0 * D y.1.1 1 ^ s 1)) = 0 := by
        ext t; exact this t _ _ y.2
      simp only [F]; rw [z, zero_mul]) (by
      intro s hs
      simp only [F]; rw [MvPolynomial.notMem_support_iff.mp hs, mul_zero])
    have r2 : ∑ z, T y z * J' z e = ∑ z : Row m, if y.1.1 = z.1.1 then F z.1.2 else 0 := by
      refine Finset.sum_congr rfl fun z _ => ?_
      simp only [T, J', F]
      split_ifs with h
      · rw [h]
      · rw [zero_mul]
    rw [r2, r1]
    change jet _ _ (u y.1.1 * MvPolynomial.eval₂ (con A) (p y.1.1) (g e)) = _
    rw [eval_shift (p y.1.1) (g e), MvPolynomial.eval₂_eq', Finset.mul_sum, jet_sum]
    refine Finset.sum_congr rfl fun s _ => ?_
    rw [Fin.prod_univ_two, mul_left_comm, jet_con, mul_comm]
  -- the leading terms make the rows of Y independent
  have free : ∀ ν : Row m → K, (∀ e, ∑ y, ν y * Y y e = 0) → ν = 0 := by
    intro ν hν
    by_contra ne
    obtain ⟨y0, hy0⟩ := Function.ne_iff.mp ne
    obtain ⟨μ, low, y1, _, hy1⟩ := lowest Finset.univ ν ⟨y0, Finset.mem_univ _, hy0⟩
    let ν0 : Fin r → ℕ → ℕ → ℂ := fun i α β => if h : α + β < m i then
      (ν ⟨(i, ⟨Finsupp.single 0 α + Finsupp.single 1 β, (mem_expos _ _).mpr (by
        have le : m i ≤ ∑ i, m i := Finset.single_le_sum (fun _ _ => Nat.zero_le _) (Finset.mem_univ i)
        simp; omega)⟩), by simpa using h⟩).coeff μ else 0
    have at0 : ∀ y : Row m, ν0 y.1.1 ((y.1.2 : Fin 2 →₀ ℕ) 0) ((y.1.2 : Fin 2 →₀ ℕ) 1) = (ν y).coeff μ := by
      intro y
      refine (dite_eq_left y.2).trans ?_
      congr 2
      refine Subtype.ext (Prod.ext rfl (Subtype.ext ?_))
      ext i; fin_cases i <;> simp
    have zero := limit_rows (diagram d M q) x inj pos m test (∑ i, m i)
      (fun i => Finset.single_le_sum (fun _ _ => Nat.zero_le _) (Finset.mem_univ i)) ν0
      (fun i α β h => dite_eq_right (by omega)) (by
        intro e he
        have s : Has (μ + τ ⟨e, he⟩) (∑ y, ν y * Y y ⟨e, he⟩) (∑ y : Row m, (ν y).coeff μ *
            coef ((y.1.2 : Fin 2 →₀ ℕ) 0) ((y.1.2 : Fin 2 →₀ ℕ) 1) (normal ^ e.2 * node (x y.1.1) ^ e.1)) :=
          Has.sum Finset.univ fun y _ => Has.mul ⟨low y (Finset.mem_univ y), rfl⟩ (jet_has _ _ (glead y.1.1 ⟨e, he⟩))
        rw [hν] at s
        have z := s.2
        rw [coeff_zero] at z
        have tm : ∀ (i : Fin r) (α β : ℕ), coef α β (normal ^ e.2 * node (x i) ^ e.1) =
            (e.1.choose α * (x i : ℂ) ^ (e.1 - α)) * e.2.choose β := by
          intro i α β
          have := taylor_monomial 1 (x i) e.1 e.2 α β
          rw [map_one, one_mul, one_mul] at this
          exact this
        rw [z]
        let G : Fin r → ℕ → ℕ → ℂ := fun i α β => ν0 i α β * ((e.1.choose α * (x i : ℂ) ^ (e.1 - α)) * e.2.choose β)
        have left : ∑ β ∈ Finset.range (∑ i, m i), (∑ i, ∑ α ∈ Finset.range (∑ i, m i),
            ν0 i α β * (e.1.choose α * (x i : ℂ) ^ (e.1 - α))) * e.2.choose β =
            ∑ i, ∑ α ∈ Finset.range (∑ i, m i), ∑ β ∈ Finset.range (∑ i, m i), G i α β := by
          simp only [Finset.sum_mul, G]
          rw [Finset.sum_comm]
          refine Finset.sum_congr rfl fun i _ => ?_
          rw [Finset.sum_comm]
          exact Finset.sum_congr rfl fun α _ => Finset.sum_congr rfl fun β _ => by ring
        rw [left]
        have each : ∀ i, ∑ α ∈ Finset.range (∑ i, m i), ∑ β ∈ Finset.range (∑ i, m i), G i α β =
            ∑ y : Row m, if i = y.1.1 then G i ((y.1.2 : Fin 2 →₀ ℕ) 0) ((y.1.2 : Fin 2 →₀ ℕ) 1) else 0 := by
          intro i
          have off : ∀ α β, m i ≤ α + β → G i α β = 0 := fun α β h => by
            simp only [G]; rw [show ν0 i α β = 0 from dite_eq_right (by omega), zero_mul]
          let S := ((Finset.range (∑ i, m i)) ×ˢ Finset.range (∑ i, m i)).image fun z : ℕ × ℕ =>
            (Finsupp.single 0 z.1 + Finsupp.single 1 z.2 : Fin 2 →₀ ℕ)
          have le : m i ≤ ∑ i, m i := Finset.single_le_sum (fun _ _ => Nat.zero_le _) (Finset.mem_univ i)
          rw [row_sum_at m i (fun s => G i (s 0) (s 1)) S (fun s => off _ _) (fun s hs => by
            refine off _ _ ?_
            by_contra lt
            push Not at lt
            refine hs (Finset.mem_image.mpr ⟨(s 0, s 1), Finset.mem_product.mpr
              ⟨Finset.mem_range.mpr (by dsimp only; omega), Finset.mem_range.mpr (by dsimp only; omega)⟩, ?_⟩)
            ext i; fin_cases i <;> simp)]
          rw [Finset.sum_image, Finset.sum_product]
          · refine Finset.sum_congr rfl fun α _ => Finset.sum_congr rfl fun β _ => ?_
            simp
          · intro a _ b _ h
            have h0 := DFunLike.congr_fun h 0
            have h1 := DFunLike.congr_fun h 1
            exact Prod.ext (by simpa using h0) (by simpa using h1)
        rw [Finset.sum_congr rfl fun i _ => each i, Finset.sum_comm]
        refine Finset.sum_congr rfl fun y _ => ?_
        rw [Finset.sum_ite_eq' Finset.univ y.1.1, ite_eq_left (Finset.mem_univ _)]
        simp only [G]
        rw [at0, tm])
    exact hy1 (by rw [← at0]; exact zero _ _ _)
  have detT : T.det ≠ 0 := by
    intro z
    obtain ⟨μ, μ0, hμ⟩ := Matrix.exists_vecMul_eq_zero_iff.mpr z
    refine μ0 (free μ fun e => ?_)
    have : Matrix.vecMul μ Y = 0 := by rw [factor, ← Matrix.vecMul_vecMul, hμ, Matrix.zero_vecMul]
    exact congrFun this e
  refine ⟨P, fun ν hν => ?_⟩
  have unit : IsUnit T.det := isUnit_iff_ne_zero.mpr detT
  have back : Matrix.vecMul (Matrix.vecMul ν T⁻¹) T = ν := by
    rw [Matrix.vecMul_vecMul, Matrix.nonsing_inv_mul T unit, Matrix.vecMul_one]
  have z : Matrix.vecMul ν T⁻¹ = 0 := by
    refine free _ fun e => ?_
    have : Matrix.vecMul (Matrix.vecMul ν T⁻¹) Y = 0 := by
      rw [factor, ← Matrix.vecMul_vecMul, back]
      funext e; exact hν (g e) (gdeg e)
    exact congrFun this e
  rw [← back, z, Matrix.zero_vecMul]

open MvPolynomial in
theorem conditions_row {R : Type*} [CommRing R] {r : ℕ} (d : ℕ) (m : Fin r → ℕ) (P : Fin r → Fin 2 → R)
    (y : Row m) (c : expos d → R) : ∑ t, c t * conditions d m P y.1 t =
      (shift (P y.1.1) (∑ s : expos d, monomial (s : Fin 2 →₀ ℕ) (c s))).coeff y.1.2 := by
  have := conditions_apply d m P c y.1
  rw [ite_eq_left y.2] at this
  rw [← this, Matrix.mulVec, dotProduct]
  exact Finset.sum_congr rfl fun t _ => mul_comm _ _

open MvPolynomial in
/-- Independent conditions at one configuration give arbitrary Taylor data wherever one fixed
polynomial in the coordinates does not vanish. -/
theorem generic_onto {Ω : Type*} [Field Ω] [Algebra ℂ Ω] {r : ℕ} (d : ℕ) (m : Fin r → ℕ) (P : Fin r → Fin 2 → Ω)
    (h : ∀ ν : Row m → Ω, (∀ f : MvPolynomial (Fin 2) Ω, f.totalDegree ≤ d →
      ∑ y, ν y * (shift (P y.1.1) f).coeff y.1.2 = 0) → ν = 0) :
    ∃ F : MvPolynomial (Fin r × Fin 2) ℂ, F ≠ 0 ∧ ∀ p : Fin r × Fin 2 → ℂ, eval p F ≠ 0 →
      ∀ v : Fin r → (Fin 2 →₀ ℕ) → ℂ, ∃ f : MvPolynomial (Fin 2) ℂ, f.totalDegree ≤ d ∧
        ∀ i (s : Fin 2 →₀ ℕ), s 0 + s 1 < m i → (shift (fun j => p (i, j)) f).coeff s = v i s := by
  classical
  have inj : Function.Injective (Matrix.of fun (t : expos d) (y : Row m) => conditions d m P y.1 t).mulVec := by
    intro ν ν' e
    refine sub_eq_zero.mp (h _ fun f hf => ?_)
    have z : (Matrix.of fun (t : expos d) (y : Row m) => conditions d m P y.1 t).mulVec (ν - ν') = 0 := by
      rw [Matrix.mulVec_sub, e, sub_self]
    have swap : ∑ y, (ν - ν') y * (shift (P y.1.1) f).coeff y.1.2 =
        ∑ t : expos d, f.coeff (t : Fin 2 →₀ ℕ) * ∑ y, conditions d m P y.1 t * (ν - ν') y := by
      have each : ∀ y : Row m, (ν - ν') y * (shift (P y.1.1) f).coeff y.1.2 =
          ∑ t : expos d, (ν - ν') y * (f.coeff (t : Fin 2 →₀ ℕ) * conditions d m P y.1 t) := by
        intro y
        rw [← Finset.mul_sum, conditions_row, ← poly_expos d f hf]
      rw [Finset.sum_congr rfl fun y _ => each y, Finset.sum_comm]
      refine Finset.sum_congr rfl fun t _ => ?_
      rw [Finset.mul_sum]
      exact Finset.sum_congr rfl fun y _ => by ring
    rw [swap]
    refine Finset.sum_eq_zero fun t _ => ?_
    have := congrFun z t
    rw [Matrix.mulVec, dotProduct] at this
    exact mul_eq_zero_of_right _ this
  obtain ⟨f, hf⟩ := select_rows _ inj
  let U : Matrix (Row m) (Row m) (MvPolynomial (Fin r × Fin 2) ℂ) := fun z y =>
    conditions d m (fun i j => X (i, j)) y.1 (f z)
  refine ⟨U.det, ?_, fun p hp v => ?_⟩
  · intro z
    refine hf ?_
    have := congrArg (aeval fun x : Fin r × Fin 2 => P x.1 x.2) z
    rw [map_zero, AlgHom.map_det] at this
    rw [← this]
    congr 1
    have e := conditions_map ((aeval fun x : Fin r × Fin 2 => P x.1 x.2 : MvPolynomial (Fin r × Fin 2) ℂ →ₐ[ℂ] Ω) :
      MvPolynomial (Fin r × Fin 2) ℂ →+* Ω) d m fun i j => X (i, j)
    simp only [RingHom.coe_coe, aeval_X] at e
    ext z y
    exact (congrFun (congrFun e y.1) (f z)).symm
  · have e := conditions_map (eval p) d m fun i j => X (i, j)
    simp only [eval_X] at e
    let V : Matrix (Row m) (Row m) ℂ := fun z y => conditions d m (fun i j => p (i, j)) y.1 (f z)
    have det : IsUnit V.det := by
      refine isUnit_iff_ne_zero.mpr ?_
      rw [RingHom.map_det] at hp
      convert hp using 2
      ext z y
      exact (congrFun (congrFun e y.1) (f z)).symm
    let w : Row m → ℂ := fun y => v y.1.1 y.1.2
    let c : Row m → ℂ := Matrix.vecMul w V⁻¹
    have solve : Matrix.vecMul c V = w := by
      rw [Matrix.vecMul_vecMul, Matrix.nonsing_inv_mul V det, Matrix.vecMul_one]
    let c' : expos d → ℂ := fun t => ∑ z, if f z = t then c z else 0
    refine ⟨∑ s : expos d, monomial (s : Fin 2 →₀ ℕ) (c' s), ?_, fun i s hs => ?_⟩
    · refine totalDegree_finsetSum_le fun s _ => (totalDegree_monomial_le _ _).trans ?_
      exact (degree_two (s : Fin 2 →₀ ℕ)).le.trans ((mem_expos _ _).mp s.2)
    · have le : m i ≤ ∑ i, m i := Finset.single_le_sum (fun _ _ => Nat.zero_le _) (Finset.mem_univ i)
      let y : Row m := ⟨(i, ⟨s, (mem_expos _ _).mpr (by omega)⟩), hs⟩
      have a := conditions_row d m (fun i j => p (i, j)) y c'
      refine a.symm.trans ((?_ : _ = Matrix.vecMul c V y).trans (congrFun solve y))
      simp only [c', Finset.sum_mul]
      rw [Finset.sum_comm, Matrix.vecMul, dotProduct]
      refine Finset.sum_congr rfl fun z _ => ?_
      simp only [ite_mul, zero_mul]
      rw [Finset.sum_ite_eq, ite_eq_left (Finset.mem_univ _)]

/-- **The rank criterion.** Let s = M/q ≥ 3 be a slope. Count the columns of the diagram that hold more
than a dots, and the Taylor conditions left at order a. If the first count never exceeds the second,
then off one hypersurface of configurations only the zero polynomial of degree at most d has the
requested orders. If the second never exceeds the first, then off one hypersurface every choice of
Taylor data below those orders is attained by a polynomial of degree at most d. -/
theorem rank_criterion (r d M q : ℕ) (hd : 1 ≤ d) (hq : 1 ≤ q) (h3 : 3 * q ≤ M) (m : Fin r → ℕ) :
    ((∀ a, (tall (diagram d M q) a).card ≤ demand m a) →
      ∃ F : MvPolynomial (Fin r × Fin 2) ℂ, F ≠ 0 ∧ ∀ p : Fin r × Fin 2 → ℂ, MvPolynomial.eval p F ≠ 0 →
        ∀ f : MvPolynomial (Fin 2) ℂ, f.totalDegree ≤ d → (∀ i, OrderGE (m i) (fun j => p (i, j)) f) → f = 0) ∧
    ((∀ a, demand m a ≤ (tall (diagram d M q) a).card) →
      ∃ F : MvPolynomial (Fin r × Fin 2) ℂ, F ≠ 0 ∧ ∀ p : Fin r × Fin 2 → ℂ, MvPolynomial.eval p F ≠ 0 →
        ∀ v : Fin r → (Fin 2 →₀ ℕ) → ℂ, ∃ f : MvPolynomial (Fin 2) ℂ, f.totalDegree ≤ d ∧
          ∀ i (s : Fin 2 →₀ ℕ), s 0 + s 1 < m i → (shift (fun j => p (i, j)) f).coeff s = v i s) := by
  constructor
  · intro test
    obtain ⟨P, hP⟩ := injective_points r d M q hd hq h3 m test
    exact generic d m P hP
  · intro test
    obtain ⟨P, hP⟩ := surjective_points r d M q hd hq m test
    exact generic_onto d m P hP

/-- No column holds more dots than there are rows. -/
theorem tall_empty (d p q a : ℕ) (h : d / 3 + 1 ≤ a) : (tall (diagram d p q) a).card = 0 := by
  rw [Finset.card_eq_zero, Finset.eq_empty_iff_forall_notMem]
  intro l hl
  have big := (Finset.mem_filter.mp hl).2
  have : height (diagram d p q) l ≤ (Finset.range (d / 3 + 1)).card := by
    refine Finset.card_le_card_of_injOn Prod.snd (fun e he => ?_) fun e he e' he' q => ?_
    · exact (Finset.mem_product.mp (Finset.mem_filter.mp (Finset.mem_filter.mp he).1).1).2
    · exact Prod.ext ((Finset.mem_filter.mp he).2.trans (Finset.mem_filter.mp he').2.symm) q
  rw [Finset.card_range] at this
  omega
/-- Nine points of order three and four of order two. -/
def thirteen : Fin 13 → ℕ := fun i => if i.1 < 9 then 3 else 2
theorem thirteen_small : (tall (diagram 10 18 5) 0).card = demand thirteen 0 ∧
    (tall (diagram 10 18 5) 1).card = demand thirteen 1 ∧ (tall (diagram 10 18 5) 2).card = demand thirteen 2 ∧
    (tall (diagram 10 18 5) 3).card = demand thirteen 3 := by decide +kernel
/-- The thirteen point example has equal lists, so degree ten is exact in both directions. -/
theorem thirteen_lists (a : ℕ) : (tall (diagram 10 18 5) a).card = demand thirteen a := by
  rcases Nat.lt_or_ge a 4 with h | h
  · obtain ⟨h0, h1, h2, h3⟩ := thirteen_small
    rcases a with _ | _ | _ | _ | a
    · exact h0
    · exact h1
    · exact h2
    · exact h3
    · omega
  · refine (tall_empty 10 18 5 a h).trans (Finset.sum_eq_zero fun i _ => ?_).symm
    unfold thirteen; split_ifs <;> omega
end NagataFull
#print axioms NagataFull.nagata
#print axioms NagataFull.rank_criterion
#print axioms NagataFull.thirteen_lists
