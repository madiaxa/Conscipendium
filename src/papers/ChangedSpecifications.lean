/-!
Conscipendium, Defsemization, "Conscipendium's Exploration".
What survives a changed specification.

F holds the feasible builds before a change and N those after it. A change tightens
the demands if N is a part of F, and it loosens them if F is a part of N.

No library beyond Lean's own core is needed. No person has reviewed this file.
-/
namespace ChangedSpecifications

def IsOptimal {B V : Type} (le : V → V → Prop) (J : B → V) (F : B → Prop) (b : B) : Prop :=
  F b ∧ ∀ x, F x → le (J b) (J x)

def Keeps {B V : Type} (le : V → V → Prop) (J : B → V) (F G : B → Prop) : Prop :=
  (∀ x, G x → F x) ∧ ∀ x, F x → ∃ y, G y ∧ le (J y) (J x)

def minus {B : Type} (F R : B → Prop) : B → Prop :=
  fun x => F x ∧ ¬ R x

-- Tighter demands. Every lower bound stays true.
theorem bound_survives {B V : Type} {le : V → V → Prop} {J : B → V} {F N : B → Prop} {v : V}
    (tighter : ∀ x, N x → F x) (bound : ∀ x, F x → le v (J x)) : ∀ x, N x → le v (J x) :=
  fun x hx => bound x (tighter x hx)

-- Tighter demands. An optimal build that still qualifies is still optimal.
theorem optimal_survives {B V : Type} {le : V → V → Prop} {J : B → V} {F N : B → Prop} {b : B}
    (tighter : ∀ x, N x → F x) (best : IsOptimal le J F b) (qualifies : N b) :
    IsOptimal le J N b :=
  ⟨qualifies, fun x hx => best.2 x (tighter x hx)⟩

-- A rule that removes only infeasible builds stays sound under tighter demands.
theorem feasibility_rule {B V : Type} {le : V → V → Prop} {J : B → V} {F N R : B → Prop}
    (refl : ∀ a, le a a) (tighter : ∀ x, N x → F x) (rule : ∀ x, R x → ¬ F x) :
    Keeps le J N (minus N R) :=
  ⟨fun _ hx => hx.1, fun x hx =>
    ⟨x, ⟨hx, fun removed => rule x removed (tighter x hx)⟩, refl _⟩⟩

-- A rule that works through matches stays sound if each match passes the new demand too.
theorem match_rule {B V : Type} {le : V → V → Prop} {J : B → V} {N R : B → Prop}
    (refl : ∀ a, le a a) (mate : B → B)
    (kept : ∀ x, R x → ¬ R (mate x)) (better : ∀ x, R x → le (J (mate x)) (J x))
    (passes : ∀ x, N x → R x → N (mate x)) : Keeps le J N (minus N R) :=
  ⟨fun _ hx => hx.1, fun x hx =>
    match Classical.em (R x) with
    | Or.inl removed => ⟨mate x, ⟨passes x hx removed, kept x removed⟩, better x removed⟩
    | Or.inr stays => ⟨x, ⟨hx, stays⟩, refl _⟩⟩

-- Without that condition it can fail. The rule removes `true`, and its match is `false`.
-- The new demand forbids `false`, and then nothing is left.
def both : Bool → Prop := fun _ => True
def rule : Bool → Prop := fun x => x = true
def demand : Bool → Prop := fun x => x = true

theorem sound_before : Keeps (fun a b : Nat => a ≤ b) (fun _ => 0) both (minus both rule) :=
  ⟨fun _ hx => hx.1, fun _ _ => ⟨false, ⟨True.intro, fun h => nomatch h⟩, Nat.le_refl 0⟩⟩

theorem empty_after : (∃ x, demand x) ∧ ¬ ∃ x, minus demand rule x :=
  ⟨⟨true, rfl⟩, fun ⟨_, hx⟩ => hx.2 hx.1⟩

-- Looser demands. Every feasible build stays feasible, so a known value stays reachable.
theorem value_survives {B V : Type} {J : B → V} {F N : B → Prop} {v : V}
    (looser : ∀ x, F x → N x) (reached : ∃ b, F b ∧ J b = v) : ∃ b, N b ∧ J b = v :=
  match reached with
  | ⟨b, hb, same⟩ => ⟨b, looser b hb, same⟩

-- One worst case can stand for a whole range of conditions.
theorem worst_case {B U : Type} (J : B → U → Nat) (allowed : U → Prop) (worst : U) (limit : Nat)
    (inside : allowed worst) (highest : ∀ b u, allowed u → J b u ≤ J b worst) (b : B) :
    J b worst ≤ limit ↔ ∀ u, allowed u → J b u ≤ limit :=
  ⟨fun h u hu => Nat.le_trans (highest b u hu) h, fun h => h worst inside⟩

end ChangedSpecifications
