import Mathlib

/- Companion to Algebraic Structures. The field theory behind QuarticAction.lean, and every prime degree.
   Lean 4.37.1 with Mathlib v4.37.1. Written by Claude (Anthropic), 2 January 2027. Not peer reviewed. -/

open Polynomial IntermediateField

namespace RootFields

/-- Affine maps j ↦ k + u j of the residues modulo n. -/
@[ext] structure Aff (n : ℕ) where
  k : ZMod n
  u : (ZMod n)ˣ

namespace Aff
variable {n : ℕ}
instance : Mul (Aff n) := ⟨fun f g => ⟨f.k + f.u * g.k, f.u * g.u⟩⟩
instance : One (Aff n) := ⟨⟨0, 1⟩⟩
instance : Inv (Aff n) := ⟨fun f => ⟨-((f.u⁻¹ : (ZMod n)ˣ) * f.k), f.u⁻¹⟩⟩
theorem mul_k (f g : Aff n) : (f * g).k = f.k + f.u * g.k := rfl
theorem mul_u (f g : Aff n) : (f * g).u = f.u * g.u := rfl
theorem one_k : (1 : Aff n).k = 0 := rfl
theorem one_u : (1 : Aff n).u = 1 := rfl
theorem inv_k (f : Aff n) : (f⁻¹).k = -((f.u⁻¹ : (ZMod n)ˣ) * f.k) := rfl
theorem inv_u (f : Aff n) : (f⁻¹).u = f.u⁻¹ := rfl
instance : Group (Aff n) := Group.ofLeftAxioms
  (fun f g h => by ext <;> simp only [mul_k, mul_u, Units.val_mul, mul_assoc] ; ring)
  (fun f => by ext <;> simp [mul_k, mul_u, one_k, one_u])
  (fun f => by ext <;> simp [mul_k, mul_u, one_k, one_u, inv_k, inv_u])

/-- The label that the map assigns to the label j. -/
def act (f : Aff n) (j : ZMod n) : ZMod n := f.k + f.u * j
theorem act_mul (f g : Aff n) (j : ZMod n) : (f * g).act j = f.act (g.act j) := by
  simp only [act, mul_k, mul_u, Units.val_mul]; ring

def equivProd : Aff n ≃ ZMod n × (ZMod n)ˣ := ⟨fun f => (f.k, f.u), fun p => ⟨p.1, p.2⟩, fun _ => rfl, fun _ => rfl⟩
theorem card [NeZero n] : Nat.card (Aff n) = n * n.totient := by
  rw [Nat.card_congr equivProd, Nat.card_prod, Nat.card_zmod, Nat.card_eq_fintype_card,
    ZMod.card_units_eq_totient]
end Aff

section Action
variable {n : ℕ} [NeZero n] {L : Type*} [Field L] [Algebra ℚ L] {ζ a : L} {c : ℚ}

/-- ζ to the power of a residue. -/
def e (ζ : L) (x : ZMod n) : L := ζ ^ x.val

omit [NeZero n] [Algebra ℚ L] in
theorem e_nat (h : IsPrimitiveRoot ζ n) (m : ℕ) : e ζ (m : ZMod n) = ζ ^ m := by
  unfold e; rw [ZMod.val_natCast, h.eq_orderOf, pow_mod_orderOf]

omit [Algebra ℚ L] in
theorem e_add (h : IsPrimitiveRoot ζ n) (x y : ZMod n) : e ζ (x + y) = e ζ x * e ζ y := by
  have := e_nat h (x.val + y.val)
  rw [pow_add] at this
  simpa [e] using this

omit [Algebra ℚ L] in
theorem e_mul (h : IsPrimitiveRoot ζ n) (x y : ZMod n) : e ζ (x * y) = (e ζ x) ^ y.val := by
  have := e_nat h (x.val * y.val)
  rw [pow_mul] at this
  simpa [e] using this

omit [Algebra ℚ L] in
theorem e_inj (h : IsPrimitiveRoot ζ n) {x y : ZMod n} (k : e ζ x = e ζ y) : x = y :=
  ZMod.val_injective n (h.pow_inj (ZMod.val_lt x) (ZMod.val_lt y) k)

theorem exists_shift (h : IsPrimitiveRoot ζ n) (ha : a ^ n = algebraMap ℚ L c) (a0 : a ≠ 0)
    (σ : L ≃ₐ[ℚ] L) : ∃ k : ZMod n, σ a = e ζ k * a := by
  have r : (σ a / a) ^ n = 1 := by
    rw [div_pow, ← map_pow, ha, AlgEquiv.commutes, div_self]
    rw [← ha]; exact pow_ne_zero _ a0
  obtain ⟨i, _, hi⟩ := h.eq_pow_of_pow_eq_one r
  exact ⟨i, by rw [e_nat h, hi, div_mul_cancel₀ _ a0]⟩

/-- The label of the image of the chosen root. -/
noncomputable def shift (h : IsPrimitiveRoot ζ n) (ha : a ^ n = algebraMap ℚ L c) (a0 : a ≠ 0)
    (σ : L ≃ₐ[ℚ] L) : ZMod n := (exists_shift h ha a0 σ).choose
theorem shift_spec (h : IsPrimitiveRoot ζ n) (ha : a ^ n = algebraMap ℚ L c) (a0 : a ≠ 0)
    (σ : L ≃ₐ[ℚ] L) : σ a = e ζ (shift h ha a0 σ) * a := (exists_shift h ha a0 σ).choose_spec

/-- The affine map attached to an automorphism. -/
noncomputable def toAff (h : IsPrimitiveRoot ζ n) (ha : a ^ n = algebraMap ℚ L c) (a0 : a ≠ 0) :
    (L ≃ₐ[ℚ] L) →* Aff n :=
  MonoidHom.mk' (fun σ => ⟨shift h ha a0 σ, h.autToPow ℚ σ⟩) (fun σ τ => by
    have Z : ∀ σ : L ≃ₐ[ℚ] L, σ ζ = e ζ (h.autToPow ℚ σ : ZMod n) := fun σ =>
      (h.autToPow_spec ℚ σ).symm
    ext
    · change shift h ha a0 (σ * τ) = shift h ha a0 σ + (h.autToPow ℚ σ : ZMod n) * shift h ha a0 τ
      apply e_inj h
      apply mul_right_cancel₀ a0
      rw [← shift_spec h ha a0, AlgEquiv.mul_apply, shift_spec h ha a0 τ, map_mul,
        shift_spec h ha a0 σ, mul_comm (h.autToPow ℚ σ : ZMod n), e_add h, e_mul h,
        show σ (e ζ (shift h ha a0 τ)) = (σ ζ) ^ (shift h ha a0 τ).val from map_pow _ _ _, Z σ,
        ← e_mul h, ← e_mul h, mul_comm (shift h ha a0 τ)]
      ring
    · simp [Aff.mul_u])

theorem toAff_root (h : IsPrimitiveRoot ζ n) (ha : a ^ n = algebraMap ℚ L c) (a0 : a ≠ 0)
    (σ : L ≃ₐ[ℚ] L) : σ a = e ζ (toAff h ha a0 σ).k * a := shift_spec h ha a0 σ
theorem toAff_zeta (h : IsPrimitiveRoot ζ n) (ha : a ^ n = algebraMap ℚ L c) (a0 : a ≠ 0)
    (σ : L ≃ₐ[ℚ] L) : σ ζ = e ζ ((toAff h ha a0 σ).u : ZMod n) := (h.autToPow_spec ℚ σ).symm

/-- The automorphism sends the root with label j to the root with label k + u j. -/
theorem labels (h : IsPrimitiveRoot ζ n) (ha : a ^ n = algebraMap ℚ L c) (a0 : a ≠ 0)
    (σ : L ≃ₐ[ℚ] L) (j : ZMod n) : σ (e ζ j * a) = e ζ ((toAff h ha a0 σ).act j) * a := by
  rw [map_mul, toAff_root h ha a0, Aff.act, e_add h, e_mul h, ← toAff_zeta h ha a0]
  conv_lhs => rw [e, map_pow]
  ring

theorem toAff_injective (h : IsPrimitiveRoot ζ n) (ha : a ^ n = algebraMap ℚ L c) (a0 : a ≠ 0)
    (gen : adjoin ℚ {a, ζ} = ⊤) : Function.Injective (toAff h ha a0) := by
  intro σ τ k
  have A : σ a = τ a := by rw [toAff_root h ha a0, k, ← toAff_root h ha a0]
  have Z : σ ζ = τ ζ := by rw [toAff_zeta h ha a0, k, ← toAff_zeta h ha a0]
  ext x
  have hx : x ∈ adjoin ℚ {a, ζ} := gen ▸ mem_top
  induction hx using adjoin_induction with
  | mem x hx => rcases hx with rfl | rfl <;> assumption
  | algebraMap x => simp
  | add x y _ _ hx hy => simp [hx, hy]
  | inv x _ hx => simp [hx]
  | mul x y _ _ hx hy => simp [hx, hy]
end Action

/-! ### The degree -/

/-- Eisenstein's criterion at the prime p. -/
theorem irreducible_root (n p : ℕ) (hn : n ≠ 0) (hp : p.Prime) :
    Irreducible (X ^ n - C (p : ℚ)) := by
  have hpZ : Prime (p : ℤ) := Nat.prime_iff_prime_int.mp hp
  have mon : (X ^ n - C (p : ℤ)).Monic := monic_X_pow_sub_C _ hn
  have irr : Irreducible (X ^ n - C (p : ℤ)) := by
    have hP : (Ideal.span {(p : ℤ)}).IsPrime := (Ideal.span_singleton_prime hpZ.ne_zero).mpr hpZ
    refine irreducible_of_eisenstein_criterion hP ?_ ?_ ?_ ?_ mon.isPrimitive
    · rw [mon.leadingCoeff]; exact fun h => hP.ne_top ((Ideal.eq_top_iff_one _).mpr h)
    · intro m hm
      rw [degree_X_pow_sub_C (Nat.pos_of_ne_zero hn)] at hm
      have hm : m < n := by exact_mod_cast hm
      rw [coeff_sub, coeff_X_pow, ite_eq_right hm.ne, zero_sub, coeff_C]
      split_ifs
      · exact (Ideal.neg_mem_iff _).mpr (Ideal.mem_span_singleton_self _)
      · simp
    · rw [degree_X_pow_sub_C (Nat.pos_of_ne_zero hn)]; exact_mod_cast Nat.pos_of_ne_zero hn
    · rw [coeff_sub, coeff_X_pow, ite_eq_right (Ne.symm hn), zero_sub, coeff_C_zero, Ideal.span_singleton_pow,
        Ideal.neg_mem_iff, Ideal.mem_span_singleton]
      intro d
      have d' : p ^ 2 ∣ p := by exact_mod_cast d
      have := Nat.le_of_dvd hp.pos d'
      nlinarith [hp.two_le]
  have := (IsPrimitive.Int.irreducible_iff_irreducible_map_cast mon.isPrimitive).mp irr
  simpa using this

section Splitting
variable (n : ℕ) (c : ℚ)

/-- The splitting field of Xⁿ - c over the rational numbers. -/
abbrev E := (X ^ n - C c).SplittingField

theorem data (n0 : n ≠ 0) (p0 : c ≠ 0) : ∃ a ζ : E n c, a ^ n = algebraMap ℚ _ c ∧
    IsPrimitiveRoot ζ n ∧ adjoin ℚ {a, ζ} = ⊤ := by
  have spl := SplittingField.splits (X ^ n - C c)
  have f0 : (X ^ n - C c) ≠ 0 := X_pow_sub_C_ne_zero (Nat.pos_of_ne_zero n0) c
  have sep : (X ^ n - C c).Separable := separable_X_pow_sub_C c (by exact_mod_cast n0) p0
  have cardroots : Fintype.card ((X ^ n - C c).rootSet (E n c)) = n := by
    rw [card_rootSet_eq_natDegree sep spl, natDegree_X_pow_sub_C]
  have mem : ∀ x : E n c, x ∈ (X ^ n - C c).rootSet (E n c) ↔ x ^ n = algebraMap ℚ _ c := by
    intro x
    rw [mem_rootSet_of_ne f0]
    simp [sub_eq_zero]
  have : Nonempty ((X ^ n - C c).rootSet (E n c)) := Fintype.card_pos_iff.mp (by omega)
  obtain ⟨⟨a, ha⟩⟩ := this
  have ha := (mem a).mp ha
  have a0 : a ≠ 0 := by
    rintro rfl
    rw [zero_pow n0] at ha
    exact p0 ((map_eq_zero _).mp ha.symm)
  -- the quotients of roots are n different n-th roots of unity
  have : NeZero n := ⟨n0⟩
  let g : (X ^ n - C c).rootSet (E n c) → rootsOfUnity n (E n c) := fun x =>
    rootsOfUnity.mkOfPowEq (x / a) (by
      rw [div_pow, (mem x).mp x.2, ha, div_self]; rw [← ha]; exact pow_ne_zero _ a0)
  have gi : Function.Injective g := by
    intro x y hxy
    have : (x : E n c) / a = y / a := by
      have := congrArg (fun u : rootsOfUnity n (E n c) => ((u : (E n c)ˣ) : E n c)) hxy
      simpa [g] using this
    exact Subtype.ext (by field_simp at this; exact this)
  have le := Nat.card_le_card_of_injective g gi
  rw [Nat.card_eq_fintype_card, cardroots] at le
  have eq : Nat.card (rootsOfUnity n (E n c)) = n := le_antisymm (card_rootsOfUnity _ _) le
  obtain ⟨ζ, hζ⟩ := card_rootsOfUnity_eq_iff_exists_isPrimitiveRoot.mp eq
  refine ⟨a, ζ, ha, hζ, ?_⟩
  have all : Algebra.adjoin ℚ ((X ^ n - C c).rootSet (E n c)) ≤ (adjoin ℚ {a, ζ}).toSubalgebra := by
    rw [Algebra.adjoin_le_iff]
    intro x hx
    have hx := (mem x).mp hx
    have r : (x / a) ^ n = 1 := by
      rw [div_pow, hx, ha, div_self]; rw [← ha]; exact pow_ne_zero _ a0
    obtain ⟨i, _, hi⟩ := hζ.eq_pow_of_pow_eq_one r
    have e : x = ζ ^ i * a := by rw [hi, div_mul_cancel₀ _ a0]
    change x ∈ adjoin ℚ {a, ζ}
    rw [e]
    exact mul_mem (pow_mem (subset_adjoin _ _ (by simp)) _) (subset_adjoin _ _ (by simp))
  rw [SplittingField.adjoin_rootSet] at all
  rw [eq_top_iff]
  intro x _
  exact all trivial

theorem galois (n0 : n ≠ 0) (p0 : c ≠ 0) : IsGalois ℚ (E n c) :=
  IsGalois.of_separable_splitting_field (separable_X_pow_sub_C c (by exact_mod_cast n0) p0)

theorem card_eq (n0 : n ≠ 0) (p0 : c ≠ 0) :
    Nat.card (E n c ≃ₐ[ℚ] E n c) = Module.finrank ℚ (E n c) :=
  have := galois n c n0 p0
  IsGalois.card_aut_eq_finrank ℚ (E n c)
end Splitting

/-- The degree of a simple extension divides the degree of the whole field. -/
theorem degree_dvd {L : Type*} [Field L] [Algebra ℚ L] [FiniteDimensional ℚ L] (x : L) :
    (minpoly ℚ x).natDegree ∣ Module.finrank ℚ L := by
  rw [← adjoin.finrank (Algebra.IsIntegral.isIntegral x)]
  exact Dvd.intro _ (Module.finrank_mul_finrank ℚ ℚ⟮x⟯ L)

/-- A field generated by an element with a real conjugate contains no square root of -1. -/
theorem no_i {F L : Type*} [Field F] [Algebra F ℝ] [Field L] [Algebra F L] [FiniteDimensional F L] (x i : L) (r : ℝ)
    (hr : aeval r (minpoly F x) = 0) (hi : i ^ 2 = -1) : i ∉ F⟮x⟯ := by
  intro h
  have hx : IsIntegral F x := Algebra.IsIntegral.isIntegral x
  let f : F⟮x⟯ →ₐ[F] ℝ := (adjoin.powerBasis hx).lift r (by
    rw [adjoin.powerBasis_gen, minpoly_gen]; exact hr)
  have k : (⟨i, h⟩ : F⟮x⟯) ^ 2 = -1 := Subtype.ext (by simpa using hi)
  have := congrArg f k
  rw [map_pow, map_neg, map_one] at this
  nlinarith [sq_nonneg (f ⟨i, h⟩)]

/-! ### The infinite family -/

/-- **Odd primes.** For primes ℓ and p the automorphisms of the splitting field of X^ℓ - p are
exactly the ℓ(ℓ - 1) affine maps of the labels. -/
theorem affine_group (l p : ℕ) (hl : l.Prime) (hp : p.Prime) :
    ∃ (a ζ : E l (p : ℚ)) (f : (E l (p : ℚ) ≃ₐ[ℚ] E l (p : ℚ)) ≃* Aff l),
      IsPrimitiveRoot ζ l ∧ a ^ l = algebraMap ℚ _ (p : ℚ) ∧
      ∀ σ j, σ (e ζ j * a) = e ζ ((f σ).act j) * a := by
  have l0 := hl.ne_zero
  have p0 : (p : ℚ) ≠ 0 := by exact_mod_cast hp.ne_zero
  have : NeZero l := ⟨l0⟩
  obtain ⟨a, ζ, ha, hζ, gen⟩ := data l (p : ℚ) l0 p0
  have a0 : a ≠ 0 := by
    rintro rfl; rw [zero_pow l0] at ha; exact p0 ((map_eq_zero _).mp ha.symm)
  have inj := toAff_injective hζ ha a0 gen
  have fin : Finite (Aff l) := Finite.of_equiv _ Aff.equivProd.symm
  have d1 : l ∣ Module.finrank ℚ (E l (p : ℚ)) := by
    have := degree_dvd a
    rwa [← minpoly.eq_of_irreducible_of_monic (irreducible_root l p l0 hp)
      (by simp [ha]) (monic_X_pow_sub_C _ l0), natDegree_X_pow_sub_C] at this
  have d2 : l - 1 ∣ Module.finrank ℚ (E l (p : ℚ)) := by
    have := degree_dvd ζ
    rwa [← cyclotomic_eq_minpoly_rat hζ hl.pos, natDegree_cyclotomic, Nat.totient_prime hl] at this
  have cop : Nat.Coprime l (l - 1) :=
    (Nat.coprime_self_sub_right hl.one_le).mpr (Nat.coprime_one_right l)
  have d3 := cop.mul_dvd_of_dvd_of_dvd d1 d2
  have pos : 0 < Module.finrank ℚ (E l (p : ℚ)) := Module.finrank_pos
  have card : Nat.card (Aff l) ≤ Nat.card (E l (p : ℚ) ≃ₐ[ℚ] E l (p : ℚ)) := by
    rw [card_eq l _ l0 p0, Aff.card, Nat.totient_prime hl]
    exact Nat.le_of_dvd pos d3
  have bij : Function.Bijective (toAff hζ ha a0) :=
    Function.Injective.bijective_of_nat_card_le inj card
  exact ⟨a, ζ, MulEquiv.ofBijective _ bij, hζ, ha, labels hζ ha a0⟩

/-- There are ℓ(ℓ - 1) of them. -/
theorem affine_group_card (l p : ℕ) (hl : l.Prime) (hp : p.Prime) :
    Nat.card (E l (p : ℚ) ≃ₐ[ℚ] E l (p : ℚ)) = l * (l - 1) := by
  obtain ⟨_, _, f, _⟩ := affine_group l p hl hp
  have : NeZero l := ⟨hl.ne_zero⟩
  rw [Nat.card_congr f.toEquiv, Aff.card, Nat.totient_prime hl]

/-- An affine map that fixes the labels 0 and 1 is the identity. The exchange of 2 and 3 is
therefore never realized when ℓ is 5. -/
theorem fixes_two {n : ℕ} (f : Aff n) (h0 : f.act 0 = 0) (h1 : f.act 1 = 1) : f = 1 := by
  simp only [Aff.act, mul_zero, add_zero, mul_one] at h0 h1
  ext
  · exact h0
  · rw [h0, zero_add] at h1; exact h1

/-- Translations form a normal subgroup, and the maps that fix 0 meet it only in the identity. -/
def translations (n : ℕ) : Subgroup (Aff n) where
  carrier := {f | f.u = 1}
  one_mem' := rfl
  mul_mem' h k := by simp only [Set.mem_ofPred_eq] at *; rw [Aff.mul_u, h, k, one_mul]
  inv_mem' h := by simp only [Set.mem_ofPred_eq] at *; rw [Aff.inv_u, h, inv_one]
def multiplications (n : ℕ) : Subgroup (Aff n) where
  carrier := {f | f.k = 0}
  one_mem' := rfl
  mul_mem' h k := by simp only [Set.mem_ofPred_eq] at *; rw [Aff.mul_k, h, k]; simp
  inv_mem' h := by simp only [Set.mem_ofPred_eq] at *; rw [Aff.inv_k, h]; simp
theorem translations_normal (n : ℕ) : (translations n).Normal where
  conj_mem f h g := by
    change (g * f * g⁻¹).u = 1
    change f.u = 1 at h
    rw [Aff.mul_u, Aff.mul_u, Aff.inv_u, h]; simp
theorem complement (n : ℕ) : (translations n).IsComplement' (multiplications n) := by
  refine Subgroup.isComplement'_of_disjoint_and_mul_eq_univ ?_ ?_
  · rw [Subgroup.disjoint_def]
    intro f h k
    exact Aff.ext k h
  · refine Set.eq_univ_of_forall fun f => ?_
    refine ⟨⟨f.k, 1⟩, rfl, ⟨0, f.u⟩, rfl, ?_⟩
    ext <;> simp [Aff.mul_k, Aff.mul_u]

/-! ### The square -/

instance (n : ℕ) [NeZero n] : DecidableEq (Aff n) := fun f g =>
  decidable_of_iff (f.k = g.k ∧ f.u = g.u) ⟨fun h => Aff.ext h.1 h.2, fun h => h ▸ ⟨rfl, rfl⟩⟩
instance (n : ℕ) [NeZero n] : Fintype (Aff n) := Fintype.ofEquiv _ Aff.equivProd.symm

/-- Rotations and reflections of the square, read as affine maps of the labels modulo 4. -/
def square : DihedralGroup 4 →* Aff 4 :=
  MonoidHom.mk' (fun g => match g with
    | .r i => ⟨i, 1⟩
    | .sr i => ⟨-i, -1⟩) (by decide)
theorem square_bijective : Function.Bijective square := by decide

/-- A primitive fourth root of unity is a square root of -1. -/
theorem sq_of_primitive {L : Type*} [Field L] {ζ : L} (h : IsPrimitiveRoot ζ 4) : ζ ^ 2 = -1 := by
  have h2 : ζ ^ 2 ≠ 1 := h.pow_ne_one_of_pos_of_lt (by norm_num) (by norm_num)
  have h4 := h.pow_eq_one
  have : (ζ ^ 2 - 1) * (ζ ^ 2 + 1) = 0 := by linear_combination h4
  rcases mul_eq_zero.mp this with k | k
  · exact absurd (sub_eq_zero.mp k) h2
  · exact eq_neg_of_add_eq_zero_left k

/-- **The square.** For every prime p the automorphism group of the splitting field of X⁴ - p is
the symmetry group of a square. All eight motions of the labels occur. -/
theorem quartic (p : ℕ) (hp : p.Prime) :
    ∃ (a ζ : E 4 (p : ℚ)) (f : (E 4 (p : ℚ) ≃ₐ[ℚ] E 4 (p : ℚ)) ≃* DihedralGroup 4),
      IsPrimitiveRoot ζ 4 ∧ a ^ 4 = algebraMap ℚ _ (p : ℚ) ∧
      ∀ σ j, σ (e ζ j * a) = e ζ ((square (f σ)).act j) * a := by
  have p0 : (p : ℚ) ≠ 0 := by exact_mod_cast hp.ne_zero
  obtain ⟨a, ζ, ha, hζ, gen⟩ := data 4 (p : ℚ) (by norm_num) p0
  have a0 : a ≠ 0 := by
    rintro rfl; rw [zero_pow (by norm_num)] at ha; exact p0 ((map_eq_zero _).mp ha.symm)
  have inj := toAff_injective hζ ha a0 gen
  have min : minpoly ℚ a = X ^ 4 - C (p : ℚ) :=
    (minpoly.eq_of_irreducible_of_monic (irreducible_root 4 p (by norm_num) hp)
      (by simp [ha]) (monic_X_pow_sub_C _ (by norm_num))).symm
  have c8 : Nat.card (Aff 4) = 8 := by rw [Nat.card_eq_fintype_card]; decide
  have d8 := Subgroup.card_dvd_of_injective _ inj
  have d4 := degree_dvd a
  rw [min, natDegree_X_pow_sub_C] at d4
  have ce := card_eq 4 (p : ℚ) (by norm_num) p0
  rw [c8, ce] at d8
  have n4 : Module.finrank ℚ (E 4 (p : ℚ)) ≠ 4 := by
    intro h
    refine no_i (F := ℚ) a ζ ((p : ℝ) ^ (1/4 : ℝ)) ?_ (sq_of_primitive hζ) ?_
    · rw [min]
      have : ((p : ℝ) ^ (1/4 : ℝ)) ^ 4 = p := by
        rw [← Real.rpow_natCast, ← Real.rpow_mul (Nat.cast_nonneg p)]; norm_num
      rw [map_sub, map_pow, aeval_X, this, aeval_C]; simp
    · have top : ℚ⟮a⟯ = ⊤ := eq_of_le_of_finrank_eq le_top (by
        rw [adjoin.finrank (Algebra.IsIntegral.isIntegral a), min, natDegree_X_pow_sub_C,
          finrank_top', h])
      rw [top]; exact mem_top
  have f8 : Module.finrank ℚ (E 4 (p : ℚ)) = 8 := by
    have := Nat.le_of_dvd (by norm_num) d8
    interval_cases h : Module.finrank ℚ (E 4 (p : ℚ)) <;> omega
  have bij : Function.Bijective (toAff hζ ha a0) :=
    Function.Injective.bijective_of_nat_card_le inj (by rw [c8, ce, f8])
  let s := MulEquiv.ofBijective square square_bijective
  refine ⟨a, ζ, (MulEquiv.ofBijective _ bij).trans s.symm, hζ, ha, fun σ j => ?_⟩
  have k : square (((MulEquiv.ofBijective _ bij).trans s.symm) σ) = toAff hζ ha a0 σ :=
    s.apply_symm_apply _
  rw [k]; exact labels hζ ha a0 σ j

/-- **The near miss.** The splitting field of X⁴ - 4 has only four automorphisms. Each is its
own inverse, so the group is the Klein four-group. -/
theorem near_miss : Nat.card (E 4 4 ≃ₐ[ℚ] E 4 4) = 4 ∧ ∀ σ : E 4 4 ≃ₐ[ℚ] E 4 4, σ * σ = 1 := by
  obtain ⟨b, ζ, hb, hζ, genb⟩ := data 4 4 (by norm_num) (by norm_num)
  have z2 := sq_of_primitive hζ
  have hb' : b ^ 4 = 4 := by simpa using hb
  -- choose a root whose square is 2
  obtain ⟨a, ha2, gen⟩ : ∃ a : E 4 4, a ^ 2 = 2 ∧ adjoin ℚ {a, ζ} = ⊤ := by
    have : (b ^ 2 - 2) * (b ^ 2 + 2) = 0 := by linear_combination hb'
    rcases mul_eq_zero.mp this with k | k
    · exact ⟨b, sub_eq_zero.mp k, genb⟩
    · refine ⟨ζ * b, by linear_combination b ^ 2 * z2 - k, ?_⟩
      rw [eq_top_iff, ← genb, adjoin_le_iff]
      have zm : ζ ∈ adjoin ℚ {ζ * b, ζ} := subset_adjoin _ _ (by simp)
      have pm : ζ * b ∈ adjoin ℚ {ζ * b, ζ} := subset_adjoin _ _ (by simp)
      have back : b = -(ζ * (ζ * b)) := by linear_combination b * z2
      have bm : b ∈ adjoin ℚ {ζ * b, ζ} := by
        have m := neg_mem (mul_mem zm pm)
        rwa [← back] at m
      intro x hx
      rcases hx with h | h
      · rw [h]; exact bm
      · rw [h]; exact zm
  have ha : a ^ 4 = algebraMap ℚ _ 4 := by
    have : a ^ 4 = 4 := by linear_combination (a ^ 2 + 2) * ha2
    simpa using this
  have a0 : a ≠ 0 := by rintro rfl; norm_num at ha2
  have inj := toAff_injective hζ ha a0 gen
  have even : ∀ σ, (toAff hζ ha a0 σ).k = 0 ∨ (toAff hζ ha a0 σ).k = 2 := by
    intro σ
    have h1 : (σ a) ^ 2 = 2 := by rw [← map_pow, ha2, map_ofNat]
    rw [toAff_root hζ ha a0 σ, mul_pow, ha2] at h1
    have h2 : e ζ (toAff hζ ha a0 σ).k ^ 2 = 1 := by
      have two : (2 : E 4 4) ≠ 0 := by norm_num
      exact mul_right_cancel₀ two (by rw [h1, one_mul])
    generalize (toAff hζ ha a0 σ).k = k at h2
    have n1 : (1 : E 4 4) ≠ -1 := by norm_num
    have one : e ζ (1 : ZMod 4) ^ 2 = -1 := by
      rw [show e ζ (1 : ZMod 4) = ζ ^ 1 from rfl, pow_one, z2]
    have three : e ζ (3 : ZMod 4) ^ 2 = -1 := by
      rw [show e ζ (3 : ZMod 4) = ζ ^ 3 from rfl]
      linear_combination (ζ ^ 4 - ζ ^ 2 + 1) * z2
    have cases : ∀ k : ZMod 4, k = 0 ∨ k = 1 ∨ k = 2 ∨ k = 3 := by decide
    rcases cases k with rfl | rfl | rfl | rfl
    · exact Or.inl rfl
    · exact absurd (h2.symm.trans one) n1
    · exact Or.inr rfl
    · exact absurd (h2.symm.trans three) n1
  have sq : ∀ σ : E 4 4 ≃ₐ[ℚ] E 4 4, σ * σ = 1 := by
    intro σ
    apply inj
    rw [map_mul, map_one]
    have h := even σ
    generalize toAff hζ ha a0 σ = f at h
    revert f; decide
  refine ⟨?_, sq⟩
  have ce := card_eq 4 4 (by norm_num) (by norm_num)
  have up : Nat.card (E 4 4 ≃ₐ[ℚ] E 4 4) ≤ 4 := by
    let g : (E 4 4 ≃ₐ[ℚ] E 4 4) → {f : Aff 4 // f.k = 0 ∨ f.k = 2} := fun σ => ⟨_, even σ⟩
    have gi : Function.Injective g := fun σ τ h => inj (congrArg Subtype.val h)
    have := Nat.card_le_card_of_injective g gi
    have c4 : Nat.card {f : Aff 4 // f.k = 0 ∨ f.k = 2} = 4 := by
      rw [Nat.card_eq_fintype_card]; decide
    omega
  have min : minpoly ℚ a = X ^ 2 - C (2 : ℚ) :=
    (minpoly.eq_of_irreducible_of_monic (irreducible_root 2 2 (by norm_num) Nat.prime_two)
      (by simp [ha2]) (monic_X_pow_sub_C _ (by norm_num))).symm
  have d2 := degree_dvd a
  rw [min, natDegree_X_pow_sub_C] at d2
  have n2 : Module.finrank ℚ (E 4 4) ≠ 2 := by
    intro h
    refine no_i (F := ℚ) a ζ (Real.sqrt 2) ?_ z2 ?_
    · rw [min]; simp
    · have top : ℚ⟮a⟯ = ⊤ := eq_of_le_of_finrank_eq le_top (by
        rw [adjoin.finrank (Algebra.IsIntegral.isIntegral a), min, natDegree_X_pow_sub_C,
          finrank_top', h])
      rw [top]; exact mem_top
  have pos : 0 < Module.finrank ℚ (E 4 4) := Module.finrank_pos
  omega

#print axioms quartic
#print axioms affine_group
#print axioms near_miss
end RootFields
