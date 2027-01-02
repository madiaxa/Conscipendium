/-!
Conscipendium, Defsemization, "Conscipendium's Exploration".
Error budgets for an optimal build.

Steps that lose a little add up, and so does a model that is a little wrong. Values
are whole numbers here, such as grams or cents. Each theorem keeps the budget explicit.

No library beyond Lean's own core is needed. No person has reviewed this file.
-/
namespace ErrorBudgets

/-- b is in F, and nothing in F is better by more than e. -/
def Within {B : Type} (J : B → Nat) (F : B → Prop) (e : Nat) (b : B) : Prop :=
  F b ∧ ∀ x, F x → J b ≤ J x + e

/-- G is a part of F in which every build of F has a match at most e worse. -/
def Loses {B : Type} (J : B → Nat) (F G : B → Prop) (e : Nat) : Prop :=
  (∀ x, G x → F x) ∧ ∀ x, F x → ∃ y, G y ∧ J y ≤ J x + e

-- Losses add.
theorem losses_add {B : Type} {J : B → Nat} {F G H : B → Prop} {d e : Nat}
    (first : Loses J F G d) (second : Loses J G H e) : Loses J F H (d + e) := by
  refine ⟨fun x hx => first.1 x (second.1 x hx), fun x hx => ?_⟩
  obtain ⟨y, hy, yx⟩ := first.2 x hx
  obtain ⟨z, hz, zy⟩ := second.2 y hy
  exact ⟨z, hz, by omega⟩

-- A build within e of the best that is left is within d + e of the best there was.
theorem budget {B : Type} {J : B → Nat} {F G : B → Prop} {d e : Nat} {b : B}
    (loss : Loses J F G d) (near : Within J G e b) : Within J F (d + e) b := by
  refine ⟨loss.1 b near.1, fun x hx => ?_⟩
  obtain ⟨y, hy, yx⟩ := loss.2 x hx
  have best := near.2 y hy
  omega

-- Splitting. Each feasible build lies in a cell whose lower bound nearly reaches b.
theorem cells {B C : Type} {J : B → Nat} {F : B → Prop} {e : Nat} {b : B}
    (holds : C → B → Prop) (low : C → Nat) (feasible : F b)
    (valid : ∀ c x, F x → holds c x → low c ≤ J x)
    (covered : ∀ x, F x → ∃ c, holds c x ∧ J b ≤ low c + e) : Within J F e b := by
  refine ⟨feasible, fun x hx => ?_⟩
  obtain ⟨c, hc, close⟩ := covered x hx
  have below := valid c x hx hc
  omega

-- Model error. If the model J and the world K differ by at most d everywhere,
-- a build within e of the best in the model is within e + 2d of the best in the world.
theorem model_error {B : Type} {J K : B → Nat} {F : B → Prop} {d e : Nat} {b : B}
    (close : ∀ x, F x → J x ≤ K x + d ∧ K x ≤ J x + d) (near : Within J F e b) :
    Within K F (e + 2 * d) b := by
  refine ⟨near.1, fun x hx => ?_⟩
  have at_b := close b near.1
  have at_x := close x hx
  have best := near.2 x hx
  omega

-- The factor 2 cannot be improved.
theorem model_error_tight (d : Nat) :
    ∃ (J K : Bool → Nat), (∀ x, J x ≤ K x + d ∧ K x ≤ J x + d) ∧
      Within J (fun _ => True) 0 true ∧ K true = K false + 2 * d := by
  refine ⟨fun _ => d, fun x => if x then 2 * d else 0, fun x => ?_, ⟨True.intro, fun x _ => ?_⟩, ?_⟩
  · cases x <;> simp <;> omega
  · exact Nat.le_refl _
  · simp

-- A lead of more than 2d in the model survives in the world.
theorem lead_survives {B : Type} {J K : B → Nat} {F : B → Prop} {d : Nat} {b : B}
    (close : ∀ x, F x → J x ≤ K x + d ∧ K x ≤ J x + d) (feasible : F b)
    (lead : ∀ x, F x → x ≠ b → J b + 2 * d < J x) :
    ∀ x, F x → x ≠ b → K b < K x := by
  intro x hx other
  have at_b := close b feasible
  have at_x := close x hx
  have ahead := lead x hx other
  omega

-- Without any assumption on J, a build that was never evaluated may beat all others.
theorem unseen {B : Type} (J : B → Nat) (seen : B → Prop) (x : B) (new : ¬ seen x)
    (positive : ∀ y, seen y → 0 < J y) :
    ∃ K : B → Nat, (∀ y, seen y → K y = J y) ∧ ∀ y, seen y → K x < K y := by
  classical
  have agree : ∀ y, seen y → (if seen y then J y else 0) = J y := fun y hy => ite_eq_left hy
  refine ⟨fun y => if seen y then J y else 0, agree, fun y hy => ?_⟩
  show (if seen x then J x else 0) < (if seen y then J y else 0)
  rw [ite_eq_right new, ite_eq_left hy]
  exact positive y hy

end ErrorBudgets
