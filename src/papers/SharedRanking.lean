/-!
Conscipendium, Defsemization, "Conscipendium's Exploration".
Rules that can be applied together.

When is it safe to apply many rules of removal at the same time? Exactly when one
ranking serves all of them: each removed build has a match that is no worse and
stands earlier. The match may itself be removed by another rule.

A rule is a predicate on builds. I names the rules, and I may be infinite.
No library beyond Lean's own core is needed. No person has reviewed this file.
-/
namespace SharedRanking

/-- G is a part of F in which every build of F has a match that is no worse. -/
def Keeps {B V : Type} (le : V → V → Prop) (J : B → V) (F G : B → Prop) : Prop :=
  (∀ x, G x → F x) ∧ ∀ x, F x → ∃ y, G y ∧ le (J y) (J x)

/-- What is left of F after every rule has removed its builds at the same time. -/
def left {B I : Type} (F : B → Prop) (R : I → B → Prop) : B → Prop :=
  fun x => F x ∧ ¬ ∃ i, R i x

-- Any order without an endless descent will do.
theorem shared_order {B V I : Type} {le : V → V → Prop} {J : B → V} {F : B → Prop}
    {R : I → B → Prop} (refl : ∀ a, le a a) (trans : ∀ a b c, le a b → le b c → le a c)
    (before : B → B → Prop) (ends : WellFounded before)
    (witness : ∀ i x, F x → R i x → ∃ y, F y ∧ le (J y) (J x) ∧ before y x) :
    Keeps le J F (left F R) := by
  refine ⟨fun _ hx => hx.1, fun x => ?_⟩
  refine ends.induction (C := fun x => F x → ∃ y, left F R y ∧ le (J y) (J x)) x ?_
  intro x earlier hx
  cases Classical.em (∃ i, R i x) with
  | inl removed =>
    obtain ⟨i, hi⟩ := removed
    obtain ⟨y, hy, yx, first⟩ := witness i x hx hi
    obtain ⟨z, hz, zy⟩ := earlier y first hy
    exact ⟨z, hz, trans _ _ _ zy yx⟩
  | inr stays => exact ⟨x, ⟨hx, stays⟩, refl _⟩

-- The same with a whole number for each build.
theorem shared_ranking {B V I : Type} {le : V → V → Prop} {J : B → V} {F : B → Prop}
    {R : I → B → Prop} (refl : ∀ a, le a a) (trans : ∀ a b c, le a b → le b c → le a c)
    (rank : B → Nat)
    (witness : ∀ i x, F x → R i x → ∃ y, F y ∧ le (J y) (J x) ∧ rank y < rank x) :
    Keeps le J F (left F R) := by
  have key : ∀ n x, rank x < n → F x → ∃ y, left F R y ∧ le (J y) (J x) := by
    intro n
    induction n with
    | zero => intro x h; exact absurd h (Nat.not_lt_zero _)
    | succ n ih =>
      intro x h hx
      cases Classical.em (∃ i, R i x) with
      | inl removed =>
        obtain ⟨i, hi⟩ := removed
        obtain ⟨y, hy, yx, first⟩ := witness i x hx hi
        obtain ⟨z, hz, zy⟩ := ih y (by omega) hy
        exact ⟨z, hz, trans _ _ _ zy yx⟩
      | inr stays => exact ⟨x, ⟨hx, stays⟩, refl _⟩
  exact ⟨fun _ hx => hx.1, fun x hx => key (rank x + 1) x (Nat.lt_succ_self _) hx⟩

-- The condition is exact. If the joint removal is sound, such a ranking exists.
theorem ranking_exists {B V I : Type} {le : V → V → Prop} {J : B → V} {F : B → Prop}
    {R : I → B → Prop} (sound : Keeps le J F (left F R)) :
    ∃ rank : B → Nat,
      ∀ i x, F x → R i x → ∃ y, F y ∧ le (J y) (J x) ∧ rank y < rank x := by
  classical
  refine ⟨fun x => if ∃ i, R i x then 1 else 0, fun i x hx hi => ?_⟩
  obtain ⟨y, hy, yx⟩ := sound.2 x hx
  have gone : ∃ i, R i x := ⟨i, hi⟩
  have stays : ¬ ∃ i, R i y := hy.2
  refine ⟨y, hy.1, yx, ?_⟩
  show (if ∃ i, R i y then (1 : Nat) else 0) < (if ∃ i, R i x then (1 : Nat) else 0)
  rw [ite_eq_right stays, ite_eq_left gone]
  exact Nat.zero_lt_one

-- Dominance. Remove x when a feasible build earlier in a list is at least as good.
theorem dominance {B V : Type} {le : V → V → Prop} {J : B → V} {F : B → Prop}
    (refl : ∀ a, le a a) (trans : ∀ a b c, le a b → le b c → le a c) (place : B → Nat) :
    Keeps le J F (left F (fun (_ : Unit) x =>
      ∃ y, F y ∧ le (J y) (J x) ∧ place y < place x)) :=
  shared_ranking refl trans place (fun _ _ _ removed => removed)

-- Symmetry. Remove x when some transformation carries it to an earlier place.
theorem symmetry {B V T : Type} {le : V → V → Prop} {J : B → V} {F : B → Prop}
    (refl : ∀ a, le a a) (trans : ∀ a b c, le a b → le b c → le a c)
    (move : T → B → B) (feasible : ∀ t x, F x → F (move t x))
    (value : ∀ t x, J (move t x) = J x) (place : B → Nat) :
    Keeps le J F (left F (fun t x => place (move t x) < place x)) :=
  shared_ranking refl trans place (fun t x hx earlier =>
    ⟨move t x, feasible t x hx, by rw [value]; exact refl _, earlier⟩)

-- Without a shared ranking, infinitely many sound rules can remove everything.
def every : Nat → Prop := fun _ => True
def level : Nat → Nat := fun _ => 0

theorem each_alone (n : Nat) :
    Keeps (fun a b : Nat => a ≤ b) level every (left every (fun (_ : Unit) x => x = n)) := by
  refine ⟨fun _ hx => hx.1, fun x _ => ?_⟩
  refine ⟨n + 1, ⟨True.intro, fun h => ?_⟩, Nat.le_refl 0⟩
  obtain ⟨_, same⟩ := h
  omega

theorem all_empty : ¬ ∃ x, left every (fun (n : Nat) x => x = n) x :=
  fun ⟨x, hx⟩ => hx.2 ⟨x, rfl⟩

-- Termination. If each of k steps shortens a finite list, k is at most its first length.
theorem termination {B : Type} (S : Nat → List B) (k : Nat)
    (shrink : ∀ n, n < k → (S (n + 1)).length < (S n).length) : k ≤ (S 0).length := by
  have count : ∀ n, n ≤ k → n + (S n).length ≤ (S 0).length := by
    intro n
    induction n with
    | zero => intro _; omega
    | succ n ih =>
      intro h
      have one := shrink n (by omega)
      have before := ih (by omega)
      omega
  have last := count k (Nat.le_refl k)
  omega

end SharedRanking
