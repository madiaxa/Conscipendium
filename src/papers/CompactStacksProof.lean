import Mathlib

/- Companion to compact-stacks.pdf. Theorem B, the forced stacks and the period test, for a region with the
   stated invariant volume. Not formalized: that every compact manifold in the paper has such a region,
   and the closing remark that a finite list forces a period.
   Lean 4.37.1 with Mathlib v4.37.1. Written by Claude (Anthropic), 2 January 2027. Not peer reviewed. -/

open MeasureTheory Set Topology
set_option linter.unusedSectionVars false

namespace CompactStacks

/-! ### Every isometry splits -/

/-- A map of the line that preserves distance is a sign followed by a shift. -/
theorem line_isometry (v : ℝ → ℝ) (hv : ∀ s t, |v s - v t| = |s - t|) :
    ∃ ε : ℝ, (ε = 1 ∨ ε = -1) ∧ ∀ t, v t = ε * t + v 0 := by
  have h1 := hv 1 0
  have sq : ∀ s t, (v s - v t) ^ 2 = (s - t) ^ 2 := fun s t => by
    rw [← sq_abs, hv, sq_abs]
  have e2 : (v 1 - v 0) ^ 2 = 1 := by rw [sq]; norm_num
  refine ⟨v 1 - v 0, ?_, fun t => ?_⟩
  · have : (v 1 - v 0 - 1) * (v 1 - v 0 + 1) = 0 := by linear_combination e2
    rcases mul_eq_zero.mp this with h | h
    · left; linarith
    · right; linarith
  · have a := sq t 0
    have b := sq t 1
    have c : (v 1 - v 0) * (v t - v 0) = t := by linear_combination (a - b + e2) / 2
    linear_combination (v 1 - v 0) * c - (v t - v 0) * e2

/-- Square of the distance in the product metric. -/
def gap {K : Type*} [MetricSpace K] (p q : K × ℝ) : ℝ := dist p.1 q.1 ^ 2 + (p.2 - q.2) ^ 2

/-- A distance-preserving image of a vertical line is a vertical line when the cross section is
bounded. Only the metric is used. -/
theorem vertical {K : Type*} [MetricSpace K] (D : ℝ) (hD : ∀ x y : K, dist x y ≤ D)
    (c : ℝ → K × ℝ) (hc : ∀ s t, gap (c s) (c t) = (s - t) ^ 2) (s t : ℝ) :
    (c s).1 = (c t).1 ∧ |(c s).2 - (c t).2| = |s - t| := by
  have le : ∀ s t, |(c s).2 - (c t).2| ≤ |s - t| := fun s t => by
    apply sq_le_sq.mp
    have := hc s t
    unfold gap at this
    nlinarith [sq_nonneg (dist (c s).1 (c t).1)]
  have D0 : 0 ≤ D := dist_nonneg.trans (hD (c s).1 (c s).1)
  have ge : ∀ s t, s ≤ t → t - s ≤ |(c s).2 - (c t).2| := by
    intro s t hst
    by_contra hlt
    push Not at hlt
    set δ := t - s - |(c s).2 - (c t).2| with hδ
    have δ0 : 0 < δ := by linarith
    -- lengthen the segment until the bounded section cannot account for the loss
    set R := D ^ 2 / δ + 1 with hR
    have R0 : 0 < R := by positivity
    have total := hc (s - R) (t + R)
    unfold gap at total
    have a1 := le (s - R) s
    have a2 := le t (t + R)
    have b1 : |s - R - s| = R := by rw [show s - R - s = -R by ring, abs_neg, abs_of_pos R0]
    have b2 : |t - (t + R)| = R := by rw [show t - (t + R) = -R by ring, abs_neg, abs_of_pos R0]
    rw [b1] at a1; rw [b2] at a2
    have tri : |(c (s - R)).2 - (c (t + R)).2| ≤ 2 * R + (t - s - δ) := by
      calc |(c (s - R)).2 - (c (t + R)).2|
          ≤ |(c (s - R)).2 - (c s).2| + |(c s).2 - (c (t + R)).2| := abs_sub_le _ _ _
        _ ≤ |(c (s - R)).2 - (c s).2| + (|(c s).2 - (c t).2| + |(c t).2 - (c (t + R)).2|) := by
            gcongr; exact abs_sub_le _ _ _
        _ ≤ _ := by linarith
    have sqle : ((c (s - R)).2 - (c (t + R)).2) ^ 2 ≤ (2 * R + (t - s - δ)) ^ 2 := by
      rw [← sq_abs]; exact pow_le_pow_left₀ (abs_nonneg _) tri 2
    have dle : dist (c (s - R)).1 (c (t + R)).1 ^ 2 ≤ D ^ 2 :=
      pow_le_pow_left₀ dist_nonneg (hD _ _) 2
    have Rδ : R * δ = D ^ 2 + δ := by rw [hR]; field_simp
    have small : δ ≤ t - s := by rw [hδ]; linarith [abs_nonneg ((c s).2 - (c t).2)]
    nlinarith
  have eq : |(c s).2 - (c t).2| = |s - t| := by
    refine le_antisymm (le s t) ?_
    rcases le_total s t with h | h
    · rw [abs_of_nonpos (by linarith : s - t ≤ 0)]; linarith [ge s t h]
    · rw [abs_of_nonneg (by linarith : 0 ≤ s - t), abs_sub_comm]; exact ge t s h
  refine ⟨?_, eq⟩
  have := hc s t
  unfold gap at this
  rw [← sq_abs ((c s).2 - (c t).2), eq, sq_abs] at this
  have z : dist (c s).1 (c t).1 ^ 2 = 0 := by linarith
  exact dist_eq_zero.mp (pow_eq_zero_iff two_ne_zero |>.mp z)

/-- **Splitting.** Every distance-preserving map of K × ℝ, for bounded K, is the product of a
distance-preserving map of K and one of the line. -/
theorem split {K : Type*} [MetricSpace K] [Nonempty K] (D : ℝ) (hD : ∀ x y : K, dist x y ≤ D)
    (f : K × ℝ → K × ℝ) (hf : ∀ p q, gap (f p) (f q) = gap p q) :
    ∃ (φ : K → K) (v : ℝ → ℝ), Isometry φ ∧ (∀ s t, |v s - v t| = |s - t|) ∧
      ∀ x t, f (x, t) = (φ x, v t) := by
  have line : ∀ x s t, (f (x, s)).1 = (f (x, t)).1 ∧ |(f (x, s)).2 - (f (x, t)).2| = |s - t| :=
    fun x => vertical D hD (fun t => f (x, t)) (fun s t => by rw [hf]; simp [gap])
  have form := fun x => line_isometry (fun t => (f (x, t)).2) (fun s t => (line x s t).2)
  choose ε hε hform using form
  obtain ⟨o⟩ := ‹Nonempty K›
  have key : ∀ x y s t, dist (f (x, 0)).1 (f (y, 0)).1 ^ 2 +
      (ε x * s + (f (x, 0)).2 - (ε y * t + (f (y, 0)).2)) ^ 2 = dist x y ^ 2 + (s - t) ^ 2 := by
    intro x y s t
    have := hf (x, s) (y, t)
    unfold gap at this
    rw [(line x s 0).1, (line y t 0).1] at this
    have h1 := hform x s
    have h2 := hform y t
    simp only at h1 h2 this
    rw [h1, h2] at this
    exact this
  have same : ∀ x y, ε x = ε y ∧ (f (x, 0)).2 = (f (y, 0)).2 := by
    intro x y
    have k00 := key x y 0 0
    have k11 := key x y 1 1
    have k22 := key x y (-1) (-1)
    have k10 := key x y 1 0
    have k20 := key x y (-1) 0
    have signs : ε x = ε y := by
      have s1 : ε x ^ 2 = 1 := by rcases hε x with h | h <;> rw [h] <;> norm_num
      have s2 : ε y ^ 2 = 1 := by rcases hε y with h | h <;> rw [h] <;> norm_num
      have : (ε x - ε y) ^ 2 = 0 := by linear_combination (k11 + k22 - 2 * k00) / 2
      exact sub_eq_zero.mp (pow_eq_zero_iff two_ne_zero |>.mp this)
    refine ⟨signs, ?_⟩
    rcases hε x with h | h <;> rw [h] at k10 k20 <;> nlinarith
  refine ⟨fun x => (f (x, 0)).1, fun t => (f (o, t)).2, ?_, fun s t => (line o s t).2, ?_⟩
  · refine Isometry.of_dist_eq fun x y => ?_
    have k := key x y 0 0
    rw [(same x y).2] at k
    have : dist (f (x, 0)).1 (f (y, 0)).1 ^ 2 = dist x y ^ 2 := by linarith
    exact (pow_left_inj₀ dist_nonneg dist_nonneg two_ne_zero).mp this
  · intro x t
    refine Prod.ext (line x t 0).1 ?_
    have h1 := hform x t
    have h2 := hform o t
    simp only at h1 h2 ⊢
    rw [h1, h2, (same x o).1, (same x o).2]

/-! ### Stacks of intervals -/

/-- Near any height a locally finite set of heights has at most that height itself. -/
theorem clear (E : Set ℝ) (hE : ∀ a b, (E ∩ Icc a b).Finite) (c : ℝ) :
    ∃ δ > 0, ∀ e ∈ E, |e - c| < δ → e = c := by
  have fin : ((E ∩ Icc (c - 1) (c + 1)) \ {c}).Finite := (hE _ _).subset sdiff_subset
  have nb : ((E ∩ Icc (c - 1) (c + 1)) \ {c})ᶜ ∈ 𝓝 c :=
    fin.isClosed.isOpen_compl.mem_nhds (by simp)
  obtain ⟨δ, δ0, hδ⟩ := Metric.mem_nhds_iff.mp nb
  refine ⟨min δ 1, by positivity, fun e he hd => ?_⟩
  by_contra hne
  have h1 : e ∈ Metric.ball c δ := by
    rw [Metric.mem_ball, Real.dist_eq]; exact hd.trans_le (min_le_left _ _)
  have h2 := abs_lt.mp (hd.trans_le (min_le_right _ _))
  exact hδ h1 ⟨⟨he, by constructor <;> linarith⟩, hne⟩

/-- Intervals of one length that cover each ordinary height once follow end to end. -/
theorem next {ι : Type*} (lo : ι → ℝ) (l : ℝ) (l0 : 0 < l) (E : Set ℝ)
    (hE : ∀ a b, (E ∩ Icc a b).Finite) (e1 : ∀ i, lo i ∈ E)
    (uniq : ∀ t ∉ E, ∃! i, lo i < t ∧ t < lo i + l) (i : ι) : ∃ j, lo j = lo i + l := by
  obtain ⟨δ, δ0, hδ⟩ := clear E hE (lo i + l)
  set c := lo i + l
  set r := min δ l / 2 with hr
  have r0 : 0 < r := by positivity
  have rδ : r < δ := by rw [hr]; linarith [min_le_left δ l, lt_min δ0 l0]
  have rl : r < l := by rw [hr]; linarith [min_le_right δ l, lt_min δ0 l0]
  have up : c + r ∉ E := fun h => by
    have := hδ _ h (by rw [show c + r - c = r by ring, abs_of_pos r0]; exact rδ); linarith
  have down : c - r ∉ E := fun h => by
    have := hδ _ h (by rw [show c - r - c = -r by ring, abs_neg, abs_of_pos r0]; exact rδ); linarith
  obtain ⟨j, ⟨j1, j2⟩, _⟩ := uniq _ up
  refine ⟨j, ?_⟩
  by_contra hne
  have le : lo j < c := by
    rcases lt_trichotomy (lo j) c with h | h | h
    · exact h
    · exact absurd h hne
    · exact absurd (hδ _ (e1 j) (by rw [abs_of_pos (by linarith)]; linarith)) hne
  have le' : lo j < c - r := by
    by_contra h
    push Not at h
    exact hne (hδ _ (e1 j) (by rw [abs_sub_comm, abs_of_pos (by linarith)]; linarith))
  have := (uniq _ down).unique ⟨le', by linarith⟩ (⟨by linarith, by linarith⟩ : lo i < c - r ∧ _)
  rw [this] at j2
  linarith

theorem previous {ι : Type*} (lo : ι → ℝ) (l : ℝ) (l0 : 0 < l) (E : Set ℝ)
    (hE : ∀ a b, (E ∩ Icc a b).Finite) (e2 : ∀ i, lo i + l ∈ E)
    (uniq : ∀ t ∉ E, ∃! i, lo i < t ∧ t < lo i + l) (i : ι) : ∃ j, lo j + l = lo i := by
  obtain ⟨j, hj⟩ := next (fun i => -(lo i + l)) l l0 {x | -x ∈ E} (fun a b => by
      refine ((hE (-b) (-a)).image Neg.neg).subset ?_
      rintro x ⟨h1, h2, h3⟩
      exact ⟨-x, ⟨h1, by constructor <;> linarith⟩, by ring⟩)
    (fun i => by change - -(lo i + l) ∈ E; rw [neg_neg]; exact e2 i) (fun t ht => by
      obtain ⟨j, ⟨a, b⟩, u⟩ := uniq (-t) ht
      refine ⟨j, ⟨by linarith, by linarith⟩, fun k hk => u k ⟨by linarith [hk.2], by linarith [hk.1]⟩⟩) i
  have hj : -(lo j + l) = -(lo i + l) + l := hj
  exact ⟨j, by linarith⟩

/-- The count for a share below one half, once small sections alone are ruled out. -/
theorem count_small (β : ℝ) (b0 : 0 < β) (b1 : β < 1/2) (m n : ℕ) (hm : m ≠ 0)
    (h : m * (1 - β) + n * β = 1) : m = 1 ∧ n = 1 := by
  have n0 : (0 : ℝ) ≤ n := Nat.cast_nonneg n
  have m1 : m = 1 := by
    by_contra hne
    have : (2 : ℝ) ≤ m := by exact_mod_cast (by omega : 2 ≤ m)
    nlinarith [mul_nonneg n0 b0.le]
  subst m1
  refine ⟨rfl, ?_⟩
  have : ((n : ℝ) - 1) * β = 0 := by push_cast at h; linarith
  rcases mul_eq_zero.mp this with e | e
  · have : (n : ℝ) = 1 := by linarith
    exact_mod_cast this
  · exact absurd e b0.ne'

/-- The count. An irrational share leaves one large and one small section. -/
theorem count (β : ℝ) (hβ : Irrational β) (m n : ℕ) (h : m * (1 - β) + n * β = 1) :
    m = 1 ∧ n = 1 := by
  have e : ((n : ℤ) - m : ℤ) * β = ((1 - m : ℤ) : ℝ) := by push_cast; linarith
  have z : (n : ℤ) - m = 0 := by
    by_contra hz
    refine hβ ⟨((1 - m : ℤ) : ℚ) / ((n - m : ℤ) : ℚ), ?_⟩
    have hz' : (((n : ℤ) - m : ℤ) : ℝ) ≠ 0 := by exact_mod_cast hz
    rw [Rat.cast_div, Rat.cast_intCast, Rat.cast_intCast, div_eq_iff hz', ← e]; ring
  rw [z, Int.cast_zero, zero_mul] at e
  have : (1 - m : ℤ) = 0 := by exact_mod_cast e.symm
  omega

/-! ### Motions and tiles -/

variable (K : Type*) [MetricSpace K]

/-- A motion of K × ℝ. By `split` these are all of its isometries when K is bounded. -/
abbrev Motion := (K ≃ᵢ K) × (ℝ ≃ᵢ ℝ)

variable {K}
/-- The image of a tile with base S and height h. -/
def tile (S : Set K) (h : ℝ) (g : Motion K) : Set (K × ℝ) := (g.1 '' S) ×ˢ (g.2 '' Icc 0 h)

theorem line_form (v : ℝ ≃ᵢ ℝ) : ∃ ε : ℝ, (ε = 1 ∨ ε = -1) ∧ ∀ t, v t = ε * t + v 0 :=
  line_isometry v (fun s t => by simpa [Real.dist_eq] using v.dist_eq s t)

/-- The lower end of the height interval. -/
noncomputable def lo (v : ℝ ≃ᵢ ℝ) (h : ℝ) : ℝ := min (v 0) (v h)

theorem image_interval (v : ℝ ≃ᵢ ℝ) (h : ℝ) (h0 : 0 ≤ h) :
    v '' Icc 0 h = Icc (lo v h) (lo v h + h) := by
  obtain ⟨ε, hε, f⟩ := line_form v
  ext y
  unfold lo
  rcases hε with rfl | rfl
  · rw [min_eq_left (by rw [f h]; linarith)]
    constructor
    · rintro ⟨t, ⟨a, b⟩, rfl⟩; rw [f t]; constructor <;> linarith
    · rintro ⟨a, b⟩; exact ⟨y - v 0, ⟨by linarith, by linarith⟩, by rw [f]; ring⟩
  · rw [min_eq_right (by rw [f h]; linarith), f h]
    constructor
    · rintro ⟨t, ⟨a, b⟩, rfl⟩; rw [f t]; constructor <;> linarith
    · rintro ⟨a, b⟩; exact ⟨v 0 - y, ⟨by linarith, by linarith⟩, by rw [f]; ring⟩

theorem tile_eq (S : Set K) (h : ℝ) (h0 : 0 ≤ h) (g : Motion K) :
    tile S h g = (g.1 '' S) ×ˢ Icc (lo g.2 h) (lo g.2 h + h) := by
  rw [tile, image_interval _ _ h0]

/-- Translation of the line. -/
def shift (c : ℝ) : ℝ ≃ᵢ ℝ := IsometryEquiv.addRight c
theorem shift_apply (c t : ℝ) : shift c t = t + c := rfl
theorem shift_zpow (c : ℝ) (k : ℤ) : shift c ^ k = shift (k * c) := by
  have nat : ∀ n : ℕ, shift c ^ n = shift (n * c) := by
    intro n
    induction n with
    | zero => ext t; simp [shift_apply]
    | succ n ih =>
      rw [pow_succ, ih]; ext t
      change shift (n * c) (shift c t) = _
      simp only [shift_apply]; push_cast; ring
  rcases Int.eq_nat_or_neg k with ⟨n, rfl | rfl⟩
  · rw [zpow_natCast, nat]; norm_num
  · rw [zpow_neg, zpow_natCast, nat, inv_eq_iff_mul_eq_one]; ext t
    change shift (n * c) (shift _ t) = t
    simp only [shift_apply]; push_cast; ring

/-- Two tiles share an open piece of a wall. -/
def Wall (s t : Set (K × ℝ)) : Prop :=
  ∃ W : Set (K × ℝ), IsOpen W ∧ (W ∩ frontier s).Nonempty ∧ W ∩ frontier s ⊆ t

variable [MeasurableSpace K] [BorelSpace K]

/-- The data of a construction: a compact cross section, a volume of total mass one that every
isometry keeps, and a region B with a null boundary and volume below one half such that finitely
many copies of B alone never tile the section. An irrational volume is enough, see
`region_of_irrational`. -/
structure Region (μ : Measure K) (B : Set K) : Prop where
  prob : IsProbabilityMeasure μ
  inv : ∀ φ : K ≃ᵢ K, ∀ S, μ (φ '' S) = μ S
  closed : IsClosed B
  regular : closure (interior B) = B
  null : μ (frontier B) = 0
  positive : 0 < μ.real B
  alone : ∀ F : Finset (Motion K), (∀ g ∈ F, ∀ g' ∈ F, g ≠ g' →
    Disjoint (interior (g.1 '' B)) (interior (g'.1 '' B))) → (⋃ g ∈ F, g.1 '' B) ≠ univ
  small : μ.real B < 1 / 2

/-- The large region A is the closed complement. -/
def outer (B : Set K) : Set K := (interior B)ᶜ

/-- A legal tiling by frames placed at P and inserts placed at Q. -/
structure Legal (B : Set K) (ρ : K ≃ᵢ K) (h : ℝ) (P Q : Set (Motion K)) : Prop where
  cover : ∀ p, (∃ g ∈ P, p ∈ tile (outer B) 1 g) ∨ (∃ g ∈ Q, p ∈ tile B h g)
  ff : ∀ g ∈ P, ∀ g' ∈ P, g ≠ g' →
    Disjoint (interior (tile (outer B) 1 g)) (interior (tile (outer B) 1 g'))
  ii : ∀ g ∈ Q, ∀ g' ∈ Q, g ≠ g' → Disjoint (interior (tile B h g)) (interior (tile B h g'))
  fi : ∀ g ∈ P, ∀ g' ∈ Q, Disjoint (interior (tile (outer B) 1 g)) (interior (tile B h g'))
  finF : LocallyFinite fun g : P => tile (outer B) 1 g.1
  finI : LocallyFinite fun g : Q => tile B h g.1
  /-- Two frames that share a wall differ by T or its inverse. -/
  ruleF : ∀ g ∈ P, ∀ g' ∈ P, g ≠ g' → Wall (tile (outer B) 1 g) (tile (outer B) 1 g') →
    g' = g * (1, shift 1) ∨ g' = g * (1, shift 1)⁻¹
  /-- Two inserts that share a wall differ by U or its inverse. -/
  ruleI : ∀ g ∈ Q, ∀ g' ∈ Q, g ≠ g' → Wall (tile B h g) (tile B h g') →
    g' = g * (ρ, shift h) ∨ g' = g * (ρ, shift h)⁻¹

/-- A symmetry keeps both families of placements. -/
def Symmetry (P Q : Set (Motion K)) (s : Motion K) : Prop :=
  (∀ g, s * g ∈ P ↔ g ∈ P) ∧ (∀ g, s * g ∈ Q ↔ g ∈ Q)

section Regions
variable {μ : Measure K} {B : Set K}
theorem outer_closed : IsClosed (outer B) := isOpen_interior.isClosed_compl
theorem interior_outer (r : Region μ B) : interior (outer B) = Bᶜ := by
  rw [outer, interior_compl, r.regular]
theorem outer_regular (r : Region μ B) : closure (interior (outer B)) = outer B := by
  rw [interior_outer r, closure_compl, outer]
theorem outer_null (r : Region μ B) : μ (frontier (outer B)) = 0 := by
  rw [outer, frontier_compl]
  refine measure_mono_null ?_ r.null
  intro x hx
  rw [frontier, interior_interior] at hx
  rw [frontier, r.closed.closure_eq]
  exact ⟨r.regular ▸ hx.1, hx.2⟩
theorem outer_measure (r : Region μ B) : μ.real (outer B) = 1 - μ.real B := by
  have := r.prob
  rw [outer, probReal_compl_eq_one_sub isOpen_interior.measurableSet]
  congr 1
  refine le_antisymm (measureReal_mono interior_subset) ?_
  have : μ B ≤ μ (interior B) + μ (frontier B) := by
    refine (measure_mono ?_).trans (measure_union_le _ _)
    intro x hx
    by_cases h : x ∈ interior B
    · exact Or.inl h
    · exact Or.inr ⟨subset_closure hx, h⟩
  rw [r.null, add_zero] at this
  exact ENNReal.toReal_mono (measure_ne_top _ _) this
end Regions

theorem image_interior (φ : K ≃ᵢ K) (S : Set K) : interior (φ '' S) = φ '' interior S :=
  (φ.toHomeomorph.image_interior S).symm
theorem image_frontier (φ : K ≃ᵢ K) (S : Set K) : frontier (φ '' S) = φ '' frontier S :=
  (φ.toHomeomorph.image_frontier S).symm
theorem image_closure (φ : K ≃ᵢ K) (S : Set K) : closure (φ '' S) = φ '' closure S :=
  (φ.toHomeomorph.image_closure S).symm
theorem image_closed (φ : K ≃ᵢ K) {S : Set K} (h : IsClosed S) : IsClosed (φ '' S) :=
  φ.toHomeomorph.isClosedMap _ h

theorem interior_tile (S : Set K) (h : ℝ) (h0 : 0 ≤ h) (g : Motion K) :
    interior (tile S h g) = (g.1 '' interior S) ×ˢ Ioo (lo g.2 h) (lo g.2 h + h) := by
  rw [tile_eq S h h0, interior_prod_eq, interior_Icc, image_interior]

/-- Two tiles with overlapping bases, one standing on the other, share a wall. -/
theorem wall_of_stack (S : Set K) (h : ℝ) (h0 : 0 < h) (g g' : Motion K)
    (ov : ((g.1 '' interior S) ∩ (g'.1 '' interior S)).Nonempty)
    (st : lo g'.2 h = lo g.2 h + h ∨ lo g'.2 h + h = lo g.2 h) :
    Wall (tile S h g) (tile S h g') := by
  have op : ∀ g : Motion K, IsOpen (g.1 '' interior S) := fun g =>
    g.1.toHomeomorph.isOpenMap _ isOpen_interior
  have sub : ∀ g : Motion K, g.1 '' interior S ⊆ g.1 '' S := fun g => image_mono interior_subset
  have fr : ∀ x ∈ g.1 '' interior S, ∀ t, (x, t) ∈ frontier (tile S h g) ↔
      t = lo g.2 h ∨ t = lo g.2 h + h := by
    intro x hx t
    rw [frontier, interior_tile S h h0.le, tile_eq S h h0.le, closure_prod_eq, closure_Icc]
    constructor
    · rintro ⟨⟨_, a, b⟩, c⟩
      by_contra hn
      push Not at hn
      exact c ⟨hx, lt_of_le_of_ne a (Ne.symm hn.1), lt_of_le_of_ne b hn.2⟩
    · intro c
      refine ⟨⟨subset_closure (sub g hx), ?_⟩, fun d => ?_⟩
      · rcases c with rfl | rfl <;> constructor <;> dsimp only <;> linarith
      · obtain ⟨_, a, b⟩ := d
        dsimp only at a b
        rcases c with rfl | rfl <;> linarith
  obtain ⟨x, hx, hx'⟩ := ov
  rcases st with st | st
  · refine ⟨((g.1 '' interior S) ∩ (g'.1 '' interior S)) ×ˢ Ioi (lo g.2 h),
      ((op g).inter (op g')).prod isOpen_Ioi, ⟨(x, lo g.2 h + h), ⟨⟨hx, hx'⟩, ?_⟩, ?_⟩, ?_⟩
    · change lo g.2 h < lo g.2 h + h; linarith
    · exact (fr x hx _).mpr (Or.inr rfl)
    · rintro ⟨y, t⟩ ⟨⟨⟨y1, y2⟩, ht⟩, f⟩
      change lo g.2 h < t at ht
      rw [tile_eq S h h0.le]
      refine ⟨sub g' y2, ?_⟩
      rcases (fr y y1 t).mp f with rfl | rfl
      · exact absurd ht (lt_irrefl _)
      · constructor <;> dsimp only <;> linarith
  · refine ⟨((g.1 '' interior S) ∩ (g'.1 '' interior S)) ×ˢ Iio (lo g.2 h + h),
      ((op g).inter (op g')).prod isOpen_Iio, ⟨(x, lo g.2 h), ⟨⟨hx, hx'⟩, ?_⟩, ?_⟩, ?_⟩
    · change lo g.2 h < lo g.2 h + h; linarith
    · exact (fr x hx _).mpr (Or.inl rfl)
    · rintro ⟨y, t⟩ ⟨⟨⟨y1, y2⟩, ht⟩, f⟩
      change t < lo g.2 h + h at ht
      rw [tile_eq S h h0.le]
      refine ⟨sub g' y2, ?_⟩
      rcases (fr y y1 t).mp f with rfl | rfl
      · constructor <;> dsimp only <;> linarith
      · exact absurd ht (lt_irrefl _)

/-! ### Counting at an ordinary height -/

/-- The endpoints of the height intervals of a family of tiles. -/
def ends (P : Set (Motion K)) (h : ℝ) : Set ℝ := {e | ∃ g ∈ P, e = lo g.2 h ∨ e = lo g.2 h + h}

theorem ends_finite [CompactSpace K] (S : Set K) (ne : S.Nonempty) (h : ℝ) (h0 : 0 ≤ h)
    (P : Set (Motion K)) (fin : LocallyFinite fun g : P => tile S h g.1) (a b : ℝ) :
    (ends P h ∩ Icc a b).Finite := by
  have f := fin.finite_nonempty_inter_compact (isCompact_univ.prod (isCompact_Icc (a := a) (b := b)))
  refine ((f.image fun g : P => lo g.1.2 h).union (f.image fun g : P => lo g.1.2 h + h)).subset ?_
  rintro e ⟨⟨g, hg, he⟩, hab⟩
  obtain ⟨x, hx⟩ := ne
  have meets : (tile S h g ∩ univ ×ˢ Icc a b).Nonempty := by
    refine ⟨(g.1 x, e), ?_, trivial, hab⟩
    rw [tile_eq S h h0]
    refine ⟨mem_image_of_mem _ hx, ?_⟩
    rcases he with rfl | rfl <;> constructor <;> dsimp only <;> linarith
  rcases he with rfl | rfl
  · exact Or.inl ⟨⟨g, hg⟩, meets, rfl⟩
  · exact Or.inr ⟨⟨g, hg⟩, meets, rfl⟩

theorem null_overlap {μ : Measure K} {S S' : Set K} (n : μ (frontier S) = 0) (n' : μ (frontier S') = 0) (d : Disjoint (interior S) (interior S')) :
    AEDisjoint μ S S' := by
  refine measure_mono_null (t := frontier S ∪ frontier S') ?_ (measure_union_null n n')
  rintro x ⟨a, b⟩
  by_cases h : x ∈ interior S
  · refine Or.inr ⟨subset_closure b, fun h' => disjoint_left.mp d h h'⟩
  · exact Or.inl ⟨subset_closure a, h⟩

/-- Placements whose interior meets the slice at height t. -/
def at' (P : Set (Motion K)) (h t : ℝ) : Set (Motion K) :=
  {g | g ∈ P ∧ lo g.2 h < t ∧ t < lo g.2 h + h}

theorem at_finite [CompactSpace K] (S : Set K) (ne : S.Nonempty) (h : ℝ) (h0 : 0 ≤ h)
    (P : Set (Motion K)) (fin : LocallyFinite fun g : P => tile S h g.1) (t : ℝ) :
    (at' P h t).Finite := by
  have f := fin.finite_nonempty_inter_compact (isCompact_univ.prod (isCompact_singleton (x := t)))
  refine (f.image Subtype.val).subset ?_
  rintro g ⟨hg, a, b⟩
  obtain ⟨x, hx⟩ := ne
  refine ⟨⟨g, hg⟩, ⟨(g.1 x, t), ?_, trivial, rfl⟩, rfl⟩
  rw [tile_eq S h h0]
  exact ⟨mem_image_of_mem _ hx, a.le, b.le⟩

theorem bases_disjoint (S S' : Set K) (h h' : ℝ) (h0 : 0 ≤ h) (h0' : 0 ≤ h') (g g' : Motion K)
    (t : ℝ) (a : lo g.2 h < t ∧ t < lo g.2 h + h) (b : lo g'.2 h' < t ∧ t < lo g'.2 h' + h')
    (d : Disjoint (interior (tile S h g)) (interior (tile S' h' g'))) :
    Disjoint (interior (g.1 '' S)) (interior (g'.1 '' S')) := by
  rw [interior_tile S h h0, interior_tile S' h' h0'] at d
  rw [image_interior, image_interior, disjoint_left]
  intro x hx hx'
  exact disjoint_left.mp d (show ((x, t) : K × ℝ) ∈ _ from ⟨hx, a⟩) ⟨hx', b⟩

theorem union_measure {μ : Measure K} (inv : ∀ φ : K ≃ᵢ K, ∀ S, μ (φ '' S) = μ S) (S : Set K)
    (c : IsClosed S) (n : μ (frontier S) = 0) (F : Finset (Motion K))
    (d : ∀ g ∈ F, ∀ g' ∈ F, g ≠ g' → Disjoint (interior (g.1 '' S)) (interior (g'.1 '' S))) :
    μ (⋃ g ∈ F, g.1 '' S) = F.card * μ S := by
  rw [measure_biUnion_finset₀]
  · simp [inv]
  · intro g hg g' hg' hne
    refine null_overlap ?_ ?_ (d g hg g' hg' hne)
    · rw [image_frontier, inv, n]
    · rw [image_frontier, inv, n]
  · intro g _; exact (image_closed _ c).measurableSet.nullMeasurableSet

/-- **Irrational volume.** Copies of a region of irrational volume never tile the section alone. -/
theorem region_of_irrational {μ : Measure K} {B : Set K} (prob : IsProbabilityMeasure μ)
    (inv : ∀ φ : K ≃ᵢ K, ∀ S, μ (φ '' S) = μ S) (closed : IsClosed B)
    (regular : closure (interior B) = B) (null : μ (frontier B) = 0)
    (irr : Irrational (μ.real B)) (small : μ.real B < 1 / 2) : Region μ B where
  prob := prob
  inv := inv
  closed := closed
  regular := regular
  null := null
  positive := lt_of_le_of_ne measureReal_nonneg fun e => irr ⟨0, by rw [← e]; simp⟩
  small := small
  alone F d e := by
    have u := union_measure inv B closed null F d
    rw [e, measure_univ] at u
    have := congrArg ENNReal.toReal u
    rw [ENNReal.toReal_mul, ENNReal.toReal_one, ENNReal.toReal_natCast] at this
    have hne := (count (μ.real B) irr 0 F.card (by rw [Nat.cast_zero, zero_mul, zero_add]; exact this.symm)).1
    omega

section Main
variable [CompactSpace K] {μ : Measure K} {B : Set K} {ρ : K ≃ᵢ K} {h : ℝ} {P Q : Set (Motion K)}

theorem region_nonempty (r : Region μ B) : B.Nonempty := by
  by_contra hn
  rw [not_nonempty_iff_eq_empty] at hn
  have := r.positive
  rw [hn, measureReal_empty] at this
  exact lt_irrefl _ this
theorem outer_nonempty (r : Region μ B) : (outer B).Nonempty := by
  by_contra hn
  rw [not_nonempty_iff_eq_empty] at hn
  have := outer_measure r
  rw [hn, measureReal_empty] at this
  linarith [r.small]

/-- One frame and one insert meet each ordinary slice. -/
theorem one_each (r : Region μ B) (h0 : 0 < h) (L : Legal B ρ h P Q) (t : ℝ)
    (ht : t ∉ ends P 1 ∪ ends Q h) : (∃! g, g ∈ at' P 1 t) ∧ ∃! g, g ∈ at' Q h t := by
  classical
  have := r.prob
  have fP := at_finite (outer B) (outer_nonempty r) 1 zero_le_one P L.finF t
  have fQ := at_finite B (region_nonempty r) h h0.le Q L.finI t
  set F := fP.toFinset with hF
  set G := fQ.toFinset with hG
  have mF : ∀ g, g ∈ F ↔ g ∈ at' P 1 t := fun g => fP.mem_toFinset
  have mG : ∀ g, g ∈ G ↔ g ∈ at' Q h t := fun g => fQ.mem_toFinset
  have u1 := union_measure r.inv (outer B) outer_closed (outer_null r) F (fun g hg g' hg' hne =>
    bases_disjoint _ _ 1 1 zero_le_one zero_le_one g g' t ((mF g).mp hg).2 ((mF g').mp hg').2
      (L.ff g ((mF g).mp hg).1 g' ((mF g').mp hg').1 hne))
  have u2 := union_measure r.inv B r.closed r.null G (fun g hg g' hg' hne =>
    bases_disjoint _ _ h h h0.le h0.le g g' t ((mG g).mp hg).2 ((mG g').mp hg').2
      (L.ii g ((mG g).mp hg).1 g' ((mG g').mp hg').1 hne))
  have all : (⋃ g ∈ F, g.1 '' outer B) ∪ (⋃ g ∈ G, g.1 '' B) = univ := by
    refine eq_univ_of_forall fun x => ?_
    rcases L.cover (x, t) with ⟨g, hg, hx⟩ | ⟨g, hg, hx⟩
    · rw [tile_eq _ _ zero_le_one] at hx
      obtain ⟨hx, a, b⟩ := hx
      refine Or.inl (mem_biUnion ((mF g).mpr ⟨hg, lt_of_le_of_ne a fun e => ?_,
        lt_of_le_of_ne b fun e => ?_⟩) hx)
      · exact ht (Or.inl ⟨g, hg, Or.inl e.symm⟩)
      · exact ht (Or.inl ⟨g, hg, Or.inr e⟩)
    · rw [tile_eq _ _ h0.le] at hx
      obtain ⟨hx, a, b⟩ := hx
      refine Or.inr (mem_biUnion ((mG g).mpr ⟨hg, lt_of_le_of_ne a fun e => ?_,
        lt_of_le_of_ne b fun e => ?_⟩) hx)
      · exact ht (Or.inr ⟨g, hg, Or.inl e.symm⟩)
      · exact ht (Or.inr ⟨g, hg, Or.inr e⟩)
  have sep : AEDisjoint μ (⋃ g ∈ F, g.1 '' outer B) (⋃ g ∈ G, g.1 '' B) := by
    refine measure_mono_null (t := ⋃ g ∈ F, ⋃ g' ∈ G, g.1 '' outer B ∩ g'.1 '' B) ?_ ?_
    · rintro x ⟨a, b⟩
      simp only [mem_iUnion] at a b ⊢
      obtain ⟨g, hg, a⟩ := a
      obtain ⟨g', hg', b⟩ := b
      exact ⟨g, hg, g', hg', a, b⟩
    refine (measure_biUnion_null_iff F.countable_toSet).mpr fun g hg => ?_
    refine (measure_biUnion_null_iff G.countable_toSet).mpr fun g' hg' => ?_
    refine null_overlap ?_ ?_
      (bases_disjoint _ _ 1 h zero_le_one h0.le g g' t ((mF g).mp hg).2 ((mG g').mp hg').2
        (L.fi g ((mF g).mp hg).1 g' ((mG g').mp hg').1))
    · rw [image_frontier, r.inv, outer_null r]
    · rw [image_frontier, r.inv, r.null]
  have meas : NullMeasurableSet (⋃ g ∈ G, g.1 '' B) μ :=
    (G.measurableSet_biUnion fun g _ => (image_closed _ r.closed).measurableSet).nullMeasurableSet
  have total : μ univ = F.card * μ (outer B) + G.card * μ B := by
    rw [← all, measure_union₀ meas sep, u1, u2]
  have real : (F.card : ℝ) * (1 - μ.real B) + G.card * μ.real B = 1 := by
    have := congrArg ENNReal.toReal total
    rw [measure_univ, ENNReal.toReal_add (ENNReal.mul_ne_top (by simp) (measure_ne_top _ _))
      (ENNReal.mul_ne_top (by simp) (measure_ne_top _ _)), ENNReal.toReal_mul, ENNReal.toReal_mul] at this
    simp only [ENNReal.toReal_one, ENNReal.toReal_natCast] at this
    rw [← outer_measure r]
    exact this.symm
  have some : F.card ≠ 0 := by
    intro e
    rw [Finset.card_eq_zero.mp e] at all
    refine r.alone G (fun g hg g' hg' hne => bases_disjoint _ _ h h h0.le h0.le g g' t
      ((mG g).mp hg).2 ((mG g').mp hg').2 (L.ii g ((mG g).mp hg).1 g' ((mG g').mp hg').1 hne)) ?_
    simpa using all
  obtain ⟨c1, c2⟩ := count_small _ r.positive r.small _ _ some real
  constructor
  · obtain ⟨g, hg⟩ := Finset.card_eq_one.mp c1
    exact ⟨g, (mF g).mp (by simp [hg]), fun g' hg' => by simpa [hg] using (mF g').mpr hg'⟩
  · obtain ⟨g, hg⟩ := Finset.card_eq_one.mp c2
    exact ⟨g, (mG g).mp (by simp [hg]), fun g' hg' => by simpa [hg] using (mG g').mpr hg'⟩

/-! ### Both stacks are forced -/

theorem all_ends_finite (r : Region μ B) (h0 : 0 < h) (L : Legal B ρ h P Q) (a b : ℝ) :
    ((ends P 1 ∪ ends Q h) ∩ Icc a b).Finite := by
  rw [union_inter_distrib_right]
  exact (ends_finite _ (outer_nonempty r) 1 zero_le_one P L.finF a b).union
    (ends_finite _ (region_nonempty r) h h0.le Q L.finI a b)

/-- Every open interval of heights holds an ordinary one. -/
theorem ordinary (E : Set ℝ) (hE : ∀ a b, (E ∩ Icc a b).Finite) (a b : ℝ) (hab : a < b) :
    ∃ t, a < t ∧ t < b ∧ t ∉ E := by
  by_contra hn
  push Not at hn
  refine (Ioo_infinite hab) ((hE a b).subset fun t ht => ⟨hn t ht.1 ht.2, ht.1.le, ht.2.le⟩)

theorem lo_mul (g : Motion K) (x : K ≃ᵢ K) (h : ℝ) :
    ∃ ε : ℝ, (ε = 1 ∨ ε = -1) ∧ (∀ c u, g.2 (u + c) = g.2 u + ε * c) ∧
      ∀ k : ℤ, lo (g * (x, shift h) ^ k).2 h = lo g.2 h + ε * (k * h) := by
  obtain ⟨ε, hε, f⟩ := line_form g.2
  refine ⟨ε, hε, fun c u => by rw [f, f u]; ring, fun k => ?_⟩
  have e : ∀ u, (g * (x, shift h) ^ k).2 u = g.2 u + ε * (k * h) := by
    intro u
    change g.2 ((shift h ^ k) u) = _
    rw [shift_zpow, shift_apply, f, f u]; ring
  unfold lo
  rw [e, e, min_add_add_right]

/-- A family that covers ordinary heights once and is closed under its step is one stack. -/
theorem one_stack (x : K ≃ᵢ K) (h : ℝ) (h0 : 0 < h) (P : Set (Motion K)) (E : Set ℝ)
    (hE : ∀ a b, (E ∩ Icc a b).Finite) (he : ends P h ⊆ E)
    (uniq : ∀ t ∉ E, ∃! g, g ∈ at' P h t)
    (rule : ∀ g ∈ P, ∀ g' ∈ P, lo g'.2 h = lo g.2 h + h ∨ lo g'.2 h + h = lo g.2 h →
      g' = g * (x, shift h) ∨ g' = g * (x, shift h)⁻¹)
    (g : Motion K) (hg : g ∈ P) : P = range fun k : ℤ => g * (x, shift h) ^ k := by
  have uniq' : ∀ t ∉ E, ∃! i : P, lo i.1.2 h < t ∧ t < lo i.1.2 h + h := by
    intro t ht
    obtain ⟨g, hg, u⟩ := uniq t ht
    exact ⟨⟨g, hg.1⟩, hg.2, fun j hj => Subtype.ext (u j.1 ⟨j.2, hj⟩)⟩
  have closed : ∀ g ∈ P, g * (x, shift h) ∈ P ∧ g * (x, shift h)⁻¹ ∈ P := by
    intro g hg
    obtain ⟨⟨a, ha⟩, a1⟩ := next (fun i : P => lo i.1.2 h) h h0 E hE
      (fun i => he ⟨i.1, i.2, Or.inl rfl⟩) uniq' ⟨g, hg⟩
    obtain ⟨⟨b, hb⟩, b1⟩ := previous (fun i : P => lo i.1.2 h) h h0 E hE
      (fun i => he ⟨i.1, i.2, Or.inr rfl⟩) uniq' ⟨g, hg⟩
    dsimp only at a1 b1
    have ne : a ≠ b := by rintro rfl; linarith
    rcases rule g hg a ha (Or.inl a1) with e | e <;> rcases rule g hg b hb (Or.inr b1) with e' | e'
    · exact absurd (e.trans e'.symm) ne
    · exact ⟨e ▸ ha, e' ▸ hb⟩
    · exact ⟨e' ▸ hb, e ▸ ha⟩
    · exact absurd (e.trans e'.symm) ne
  have powers : ∀ k : ℤ, g * (x, shift h) ^ k ∈ P := by
    intro k
    induction k with
    | zero => simpa using hg
    | succ n ih => rw [zpow_add_one, ← mul_assoc]; exact (closed _ ih).1
    | pred n ih => rw [zpow_sub_one, ← mul_assoc]; exact (closed _ ih).2
  refine Subset.antisymm (fun q hq => ?_) (by rintro _ ⟨k, rfl⟩; exact powers k)
  obtain ⟨t, t1, t2, tE⟩ := ordinary E hE (lo q.2 h) (lo q.2 h + h) (by linarith)
  obtain ⟨ε, hε, _, hlo⟩ := lo_mul g x h
  obtain ⟨k, k1, k2⟩ : ∃ k : ℤ, lo g.2 h + ε * (k * h) ≤ t ∧ t < lo g.2 h + ε * (k * h) + h := by
    have f1 := Int.floor_le ((t - lo g.2 h) / h)
    have f2 := Int.lt_floor_add_one ((t - lo g.2 h) / h)
    rw [le_div_iff₀ h0] at f1
    rw [div_lt_iff₀ h0] at f2
    rcases hε with rfl | rfl
    · exact ⟨_, by linarith, by linarith⟩
    · refine ⟨-⌊(t - lo g.2 h) / h⌋, ?_, ?_⟩ <;> push_cast <;> linarith
  have mem := powers k
  rw [← hlo] at k1 k2
  have strict : lo (g * (x, shift h) ^ k).2 h ≠ t := fun e => tE (he ⟨_, mem, Or.inl e.symm⟩)
  exact ⟨k, (uniq t tE).unique ⟨mem, lt_of_le_of_ne k1 strict, k2⟩ ⟨hq, t1, t2⟩⟩

/-- Two frames always have overlapping bases. -/
theorem frames_overlap (r : Region μ B) (g g' : Motion K) :
    ((g.1 '' interior (outer B)) ∩ (g'.1 '' interior (outer B))).Nonempty := by
  have := r.prob
  rw [← image_interior, ← image_interior]
  by_contra hn
  have d := disjoint_iff_inter_eq_empty.mpr (not_nonempty_iff_eq_empty.mp hn)
  have a : AEDisjoint μ (g.1 '' outer B) (g'.1 '' outer B) := null_overlap
    (by rw [image_frontier, r.inv, outer_null r]) (by rw [image_frontier, r.inv, outer_null r]) d
  have u := measure_union₀ (image_closed g'.1 (outer_closed (B := B))).measurableSet.nullMeasurableSet a
  rw [r.inv, r.inv] at u
  have le : μ (g.1 '' outer B ∪ g'.1 '' outer B) ≤ 1 := prob_le_one
  rw [u] at le
  have := ENNReal.toReal_mono ENNReal.one_ne_top le
  rw [ENNReal.toReal_add (measure_ne_top _ _) (measure_ne_top _ _), ENNReal.toReal_one] at this
  have m := outer_measure r
  rw [measureReal_def] at m
  rw [m] at this
  linarith [r.small]

/-- **The forced form.** Every legal tiling consists of one stack of frames and one of inserts. -/
theorem forced (r : Region μ B) (h0 : 0 < h) (L : Legal B ρ h P Q) :
    ∃ g q : Motion K, P = range (fun k : ℤ => g * (1, shift 1) ^ k) ∧
      Q = range fun k : ℤ => q * (ρ, shift h) ^ k := by
  have hE := all_ends_finite r h0 L
  have one := one_each r h0 L
  obtain ⟨t, _, _, ht⟩ := ordinary _ hE 0 1 one_pos
  obtain ⟨⟨g, hg, _⟩, ⟨q, hq, _⟩⟩ := one t ht
  have neq : ∀ (h : ℝ) (_ : 0 < h) (a b : Motion K),
      lo b.2 h = lo a.2 h + h ∨ lo b.2 h + h = lo a.2 h → a ≠ b := by
    rintro h h0 a b st rfl; rcases st with s | s <;> linarith
  have FP := one_stack 1 1 one_pos P _ hE subset_union_left (fun t ht => (one t ht).1)
    (fun a ha b hb st => L.ruleF a ha b hb (neq 1 one_pos a b st)
      (wall_of_stack _ 1 one_pos a b (frames_overlap r a b) st)) g hg.1
  have base : ∀ a ∈ P, a.1 = g.1 := by
    intro a ha
    rw [FP] at ha
    obtain ⟨k, rfl⟩ := ha
    change g.1 * (1 : K ≃ᵢ K) ^ k = g.1
    rw [one_zpow, mul_one]
  have sec : ∀ a ∈ Q, a.1 '' B = g.1 '' B := by
    intro a ha
    obtain ⟨t, t1, t2, ht⟩ := ordinary _ hE (lo a.2 h) (lo a.2 h + h) (by linarith)
    obtain ⟨⟨b, hb, ub⟩, uq⟩ := one t ht
    have hbg := base b hb.1
    refine Subset.antisymm ?_ ?_
    · have d := bases_disjoint _ _ 1 h zero_le_one h0.le b a t hb.2 ⟨t1, t2⟩ (L.fi b hb.1 a ha)
      have s : interior (a.1 '' B) ⊆ g.1 '' B := by
        intro x hx
        by_contra hn
        refine disjoint_left.mp d ?_ hx
        rw [image_interior, interior_outer r, hbg]
        refine ⟨g.1.symm x, fun hB => hn ⟨_, hB, g.1.apply_symm_apply x⟩, g.1.apply_symm_apply x⟩
      have := closure_minimal s (image_closed g.1 r.closed)
      rwa [image_interior, image_closure, r.regular] at this
    · have s : g.1 '' interior B ⊆ a.1 '' B := by
        rintro _ ⟨y, hy, rfl⟩
        rcases L.cover (g.1 y, t) with ⟨c, hc, hx⟩ | ⟨c, hc, hx⟩
        · exfalso
          rw [tile, base c hc] at hx
          obtain ⟨z, hz, e⟩ := hx.1
          exact hz (g.1.injective e ▸ hy)
        · have hx2 := hx
          rw [tile_eq _ _ h0.le] at hx
          have cat : c ∈ at' Q h t := by
            refine ⟨hc, lt_of_le_of_ne hx.2.1 fun e => ?_, lt_of_le_of_ne hx.2.2 fun e => ?_⟩
            · exact ht (Or.inr ⟨c, hc, Or.inl e.symm⟩)
            · exact ht (Or.inr ⟨c, hc, Or.inr e⟩)
          rw [uq.unique cat ⟨ha, t1, t2⟩] at hx2
          exact hx2.1
      have := closure_minimal s (image_closed a.1 r.closed)
      rwa [image_closure, r.regular] at this
  have inner : (interior B).Nonempty := by
    rw [← ne_empty_iff_nonempty]
    intro e
    have := region_nonempty r
    rw [← r.regular, e, closure_empty] at this
    exact not_nonempty_empty this
  refine ⟨g, q, FP, one_stack ρ h h0 Q _ hE subset_union_right (fun t ht => (one t ht).2)
    (fun a ha b hb st => L.ruleI a ha b hb (neq h h0 a b st) (wall_of_stack _ h h0 a b ?_ st)) q hq.1⟩
  rw [← image_interior, ← image_interior, sec a ha, sec b hb, inter_self, image_interior]
  exact inner.image _

/-- **The period test.** A motion keeps a legal tiling exactly when it is a vertical shift by an
integer k that equals m insert heights, where m turns of the insert amount to no turn. -/
theorem period_test (r : Region μ B) (h0 : 0 < h) (L : Legal B ρ h P Q) (s : Motion K) :
    Symmetry P Q s ↔ ∃ k m : ℤ, s = (1, shift k) ∧ (k : ℝ) = m * h ∧ ρ ^ m = 1 := by
  obtain ⟨g, q, hP, hQ⟩ := forced r h0 L
  obtain ⟨ε, hε, fg, _⟩ := lo_mul g 1 1
  obtain ⟨ε', hε', fq, _⟩ := lo_mul q ρ h
  have gT : ∀ k : ℤ, g * (1, shift 1) ^ k = (1, shift (ε * k)) * g := by
    intro k
    refine Prod.ext ?_ ?_
    · change g.1 * (1 : K ≃ᵢ K) ^ k = 1 * g.1
      rw [one_zpow, one_mul, mul_one]
    · ext u
      change g.2 ((shift 1 ^ k) u) = g.2 u + ε * k
      rw [shift_zpow, shift_apply, fg, mul_one]
  have qU2 : ∀ (m : ℤ) u, (q * (ρ, shift h) ^ m).2 u = q.2 u + ε' * (m * h) := by
    intro m u
    change q.2 ((shift h ^ m) u) = _
    rw [shift_zpow, shift_apply, fq]
  constructor
  · rintro ⟨s1, s2⟩
    have a : s * g ∈ P := (s1 g).mpr (hP ▸ ⟨0, by simp⟩)
    have b : s * q ∈ Q := (s2 q).mpr (hQ ▸ ⟨0, by simp⟩)
    rw [hP] at a; rw [hQ] at b
    obtain ⟨k, hk⟩ := a
    obtain ⟨m, hm⟩ := b
    dsimp only at hk hm
    rw [gT] at hk
    have hs := (mul_right_cancel hk).symm
    have turn : ρ ^ m = 1 := by
      have := congrArg Prod.fst hm
      rw [hs] at this
      change q.1 * ρ ^ m = 1 * q.1 at this
      rwa [one_mul, mul_eq_left] at this
    have rise : ε * k = ε' * (m * h) := by
      have := congrArg (fun x : Motion K => x.2 0) hm
      simp only [qU2] at this
      rw [hs] at this
      change _ = q.2 0 + ε * k at this
      linarith
    rcases hε with rfl | rfl <;> rcases hε' with rfl | rfl
    · exact ⟨k, m, by rw [hs, one_mul], by linarith, turn⟩
    · exact ⟨k, -m, by rw [hs, one_mul], by push_cast; linarith, by rw [zpow_neg, turn, inv_one]⟩
    · exact ⟨-k, m, by rw [hs]; push_cast; ring_nf, by push_cast; linarith, turn⟩
    · exact ⟨-k, -m, by rw [hs]; push_cast; ring_nf, by push_cast; linarith,
        by rw [zpow_neg, turn, inv_one]⟩
  · rintro ⟨k, m, rfl, rise, turn⟩
    have one : ∃ i : ℤ, (1, shift (k : ℝ)) * g = g * (1, shift 1) ^ i := by
      rcases hε with e | e
      · exact ⟨k, by rw [gT, e, one_mul]⟩
      · exact ⟨-k, by rw [gT, e]; push_cast; ring_nf⟩
    have two : ∃ i : ℤ, (1, shift (k : ℝ)) * q = q * (ρ, shift h) ^ i := by
      have form : ∀ i : ℤ, ρ ^ i = 1 → ε' * (i * h) = k →
          (1, shift (k : ℝ)) * q = q * (ρ, shift h) ^ i := by
        intro i h1 h2
        refine Prod.ext ?_ ?_
        · change 1 * q.1 = q.1 * ρ ^ i
          rw [h1, one_mul, mul_one]
        · ext u
          rw [qU2, h2]
          rfl
      rcases hε' with e | e
      · exact ⟨m, form m turn (by rw [e]; linarith)⟩
      · exact ⟨-m, form (-m) (by rw [zpow_neg, turn, inv_one]) (by rw [e]; push_cast; linarith)⟩
    have general : ∀ (a s τ : Motion K) (i : ℤ), s * a = a * τ ^ i → ∀ x,
        s * x ∈ range (fun k : ℤ => a * τ ^ k) ↔ x ∈ range fun k : ℤ => a * τ ^ k := by
      intro a s τ i hi x
      have comm : ∀ j : ℤ, s * (a * τ ^ j) = a * τ ^ (i + j) := by
        intro j; rw [← mul_assoc, hi, mul_assoc, ← zpow_add]
      constructor
      · rintro ⟨j, hj⟩
        refine ⟨j - i, ?_⟩
        dsimp only at hj ⊢
        apply mul_left_cancel (a := s)
        rw [comm, ← hj]; congr 2; ring
      · rintro ⟨j, rfl⟩
        exact ⟨i + j, (comm j).symm⟩
    obtain ⟨i, hi⟩ := one
    obtain ⟨j, hj⟩ := two
    exact ⟨by rw [hP]; exact general g _ _ i hi, by rw [hQ]; exact general q _ _ j hj⟩

/-- **No symmetry.** An irrational height, or an endless turn, leaves only the identity. -/
theorem trivial_symmetry (r : Region μ B) (h0 : 0 < h) (L : Legal B ρ h P Q)
    (hyp : Irrational h ∨ ∀ m : ℤ, ρ ^ m = 1 → m = 0) (s : Motion K) (hs : Symmetry P Q s) :
    s = 1 := by
  obtain ⟨k, m, rfl, rise, turn⟩ := (period_test r h0 L s).mp hs
  have m0 : m = 0 := by
    rcases hyp with irr | inf
    · by_contra hm
      refine irr ⟨(k : ℚ) / m, ?_⟩
      have : (m : ℝ) ≠ 0 := by exact_mod_cast hm
      push_cast
      rw [rise]; field_simp
    · exact inf m turn
  rw [m0, Int.cast_zero, zero_mul] at rise
  rw [rise]
  refine Prod.ext rfl ?_
  ext u
  change u + 0 = u
  rw [add_zero]

/-- **The rational control.** For height p/q in lowest terms and a turn of order t the least
positive period has height p t / gcd(q, t). -/
theorem least_period (r : Region μ B) (p q : ℕ) (p0 : 0 < p) (q0 : 0 < q) (cop : p.Coprime q)
    (t0 : 0 < orderOf ρ) (L : Legal B ρ ((p : ℝ) / q) P Q) :
    IsLeast {c : ℝ | 0 < c ∧ Symmetry P Q (1, shift c)} ((p * (orderOf ρ / q.gcd (orderOf ρ)) : ℕ) : ℝ) := by
  have qr : (0 : ℝ) < q := by exact_mod_cast q0
  have pr : (0 : ℝ) < p := by exact_mod_cast p0
  have h0 : (0 : ℝ) < (p : ℝ) / q := by positivity
  set t := orderOf ρ with ht
  set d := q.gcd t with hd
  have d0 : 0 < d := Nat.gcd_pos_of_pos_left _ q0
  obtain ⟨a, ha⟩ := Nat.gcd_dvd_left q t
  obtain ⟨b, hb⟩ := Nat.gcd_dvd_right q t
  rw [← hd] at ha hb
  have tb : t / d = b := by rw [hb, Nat.mul_div_cancel_left _ d0]
  have b0 : 0 < b := Nat.pos_of_mul_pos_left (hb ▸ t0) 
  have lcm : q.lcm t = q * b := by
    refine Nat.eq_of_mul_eq_mul_left d0 ?_
    rw [hd, Nat.gcd_mul_lcm, ← hd]
    calc q * t = q * (d * b) := by rw [← hb]
      _ = d * (q * b) := by ring
  rw [tb]
  refine ⟨⟨by exact_mod_cast Nat.mul_pos p0 b0, (period_test r h0 L _).mpr
    ⟨(p * b : ℕ), (q * b : ℕ), by rfl, by push_cast; field_simp, ?_⟩⟩, ?_⟩
  · rw [zpow_natCast, ← orderOf_dvd_iff_pow_eq_one, ← ht, ← lcm]; exact Nat.dvd_lcm_right _ _
  · rintro c ⟨c0, hc⟩
    obtain ⟨k, m, e, rise, turn⟩ := (period_test r h0 L _).mp hc
    have ck : c = k := by
      have := congrArg (fun x : Motion K => x.2 0) e
      simpa [shift_apply] using this
    have eq : (k : ℝ) * q = m * p := by rw [rise]; field_simp
    have eqz : k * q = m * p := by exact_mod_cast eq
    have kpos : 0 < k := by rw [ck] at c0; exact_mod_cast c0
    have mpos : 0 < m := by
      have : 0 < m * (p : ℤ) := by rw [← eqz]; exact mul_pos kpos (by exact_mod_cast q0)
      exact pos_of_mul_pos_left this (by positivity)
    obtain ⟨n, rfl⟩ := Int.eq_ofNat_of_zero_le mpos.le
    have q_dvd : q ∣ n := by
      have : (q : ℤ) ∣ n * p := ⟨k, by rw [← eqz]; ring⟩
      have : q ∣ n * p := by exact_mod_cast this
      exact (Nat.Coprime.dvd_mul_right cop.symm).mp this
    have t_dvd : t ∣ n := by
      rw [ht, orderOf_dvd_iff_pow_eq_one, ← zpow_natCast]; exact turn
    have l_dvd : q * b ∣ n := lcm ▸ Nat.lcm_dvd q_dvd t_dvd
    have le := Nat.le_of_dvd (by exact_mod_cast mpos) l_dvd
    have le' : ((q * b : ℕ) : ℝ) ≤ n := by exact_mod_cast le
    rw [ck]
    push_cast at le' eq ⊢
    have : (p : ℝ) * b * q ≤ k * q := by rw [eq]; nlinarith
    exact le_of_mul_le_mul_right this qr

/-! ### The tiling exists -/

theorem std (x : K ≃ᵢ K) (h : ℝ) (h0 : 0 < h) (k : ℤ) :
    lo (((x, shift h) : Motion K) ^ k).2 h = k * h := by
  change lo (shift h ^ k) h = _
  rw [shift_zpow, lo, shift_apply, shift_apply, min_eq_left (by linarith), zero_add]

theorem std_finite (S : Set K) (x : K ≃ᵢ K) (h : ℝ) (h0 : 0 < h) :
    LocallyFinite fun g : range (fun k : ℤ => ((x, shift h) : Motion K) ^ k) => tile S h g.1 := by
  rintro ⟨y, t⟩
  refine ⟨univ ×ˢ Ioo (t - 1) (t + 1), (isOpen_univ.prod isOpen_Ioo).mem_nhds
    ⟨trivial, by constructor <;> dsimp only <;> linarith⟩, ?_⟩
  have fin : (Icc ⌊(t - 1) / h - 1⌋ ⌈(t + 1) / h⌉ : Set ℤ).Finite := finite_Icc _ _
  refine Finite.of_finite_image ((fin.image fun k : ℤ => ((x, shift h) : Motion K) ^ k).subset ?_)
    Subtype.val_injective.injOn
  rintro _ ⟨⟨_, k, rfl⟩, ⟨⟨z, u⟩, hz, _, hu⟩, rfl⟩
  dsimp only at hz hu
  rw [tile_eq S h h0.le, std x h h0] at hz
  obtain ⟨_, a, b⟩ := hz
  dsimp only at a b hu
  refine ⟨k, ⟨?_, ?_⟩, rfl⟩
  · have : (⌊(t - 1) / h - 1⌋ : ℝ) ≤ k := by
      refine (Int.floor_le _).trans ?_
      rw [sub_le_iff_le_add, div_le_iff₀ h0]; linarith [hu.1]
    exact_mod_cast this
  · have : (k : ℝ) ≤ ⌈(t + 1) / h⌉ := by
      refine le_trans ?_ (Int.le_ceil _)
      rw [le_div_iff₀ h0]; linarith [hu.2]
    exact_mod_cast this

theorem std_disjoint (S : Set K) (x : K ≃ᵢ K) (h : ℝ) (h0 : 0 < h) (i j : ℤ) (ne : i ≠ j) :
    Disjoint (interior (tile S h (((x, shift h) : Motion K) ^ i)))
      (interior (tile S h (((x, shift h) : Motion K) ^ j))) := by
  rw [interior_tile S h h0.le, interior_tile S h h0.le, std x h h0, std x h h0, disjoint_left]
  rintro ⟨y, t⟩ ⟨_, a, b⟩ ⟨_, c, d⟩
  dsimp only at a b c d
  have e1 : (i : ℝ) < j + 1 := by nlinarith
  have e2 : (j : ℝ) < i + 1 := by nlinarith
  have e1 : i < j + 1 := by exact_mod_cast e1
  have e2 : j < i + 1 := by exact_mod_cast e2
  omega

theorem std_rule (S : Set K) (x : K ≃ᵢ K) (h : ℝ) (h0 : 0 < h) (i j : ℤ) (ne : i ≠ j)
    (w : Wall (tile S h (((x, shift h) : Motion K) ^ i)) (tile S h (((x, shift h) : Motion K) ^ j)))
    (cl : IsClosed S) :
    ((x, shift h) : Motion K) ^ j = (x, shift h) ^ i * (x, shift h) ∨
    ((x, shift h) : Motion K) ^ j = (x, shift h) ^ i * (x, shift h)⁻¹ := by
  obtain ⟨W, _, ⟨⟨y, t⟩, hW, hf⟩, sub⟩ := w
  have h1 := sub ⟨hW, hf⟩
  have c1 : IsClosed (tile S h (((x, shift h) : Motion K) ^ i)) := by
    rw [tile_eq S h h0.le]; exact (image_closed _ cl).prod isClosed_Icc
  have h2 := c1.frontier_subset hf
  rw [tile_eq S h h0.le, std x h h0] at h1 h2
  obtain ⟨_, a, b⟩ := h1
  obtain ⟨_, c, d⟩ := h2
  dsimp only at a b c d
  have e1 : (i : ℝ) ≤ j + 1 := by nlinarith
  have e2 : (j : ℝ) ≤ i + 1 := by nlinarith
  have e1 : i ≤ j + 1 := by exact_mod_cast e1
  have e2 : j ≤ i + 1 := by exact_mod_cast e2
  rw [← zpow_add_one, ← zpow_sub_one]
  rcases (by omega : j = i + 1 ∨ j = i - 1) with e | e
  · exact Or.inl (by rw [e])
  · exact Or.inr (by rw [e])

/-- **Existence.** The two upright stacks form a legal tiling. -/
theorem legal_exists (r : Region μ B) (h0 : 0 < h) (keep : ρ '' B = B) :
    Legal B ρ h (range fun k : ℤ => (1, shift 1) ^ k) (range fun k : ℤ => (ρ, shift h) ^ k) := by
  have pow1 : ∀ k : ℤ, ((((1, shift 1) : Motion K) ^ k).1 : K → K) '' outer B = outer B := by
    intro k
    change ((1 : K ≃ᵢ K) ^ k : K ≃ᵢ K) '' _ = _
    rw [one_zpow]; exact image_id _
  have sym : (ρ⁻¹ : K ≃ᵢ K) '' B = B := by
    nth_rw 1 [← keep]
    rw [← image_comp]
    have e : (ρ⁻¹ : K ≃ᵢ K) ∘ ρ = id := funext fun x => ρ.symm_apply_apply x
    rw [e, image_id]
  have powρ : ∀ k : ℤ, ((((ρ, shift h) : Motion K) ^ k).1 : K → K) '' B = B := by
    intro k
    change ((ρ ^ k : K ≃ᵢ K) : K → K) '' B = B
    induction k with
    | zero => rw [zpow_zero]; exact image_id _
    | succ n ih =>
      rw [zpow_add_one]
      change (fun x => (ρ ^ (n : ℤ) : K ≃ᵢ K) (ρ x)) '' B = B
      rw [← image_image (ρ ^ (n : ℤ) : K ≃ᵢ K) ρ, keep, ih]
    | pred n ih =>
      rw [zpow_sub_one]
      change (fun x => (ρ ^ (-(n : ℤ)) : K ≃ᵢ K) (ρ⁻¹ x)) '' B = B
      rw [← image_image (ρ ^ (-(n : ℤ)) : K ≃ᵢ K) (ρ⁻¹ : K ≃ᵢ K), sym, ih]
  constructor
  · rintro ⟨x, t⟩
    by_cases hx : x ∈ interior B
    · right
      refine ⟨_, ⟨⌊t / h⌋, rfl⟩, ?_⟩
      have f1 := Int.floor_le (t / h)
      have f2 := Int.lt_floor_add_one (t / h)
      rw [le_div_iff₀ h0] at f1
      rw [div_lt_iff₀ h0] at f2
      dsimp only
      rw [tile_eq _ _ h0.le, powρ, std ρ h h0]
      exact ⟨interior_subset hx, f1, by dsimp only; linarith⟩
    · left
      refine ⟨_, ⟨⌊t⌋, rfl⟩, ?_⟩
      dsimp only
      rw [tile_eq _ _ zero_le_one, pow1, std 1 1 one_pos]
      exact ⟨hx, by dsimp only; linarith [Int.floor_le t], by dsimp only; linarith [Int.lt_floor_add_one t]⟩
  · rintro _ ⟨i, rfl⟩ _ ⟨j, rfl⟩ ne
    exact std_disjoint _ 1 1 one_pos i j fun e => ne (by rw [e])
  · rintro _ ⟨i, rfl⟩ _ ⟨j, rfl⟩ ne
    exact std_disjoint _ ρ h h0 i j fun e => ne (by rw [e])
  · rintro _ ⟨i, rfl⟩ _ ⟨j, rfl⟩
    dsimp only
    rw [interior_tile _ _ zero_le_one, interior_tile _ _ h0.le, ← image_interior, ← image_interior,
      pow1, powρ, interior_outer r, disjoint_left]
    rintro ⟨y, t⟩ ⟨a, _⟩ ⟨b, _⟩
    exact a (interior_subset b)
  · exact std_finite _ 1 1 one_pos
  · exact std_finite _ ρ h h0
  · rintro _ ⟨i, rfl⟩ _ ⟨j, rfl⟩ ne w
    exact std_rule _ 1 1 one_pos i j (fun e => ne (by rw [e])) w outer_closed
  · rintro _ ⟨i, rfl⟩ _ ⟨j, rfl⟩ ne w
    exact std_rule _ ρ h h0 i j (fun e => ne (by rw [e])) w r.closed

/-- **Theorem B.** With insert height √2 and no turn a legal tiling exists, and every legal tiling
has only the identity as a symmetry. -/
theorem theorem_B (r : Region μ B) :
    (∃ P Q, Legal B 1 (Real.sqrt 2) P Q) ∧
    ∀ P Q, Legal B 1 (Real.sqrt 2) P Q → ∀ s, Symmetry P Q s → s = 1 :=
  ⟨⟨_, _, legal_exists r (by positivity) (image_id _)⟩,
    fun _ _ L s hs => trivial_symmetry r (by positivity) L (Or.inl irrational_sqrt_two) s hs⟩
end Main


/-! ### Round caps on a sphere

Theorem 4 of "Strongly aperiodic tilings of the four-dimensional model geometries" for S³ × ℝ. -/
section Sphere
open RealInnerProductSpace

/-- Four-dimensional space and its unit sphere S³. -/
abbrev E4 := EuclideanSpace ℝ (Fin 4)
noncomputable abbrev S3 := Metric.sphere (0 : E4) 1

/-- The closed round cap of points whose height along c is at least t. -/
def cap (c : S3) (t : ℝ) : Set S3 := {x | t ≤ ⟪(c : E4), (x : E4)⟫}

theorem unit (x : S3) : ‖(x : E4)‖ = 1 := by simp
theorem height_continuous (c : S3) : Continuous fun x : S3 => ⟪(c : E4), (x : E4)⟫ := by fun_prop
theorem cap_closed (c : S3) (t : ℝ) : IsClosed (cap c t) :=
  isClosed_le continuous_const (height_continuous c)
theorem above_interior (c : S3) (t : ℝ) (x : S3) (h : t < ⟪(c : E4), (x : E4)⟫) :
    x ∈ interior (cap c t) := by
  refine interior_maximal (t := {x : S3 | t < ⟪(c : E4), (x : E4)⟫}) (fun y hy => ?_)
    (isOpen_lt continuous_const (height_continuous c)) h
  exact le_of_lt (show t < ⟪(c : E4), (y : E4)⟫ from hy)

/-- Distance-preserving maps of the sphere keep heights. -/
theorem keeps_height (φ : S3 ≃ᵢ S3) (x y : S3) :
    ⟪((φ x : S3) : E4), ((φ y : S3) : E4)⟫ = ⟪(x : E4), (y : E4)⟫ := by
  have form : ∀ x y : S3, ⟪(x : E4), (y : E4)⟫ = 1 - dist x y ^ 2 / 2 := by
    intro x y
    have h := norm_sub_sq_real (x : E4) (y : E4)
    rw [unit, unit] at h
    rw [Subtype.dist_eq, dist_eq_norm, h]; ring
  rw [form, form, φ.dist_eq]

theorem image_cap (φ : S3 ≃ᵢ S3) (c : S3) (t : ℝ) : φ '' cap c t = cap (φ c) t := by
  ext y
  constructor
  · rintro ⟨x, hx, rfl⟩
    change t ≤ _
    rw [keeps_height]; exact hx
  · intro hy
    refine ⟨φ.symm y, ?_, φ.apply_symm_apply y⟩
    change t ≤ _
    rw [← keeps_height φ, φ.apply_symm_apply]; exact hy

/-- Near a boundary point of a cap there are points of every nearby height. -/
theorem near (c x : S3) (t : ℝ) (ht : |t| < 1) (hx : ⟪(c : E4), (x : E4)⟫ = t) (ε : ℝ) (ε0 : 0 < ε) :
    ∃ δ > 0, ∀ r, |r - t| < δ → ∃ y : S3, ⟪(c : E4), (y : E4)⟫ = r ∧ dist y x < ε := by
  have t2 : 0 < 1 - t ^ 2 := by nlinarith [abs_lt.mp ht]
  set s := Real.sqrt (1 - t ^ 2) with hs
  have s0 : 0 < s := Real.sqrt_pos.mpr t2
  have s2 : s ^ 2 = 1 - t ^ 2 := Real.sq_sqrt t2.le
  let w : E4 := s⁻¹ • ((x : E4) - t • (c : E4))
  have cc : ⟪(c : E4), (c : E4)⟫ = 1 := by rw [real_inner_self_eq_norm_sq, unit]; norm_num
  have xx : ⟪(x : E4), (x : E4)⟫ = 1 := by rw [real_inner_self_eq_norm_sq, unit]; norm_num
  have cw : ⟪(c : E4), w⟫ = 0 := by
    simp only [w, inner_smul_right, inner_sub_right]; rw [hx, cc]; ring
  have ww : ⟪w, w⟫ = 1 := by
    simp only [w, inner_smul_right, inner_smul_left, inner_sub_right, inner_sub_left]
    rw [cc, xx, real_inner_comm (c : E4) (x : E4), hx]
    simp only [conj_trivial]
    field_simp; rw [s2]; ring
  let p : ℝ → E4 := fun r => r • (c : E4) + Real.sqrt (1 - r ^ 2) • w
  have cont : Continuous p := by fun_prop
  have pt : p t = x := by
    change t • (c : E4) + s • s⁻¹ • ((x : E4) - t • (c : E4)) = x
    rw [smul_smul, mul_inv_cancel₀ s0.ne', one_smul]; abel
  obtain ⟨δ, δ0, hδ⟩ := Metric.continuous_iff.mp cont t ε ε0
  refine ⟨min δ (1 - |t|), by have : 0 < 1 - |t| := by linarith
                              positivity, fun r hr => ?_⟩
  have r1 : |r| < 1 := by
    have a := abs_sub_abs_le_abs_sub r t
    have b := hr.trans_le (min_le_right _ _)
    linarith
  have r2 : 0 ≤ 1 - r ^ 2 := by nlinarith [abs_lt.mp r1]
  have cp : ⟪(c : E4), p r⟫ = r := by
    simp only [p, inner_add_right, inner_smul_right]; rw [cc, cw]; ring
  have norm : ‖p r‖ = 1 := by
    have : ‖p r‖ ^ 2 = 1 := by
      rw [← real_inner_self_eq_norm_sq]
      simp only [p, inner_add_right, inner_add_left, inner_smul_right, inner_smul_left]
      rw [cc, ww, real_inner_comm, cw]
      simp only [conj_trivial]
      nlinarith [Real.sq_sqrt r2]
    nlinarith [norm_nonneg (p r)]
  refine ⟨⟨p r, by simpa using norm⟩, cp, ?_⟩
  rw [Subtype.dist_eq, ← pt]
  exact hδ r (by rw [Real.dist_eq]; exact hr.trans_le (min_le_left _ _))

theorem cap_regular (c : S3) (t : ℝ) (ht : |t| < 1) : closure (interior (cap c t)) = cap c t := by
  refine Subset.antisymm (closure_minimal interior_subset (cap_closed c t)) fun x hx => ?_
  rcases lt_or_eq_of_le (show t ≤ ⟪(c : E4), (x : E4)⟫ from hx) with h | h
  · exact subset_closure (above_interior c t x h)
  · rw [Metric.mem_closure_iff]
    intro ε ε0
    obtain ⟨δ, δ0, hδ⟩ := near c x t ht h.symm ε ε0
    obtain ⟨y, hy, d⟩ := hδ (t + δ/2) (by rw [add_sub_cancel_left, abs_of_pos (by positivity)]; linarith)
    exact ⟨y, above_interior c t y (by rw [hy]; linarith), by rwa [dist_comm]⟩

/-- Two caps smaller than a hemisphere with disjoint interiors share at most one point. -/
theorem one_point (c c' : S3) (t : ℝ) (t0 : 0 < t)
    (d : Disjoint (interior (cap c t)) (interior (cap c' t))) (x y : S3)
    (h1 : x ∈ cap c t) (h2 : x ∈ cap c' t) (h3 : y ∈ cap c t) (h4 : y ∈ cap c' t) : x = y := by
  by_contra hne
  change t ≤ _ at h1 h2 h3 h4
  have ne : (x : E4) ≠ y := fun e => hne (Subtype.ext e)
  have less : ‖(x : E4) + y‖ < 2 := by
    have para := parallelogram_law_with_norm ℝ (x : E4) (y : E4)
    rw [unit, unit] at para
    have : 0 < ‖(x : E4) - y‖ := norm_pos_iff.mpr (sub_ne_zero.mpr ne)
    nlinarith [norm_nonneg ((x : E4) + y)]
  have up : ∀ c : S3, t ≤ ⟪(c : E4), (x : E4)⟫ → t ≤ ⟪(c : E4), (y : E4)⟫ →
      2 * t ≤ ⟪(c : E4), (x : E4) + y⟫ := fun c a b => by rw [inner_add_right]; linarith
  have pos : 0 < ‖(x : E4) + y‖ := by
    have := (up c h1 h3).trans (real_inner_le_norm _ _)
    rw [unit, one_mul] at this; linarith
  let m : S3 := ⟨‖(x : E4) + y‖⁻¹ • ((x : E4) + y), by
    rw [mem_sphere_zero_iff_norm, norm_smul, norm_inv, norm_norm, inv_mul_cancel₀ pos.ne']⟩
  have mid : ∀ c : S3, t ≤ ⟪(c : E4), (x : E4)⟫ → t ≤ ⟪(c : E4), (y : E4)⟫ →
      t < ⟪(c : E4), (m : E4)⟫ := by
    intro c a b
    change t < ⟪(c : E4), ‖(x : E4) + y‖⁻¹ • ((x : E4) + y)⟫
    rw [inner_smul_right, ← div_eq_inv_mul, lt_div_iff₀ pos]
    nlinarith [up c a b]
  exact disjoint_left.mp d (above_interior c t m (mid c h1 h3)) (above_interior c' t m (mid c' h2 h4))

/-- The boundary of a cap has infinitely many points. -/
theorem rim_infinite (t : ℝ) (ht : |t| < 1) :
    ∃ c : S3, {x : S3 | ⟪(c : E4), (x : E4)⟫ = t}.Infinite := by
  let e : Fin 4 → E4 := fun i => EuclideanSpace.single i (1 : ℝ)
  have ip : ∀ i j, ⟪e i, e j⟫ = if i = j then 1 else 0 := by
    intro i j; simp [e, EuclideanSpace.inner_single_left]
  have s2 : 0 < 1 - t ^ 2 := by nlinarith [abs_lt.mp ht]
  let c : S3 := ⟨e 0, by simp [e]⟩
  -- points t e₀ + a e₁ + b e₂ with a² + b² = 1 - t²
  let s := Real.sqrt (1 - t ^ 2)
  have ss : s ^ 2 = 1 - t ^ 2 := Real.sq_sqrt s2.le
  have s0 : 0 < s := Real.sqrt_pos.mpr s2
  let f : Icc (0 : ℝ) s → S3 := fun a =>
    ⟨t • e 0 + (a : ℝ) • e 1 + Real.sqrt (s ^ 2 - (a : ℝ) ^ 2) • e 2, by
      rw [mem_sphere_zero_iff_norm]
      have nn : 0 ≤ s ^ 2 - (a : ℝ) ^ 2 := by nlinarith [a.2.1, a.2.2]
      have : ‖t • e 0 + (a : ℝ) • e 1 + Real.sqrt (s ^ 2 - (a : ℝ) ^ 2) • e 2‖ ^ 2 = 1 := by
        rw [← real_inner_self_eq_norm_sq]
        simp only [inner_add_right, inner_add_left, inner_smul_right, inner_smul_left, ip, conj_trivial]
        norm_num
        nlinarith [Real.sq_sqrt nn]
      nlinarith [norm_nonneg (t • e 0 + (a : ℝ) • e 1 + Real.sqrt (s ^ 2 - (a : ℝ) ^ 2) • e 2)]⟩
  have inj : Function.Injective f := by
    intro a b h
    have h := congrArg (fun x : S3 => ⟪e 1, (x : E4)⟫) h
    simp only [f, inner_add_right, inner_smul_right, ip] at h
    norm_num at h
    exact Subtype.ext h
  have inf : Infinite (Icc (0 : ℝ) s) := (Icc_infinite s0).to_subtype
  refine ⟨c, (infinite_range_of_injective inj).mono ?_⟩
  rintro _ ⟨a, rfl⟩
  change ⟪e 0, t • e 0 + (a : ℝ) • e 1 + Real.sqrt (s ^ 2 - (a : ℝ) ^ 2) • e 2⟫ = t
  simp only [inner_add_right, inner_smul_right, ip]
  norm_num

/-- **Round caps alone do not tile the sphere.** -/
theorem caps_alone (c : S3) (t : ℝ) (t0 : 0 < t) (t1 : t < 1)
    (rim : {x : S3 | ⟪(c : E4), (x : E4)⟫ = t}.Infinite) (F : Finset (Motion S3))
    (d : ∀ g ∈ F, ∀ g' ∈ F, g ≠ g' →
      Disjoint (interior (g.1 '' cap c t)) (interior (g'.1 '' cap c t))) :
    (⋃ g ∈ F, g.1 '' cap c t) ≠ univ := by
  classical
  intro all
  have a1 : |t| < 1 := by rw [abs_of_pos t0]; exact t1
  obtain ⟨g, hg, _⟩ : ∃ g ∈ F, c ∈ g.1 '' cap c t := by
    have : c ∈ ⋃ g ∈ F, g.1 '' cap c t := all ▸ mem_univ c
    simpa using this
  let U : Set S3 := ⋃ g' ∈ F.erase g, g'.1 '' cap c t
  have Uc : IsClosed U := by
    refine (F.erase g).finite_toSet.isClosed_biUnion fun g' _ => ?_
    rw [image_cap]; exact cap_closed _ _
  have below : ∀ y : S3, ⟪((g.1 c : S3) : E4), (y : E4)⟫ < t → y ∈ U := by
    intro y hy
    have : y ∈ ⋃ g ∈ F, g.1 '' cap c t := all ▸ mem_univ y
    simp only [mem_iUnion] at this
    obtain ⟨g', hg', hm⟩ := this
    refine mem_biUnion (x := g') ?_ hm
    refine Finset.mem_coe.mpr (Finset.mem_erase.mpr ⟨?_, hg'⟩)
    rintro rfl
    rw [image_cap] at hm
    exact absurd (show t ≤ _ from hm) (not_le.mpr hy)
  let rim' : Set S3 := g.1 '' {x : S3 | ⟪(c : E4), (x : E4)⟫ = t}
  have inf : rim'.Infinite := rim.image g.1.injective.injOn
  have height : ∀ x ∈ rim', ⟪((g.1 c : S3) : E4), (x : E4)⟫ = t := by
    rintro _ ⟨x, hx, rfl⟩; rw [keeps_height]; exact hx
  have inU : rim' ⊆ U := by
    intro x hx
    rw [← Uc.closure_eq, Metric.mem_closure_iff]
    intro ε ε0
    obtain ⟨δ, δ0, hδ⟩ := near (g.1 c) x t a1 (height x hx) ε ε0
    obtain ⟨y, hy, dd⟩ := hδ (t - δ/2) (by
      rw [show t - δ/2 - t = -(δ/2) by ring, abs_neg, abs_of_pos (by positivity)]; linarith)
    exact ⟨y, below y (by rw [hy]; linarith), by rwa [dist_comm]⟩
  have small : ∀ g' ∈ F.erase g, (rim' ∩ g'.1 '' cap c t).Subsingleton := by
    intro g' hg' x hx y hy
    have dd := d g hg g' (Finset.mem_of_mem_erase hg') (Finset.ne_of_mem_erase hg').symm
    rw [image_cap, image_cap] at dd
    have hx2 := hx.2
    have hy2 := hy.2
    rw [image_cap] at hx2 hy2
    exact one_point _ _ t t0 dd x y (height x hx.1).ge hx2 (height y hy.1).ge hy2
  refine inf (((F.erase g).finite_toSet.biUnion fun g' hg' => (small g' hg').finite).subset ?_)
  intro x hx
  have := inU hx
  simp only [U, mem_iUnion] at this ⊢
  obtain ⟨g', hg', hm⟩ := this
  exact ⟨g', hg', hx, hm⟩

/-- The cap satisfies every requirement of the construction. The volume is any probability measure
on S³ that all isometries keep and that gives open sets positive mass. -/
theorem cap_region (μ : Measure S3) [IsProbabilityMeasure μ] [μ.IsOpenPosMeasure]
    (inv : ∀ φ : S3 ≃ᵢ S3, ∀ S, μ (φ '' S) = μ S) (c : S3) (t : ℝ) (t0 : 0 < t) (t1 : t < 1)
    (rim : {x : S3 | ⟪(c : E4), (x : E4)⟫ = t}.Infinite) (null : μ (frontier (cap c t)) = 0) :
    Region μ (cap c t) where
  prob := inferInstance
  inv := inv
  closed := cap_closed c t
  regular := cap_regular c t (by rw [abs_of_pos t0]; exact t1)
  null := null
  alone F d := caps_alone c t t0 t1 rim F d
  positive := by
    have ne : (interior (cap c t)).Nonempty := ⟨c, above_interior c t c (by
      rw [real_inner_self_eq_norm_sq, unit]; linarith)⟩
    have : 0 < μ (cap c t) := (isOpen_interior.measure_pos μ ne).trans_le (measure_mono interior_subset)
    exact ENNReal.toReal_pos this.ne' (measure_ne_top _ _)
  small := by
    let anti : S3 ≃ᵢ S3 :=
      { toFun := fun x => -x, invFun := fun x => -x, left_inv := neg_neg, right_inv := neg_neg
        isometry_toFun := Isometry.of_dist_eq fun x y => by
          rw [Subtype.dist_eq, Subtype.dist_eq]; exact dist_neg_neg _ _ }
    have opp : ∀ x ∈ anti '' cap c t, ⟪(c : E4), (x : E4)⟫ ≤ -t := by
      rintro _ ⟨x, hx, rfl⟩
      change ⟪(c : E4), -(x : E4)⟫ ≤ -t
      rw [inner_neg_right]; exact neg_le_neg hx
    have dis : Disjoint (cap c t) (anti '' cap c t) := by
      rw [disjoint_left]
      intro x hx hx'
      have := opp x hx'
      have hx : t ≤ _ := hx
      linarith
    have cl : IsClosed (anti '' cap c t) := image_closed anti (cap_closed c t)
    let O : Set S3 := (cap c t ∪ anti '' cap c t)ᶜ
    have Oo : IsOpen O := ((cap_closed c t).union cl).isOpen_compl
    have On : O.Nonempty := by
      obtain ⟨x, hx⟩ := rim.nonempty
      obtain ⟨δ, δ0, hδ⟩ := near c x t (by rw [abs_of_pos t0]; exact t1) hx 1 one_pos
      have m0 : 0 < min δ t := lt_min δ0 t0
      obtain ⟨y, hy, _⟩ := hδ (t - min δ t / 2) (by
        rw [show t - min δ t / 2 - t = -(min δ t / 2) by ring, abs_neg, abs_of_pos (by positivity)]
        linarith [min_le_left δ t])
      refine ⟨y, ?_⟩
      rintro (h | h)
      · have h : t ≤ _ := h
        rw [hy] at h; linarith
      · have := opp y h
        rw [hy] at this; linarith [min_le_right δ t]
    have Op : 0 < μ.real O := ENNReal.toReal_pos (Oo.measure_pos μ On).ne' (measure_ne_top _ _)
    have tot : μ.real O = 1 - μ.real (cap c t ∪ anti '' cap c t) :=
      probReal_compl_eq_one_sub ((cap_closed c t).union cl).measurableSet
    have two : μ.real (cap c t ∪ anti '' cap c t) = μ.real (cap c t) + μ.real (cap c t) := by
      rw [measureReal_union dis cl.measurableSet]
      congr 1
      rw [measureReal_def, inv, measureReal_def]
    linarith

/-- **Theorem 4 for S³ × ℝ.** A frame and a round pointer that turns by ρ around its center
tile, and if ρ has infinite order every legal tiling has only the identity as a symmetry. -/
theorem twisted_rod (μ : Measure S3) [IsProbabilityMeasure μ] [μ.IsOpenPosMeasure]
    (inv : ∀ φ : S3 ≃ᵢ S3, ∀ S, μ (φ '' S) = μ S) (c : S3) (t : ℝ) (t0 : 0 < t) (t1 : t < 1)
    (rim : {x : S3 | ⟪(c : E4), (x : E4)⟫ = t}.Infinite) (null : μ (frontier (cap c t)) = 0)
    (ρ : S3 ≃ᵢ S3) (fix : ρ c = c) (endless : ∀ m : ℤ, ρ ^ m = 1 → m = 0) :
    (∃ P Q, Legal (cap c t) ρ 1 P Q) ∧
    ∀ P Q, Legal (cap c t) ρ 1 P Q → ∀ s, Symmetry P Q s → s = 1 :=
  have r := cap_region μ inv c t t0 t1 rim null
  ⟨⟨_, _, legal_exists r one_pos (by rw [image_cap, fix])⟩,
    fun _ _ L s hs => trivial_symmetry r one_pos L (Or.inr endless) s hs⟩
end Sphere

#print axioms twisted_rod
#print axioms split
#print axioms period_test
#print axioms least_period
#print axioms theorem_B
end CompactStacks
