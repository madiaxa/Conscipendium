import Mathlib

/- Companion to Algebraic Structures. Classical facts, formalized: every finite abelian group is a Galois
   group over ℚ, and quotients of realizable groups are realizable. Other groups are not covered.
   Lean 4.37.1 with Mathlib v4.37.1. Written by Claude (Anthropic), 2 January 2027. Not peer reviewed. -/

/-! # Finite abelian groups over the rationals

Every finite abelian group is the Galois group of a number field over ℚ, and a quotient of a
realizable group is realizable. Both facts are classical. -/

namespace AbelianGalois

/-- The group is the Galois group of a finite Galois extension of ℚ. -/
def Realizable (G : Type) [Group G] : Prop := ∃ (F : Type) (_ : Field F) (_ : Algebra ℚ F),
  FiniteDimensional ℚ F ∧ IsGalois ℚ F ∧ Nonempty ((F ≃ₐ[ℚ] F) ≃* G)

/-- The fixed field of a normal subgroup realizes the quotient. -/
theorem quotient {G Q : Type} [Group G] [Group Q] (h : Realizable G) (f : G →* Q) (sur : Function.Surjective f) :
    Realizable Q := by
  obtain ⟨F, _, _, fin, gal, ⟨e⟩⟩ := h
  let φ : (F ≃ₐ[ℚ] F) →* Q := f.comp e.toMonoidHom
  have φs : Function.Surjective φ := sur.comp e.surjective
  exact ⟨IntermediateField.fixedField φ.ker, _, (IntermediateField.fixedField φ.ker).algebra',
    IntermediateField.finiteDimensional_left _, IsGalois.of_fixedField_normal_subgroup φ.ker,
    ⟨(IsGalois.normalAutEquivQuotient φ.ker).symm.trans (QuotientGroup.quotientKerEquivOfSurjective φ φs)⟩⟩

/-- The units modulo n are the Galois group of any cyclotomic extension of order n. -/
theorem cyclotomic (n : ℕ) [NeZero n] (L : Type) [Field L] [Algebra ℚ L] [IsCyclotomicExtension {n} ℚ L] :
    Realizable (ZMod n)ˣ :=
  ⟨L, inferInstance, inferInstance, IsCyclotomicExtension.finiteDimensional {n} ℚ L,
    IsCyclotomicExtension.isGalois {n} ℚ L,
    ⟨IsCyclotomicExtension.autEquivPow L (Polynomial.cyclotomic.irreducible_rat (NeZero.pos n))⟩⟩
theorem units (n : ℕ) [NeZero n] : Realizable (ZMod n)ˣ :=
  @cyclotomic n _ (CyclotomicField n ℚ) _ (CyclotomicField.algebra n ℚ) inferInstance

/-- The units modulo a prime q map onto the cyclic group of order n when n divides q - 1. -/
theorem cyclic_image (n q : ℕ) (hq : q.Prime) (h : q ≡ 1 [MOD n]) :
    ∃ f : (ZMod q)ˣ →* Multiplicative (ZMod n), Function.Surjective f := by
  have : Fact q.Prime := ⟨hq⟩
  have d : n ∣ Nat.card (ZMod q)ˣ := by
    rw [Nat.card_eq_fintype_card, ZMod.card_units]
    exact (Nat.modEq_iff_dvd' hq.one_le).mp h.symm
  let e := zmodCyclicMulEquiv (G := (ZMod q)ˣ) inferInstance
  let c : Multiplicative (ZMod (Nat.card (ZMod q)ˣ)) →* Multiplicative (ZMod n) :=
    AddMonoidHom.toMultiplicative (ZMod.castHom d (ZMod n)).toAddMonoidHom
  have cs : Function.Surjective c := fun y => by
    obtain ⟨x, hx⟩ := ZMod.castHom_surjective d (Multiplicative.toAdd y)
    exact ⟨Multiplicative.ofAdd x, congrArg Multiplicative.ofAdd hx⟩
  refine ⟨c.comp e.symm.toMonoidHom, fun y => ?_⟩
  obtain ⟨z, rfl⟩ := cs y
  exact ⟨e z, congrArg c (e.symm_apply_apply z)⟩

/-- Different primes, one in each prescribed class 1 modulo n i. -/
theorem primes {ι : Type} [Fintype ι] (n : ι → ℕ) (pos : ∀ i, n i ≠ 0) :
    ∃ q : ι → ℕ, (∀ i, (q i).Prime ∧ q i ≡ 1 [MOD n i]) ∧ Function.Injective q := by
  classical
  have each : ∀ i (N : ℕ), ∃ q > N, q.Prime ∧ q ≡ 1 [MOD n i] := by
    intro i N
    have : NeZero (n i) := ⟨pos i⟩
    obtain ⟨q, hq, p, e⟩ := Nat.forall_exists_prime_gt_and_eq_mod (q := n i) (a := 1) isUnit_one N
    exact ⟨q, hq, p, (ZMod.natCast_eq_natCast_iff _ _ _).mp (by rw [e, Nat.cast_one])⟩
  have part : ∀ s : Finset ι, ∃ q : ι → ℕ, (∀ i, (q i).Prime ∧ q i ≡ 1 [MOD n i]) ∧ Set.InjOn q s := by
    intro s
    induction s using Finset.induction_on with
    | empty =>
      choose q _ hq using fun i => each i 0
      exact ⟨q, hq, by simp⟩
    | insert a s ha ih =>
      obtain ⟨q, hq, inj⟩ := ih
      obtain ⟨b, big, hb⟩ := each a (∑ i ∈ s, q i)
      have off : ∀ i ∈ s, q i ≠ b := fun i hi e => by
        have := Finset.single_le_sum (f := q) (fun _ _ => Nat.zero_le _) hi; omega
      refine ⟨Function.update q a b, fun i => ?_, ?_⟩
      · by_cases h : i = a
        · subst h; rw [Function.update_self]; exact hb
        · rw [Function.update_of_ne h]; exact hq i
      · intro i hi j hj e
        have hi := Finset.mem_insert.mp (Finset.mem_coe.mp hi)
        have hj := Finset.mem_insert.mp (Finset.mem_coe.mp hj)
        by_cases h : i = a <;> by_cases k : j = a
        · rw [h, k]
        · subst h; rw [Function.update_self, Function.update_of_ne k] at e
          exact absurd e.symm (off j (hj.resolve_left k))
        · subst k; rw [Function.update_self, Function.update_of_ne h] at e
          exact absurd e (off i (hi.resolve_left h))
        · rw [Function.update_of_ne h, Function.update_of_ne k] at e
          exact inj (hi.resolve_left h) (hj.resolve_left k) e
  obtain ⟨q, hq, inj⟩ := part Finset.univ
  exact ⟨q, hq, fun i j e => inj (by simp) (by simp) e⟩

/-- **Every finite abelian group is a Galois group over ℚ.** -/
theorem abelian (G : Type) [CommGroup G] [Finite G] : Realizable G := by
  classical
  obtain ⟨ι, _, n, big, ⟨e⟩⟩ := CommGroup.equiv_prod_multiplicative_zmod_of_finite G
  obtain ⟨q, hq, inj⟩ := primes n fun i => by have := big i; omega
  choose f hf using fun i => cyclic_image (n i) (q i) (hq i).1 (hq i).2
  have cop : Pairwise (Function.onFun Nat.Coprime q) := fun i j ne =>
    (Nat.coprime_primes (hq i).1 (hq j).1).mpr fun h => ne (inj h)
  have : NeZero (∏ i, q i) := ⟨Finset.prod_ne_zero_iff.mpr fun i _ => (hq i).1.ne_zero⟩
  let split : (ZMod (∏ i, q i))ˣ ≃* ∀ i, (ZMod (q i))ˣ :=
    (Units.mapEquiv (ZMod.prodEquivPi q cop).toMulEquiv).trans MulEquiv.piUnits
  let all : (∀ i, (ZMod (q i))ˣ) →* ∀ i, Multiplicative (ZMod (n i)) := MonoidHom.piMap f
  refine quotient (units (∏ i, q i)) (e.symm.toMonoidHom.comp (all.comp split.toMonoidHom)) ?_
  intro y
  obtain ⟨z, hz⟩ := (Function.Surjective.piMap hf : Function.Surjective all) (e y)
  refine ⟨split.symm z, ?_⟩
  change e.symm (all (split (split.symm z))) = y
  rw [split.apply_symm_apply, show all z = e y from hz, e.symm_apply_apply]
end AbelianGalois
#print axioms AbelianGalois.abelian
