import Std

/- A finite partition may be restricted to ANY subset. Its intersection
   sizes add to the size of that subset. This file starts at that identity. -/
namespace CosetSlices

theorem sumZero (p : Nat) (xs : List Nat)
    (hz : ∀ n ∈ xs, n % p = 0) : xs.sum % p = 0 := by
  induction xs with
  | nil => simp
  | cons x xs ih =>
    have hx := hz x (by simp)
    have ht := ih (fun n hn => hz n (by simp [hn]))
    rw [List.sum_cons, Nat.add_mod, hx, ht]
    simp

theorem anotherHit (p total first : Nat) (others : List Nat)
    (partition : first + others.sum = total)
    (whole : total % p = 0) (hit : first % p ≠ 0) :
    ∃ k ∈ others, k % p ≠ 0 := by
  apply Classical.byContradiction
  intro none
  have rest : others.sum % p = 0 := by
    apply sumZero
    intro n hn
    exact Classical.byContradiction (fun h => none ⟨n, hn, h⟩)
  rw [← partition, Nat.add_mod, rest, Nat.add_zero, Nat.mod_mod] at whole
  exact hit whole

-- Equal indices follow when the surviving sizes have a single possible value.
theorem repeatedSize (p total first : Nat) (others : List Nat)
    (partition : first + others.sum = total)
    (whole : total % p = 0) (hit : first % p ≠ 0)
    (uniqueSize : ∀ k ∈ others, k % p ≠ 0 → k = first) :
    first ∈ others := by
  obtain ⟨k, hk, h⟩ := anotherHit p total first others partition whole hit
  rw [← uniqueSize k hk h]
  exact hk

end CosetSlices

/-! ## Part 2. The coset argument itself

Groups, subgroups, left cosets and counting are defined here, so the slice sizes
are no longer an assumption. Only finite groups are treated. -/
namespace CosetPartitions

open Classical

class Grp (G : Type) extends Mul G, One G, Inv G where
  assoc : ∀ a b c : G, a * b * c = a * (b * c)
  one_mul : ∀ a : G, 1 * a = a
  mul_one : ∀ a : G, a * 1 = a
  inv_mul : ∀ a : G, a⁻¹ * a = 1
  mul_inv : ∀ a : G, a * a⁻¹ = 1

open Grp

/-! ### Counting -/

noncomputable def ind (p : Prop) : Nat := if p then 1 else 0
theorem ind_true {p : Prop} (h : p) : ind p = 1 := ite_eq_left h
theorem ind_false {p : Prop} (h : ¬p) : ind p = 0 := ite_eq_right h
theorem ind_le (p : Prop) : ind p ≤ 1 := by unfold ind; split <;> omega
theorem ind_pos {p : Prop} (h : ind p ≠ 0) : p := Classical.byContradiction fun n => h (ind_false n)

/-- The sum of `f` over a list. -/
def tot {A : Type} (l : List A) (f : A → Nat) : Nat := (l.map f).sum

section Sums
variable {A B : Type}
theorem tot_nil (f : A → Nat) : tot [] f = 0 := rfl
theorem tot_cons (a : A) (l : List A) (f : A → Nat) : tot (a :: l) f = f a + tot l f := by
  simp [tot]
theorem tot_congr {l : List A} {f g : A → Nat} (h : ∀ a ∈ l, f a = g a) : tot l f = tot l g := by
  unfold tot; rw [List.map_congr_left h]
theorem tot_zero (l : List A) : tot l (fun _ => 0) = 0 := by
  induction l with
  | nil => rfl
  | cons a l ih => rw [tot_cons, ih]
theorem tot_add (l : List A) (f g : A → Nat) : tot l (fun a => f a + g a) = tot l f + tot l g := by
  induction l with
  | nil => rfl
  | cons a l ih => simp only [tot_cons, ih]; omega
theorem tot_mul (l : List A) (c : Nat) (f : A → Nat) : tot l (fun a => c * f a) = c * tot l f := by
  induction l with
  | nil => rfl
  | cons a l ih => simp only [tot_cons, ih, Nat.mul_add]
theorem tot_le {l : List A} {f g : A → Nat} (h : ∀ a ∈ l, f a ≤ g a) : tot l f ≤ tot l g := by
  induction l with
  | nil => exact Nat.le_refl _
  | cons a l ih =>
    rw [tot_cons, tot_cons]
    exact Nat.add_le_add (h a (by simp)) (ih fun b hb => h b (by simp [hb]))
theorem tot_comm (l : List A) (m : List B) (f : A → B → Nat) :
    tot l (fun a => tot m (f a)) = tot m (fun b => tot l (fun a => f a b)) := by
  induction l with
  | nil => simp only [tot_nil, tot_zero]
  | cons a l ih => simp only [tot_cons, tot_add, ih]
theorem tot_member {l : List A} {f : A → Nat} {a : A} (h : a ∈ l) : f a ≤ tot l f := by
  induction l with
  | nil => cases h
  | cons b l ih =>
    rw [tot_cons]
    rcases List.mem_cons.mp h with e | e
    · subst e; omega
    · have := ih e; omega
/-- If a sum of smaller terms reaches the larger sum, all terms agree. -/
theorem tot_tight {l : List A} {f g : A → Nat} (h : ∀ a ∈ l, f a ≤ g a)
    (e : tot l g ≤ tot l f) : ∀ a ∈ l, f a = g a := by
  induction l with
  | nil => intro a ha; cases ha
  | cons b l ih =>
    have hb := h b (by simp)
    have hl : ∀ a ∈ l, f a ≤ g a := fun a ha => h a (by simp [ha])
    have k := tot_le hl
    rw [tot_cons, tot_cons] at e
    intro a ha
    rcases List.mem_cons.mp ha with e' | e'
    · subst e'; omega
    · exact ih hl (by omega) a e'
theorem tot_dvd {l : List A} {f : A → Nat} {p : Nat} (h : ∀ a ∈ l, p ∣ f a) : p ∣ tot l f := by
  induction l with
  | nil => exact Nat.dvd_zero p
  | cons a l ih =>
    rw [tot_cons]
    exact Nat.dvd_add (h a (by simp)) (ih fun b hb => h b (by simp [hb]))
theorem tot_perm {l m : List A} (h : l.Perm m) (f : A → Nat) : tot l f = tot m f :=
  (h.map f).sum_nat
end Sums

/-- A finite group: a list that contains every element once. -/
structure Listing (G : Type) where
  all : List G
  nodup : all.Nodup
  full : ∀ g, g ∈ all

section Cosets
variable {G : Type} [Grp G] (E : Listing G)

theorem inv_mul_left (a b : G) : a⁻¹ * (a * b) = b := by rw [← assoc, inv_mul, one_mul]
theorem mul_inv_left (a b : G) : a * (a⁻¹ * b) = b := by rw [← assoc, mul_inv, one_mul]
theorem eq_inv {a b : G} (h : a * b = 1) : b = a⁻¹ := by
  have k := congrArg (a⁻¹ * ·) h
  simpa only [inv_mul_left, mul_one] using k
theorem inv_inv (a : G) : a⁻¹⁻¹ = a := (eq_inv (inv_mul a)).symm
theorem mul_inv_rev (a b : G) : (a * b)⁻¹ = b⁻¹ * a⁻¹ := by
  refine (eq_inv ?_).symm
  rw [assoc, mul_inv_left, mul_inv]

/-- The number of elements with a property. -/
noncomputable def card (S : G → Prop) : Nat := tot E.all fun x => ind (S x)

omit [Grp G] in
theorem card_congr {S T : G → Prop} (h : ∀ x, S x ↔ T x) : card E S = card E T :=
  tot_congr fun x _ => by rw [propext (h x)]

omit [Grp G] in
theorem card_mono {S T : G → Prop} (h : ∀ x, S x → T x) : card E S ≤ card E T := by
  refine tot_le fun x _ => ?_
  by_cases s : S x
  · rw [ind_true s, ind_true (h x s)]; exact Nat.le_refl _
  · rw [ind_false s]; exact Nat.zero_le _

omit [Grp G] in
theorem card_pos {S : G → Prop} {x : G} (h : S x) : 1 ≤ card E S := by
  have k := tot_member (f := fun x => ind (S x)) (E.full x)
  rw [ind_true h] at k; exact k

omit [Grp G] in
theorem card_exists {S : G → Prop} (h : card E S ≠ 0) : ∃ x, S x := by
  refine Classical.byContradiction fun n => h ?_
  rw [← tot_zero E.all]
  exact tot_congr fun x _ => ind_false fun s => n ⟨x, s⟩

/-- Translation does not change a count. -/
theorem card_translate (a : G) (S : G → Prop) : card E (fun x => S (a * x)) = card E S := by
  have inj : ∀ x y : G, a * x = a * y → x = y := fun x y h => by
    have k := congrArg (a⁻¹ * ·) h
    simpa only [inv_mul_left] using k
  have nd : (E.all.map (a * ·)).Nodup :=
    List.Pairwise.map _ (fun x y h e => h (inj x y e)) E.nodup
  have p : (E.all.map (a * ·)).Perm E.all := by
    rw [List.perm_ext_iff_of_nodup nd E.nodup]
    intro x
    exact ⟨fun _ => E.full x, fun _ =>
      List.mem_map.mpr ⟨a⁻¹ * x, E.full _, mul_inv_left a x⟩⟩
  have k := tot_perm p fun x => ind (S x)
  rw [← card] at k
  rw [← k]
  unfold card tot
  rw [List.map_map]; rfl

/-- A subgroup. -/
structure Sub (G : Type) [Grp G] where
  has : G → Prop
  one : has 1
  mul : ∀ {a b}, has a → has b → has (a * b)
  inv : ∀ {a}, has a → has a⁻¹

/-- The left coset `a H`. -/
def coset (a : G) (H : Sub G) (x : G) : Prop := H.has (a⁻¹ * x)

def meet (H K : Sub G) : Sub G where
  has x := H.has x ∧ K.has x
  one := ⟨H.one, K.one⟩
  mul h k := ⟨H.mul h.1 k.1, K.mul h.2 k.2⟩
  inv h := ⟨H.inv h.1, K.inv h.2⟩

noncomputable def order (H : Sub G) : Nat := card E H.has

theorem order_pos (H : Sub G) : 1 ≤ order E H := card_pos E H.one
theorem coset_card (a : G) (H : Sub G) : card E (coset a H) = order E H :=
  card_translate E a⁻¹ H.has
theorem coset_self (a : G) (H : Sub G) : coset a H a := by
  unfold coset; rw [inv_mul]; exact H.one
/-- A common point represents both the coset and its translate. -/
theorem coset_shift {a z : G} {H : Sub G} (h : coset a H z) (x : G) :
    coset a H x ↔ coset z H x := by
  unfold coset at *
  constructor
  · intro k
    have e : z⁻¹ * x = (a⁻¹ * z)⁻¹ * (a⁻¹ * x) := by
      rw [mul_inv_rev, inv_inv, assoc, mul_inv_left]
    rw [e]; exact H.mul (H.inv h) k
  · intro k
    have e : a⁻¹ * x = (a⁻¹ * z) * (z⁻¹ * x) := by rw [assoc, mul_inv_left]
    rw [e]; exact H.mul h k

/-- **The slice identity.** A nonempty intersection of `g P` with `a H` is a coset of
`P ∩ H`, so its size is the order of `P ∩ H`. -/
theorem slice_size (g a : G) (P H : Sub G) :
    card E (fun x => coset g P x ∧ coset a H x) = 0 ∨
    card E (fun x => coset g P x ∧ coset a H x) = order E (meet P H) := by
  by_cases h : card E (fun x => coset g P x ∧ coset a H x) = 0
  · exact Or.inl h
  · obtain ⟨z, hg, ha⟩ := card_exists E h
    refine Or.inr ?_
    rw [← coset_card E z (meet P H)]
    exact card_congr E fun x => and_congr (coset_shift hg x) (coset_shift ha x)

theorem slice_hit {g a z : G} {P H : Sub G} (hg : coset g P z) (ha : coset a H z) :
    card E (fun x => coset g P x ∧ coset a H x) = order E (meet P H) := by
  rw [← coset_card E z (meet P H)]
  exact card_congr E fun x => and_congr (coset_shift hg x) (coset_shift ha x)

/-- A set that is a union of left cosets of `H` has a multiple of |H| elements. -/
theorem union_of_cosets (H : Sub G) : ∀ (n : Nat) (S : G → Prop), card E S ≤ n →
    (∀ x h, S x → H.has h → S (x * h)) → order E H ∣ card E S := by
  intro n
  induction n with
  | zero => intro S h _; rw [Nat.le_zero.mp h]; exact Nat.dvd_zero _
  | succ n ih =>
    intro S hn closed
    by_cases z : card E S = 0
    · rw [z]; exact Nat.dvd_zero _
    · obtain ⟨a, ha⟩ := card_exists E z
      have inside : ∀ x, coset a H x → S x := by
        intro x hx
        have k := closed a _ ha hx
        rwa [mul_inv_left] at k
      have split : card E S = order E H + card E (fun x => S x ∧ ¬ coset a H x) := by
        rw [← coset_card E a H]
        unfold card
        rw [← tot_add]
        refine tot_congr fun x _ => ?_
        by_cases c : coset a H x
        · rw [ind_true (inside x c), ind_true c, ind_false (fun k => k.2 c)]
        · by_cases s : S x
          · rw [ind_true s, ind_false c, ind_true ⟨s, c⟩]
          · rw [ind_false s, ind_false c, ind_false (fun k => s k.1)]
      have pos := order_pos E H
      rw [split]
      refine Nat.dvd_add (Nat.dvd_refl _) (ih _ (by omega) ?_)
      intro x h hx hh
      refine ⟨closed x h hx.1 hh, fun c => hx.2 ?_⟩
      have k := H.mul c (H.inv hh)
      have e : a⁻¹ * (x * h) * h⁻¹ = a⁻¹ * x := by simp only [assoc, mul_inv, mul_one]
      unfold coset
      rwa [e] at k

/-- The number of elements of the group. -/
noncomputable def size : Nat := card E fun _ => True

/-- Lagrange's theorem, for the group and for a subgroup of a subgroup. -/
theorem lagrange (H : Sub G) : order E H ∣ size E :=
  union_of_cosets E H _ _ (Nat.le_refl _) fun _ _ _ _ => trivial
theorem lagrange_meet (P H : Sub G) : order E (meet P H) ∣ order E P :=
  union_of_cosets E (meet P H) _ _ (Nat.le_refl _) fun _ _ hx hh => P.mul hx hh.1

/-- The index, the number of left cosets. -/
noncomputable def index (H : Sub G) : Nat := size E / order E H
theorem index_mul (H : Sub G) : order E H * index E H = size E := Nat.mul_div_cancel' (lagrange E H)

/-! ### Partitions -/

/-- A piece `a H`. -/
structure Piece (G : Type) [Grp G] where
  a : G
  H : Sub G
def Piece.mem (q : Piece G) (x : G) : Prop := coset q.a q.H x

/-- Every element lies in exactly one piece of the list. -/
def Partition (L : List (Piece G)) : Prop := ∀ x, tot L (fun q => ind (q.mem x)) = 1

theorem Partition.perm {L M : List (Piece G)} (h : L.Perm M) (hL : Partition L) : Partition M :=
  fun x => by rw [← tot_perm h]; exact hL x

/-- Any set is the sum of its intersections with the pieces. -/
theorem slice_sum {L : List (Piece G)} (h : Partition L) (S : G → Prop) :
    tot L (fun q => card E fun x => S x ∧ q.mem x) = card E S := by
  unfold card
  rw [tot_comm]
  refine tot_congr fun x _ => ?_
  by_cases s : S x
  · rw [ind_true s, ← h x]
    exact tot_congr fun q _ => congrArg ind (propext (and_iff_right s))
  · rw [ind_false s, ← tot_zero L]
    exact tot_congr fun q _ => ind_false fun k => s k.1

theorem order_sum {L : List (Piece G)} (h : Partition L) :
    tot L (fun q => order E q.H) = size E := by
  have k := slice_sum E h fun _ => True
  rw [size, ← k]
  refine tot_congr fun q _ => ?_
  rw [← coset_card E q.a q.H]
  exact card_congr E fun x => (and_iff_right trivial).symm
end Cosets

/-! ### Primes -/

def Prime (p : Nat) : Prop := 2 ≤ p ∧ ∀ d, d ∣ p → d = 1 ∨ d = p

theorem coprime_of_not_dvd {p d : Nat} (hp : Prime p) (h : ¬ p ∣ d) : Nat.Coprime p d := by
  rcases hp.2 _ (Nat.gcd_dvd_left p d) with e | e
  · exact e
  · exact absurd (e ▸ Nat.gcd_dvd_right p d) h

/-- Split off the full power of `p`. -/
theorem split_power {p : Nat} (hp : Prime p) : ∀ (n d : Nat), d ≤ n → d ≠ 0 →
    ∃ e u, d = p^e * u ∧ ¬ p ∣ u := by
  intro n
  induction n with
  | zero => intro d h0 h1; omega
  | succ n ih =>
    intro d hd h0
    by_cases h : p ∣ d
    · obtain ⟨c, hc⟩ := h
      have c0 : c ≠ 0 := by intro z; rw [z] at hc; exact h0 hc
      have less : c ≤ n := by
        have k := Nat.mul_le_mul_right c hp.1
        rw [← hc] at k; omega
      obtain ⟨e, u, he, hu⟩ := ih c less c0
      exact ⟨e + 1, u, by rw [hc, he, Nat.pow_succ]; grind, hu⟩
    · exact ⟨0, d, by simp, h⟩

/-- Divisors of a prime power are 1 or multiples of the prime. -/
theorem divisor_of_power {p : Nat} (hp : Prime p) {k d : Nat} (h : d ∣ p^k) : d = 1 ∨ p ∣ d := by
  by_cases c : p ∣ d
  · exact Or.inr c
  · have k' := (coprime_of_not_dvd hp c).pow_left k
    exact Or.inl (Nat.eq_one_of_dvd_one (k' ▸ Nat.dvd_gcd h (Nat.dvd_refl d)))

section Obstructions
variable {G : Type} [Grp G] (E : Listing G)

/-! ### The global obstruction -/

/-- **Ties at the top.** If a prime power p^a, with a > 0, divides one index in a partition,
it divides the index of another piece. In particular the highest power occurs twice. -/
theorem highest_power_repeats {p a : Nat} (hp : Prime p) (ha : 0 < a)
    {c : Piece G} {rest : List (Piece G)} (h : Partition (c :: rest))
    (top : p^a ∣ index E c.H) :
    ∃ q ∈ rest, p^a ∣ index E q.H := by
  refine Classical.byContradiction fun none => ?_
  have npos : size E ≠ 0 := by
    have := card_pos E (S := fun _ => True) (x := 1) trivial
    unfold size; omega
  obtain ⟨n, m, hn, hm⟩ := split_power hp _ _ (Nat.le_refl _) npos
  have divides : ∀ q : Piece G, ∀ b, ¬ p^(b+1) ∣ index E q.H → b ≤ n → p^(n-b) ∣ order E q.H := by
    intro q b hb hbn
    have i0 : index E q.H ≠ 0 := by
      intro z; have k := index_mul E q.H; rw [z] at k; omega
    obtain ⟨e, u, he, hu⟩ := split_power hp _ _ (Nat.le_refl _) i0
    have small : e ≤ b := by
      refine Nat.le_of_not_lt fun l => hb ?_
      rw [he]; exact Nat.dvd_trans (Nat.pow_dvd_pow p l) (Nat.dvd_mul_right _ _)
    have k := index_mul E q.H
    have pn : p^n = p^e * p^(n-e) := by rw [← Nat.pow_add]; congr 1; omega
    rw [he, hn, pn] at k
    have pe : 0 < p^e := Nat.pow_pos (by have := hp.1; omega)
    have k' : order E q.H * u = p^(n-e) * m := by
      apply Nat.eq_of_mul_eq_mul_left pe
      grind
    have cop := (coprime_of_not_dvd hp hu).pow_left (n-e)
    have d : p^(n-e) ∣ order E q.H :=
      cop.dvd_of_dvd_mul_right (by rw [k']; exact Nat.dvd_mul_right _ _)
    exact Nat.dvd_trans (Nat.pow_dvd_pow p (by omega)) d
  have an : a ≤ n := by
    refine Nat.le_of_not_lt fun l => ?_
    have d1 : p^(n+1) ∣ size E :=
      Nat.dvd_trans (Nat.pow_dvd_pow p l) (Nat.dvd_trans top ⟨order E c.H, by
        rw [Nat.mul_comm]; exact (index_mul E c.H).symm⟩)
    rw [hn, Nat.pow_succ] at d1
    exact hm (Nat.dvd_of_mul_dvd_mul_left (Nat.pow_pos (by have := hp.1; omega)) d1)
  have others : p^(n-(a-1)) ∣ tot rest (fun q => order E q.H) := by
    refine tot_dvd fun q hq => divides q (a-1) ?_ (by omega)
    intro k
    rw [Nat.sub_add_cancel ha] at k
    exact none ⟨q, hq, k⟩
  have sum := order_sum E h
  rw [tot_cons] at sum
  have whole : p^(n-(a-1)) ∣ size E := by
    rw [hn]; exact Nat.dvd_trans (Nat.pow_dvd_pow p (by omega)) (Nat.dvd_mul_right _ _)
  have chosen : p^(n-(a-1)) ∣ order E c.H := by
    rw [← sum] at whole; exact (Nat.dvd_add_left others).mp whole
  obtain ⟨x, hx⟩ := chosen
  obtain ⟨y, hy⟩ := top
  have k := index_mul E c.H
  have e : p^(n-(a-1)) * p^a = p^n * p := by
    rw [← Nat.pow_add, ← Nat.pow_succ]; congr 1; omega
  rw [hx, hy, hn] at k
  have k' : p^n * (p * (x * y)) = p^n * m := by rw [← k]; grind
  exact hm ⟨x*y, (Nat.eq_of_mul_eq_mul_left (Nat.pow_pos (by have := hp.1; omega)) k').symm⟩

/-- In a group of order p^n, the largest index of a partition into proper cosets occurs a
multiple of p times. -/
theorem prime_power_group {p n : Nat} (hp : Prime p) (hG : size E = p^n)
    {L : List (Piece G)} (h : Partition L) {c : Piece G}
    (smallest : ∀ q ∈ L, order E c.H ≤ order E q.H) (proper : order E c.H ≠ size E) :
    p ∣ tot L (fun q => ind (order E q.H = order E c.H)) := by
  -- every order is a power of p
  have powers : ∀ H : Sub G, ∃ e, order E H = p^e := by
    intro H
    have o0 : order E H ≠ 0 := by have := order_pos E H; omega
    obtain ⟨e, u, he, hu⟩ := split_power hp _ _ (Nat.le_refl _) o0
    have d : u ∣ p^n := by
      rw [← hG]
      exact Nat.dvd_trans ⟨p^e, by rw [he, Nat.mul_comm]⟩ (lagrange E H)
    rcases divisor_of_power hp d with e1 | e1
    · exact ⟨e, by rw [he, e1, Nat.mul_one]⟩
    · exact absurd e1 hu
  have p1 : 1 < p := hp.1
  obtain ⟨b, hb⟩ := powers c.H
  have larger : ∀ H : Sub G, p^b < order E H → p^(b+1) ∣ order E H := by
    intro H k
    obtain ⟨e, he⟩ := powers H
    rw [he] at k ⊢
    exact Nat.pow_dvd_pow p ((Nat.pow_lt_pow_iff_right p1).mp k)
  have bn : p^(b+1) ∣ size E := by
    obtain ⟨d, hd⟩ := lagrange E c.H
    have pos : 0 < size E := by rw [hG]; exact Nat.pow_pos (by omega)
    have le := Nat.le_of_dvd pos (lagrange E c.H)
    rw [hb] at le proper
    rw [hG] at le proper ⊢
    exact Nat.pow_dvd_pow p ((Nat.pow_lt_pow_iff_right p1).mp (by omega))
  have sum := order_sum E h
  have parts : tot L (fun q => order E q.H) =
      p^b * tot L (fun q => ind (order E q.H = order E c.H)) +
      tot L (fun q => if order E q.H = order E c.H then 0 else order E q.H) := by
    rw [← tot_mul, ← tot_add]
    refine tot_congr fun q _ => ?_
    by_cases e : order E q.H = order E c.H
    · rw [ind_true e, ite_eq_left e, e, hb]; omega
    · rw [ind_false e, ite_eq_right e]; omega
  have rest : p^(b+1) ∣ tot L (fun q => if order E q.H = order E c.H then 0 else order E q.H) := by
    refine tot_dvd fun q hq => ?_
    by_cases e : order E q.H = order E c.H
    · rw [ite_eq_left e]; exact Nat.dvd_zero _
    · rw [ite_eq_right e]
      have k := smallest q hq
      exact larger q.H (by rw [hb] at k e; omega)
  rw [← sum, parts] at bn
  have k := (Nat.dvd_add_left rest).mp bn
  rw [Nat.pow_succ] at k
  exact Nat.dvd_of_mul_dvd_mul_left (Nat.pow_pos (by omega)) k

theorem has_smallest {A : Type} (f : A → Nat) : ∀ (l : List A), l ≠ [] →
    ∃ c r, l.Perm (c :: r) ∧ ∀ q ∈ l, f c ≤ f q := by
  intro l
  induction l with
  | nil => intro h; exact absurd rfl h
  | cons a l ih =>
    intro _
    by_cases e : l = []
    · subst e
      exact ⟨a, [], .refl _, fun q hq => by rw [List.mem_singleton.mp hq]; exact Nat.le_refl _⟩
    · obtain ⟨c, r, hp, hc⟩ := ih e
      by_cases k : f a ≤ f c
      · refine ⟨a, l, .refl _, fun q hq => ?_⟩
        rcases List.mem_cons.mp hq with z | z
        · rw [z]; exact Nat.le_refl _
        · exact Nat.le_trans k (hc q z)
      · refine ⟨c, a :: r, (hp.cons a).trans (.swap c a r), fun q hq => ?_⟩
        rcases List.mem_cons.mp hq with z | z
        · rw [z]; omega
        · exact hc q z

/-- **The conjecture for finite p-groups.** A partition of a group of order p^n into more than
one left coset contains two pieces of equal index. The group need not be commutative. -/
theorem prime_power_conjecture {p n : Nat} (hp : Prime p) (hG : size E = p^n)
    {L : List (Piece G)} (h : Partition L) (more : 2 ≤ L.length) :
    ∃ c q rest, L.Perm (c :: q :: rest) ∧ index E c.H = index E q.H := by
  obtain ⟨c, r, perm, least⟩ := has_smallest (fun q : Piece G => order E q.H) L
    (fun z => by rw [z] at more; simp at more)
  have h' := h.perm perm
  have len := perm.length_eq
  rw [List.length_cons] at len
  cases r with
  | nil => simp at len; omega
  | cons d r =>
    have sum := order_sum E h'
    rw [tot_cons, tot_cons] at sum
    have dpos := order_pos E d.H
    have k := prime_power_group E hp hG h' (c := c)
      (fun q hq => least q (perm.mem_iff.mpr hq)) (by omega)
    rw [tot_cons, ind_true rfl] at k
    have big := Nat.le_of_dvd (by omega) k
    have two := hp.1
    have some : ∃ q ∈ d :: r, order E q.H = order E c.H := by
      refine Classical.byContradiction fun none => ?_
      have z : tot (d :: r) (fun q => ind (order E q.H = order E c.H)) = 0 := by
        rw [← tot_zero (d :: r)]
        exact tot_congr fun q hq => ind_false fun e => none ⟨q, hq, e⟩
      rw [z] at big; omega
    obtain ⟨q, hq, e⟩ := some
    obtain ⟨s, t, hst⟩ := List.append_of_mem hq
    refine ⟨c, q, s ++ t, perm.trans (.cons c ?_), ?_⟩
    · rw [hst]; exact List.perm_middle
    · unfold index; rw [e]

/-- Cosets of subgroups with coprime indices always meet. -/
theorem coprime_cosets_meet (H K : Sub G) (cop : Nat.Coprime (index E H) (index E K)) (a b : G) :
    ∃ x, coset a H x ∧ coset b K x := by
  let L := meet H K
  have hH := index_mul E H
  have hK := index_mul E K
  have hL := index_mul E L
  have sizepos : 0 < size E := card_pos E (S := fun _ => True) (x := 1) trivial
  have Lpos := order_pos E L
  obtain ⟨s, hs⟩ : order E L ∣ order E H := lagrange_meet E H K
  obtain ⟨t, ht⟩ : order E L ∣ order E K :=
    union_of_cosets E L _ _ (Nat.le_refl _) fun _ _ hx hh => K.mul hx hh.2
  have d1 : index E H ∣ index E L :=
    ⟨s, Nat.eq_of_mul_eq_mul_left Lpos (by rw [hL, ← hH, hs]; grind)⟩
  have d2 : index E K ∣ index E L :=
    ⟨t, Nat.eq_of_mul_eq_mul_left Lpos (by rw [hL, ← hK, ht]; grind)⟩
  have d3 : index E H * index E K ∣ index E L := cop.mul_dvd_of_dvd_of_dvd d1 d2
  have ipos : 0 < index E L := Nat.pos_of_ne_zero fun z => by rw [z] at hL; omega
  have le := Nat.le_of_dvd ipos d3
  -- count pairs (h, x) with h in H and x in h K
  let S : G → Prop := fun x => ∃ h, H.has h ∧ coset h K x
  have pairs : order E H * order E K ≤ order E L * card E S := by
    have e : order E H * order E K =
        tot E.all (fun h => tot E.all fun x => ind (H.has h ∧ coset h K x)) := by
      rw [Nat.mul_comm]
      change order E K * tot E.all (fun h => ind (H.has h)) = _
      rw [← tot_mul]
      refine tot_congr fun h _ => ?_
      by_cases k : H.has h
      · rw [ind_true k, Nat.mul_one, ← coset_card E h K]
        exact card_congr E fun x => (and_iff_right k).symm
      · rw [ind_false k, Nat.mul_zero, ← tot_zero E.all]
        exact tot_congr fun x _ => (ind_false fun z => k z.1).symm
    rw [e, tot_comm, card, ← tot_mul]
    refine tot_le fun x _ => ?_
    have turn : card E (fun h => H.has h ∧ coset h K x) =
        card E (fun h => coset 1 H h ∧ coset x K h) := card_congr E fun h => by
      have one : (1 : G)⁻¹ = 1 := (eq_inv (one_mul 1)).symm
      unfold coset
      rw [one, one_mul]
      refine and_congr_right fun _ => ⟨fun k => ?_, fun k => ?_⟩
      · have k := K.inv k; rwa [mul_inv_rev, inv_inv] at k
      · have k := K.inv k; rwa [mul_inv_rev, inv_inv] at k
    change card E (fun h => H.has h ∧ coset h K x) ≤ _
    by_cases k : S x
    · rw [ind_true k, Nat.mul_one, turn]
      rcases slice_size E 1 x H K with z | z
      · rw [z]; exact Nat.zero_le _
      · rw [z]; exact Nat.le_refl _
    · refine Nat.le_of_eq ?_
      rw [ind_false k, Nat.mul_zero]
      refine Classical.byContradiction fun z => k ?_
      obtain ⟨h, hh⟩ := card_exists E z
      exact ⟨h, hh⟩
  have full : size E ≤ card E S := by
    have a1 : order E H * order E K * (index E H * index E K) = size E * size E := by
      rw [← hH]; rw [show order E H * index E H * (order E H * index E H) =
        order E H * index E H * (order E K * index E K) by rw [hH, hK]]; grind
    have a2 := Nat.mul_le_mul pairs le
    rw [a1] at a2
    have a3 : order E L * card E S * index E L = size E * card E S := by rw [← hL]; grind
    rw [a3] at a2
    exact Nat.le_of_mul_le_mul_left a2 sizepos
  have hit : S (a⁻¹ * b) := by
    have k := tot_tight (l := E.all) (f := fun x => ind (S x)) (g := fun _ => ind True)
      (fun x _ => by rw [ind_true trivial]; exact ind_le _) full (a⁻¹ * b) (E.full _)
    refine ind_pos ?_
    rw [k, ind_true trivial]; decide
  obtain ⟨h, hh, hk⟩ := hit
  refine ⟨a * h, ?_, ?_⟩
  · unfold coset; rwa [inv_mul_left]
  · unfold coset at *
    have k := K.inv hk
    have e : (h⁻¹ * (a⁻¹ * b))⁻¹ = b⁻¹ * (a * h) := by
      simp only [mul_inv_rev, inv_inv, assoc]
    rwa [e] at k

/-! ### The localized obstruction -/

/-- `P` has order p^k with k > 0. -/
def PrimePower (p : Nat) (P : Sub G) : Prop := ∃ k, 0 < k ∧ order E P = p^k

/-- `H` meets `P` only in the identity. -/
def Single (P : Sub G) (q : Piece G) : Prop := order E (meet P q.H) = 1

/-- Every slice meets a piece in no point, one point or a multiple of p points. -/
theorem slice_cases {p : Nat} (hp : Prime p) {P : Sub G} (hP : PrimePower E p P) (q : Piece G) :
    Single E P q ∨ p ∣ order E (meet P q.H) := by
  obtain ⟨k, _, e⟩ := hP
  have d := lagrange_meet E P q.H
  rw [e] at d
  exact divisor_of_power hp d

/-- **The local count.** In every slice g P the number of pieces that hit it in exactly one
point is divisible by p. -/
theorem singleton_hits {p : Nat} (hp : Prime p) {P : Sub G} (hP : PrimePower E p P)
    {L : List (Piece G)} (h : Partition L) (g : G) :
    p ∣ tot L (fun q => ind (Single E P q) * card E fun x => coset g P x ∧ q.mem x) := by
  have sum := slice_sum E h (coset g P)
  rw [coset_card] at sum
  have whole : p ∣ order E P := by
    obtain ⟨k, k0, e⟩ := hP
    rw [e, show k = (k-1)+1 by omega, Nat.pow_succ]; exact Nat.dvd_mul_left _ _
  have parts : tot L (fun q => card E fun x => coset g P x ∧ q.mem x) =
      tot L (fun q => ind (Single E P q) * card E fun x => coset g P x ∧ q.mem x) +
      tot L (fun q => ind (¬ Single E P q) * card E fun x => coset g P x ∧ q.mem x) := by
    rw [← tot_add]
    refine tot_congr fun q _ => ?_
    by_cases s : Single E P q
    · rw [ind_true s, ind_false (fun n => n s)]; omega
    · rw [ind_false s, ind_true s]; omega
  have rest : p ∣ tot L (fun q => ind (¬ Single E P q) * card E fun x => coset g P x ∧ q.mem x) := by
    refine tot_dvd fun q _ => ?_
    by_cases s : Single E P q
    · rw [ind_false (fun n => n s), Nat.zero_mul]; exact Nat.dvd_zero _
    · have d := (slice_cases E hp hP q).resolve_left s
      rcases slice_size E g q.a P q.H with z | z
      · change p ∣ _ * card E (fun x => coset g P x ∧ coset q.a q.H x)
        rw [z, Nat.mul_zero]; exact Nat.dvd_zero _
      · change p ∣ _ * card E (fun x => coset g P x ∧ coset q.a q.H x)
        rw [z]; exact Nat.dvd_trans d (Nat.dvd_mul_left _ _)
  rw [← sum, parts] at whole
  exact (Nat.dvd_add_left rest).mp whole

/-- Around a point of a single piece, the slice holds at least p - 1 points of other
single pieces. -/
theorem partners {p : Nat} (hp : Prime p) {P : Sub G} (hP : PrimePower E p P)
    {c : Piece G} {rest : List (Piece G)} (h : Partition (c :: rest))
    (hc : Single E P c) {x : G} (hx : c.mem x) :
    p - 1 ≤ tot rest (fun q => ind (Single E P q) * card E fun y => coset x P y ∧ q.mem y) := by
  have k := singleton_hits E hp hP h x
  have one : card E (fun y => coset x P y ∧ c.mem y) = 1 := by
    have e := slice_hit E (coset_self x P) hx
    exact e.trans hc
  rw [tot_cons, ind_true hc, one] at k
  have := Nat.le_of_dvd (by omega) k
  omega

/-- All points of the other pieces that meet `P` trivially. -/
def Others (P : Sub G) (rest : List (Piece G)) (y : G) : Prop :=
  ∃ q ∈ rest, Single E P q ∧ q.mem y

/-- **The capacity bound.** If `P` has order p^k, k > 0, and meets `H` trivially, then the other
pieces that meet `P` trivially have total size at least (p - 1)|H|. In case of equality
each of their points lies in a slice that the chosen piece hits. -/
theorem capacity {p : Nat} (hp : Prime p) {P : Sub G} (hP : PrimePower E p P)
    {c : Piece G} {rest : List (Piece G)} (h : Partition (c :: rest)) (hc : Single E P c) :
    (p - 1) * order E c.H ≤ tot rest (fun q => ind (Single E P q) * order E q.H) ∧
    ((p - 1) * order E c.H = tot rest (fun q => ind (Single E P q) * order E q.H) →
      ∀ q ∈ rest, Single E P q → ∀ y, q.mem y → ∃ x, c.mem x ∧ coset x P y) := by
  -- reach y = number of points x of the chosen piece whose slice contains y
  let reach : G → Nat := fun y => card E fun x => c.mem x ∧ coset x P y
  have reach_le : ∀ y, reach y ≤ 1 := by
    intro y
    have e : reach y = card E (fun x => coset y P x ∧ coset c.a c.H x) := card_congr E fun x => by
      refine ⟨fun k => ⟨?_, k.1⟩, fun k => ⟨k.2, ?_⟩⟩
      · have z := P.inv k.2; rwa [mul_inv_rev, inv_inv] at z
      · have z := P.inv k.1; unfold coset; rwa [mul_inv_rev, inv_inv] at z
    rw [e]
    rcases slice_size E y c.a P c.H with z | z
    · omega
    · rw [z]; exact Nat.le_of_eq hc
  let weight : G → Nat := fun y => tot rest fun q => ind (Single E P q) * ind (q.mem y)
  have total : tot rest (fun q => ind (Single E P q) * order E q.H) = tot E.all weight := by
    unfold weight
    rw [tot_comm]
    refine tot_congr fun q _ => ?_
    rw [tot_mul, ← coset_card E q.a q.H]; rfl
  have low : (p - 1) * order E c.H ≤ tot E.all (fun y => weight y * reach y) := by
    have e1 : (p - 1) * order E c.H = tot E.all (fun x => (p - 1) * ind (c.mem x)) := by
      rw [tot_mul, ← coset_card E c.a c.H]; rfl
    have e2 : tot E.all (fun y => weight y * reach y) =
        tot E.all (fun x => tot E.all fun y => weight y * ind (c.mem x ∧ coset x P y)) := by
      rw [tot_comm]
      exact tot_congr fun y _ => by rw [tot_mul]; rfl
    rw [e1, e2]
    refine tot_le fun x _ => ?_
    by_cases hx : c.mem x
    · rw [ind_true hx, Nat.mul_one]
      refine Nat.le_trans (partners E hp hP h hc hx) (Nat.le_of_eq ?_)
      have e3 : ∀ q : Piece G, ind (Single E P q) * card E (fun y => coset x P y ∧ q.mem y) =
          tot E.all (fun y => ind (Single E P q) * ind (coset x P y ∧ q.mem y)) :=
        fun q => (tot_mul ..).symm
      rw [tot_congr fun q _ => e3 q, tot_comm]
      refine tot_congr fun y _ => ?_
      by_cases s : coset x P y
      · rw [ind_true ⟨hx, s⟩, Nat.mul_one]
        exact tot_congr fun q _ => by rw [propext (and_iff_right s)]
      · rw [ind_false (fun k => s k.2), Nat.mul_zero, ← tot_zero rest]
        exact tot_congr fun q _ => by
          have z : ind (coset x P y ∧ q.mem y) = 0 := ind_false fun k => s k.1
          rw [z, Nat.mul_zero]
    · rw [ind_false hx, Nat.mul_zero]; exact Nat.zero_le _
  have bound : ∀ y ∈ E.all, weight y * reach y ≤ weight y := fun y _ => by
    have k := Nat.mul_le_mul_left (weight y) (reach_le y); omega
  refine ⟨?_, ?_⟩
  · rw [total]; exact Nat.le_trans low (tot_le bound)
  · intro eq q hq sq y hy
    rw [total] at eq
    have k := tot_tight bound (by omega) y (E.full y)
    have w : 1 ≤ weight y := by
      have m := tot_member (f := fun q => ind (Single E P q) * ind (q.mem y)) hq
      simpa only [ind_true sq, ind_true hy] using m
    have r : reach y ≠ 0 := by intro z; rw [z] at k; omega
    exact card_exists E r

/-- If only one index is possible among the single pieces, that index occurs again. -/
theorem single_index_repeats {p : Nat} (hp : Prime p) {P : Sub G} (hP : PrimePower E p P)
    {c : Piece G} {rest : List (Piece G)} (h : Partition (c :: rest)) (hc : Single E P c)
    (only : ∀ q ∈ rest, Single E P q → index E q.H = index E c.H) :
    ∃ q ∈ rest, index E q.H = index E c.H := by
  have k := partners E hp hP h hc (coset_self c.a c.H)
  refine Classical.byContradiction fun none => ?_
  have z : tot rest (fun q => ind (Single E P q) * card E fun y => coset c.a P y ∧ q.mem y) = 0 := by
    rw [← tot_zero rest]
    refine tot_congr fun q hq => ?_
    rw [ind_false fun s => none ⟨q, hq, only q hq s⟩, Nat.zero_mul]
  rw [z] at k
  have := hp.1
  omega
end Obstructions

/-! ### The finite examples

Places 0 to 7 stand for the residues modulo eight, or for the vectors (x, y, z) over the
field with two elements, read as 4x + 2y + z. Vectors are added with exclusive or. -/
section Examples

def tiles (pieces : List (List Nat)) (whole : List Nat) : Bool :=
  whole.all fun x => (pieces.filter fun q => q.contains x).length == 1

/-- The cosets of a list of translates. -/
def addMod (a : Nat) (H : List Nat) : List Nat := H.map fun h => (a + h) % 8
def addXor (a : Nat) (H : List Nat) : List Nat := H.map fun h => a ^^^ h
def closed (op : Nat → Nat → Nat) (H : List Nat) : Bool :=
  H.contains 0 && H.all fun a => H.all fun b => H.contains (op a b)

/-- Residues modulo 8 with P = {0, 4}: only the slice {3, 7} has singleton hits, and it has two. -/
theorem residues :
    let pieces := [addMod 0 [0,2,4,6], addMod 1 [0,4], addMod 3 [0], addMod 7 [0]]
    tiles pieces (List.range 8) = true ∧
    ((List.range 4).map fun g => (pieces.filter fun q =>
      ((addMod g [0,4]).filter q.contains).length == 1).length) = [0,0,0,2] := by decide

/-- The sharp example: a plane, a line and two points, sliced along P = {000, 001}. All four
subgroups meet P only in zero, the other pieces have total size 4 = (2 - 1) · 4, and yet
no other piece has the size of the plane. -/
theorem sharp_without_partner :
    let plane := [0,2,4,6]
    let line := [0,2]
    let others := [addXor 1 line, addXor 5 [0], addXor 7 [0]]
    closed (· ^^^ ·) plane = true ∧ closed (· ^^^ ·) line = true ∧ closed (· ^^^ ·) [0,1] = true ∧
    tiles (addXor 0 plane :: others) (List.range 8) = true ∧
    plane.filter [0,1].contains = [0] ∧ line.filter [0,1].contains = [0] ∧
    (others.map List.length).sum = (2 - 1) * plane.length ∧
    others.all (fun q => q.length != plane.length) = true := by decide

/-- Restricting to the plane z = 1 leaves a partition with sizes 2, 1 and 1. -/
theorem restricted : tiles [addXor 1 [0,2], addXor 5 [0], addXor 7 [0]] (addXor 1 [0,2,4,6]) = true := by
  decide

/-- The list 2, 3, 6: the reciprocals add to one, although no two indices agree. -/
theorem two_three_six : 6/2 + 6/3 + 6/6 = 6 ∧ [2,3,6].Nodup := by decide
end Examples

#print axioms highest_power_repeats
#print axioms prime_power_group
#print axioms coprime_cosets_meet
#print axioms capacity
#print axioms single_index_repeats
end CosetPartitions
