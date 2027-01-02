import Mathlib

/- Companion to Algebraic Structures. Distinct indices cannot occur in a proper coset partition of a
   finite group whose order has at most two prime factors. Larger orders are not covered.
   Lean 4.37.1 with Mathlib v4.37.1. Written by Claude (Anthropic), 2 January 2027. Not peer reviewed. -/

/-! # Coset partitions in groups whose order has at most two prime factors

Cut a finite group into cosets of subgroups. The Herzog–Schönheim conjecture says that two of the
indices agree unless the only piece is the whole group. This file proves it when at most two primes
divide the order. Distinct indices must pairwise share a factor, and their reciprocals add to one.
A piece of index two allows an induction. Without one the reciprocals add to less than one. -/

namespace CosetPrimes
open Finset

/-- The cosets g i • H i cover every element exactly once. -/
def Cuts {G ι : Type*} [Group G] (g : ι → G) (H : ι → Subgroup G) : Prop :=
  ∀ x, ∃! i, (g i)⁻¹ * x ∈ H i

variable {G ι : Type*} [Group G]

/-- The reciprocals of the indices add to one. -/
theorem reciprocals [Finite G] [Fintype ι] {g : ι → G} {H : ι → Subgroup G} (h : Cuts g H) :
    ∑ i, (1 : ℚ) / (H i).index = 1 := by
  classical
  have : Fintype G := Fintype.ofFinite G
  have size : ∀ i, (univ.filter fun x => (g i)⁻¹ * x ∈ H i).card = Nat.card (H i) := by
    intro i
    have : Fintype (H i) := Fintype.ofFinite _
    rw [Nat.card_eq_fintype_card, ← card_univ]
    refine card_bij (fun x hx => (⟨(g i)⁻¹ * x, (mem_filter.mp hx).2⟩ : H i)) (fun _ _ => mem_univ _) ?_ ?_
    · intro x _ y _ e; exact mul_left_cancel (congrArg Subtype.val e)
    · intro y _
      refine ⟨g i * y, mem_filter.mpr ⟨mem_univ _, ?_⟩, Subtype.ext (by dsimp only; rw [inv_mul_cancel_left])⟩
      rw [inv_mul_cancel_left]; exact y.2
  have total : ∑ i, Nat.card (H i) = Nat.card G := by
    rw [Nat.card_eq_fintype_card, ← card_univ, card_eq_sum_ones]
    have one : ∀ x : G, 1 = ∑ i, if (g i)⁻¹ * x ∈ H i then 1 else 0 := by
      intro x
      obtain ⟨i, hi, u⟩ := h x
      rw [sum_eq_single i, ite_eq_left hi]
      · intro j _ ne; exact ite_eq_right fun q => ne (u j q)
      · intro q; exact absurd (mem_univ i) q
    rw [sum_congr rfl fun x _ => one x, sum_comm]
    refine sum_congr rfl fun i _ => ?_
    rw [← size i, card_eq_sum_ones, sum_filter]
  have pos : (0 : ℚ) < Nat.card G := by exact_mod_cast Nat.card_pos
  have each : ∀ i, (1 : ℚ) / (H i).index = Nat.card (H i) / Nat.card G := by
    intro i
    have e : (Nat.card (H i) : ℚ) * (H i).index = Nat.card G := by exact_mod_cast (H i).card_mul_index
    have q : ((H i).index : ℚ) ≠ 0 := by
      intro z; rw [z, mul_zero] at e; exact pos.ne e
    rw [div_eq_div_iff q pos.ne', one_mul, e]
  rw [sum_congr rfl fun i _ => each i, ← sum_div, div_eq_one_iff_eq pos.ne']
  exact_mod_cast total

/-- Cosets of subgroups with coprime indices meet. -/
theorem meet [Finite G] (H K : Subgroup G) (c : Nat.Coprime H.index K.index) (a b : G) :
    ∃ x, a⁻¹ * x ∈ H ∧ b⁻¹ * x ∈ K := by
  let f : G ⧸ (H ⊓ K) → (G ⧸ H) × (G ⧸ K) := fun x =>
    Quotient.liftOn' x (fun y => ((y : G ⧸ H), (y : G ⧸ K))) fun y z r => by
      have r := QuotientGroup.leftRel_apply.mp r
      exact Prod.ext (QuotientGroup.eq.mpr r.1) (QuotientGroup.eq.mpr r.2)
  have inj : Function.Injective f := by
    intro x y
    refine Quotient.inductionOn₂ x y fun y z e => ?_
    have h1 : (y : G ⧸ H) = z := congrArg Prod.fst e
    have h2 : (y : G ⧸ K) = z := congrArg Prod.snd e
    exact QuotientGroup.eq.mpr ⟨QuotientGroup.eq.mp h1, QuotientGroup.eq.mp h2⟩
  have le : Nat.card ((G ⧸ H) × (G ⧸ K)) ≤ Nat.card (G ⧸ (H ⊓ K)) := by
    rw [Nat.card_prod]
    have d : H.index * K.index ∣ (H ⊓ K).index :=
      c.mul_dvd_of_dvd_of_dvd (Subgroup.index_dvd_of_le inf_le_left) (Subgroup.index_dvd_of_le inf_le_right)
    exact Nat.le_of_dvd (Nat.pos_of_ne_zero Subgroup.index_ne_zero_of_finite) d
  have bij := inj.bijective_of_nat_card_le le
  obtain ⟨x, hx⟩ := bij.2 ((a : G ⧸ H), (b : G ⧸ K))
  induction x using Quotient.inductionOn with
  | h x => exact ⟨x, QuotientGroup.eq.mp (congrArg Prod.fst hx).symm, QuotientGroup.eq.mp (congrArg Prod.snd hx).symm⟩

/-- The indices of two different pieces share a prime factor. -/
theorem share [Finite G] {g : ι → G} {H : ι → Subgroup G} (h : Cuts g H) {i j : ι} (ne : i ≠ j) :
    ¬ Nat.Coprime (H i).index (H j).index := by
  intro c
  obtain ⟨x, hi, hj⟩ := meet (H i) (H j) c (g i) (g j)
  exact ne ((h x).unique hi hj)

/-! ## The sum of reciprocals -/

/-- A partial geometric sum. -/
theorem geometric (r : ℚ) (r0 : 0 < r) (r1 : r < 1) (n : ℕ) : ∑ k ∈ range n, r ^ k < 1 / (1 - r) := by
  have d : 0 < 1 - r := by linarith
  rw [lt_div_iff₀ d, mul_comm, mul_neg_geom_sum]
  have := pow_pos r0 n
  linarith

/-- Distinct numbers above two, built from the primes P and R and all divisible by P, have
reciprocals that add to less than one. -/
theorem small [Fintype ι] (P R : ℕ) (hP : P.Prime) (hR : R.Prime) (ne : P ≠ R) (f : ι → ℕ)
    (inj : Function.Injective f) (f0 : ∀ i, f i ≠ 0) (two : ∀ i, f i ≠ 2) (all : ∀ i, P ∣ f i)
    (only : ∀ i q, q.Prime → q ∣ f i → q = P ∨ q = R) : ∑ i, (1 : ℚ) / f i < 1 := by
  classical
  let e : ι → ℕ × ℕ := fun i => ((f i).factorization P - 1, (f i).factorization R)
  have one : ∀ i, 1 ≤ (f i).factorization P := fun i => (hP.dvd_iff_one_le_factorization (f0 i)).mp (all i)
  have form : ∀ i, f i = P ^ ((e i).1 + 1) * R ^ (e i).2 := by
    intro i
    have sub : (f i).factorization.support ⊆ {P, R} := by
      intro q hq
      have hq := Nat.mem_primeFactors.mp (by rwa [Nat.support_factorization] at hq)
      rcases only i q hq.1 hq.2.1 with h | h <;> simp [h]
    have := Nat.prod_factorization_pow_eq_self (f0 i)
    rw [Finsupp.prod_of_support_subset _ sub _ (fun _ _ => pow_zero _), prod_pair ne] at this
    have o := one i
    change f i = P ^ ((f i).factorization P - 1 + 1) * R ^ (f i).factorization R
    rw [Nat.sub_add_cancel o, this]
  have einj : Function.Injective e := fun i j h => inj (by rw [form i, form j, h])
  obtain ⟨N, hN⟩ : ∃ N, ∀ i, e i ∈ range N ×ˢ range N := by
    refine ⟨∑ i, ((e i).1 + (e i).2 + 1), fun i => ?_⟩
    have := single_le_sum (f := fun i => (e i).1 + (e i).2 + 1) (fun _ _ => Nat.zero_le _) (mem_univ i)
    rw [mem_product, mem_range, mem_range]; constructor <;> omega
  have p0 : (0 : ℚ) < P := by exact_mod_cast hP.pos
  have r0 : (0 : ℚ) < R := by exact_mod_cast hR.pos
  have p2 : (2 : ℚ) ≤ P := by exact_mod_cast hP.two_le
  have r2 : (2 : ℚ) ≤ R := by exact_mod_cast hR.two_le
  let w : ℕ × ℕ → ℚ := fun x => (1 / P) * ((1 / P : ℚ) ^ x.1 * (1 / R : ℚ) ^ x.2)
  have wpos : ∀ x, 0 < w x := fun x => by positivity
  have val : ∀ i, (1 : ℚ) / f i = w (e i) := by
    intro i
    conv_lhs => rw [form i]
    simp only [w]; push_cast; rw [pow_succ, one_div_pow, one_div_pow]; field_simp
  have sum : ∑ i, (1 : ℚ) / f i = ∑ x ∈ univ.image e, w x := by
    rw [sum_image fun i _ j _ h => einj h]; exact sum_congr rfl fun i _ => val i
  have box : ∑ x ∈ range N ×ˢ range N, w x < 1 / (P - 1) * (R / (R - 1)) := by
    have a1 := geometric (1 / P) (by positivity) (by rw [div_lt_one p0]; linarith) N
    have a2 := geometric (1 / R) (by positivity) (by rw [div_lt_one r0]; linarith) N
    have s0 : 0 ≤ ∑ k ∈ range N, (1 / R : ℚ) ^ k := sum_nonneg fun _ _ => by positivity
    have s1 : 0 ≤ ∑ k ∈ range N, (1 / P : ℚ) ^ k := sum_nonneg fun _ _ => by positivity
    have e : ∑ x ∈ range N ×ˢ range N, w x = (1 / P) * ((∑ k ∈ range N, (1 / P : ℚ) ^ k) * ∑ k ∈ range N, (1 / R : ℚ) ^ k) := by
      rw [sum_mul_sum, ← sum_product', mul_sum]
    have b : (∑ k ∈ range N, (1 / P : ℚ) ^ k) * ∑ k ∈ range N, (1 / R : ℚ) ^ k < 1 / (1 - 1 / P) * (1 / (1 - 1 / R)) :=
      mul_lt_mul'' a1 a2 s1 s0
    rw [e]
    refine (mul_lt_mul_of_pos_left b (by positivity)).trans_eq ?_
    have : (P : ℚ) - 1 ≠ 0 := by linarith
    have : (R : ℚ) - 1 ≠ 0 := by linarith
    field_simp
  have sub : univ.image e ⊆ range N ×ˢ range N := fun x hx => by
    obtain ⟨i, _, rfl⟩ := mem_image.mp hx; exact hN i
  rw [sum]
  rcases hP.eq_two_or_odd' with h | h
  · -- for P = 2 the term 1/2 is absent
    have r3 : (3 : ℚ) ≤ R := by
      have := hR.two_le
      have : 3 ≤ R := by omega
      exact_mod_cast this
    have out : ((0, 0) : ℕ × ℕ) ∉ univ.image e := by
      intro q
      obtain ⟨i, _, hi⟩ := mem_image.mp q
      refine two i ?_
      rw [form i, hi, h]; norm_num
    have le := sum_le_sum_of_subset_of_nonneg (f := w) (s := insert (0, 0) (univ.image e))
      (t := insert (0, 0) (range N ×ˢ range N)) (insert_subset_insert _ sub) fun x _ _ => (wpos x).le
    rw [sum_insert out] at le
    have w0 : w (0, 0) = 1 / 2 := by simp [w, h]
    have bound : (1 : ℚ) / (P - 1) * (R / (R - 1)) ≤ 3 / 2 := by
      rw [h]
      have : (0 : ℚ) < R - 1 := by linarith
      rw [show ((2 : ℕ) : ℚ) - 1 = 1 by norm_num, div_one, one_mul, div_le_div_iff₀ this (by norm_num)]
      linarith
    by_cases emp : ((0, 0) : ℕ × ℕ) ∈ range N ×ˢ range N
    · rw [insert_eq_of_mem emp, w0] at le
      linarith
    · have N0 : N = 0 := by
        by_contra q
        exact emp (mem_product.mpr ⟨mem_range.mpr (Nat.pos_of_ne_zero q), mem_range.mpr (Nat.pos_of_ne_zero q)⟩)
      have z : univ.image e = ∅ := by
        rw [N0] at sub; exact subset_empty.mp (by simpa using sub)
      rw [z, sum_empty]; norm_num
  · have p3 : (3 : ℚ) ≤ P := by
      have := hP.two_le
      have : 3 ≤ P := by rcases h with ⟨k, hk⟩; omega
      exact_mod_cast this
    have le := sum_le_sum_of_subset_of_nonneg (f := w) sub fun x _ _ => (wpos x).le
    have a : (1 : ℚ) / (P - 1) ≤ 1 / 2 := one_div_le_one_div_of_le (by norm_num) (by linarith)
    have b : (R : ℚ) / (R - 1) ≤ 2 := by rw [div_le_iff₀ (by linarith)]; linarith
    have c : (0 : ℚ) ≤ R / (R - 1) := div_nonneg r0.le (by linarith)
    have := mul_le_mul a b c (by norm_num)
    linarith

/-! ## The induction -/

/-- A piece of index two leaves a partition of that subgroup by the remaining pieces. -/
theorem halve {g : ι → G} {H : ι → Subgroup G} (h : Cuts g H) (i : ι) (hi : (H i).index = 2) :
    ∃ g' : {j // j ≠ i} → H i, Cuts g' (fun j => (H j).subgroupOf (H i)) ∧
      ∀ j : {j // j ≠ i}, ((H j).subgroupOf (H i)).index * 2 = (H j).index := by
  have law : ∀ {a b : G}, a * b ∈ H i ↔ (a ∈ H i ↔ b ∈ H i) := Subgroup.mul_mem_iff_of_index_two hi
  have top : H i ≠ ⊤ := by intro t; rw [t, Subgroup.index_top] at hi; omega
  obtain ⟨n, hn⟩ : ∃ n, n ∉ H i := by
    by_contra q; push Not at q; exact top ((Subgroup.eq_top_iff' _).mpr q)
  set c := g i * n with hc
  have out : ∀ x ∈ H i, (g i)⁻¹ * (c * x) ∉ H i := by
    intro x hx q
    rw [hc, mul_assoc, inv_mul_cancel_left, law] at q
    exact hn (q.mpr hx)
  have self : ∀ j, (g j)⁻¹ * g j ∈ H j := fun j => by rw [inv_mul_cancel]; exact (H j).one_mem
  have away : ∀ j, j ≠ i → ∀ k ∈ H j, (g i)⁻¹ * (g j * k) ∉ H i := by
    intro j ne k hk q
    exact ne ((h (g j * k)).unique (by rwa [inv_mul_cancel_left]) q)
  have base : ∀ j, j ≠ i → (g i)⁻¹ * g j ∉ H i := fun j ne => by
    have := away j ne 1 (H j).one_mem; rwa [mul_one] at this
  have inside : ∀ j, j ≠ i → H j ≤ H i := by
    intro j ne k hk
    have a := away j ne k hk
    rw [← mul_assoc, law] at a
    have b := base j ne
    tauto
  have shift : ∀ j, j ≠ i → c⁻¹ * g j ∈ H i := by
    intro j ne
    have b := base j ne
    have e : (g i)⁻¹ * g j = n * (c⁻¹ * g j) := by rw [hc]; group
    rw [e, law] at b
    tauto
  refine ⟨fun j => ⟨c⁻¹ * g j, shift j j.2⟩, ?_, ?_⟩
  · intro x
    obtain ⟨j, hj, u⟩ := h (c * x)
    have ne : j ≠ i := by rintro rfl; exact out x x.2 hj
    have tr : ∀ j : {j // j ≠ i}, (⟨c⁻¹ * g j, shift j j.2⟩ : H i)⁻¹ * x ∈ (H j).subgroupOf (H i) ↔
        (g j)⁻¹ * (c * x) ∈ H j := by
      intro j
      rw [Subgroup.mem_subgroupOf]
      have : ((⟨c⁻¹ * g j, shift j j.2⟩ : H i)⁻¹ * x : H i) = (g j)⁻¹ * (c * (x : G)) := by
        rw [Subgroup.coe_mul, Subgroup.coe_inv]; group
      rw [this]
    exact ⟨⟨j, ne⟩, (tr _).mpr hj, fun k hk => Subtype.ext (u k ((tr k).mp hk))⟩
  · intro j
    have := Subgroup.relIndex_mul_index (inside j j.2)
    rwa [hi] at this

/-- **At most two primes.** Let G be a finite group whose order has no prime factor besides p and q.
If G is cut into cosets with pairwise different indices, then one piece is the whole group. -/
theorem two_primes (p q : ℕ) (hp : p.Prime) (hq : q.Prime) (ne : p ≠ q) : ∀ (n : ℕ) (G ι : Type) [Group G]
    [Finite G] [Finite ι], Nat.card G ≤ n → (∀ r : ℕ, r.Prime → r ∣ Nat.card G → r = p ∨ r = q) →
    ∀ (g : ι → G) (H : ι → Subgroup G), Cuts g H → (Function.Injective fun i => (H i).index) →
      ∃ i, H i = ⊤ := by
  classical
  intro n
  induction n with
  | zero =>
    intro G ι _ _ _ hn
    exact absurd hn (Nat.not_le.mpr Nat.card_pos)
  | succ n ih =>
    intro G ι _ _ _ hn primes g H h inj
    have : Fintype ι := Fintype.ofFinite ι
    by_contra none
    push Not at none
    have i1 : ∀ i, (H i).index ≠ 1 := fun i e => none i (Subgroup.index_eq_one.mp e)
    have i0 : ∀ i, (H i).index ≠ 0 := fun i => Subgroup.index_ne_zero_of_finite
    have only : ∀ i (r : ℕ), r.Prime → r ∣ (H i).index → r = p ∨ r = q := fun i r hr d =>
      primes r hr (d.trans (H i).index_dvd_card)
    by_cases two : ∃ i, (H i).index = 2
    · obtain ⟨i, hi⟩ := two
      obtain ⟨g', cut, half⟩ := halve h i hi
      have card : Nat.card (H i) * 2 = Nat.card G := by rw [← hi]; exact (H i).card_mul_index
      have cp : 0 < Nat.card (H i) := Nat.card_pos
      obtain ⟨j, hj⟩ := ih (H i) {j // j ≠ i} (by omega)
        (fun r hr d => primes r hr (d.trans ⟨2, card.symm⟩)) g' _ cut (fun j k e => by
          refine Subtype.ext (inj ?_)
          dsimp only at e ⊢
          rw [← half j, ← half k, e])
      have e := half j
      rw [hj, Subgroup.index_top] at e
      exact j.2 (inj (by dsimp only; omega))
    · push Not at two
      have dvd : (∀ i, p ∣ (H i).index) ∨ ∀ i, q ∣ (H i).index := by
        by_contra both
        push Not at both
        obtain ⟨⟨i, hi⟩, j, hj⟩ := both
        have cop : Nat.Coprime (H i).index (H j).index := by
          refine Nat.Coprime.symm (Nat.coprime_of_dvd' fun r hr d1 d2 => ?_)
          rcases only i r hr d2 with rfl | rfl
          · exact absurd d2 hi
          · exact absurd d1 hj
        by_cases ij : i = j
        · subst ij; exact i1 i ((Nat.coprime_self _).mp cop)
        · exact share h ij cop
      have s := reciprocals h
      rcases dvd with d | d
      · exact (small p q hp hq ne _ inj i0 two d only).ne s
      · exact (small q p hq hp ne.symm _ inj i0 two d fun i r hr dr => (only i r hr dr).symm).ne s

/-- The same theorem as a repeated index. -/
theorem repeated (p q : ℕ) (hp : p.Prime) (hq : q.Prime) (ne : p ≠ q) (G ι : Type) [Group G] [Finite G]
    [Finite ι] (primes : ∀ r : ℕ, r.Prime → r ∣ Nat.card G → r = p ∨ r = q) (g : ι → G) (H : ι → Subgroup G)
    (h : Cuts g H) (proper : ∀ i, H i ≠ ⊤) : ∃ i j, i ≠ j ∧ (H i).index = (H j).index := by
  by_contra none
  push Not at none
  obtain ⟨i, hi⟩ := two_primes p q hp hq ne _ G ι le_rfl primes g H h
    fun i j e => by by_contra q; exact none i j q e
  exact proper i hi
end CosetPrimes
#print axioms CosetPrimes.repeated
