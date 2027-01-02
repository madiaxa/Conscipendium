/-!
Conscipendium, Defsemization, "Conscipendium's Exploration".
Run with Lean 4.37.1: lean Obviation.lean

2 January 2027. The theorems and proofs below were accepted by Lean 4.37.1 on
x86-64 Linux, without errors or warnings. No person has reviewed them. The
lesson says which of its claims each theorem covers and which it does not.

A set of builds is a predicate. An objective J sends a build to a value, and
`le` compares two values. Only transitivity of `le` is ever used, and each
theorem that needs it says so. No library beyond Lean's own core is needed.
-/
namespace Obviation

/-- b is in F, and nothing in F is better. -/
def IsOptimal {B V : Type} (le : V → V → Prop) (J : B → V) (F : B → Prop) (b : B) : Prop :=
  F b ∧ ∀ x, F x → le (J b) (J x)

/-- G is a part of F in which every build of F has a match that is no worse. -/
def Keeps {B V : Type} (le : V → V → Prop) (J : B → V) (F G : B → Prop) : Prop :=
  (∀ x, G x → F x) ∧ ∀ x, F x → ∃ y, G y ∧ le (J y) (J x)

/-- What is left of F after the builds in R are removed. -/
def minus {B : Type} (F R : B → Prop) : B → Prop :=
  fun x => F x ∧ ¬ R x

-- Preservation. An optimal build of the smaller set is optimal in the larger set.
theorem optimal_transfers {B V : Type} {le : V → V → Prop} {J : B → V} {F G : B → Prop}
    (trans : ∀ a b c, le a b → le b c → le a c)
    (keeps : Keeps le J F G) {b : B} (best : IsOptimal le J G b) : IsOptimal le J F b :=
  ⟨keeps.1 b best.1, fun x hx =>
    match keeps.2 x hx with
    | ⟨y, hy, better⟩ => trans _ _ _ (best.2 y hy) better⟩

-- A rule is sound if each removed build has a match among the survivors.
theorem sound_rule {B V : Type} {le : V → V → Prop} {J : B → V} {F R : B → Prop}
    (refl : ∀ a, le a a)
    (witness : ∀ x, F x → R x → ∃ y, minus F R y ∧ le (J y) (J x)) :
    Keeps le J F (minus F R) :=
  ⟨fun _ hx => hx.1, fun x hx =>
    match Classical.em (R x) with
    | Or.inl removed => witness x hx removed
    | Or.inr stays => ⟨x, ⟨hx, stays⟩, refl (J x)⟩⟩

-- Composition. Sound steps in sequence make a sound step.
theorem compose {B V : Type} {le : V → V → Prop} {J : B → V} {F G H : B → Prop}
    (trans : ∀ a b c, le a b → le b c → le a c)
    (first : Keeps le J F G) (second : Keeps le J G H) : Keeps le J F H :=
  ⟨fun x hx => first.1 x (second.1 x hx), fun x hx =>
    match first.2 x hx with
    | ⟨y, hy, yx⟩ =>
      match second.2 y hy with
      | ⟨z, hz, zy⟩ => ⟨z, hz, trans _ _ _ zy yx⟩⟩

-- Any finite number of sound steps.
theorem chain {B V : Type} {le : V → V → Prop} {J : B → V}
    (refl : ∀ a, le a a) (trans : ∀ a b c, le a b → le b c → le a c)
    (S : Nat → B → Prop) (steps : ∀ n, Keeps le J (S n) (S (n + 1))) :
    ∀ n, Keeps le J (S 0) (S n)
  | 0 => ⟨fun _ hx => hx, fun x hx => ⟨x, hx, refl (J x)⟩⟩
  | n + 1 => compose trans (chain refl trans S steps n) (steps n)

-- Strong soundness. If an optimal build exists and none is removed, the optimal builds stay the same.
theorem all_optimal {B V : Type} {le : V → V → Prop} {J : B → V} {F R : B → Prop}
    (trans : ∀ a b c, le a b → le b c → le a c)
    {o : B} (exists_optimal : IsOptimal le J F o)
    (spared : ∀ b, IsOptimal le J F b → ¬ R b) (b : B) :
    IsOptimal le J F b ↔ IsOptimal le J (minus F R) b :=
  ⟨fun best => ⟨⟨best.1, spared b best⟩, fun x hx => best.2 x hx.1⟩,
   fun best => ⟨best.1.1, fun x hx =>
     trans _ _ _ (best.2 o ⟨exists_optimal.1, spared o exists_optimal⟩) (exists_optimal.2 x hx)⟩⟩

-- Bounds. Remove x when a lower bound on its value already reaches the incumbent i.
theorem bound_rule {B V : Type} {le : V → V → Prop} {J low : B → V} {F : B → Prop}
    (refl : ∀ a, le a a) (trans : ∀ a b c, le a b → le b c → le a c)
    (valid : ∀ x, F x → le (low x) (J x)) {i : B} (incumbent : F i) :
    Keeps le J F (minus F (fun x => x ≠ i ∧ le (J i) (low x))) :=
  sound_rule refl (fun x hx removed =>
    ⟨i, ⟨incumbent, fun h => h.1 rfl⟩, trans _ _ _ removed.2 (valid x hx)⟩)

-- Two rules that are sound alone need not be sound when applied at the same time.
def same : Bool → Nat := fun _ => 0
def both : Bool → Prop := fun _ => True

theorem first_alone : Keeps (fun a b : Nat => a ≤ b) same both (minus both (fun x => x = true)) :=
  ⟨fun _ hx => hx.1, fun _ _ => ⟨false, ⟨True.intro, fun h => nomatch h⟩, Nat.le_refl 0⟩⟩

theorem second_alone : Keeps (fun a b : Nat => a ≤ b) same both (minus both (fun x => x = false)) :=
  ⟨fun _ hx => hx.1, fun _ _ => ⟨true, ⟨True.intro, fun h => nomatch h⟩, Nat.le_refl 0⟩⟩

theorem together_empty :
    ¬ ∃ x, minus both (fun x => x = true ∨ x = false) x :=
  fun h => match h with
    | ⟨true, hx⟩ => hx.2 (Or.inl rfl)
    | ⟨false, hx⟩ => hx.2 (Or.inr rfl)

-- Lower bounds for runs. A certificate h falls by at most one in each step and is zero at a win.
def run {S A : Type} (step : S → A → S) : S → List A → S
  | s, [] => s
  | s, a :: rest => run step (step s a) rest

theorem certificate {S A : Type} (step : S → A → S) (win : S → Prop) (h : S → Nat)
    (zero : ∀ s, win s → h s = 0) (drop : ∀ s a, h s ≤ h (step s a) + 1) :
    ∀ (inputs : List A) (s : S), win (run step s inputs) → h s ≤ inputs.length
  | [], s, won => Nat.le_of_eq (zero s won)
  | a :: rest, s, won =>
    Nat.le_trans (drop s a)
      (Nat.succ_le_succ (certificate step win h zero drop rest (step s a) won))

-- Tessellation. If each build has a grid point at most e worse, the best grid point is within e.
theorem covering {B : Type} (J : B → Nat) (F G : B → Prop) (e : Nat)
    (cover : ∀ x, F x → ∃ g, G g ∧ J g ≤ J x + e) {b : B}
    (best : IsOptimal (fun p q : Nat => p ≤ q) J G b) (x : B) (hx : F x) : J b ≤ J x + e :=
  match cover x hx with
  | ⟨g, hg, near⟩ => Nat.le_trans (best.2 g hg) near

end Obviation
