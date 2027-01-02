import Mathlib

/- Companion to aperiodic-model-geometries.pdf. Proposition 3 with its local rules, and the shift argument in
   SL(2, ℝ). Not formalized: Propositions 2 and 5, the list in Theorem 1 and the geometric step of Theorem 6.
   Lean 4.37.1 with Mathlib v4.37.1. Written by Claude (Anthropic), 2 January 2027. Not peer reviewed. -/

/-! ## 6. Proposition 3 with its local rules -/

namespace Local

/-- A subshift given by a rule that reads only finitely many places. -/
structure Rule (Γ : Type*) (A : Type*) where
  holds : (Γ → A) → Prop
  reads : Set Γ
  finite : reads.Finite
  isLocal : ∀ x y : Γ → A, (∀ k ∈ reads, x k = y k) → (holds x ↔ holds y)

/-- A labeling is legal if the rule holds seen from every place. -/
def Legal {Γ A : Type*} [Group Γ] (r : Rule Γ A) (x : Γ → A) : Prop :=
  ∀ γ, r.holds fun δ => x (γ * δ)

/-- The group has a nonempty subshift of finite type without symmetry. -/
def HasRigid (Γ : Type*) [Group Γ] : Prop :=
  ∃ (A : Type) (_ : Finite A) (r : Rule Γ A), (∃ x, Legal r x) ∧
    ∀ x, Legal r x → ∀ γ, (∀ δ, x (γ * δ) = x δ) → γ = 1

/-- **Proposition 3.** Rigid subshifts of finite type on a finitely generated normal subgroup and
on the quotient give one on the whole group. All rules used are local. -/
theorem extension {Γ : Type*} [Group Γ] (N : Subgroup Γ) [N.Normal]
    (T : Finset Γ) (hT : Subgroup.closure (T : Set Γ) = N)
    (hN : HasRigid N) (hQ : HasRigid (Γ ⧸ N)) : HasRigid Γ := by
  obtain ⟨B, fB, s, ⟨b, hb⟩, sr⟩ := hN
  obtain ⟨A, fA, r, ⟨a, ha⟩, rr⟩ := hQ
  let out : Γ ⧸ N → Γ := Quotient.out
  have q_out : ∀ y : Γ ⧸ N, (out y : Γ ⧸ N) = y := fun y => Quotient.out_eq' y
  let R : Rule Γ (A × B) :=
    { holds := fun x => (∀ t ∈ T, (x t).1 = (x 1).1) ∧ r.holds (fun y => (x (out y)).1) ∧
        s.holds fun n : N => (x n).2
      reads := (T : Set Γ) ∪ {1} ∪ out '' r.reads ∪ Subtype.val '' s.reads
      finite := ((T.finite_toSet.union (Set.finite_singleton 1)).union (r.finite.image _)).union
        (s.finite.image _)
      isLocal := fun x y h => by
        have h1 : x 1 = y 1 := h 1 (Or.inl (Or.inl (Or.inr rfl)))
        have ht : ∀ t ∈ T, x t = y t := fun t ht => h t (Or.inl (Or.inl (Or.inl ht)))
        refine and_congr ?_ (and_congr ?_ ?_)
        · refine forall₂_congr fun t m => ?_
          rw [h1, ht t m]
        · exact r.isLocal _ _ fun k hk => by rw [h _ (Or.inl (Or.inr ⟨k, hk, rfl⟩))]
        · exact s.isLocal _ _ fun k hk => by rw [h _ (Or.inr ⟨k, hk, rfl⟩)] }
  refine ⟨A × B, inferInstance, R, ?_, ?_⟩
  · -- a labeling of the quotient below, independent copies on the cosets above
    have inN : ∀ γ : Γ, (out (γ : Γ ⧸ N))⁻¹ * γ ∈ N := fun γ => QuotientGroup.eq.mp (q_out _)
    refine ⟨fun γ => (a γ, b ⟨_, inN γ⟩), fun γ => ⟨fun t ht => ?_, ?_, ?_⟩⟩
    · have tN : t ∈ N := hT ▸ Subgroup.subset_closure ht
      have : ((γ * t : Γ) : Γ ⧸ N) = ((γ * 1 : Γ) : Γ ⧸ N) := by
        rw [QuotientGroup.eq]; simp [tN]
      change a _ = a _
      rw [this]
    · have := ha γ
      refine (r.isLocal _ _ fun k _ => ?_).mp this
      change a (γ * k) = a ((γ * out k : Γ) : Γ ⧸ N)
      rw [QuotientGroup.mk_mul, q_out]
    · have := hb ⟨_, inN γ⟩
      refine (s.isLocal _ _ fun k _ => ?_).mp this
      change b _ = b _
      congr 1
      apply Subtype.ext
      have e : ((γ * k : Γ) : Γ ⧸ N) = γ := by
        rw [QuotientGroup.eq]; simp
      change (out (γ : Γ ⧸ N))⁻¹ * γ * k = (out ((γ * k : Γ) : Γ ⧸ N))⁻¹ * (γ * k)
      rw [e, mul_assoc]
  · intro x hx γ keep
    have gen : ∀ n ∈ N, ∀ δ, (x (δ * n)).1 = (x δ).1 := by
      intro n hn
      rw [← hT] at hn
      induction hn using Subgroup.closure_induction with
      | mem t ht => intro δ; have := (hx δ).1 t ht; simpa using this
      | one => intro δ; rw [mul_one]
      | mul u v _ _ hu hv => intro δ; rw [← mul_assoc, hv, hu]
      | inv u _ hu => intro δ; have := hu (δ * u⁻¹); rw [inv_mul_cancel_right] at this; exact this.symm
    have desc : ∀ δ δ' : Γ, (δ : Γ ⧸ N) = δ' → (x δ).1 = (x δ').1 := by
      intro δ δ' h
      have := gen _ (QuotientGroup.eq.mp h) δ
      rw [mul_inv_cancel_left] at this
      exact this.symm
    have legal : Legal r fun y => (x (out y)).1 := by
      intro y
      have := (hx (out y)).2.1
      refine (r.isLocal _ _ fun k _ => ?_).mp this
      exact desc _ _ (by rw [QuotientGroup.mk_mul, q_out, q_out, q_out])
    have down : (γ : Γ ⧸ N) = 1 := by
      refine rr _ legal γ fun y => ?_
      rw [desc (out (γ * y)) (γ * out y) (by rw [QuotientGroup.mk_mul, q_out, q_out]), keep]
    have γN : γ ∈ N := (QuotientGroup.eq_one_iff γ).mp down
    have := sr (fun n : N => (x n).2) (fun n => (hx n).2.2) ⟨γ, γN⟩ fun n => by
      change (x (γ * n)).2 = _
      rw [keep]
    exact congrArg Subtype.val this

end Local

/-! ## 7. No common shift over F⁴ (Theorem 6) -/

namespace Stretch
open Matrix

/-- The matrix of an element of SL(2,ℝ). -/
def mat (g : SpecialLinearGroup (Fin 2) ℝ) : Matrix (Fin 2) (Fin 2) ℝ := g.1
theorem mat_mul (g h : SpecialLinearGroup (Fin 2) ℝ) : mat (g * h) = mat g * mat h :=
  Matrix.SpecialLinearGroup.coe_mul g h
theorem mat_one : mat 1 = 1 := Matrix.SpecialLinearGroup.coe_one
theorem mat_mk (A : Matrix (Fin 2) (Fin 2) ℝ) (h : A.det = 1) : mat ⟨A, h⟩ = A := rfl
theorem mat_continuous : Continuous mat := Topology.IsInducing.continuous ⟨rfl⟩

/-- Some matrix of determinant one makes a given vector as short as we like. -/
theorem shorten (u : Fin 2 → ℝ) (δ : ℝ) (δ0 : 0 < δ) :
    ∃ g : SpecialLinearGroup (Fin 2) ℝ, ∀ i, |(mat g *ᵥ u) i| < δ := by
  set ε := δ / (|u 0| + |u 1| + 1) with hε
  have pos : 0 < |u 0| + |u 1| + 1 := by positivity
  have ε0 : 0 < ε := by positivity
  have bound : ∀ i : Fin 2, ε * |u i| < δ := by
    intro i
    have : |u i| < |u 0| + |u 1| + 1 := by
      fin_cases i
      · change |u 0| < _; linarith [abs_nonneg (u 1)]
      · change |u 1| < _; linarith [abs_nonneg (u 0)]
    calc ε * |u i| < ε * (|u 0| + |u 1| + 1) := by gcongr
      _ = δ := by rw [hε]; field_simp
  by_cases h : u 0 = 0
  · refine ⟨⟨!![ε⁻¹, 0; 0, ε], by rw [det_fin_two_of]; field_simp; ring⟩, ?_⟩
    rw [mat_mk, Fin.forall_fin_two]
    constructor
    · simpa [mulVec, dotProduct, Fin.sum_univ_two, h] using δ0
    · simpa [mulVec, dotProduct, Fin.sum_univ_two, abs_mul, abs_of_pos ε0] using bound 1
  · refine ⟨⟨!![ε, 0; -u 1 / (u 0 * ε), ε⁻¹], by rw [det_fin_two_of]; field_simp; ring⟩, ?_⟩
    rw [mat_mk, Fin.forall_fin_two]
    constructor
    · simpa [mulVec, dotProduct, Fin.sum_univ_two, abs_mul, abs_of_pos ε0] using bound 0
    · have : (!![ε, 0; -u 1 / (u 0 * ε), ε⁻¹] *ᵥ u) 1 = 0 := by
        simp [mulVec, dotProduct, Fin.sum_univ_two]; field_simp; ring
      change |(!![ε, 0; -u 1 / (u 0 * ε), ε⁻¹] *ᵥ u) 1| < δ
      rw [this, abs_zero]; exact δ0

/-- **The last step of Theorem 6.** If a group of matrices together with a compact set fills
SL(2,ℝ), then the only vector lying in every stretched grid λℤ² is zero. -/
theorem no_common_shift (Λ : Subgroup (SpecialLinearGroup (Fin 2) ℝ))
    (K : Set (SpecialLinearGroup (Fin 2) ℝ)) (hK : IsCompact K)
    (fill : ∀ g, ∃ l ∈ Λ, ∃ k ∈ K, g = l * k) (u : Fin 2 → ℝ)
    (h : ∀ l ∈ Λ, ∃ z : Fin 2 → ℤ, mat l⁻¹ *ᵥ u = fun i => (z i : ℝ)) : u = 0 := by
  obtain ⟨c, hc⟩ : ∃ c : ℝ, ∀ k ∈ K, ∀ i j, |mat k i j| ≤ c := by
    have each : ∀ i j, ∃ c : ℝ, ∀ k ∈ K, |mat k i j| ≤ c := by
      intro i j
      have cont : Continuous fun k : SpecialLinearGroup (Fin 2) ℝ => |mat k i j| :=
        (mat_continuous.matrix_elem i j).abs
      obtain ⟨c, hc⟩ := (hK.image cont).bddAbove
      exact ⟨c, fun k hk => hc ⟨k, hk, rfl⟩⟩
    choose c hc using each
    refine ⟨∑ i, ∑ j, |c i j|, fun k hk i j => (hc i j k hk).trans ((le_abs_self _).trans ?_)⟩
    exact (Finset.single_le_sum (f := fun j => |c i j|) (fun _ _ => abs_nonneg _) (Finset.mem_univ j)).trans
      (Finset.single_le_sum (f := fun i => ∑ j, |c i j|)
        (fun _ _ => Finset.sum_nonneg fun _ _ => abs_nonneg _) (Finset.mem_univ i))
  set C := |c| + 1 with hC
  have C0 : 0 < C := by positivity
  obtain ⟨g, hg⟩ := shorten u (1 / (2 * C)) (by positivity)
  obtain ⟨l, hl, k, hk, e⟩ := fill g⁻¹
  have li : l⁻¹ = k * g := by rw [← inv_inv g, e]; group
  obtain ⟨z, hz⟩ := h l hl
  have zero : ∀ i, z i = 0 := by
    intro i
    have v : (z i : ℝ) = ∑ j, mat k i j * (mat g *ᵥ u) j := by
      have := congrFun hz i
      rw [li, mat_mul, ← mulVec_mulVec] at this
      exact this.symm
    have small : |(z i : ℝ)| < 1 := by
      rw [v, Fin.sum_univ_two]
      have b : ∀ j, |mat k i j * (mat g *ᵥ u) j| < 1/2 := by
        intro j
        rw [abs_mul]
        calc |mat k i j| * |(mat g *ᵥ u) j| ≤ C * |(mat g *ᵥ u) j| := by
              gcongr; exact (hc k hk i j).trans ((le_abs_self c).trans (by linarith))
          _ < C * (1 / (2 * C)) := by gcongr; exact hg j
          _ = 1/2 := by field_simp
      exact (abs_add_le _ _).trans_lt (by linarith [b 0, b 1])
    exact Int.abs_lt_one_iff.mp (by exact_mod_cast small)
  have z0 : mat l⁻¹ *ᵥ u = 0 := by rw [hz]; funext i; simp [zero i]
  have : mat (l * l⁻¹) *ᵥ u = 0 := by rw [mat_mul, ← mulVec_mulVec, z0, mulVec_zero]
  rwa [mul_inv_cancel, mat_one, one_mulVec] at this

end Stretch
#print axioms Local.extension
#print axioms Stretch.no_common_shift
