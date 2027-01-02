/-!
Conscipendium, Defsemization, "Conscipendium's Exploration".
Certificates for shortest runs.

A certificate gives each state a number h. It is zero at every win, and one step
lowers it by at most one. This file proves that such numbers give lower bounds, that
every true lower bound has such a certificate, and when a bound for a simpler machine
or for merged states holds for the original.

The inputs and the states may be infinite in number.
No library beyond Lean's own core is needed. No person has reviewed this file.
-/
namespace RunCertificates

def run {S A : Type} (step : S → A → S) : S → List A → S
  | s, [] => s
  | s, a :: rest => run step (step s a) rest

/-- Every winning run from s has at least n steps. -/
def Bound {S A : Type} (step : S → A → S) (win : S → Prop) (s : S) (n : Nat) : Prop :=
  ∀ inputs : List A, win (run step s inputs) → n ≤ inputs.length

/-- The two local conditions that a checker tests. -/
def Certificate {S A : Type} (step : S → A → S) (win : S → Prop) (h : S → Nat) : Prop :=
  (∀ s, win s → h s = 0) ∧ ∀ s a, h s ≤ h (step s a) + 1

-- A certificate never claims too much.
theorem sound {S A : Type} {step : S → A → S} {win : S → Prop} {h : S → Nat}
    (good : Certificate step win h) (s : S) : Bound step win s (h s) := by
  intro inputs
  induction inputs generalizing s with
  | nil => intro won; exact Nat.le_of_eq (good.1 s won)
  | cons a rest ih =>
    intro won
    have later := ih (step s a) won
    have one := good.2 s a
    show h s ≤ rest.length + 1
    omega

/-- The greatest n up to a limit with property C, or 0. -/
noncomputable def greatest (C : Nat → Prop) : Nat → Nat
  | 0 => 0
  | n + 1 => @ite Nat (C (n + 1)) (Classical.propDecidable _) (n + 1) (greatest C n)

theorem greatest_le (C : Nat → Prop) : ∀ T, greatest C T ≤ T
  | 0 => Nat.le_refl 0
  | n + 1 => by
    have below := greatest_le C n
    unfold greatest
    split <;> omega

theorem greatest_has (C : Nat → Prop) (zero : C 0) : ∀ T, C (greatest C T)
  | 0 => zero
  | n + 1 => by
    unfold greatest
    split
    · assumption
    · exact greatest_has C zero n

theorem greatest_top (C : Nat → Prop) : ∀ T n, n ≤ T → C n → n ≤ greatest C T
  | 0, _, small, _ => small
  | T + 1, n, small, has => by
    unfold greatest
    split
    · exact small
    · rename_i fails
      have other : n ≠ T + 1 := fun same => fails (same ▸ has)
      exact greatest_top C T n (by omega) has

-- Every true bound T at the start has a certificate that shows it.
theorem complete {S A : Type} {step : S → A → S} {win : S → Prop} {start : S} {T : Nat}
    (true_bound : Bound step win start T) :
    ∃ h : S → Nat, Certificate step win h ∧ h start = T := by
  refine ⟨fun s => greatest (Bound step win s) T, ⟨fun s won => ?_, fun s a => ?_⟩, ?_⟩
  · have at_s := greatest_has (Bound step win s) (fun _ _ => Nat.zero_le _) T
    exact Nat.le_zero.mp (at_s [] won)
  · have at_s := greatest_has (Bound step win s) (fun _ _ => Nat.zero_le _) T
    have limit := greatest_le (Bound step win s) T
    have next : Bound step win (step s a) (greatest (Bound step win s) T - 1) := by
      intro inputs won
      have long : greatest (Bound step win s) T ≤ inputs.length + 1 := at_s (a :: inputs) won
      omega
    have top := greatest_top (Bound step win (step s a)) T _ (by omega) next
    show greatest (Bound step win s) T ≤ greatest (Bound step win (step s a)) T + 1
    omega
  · exact Nat.le_antisymm (greatest_le _ T)
      (greatest_top (Bound step win start) T T (Nat.le_refl T) true_bound)

-- A simpler machine that can follow every step has bounds that hold for the original.
theorem simulation {S A S' A' : Type} {step : S → A → S} {win : S → Prop}
    {step' : S' → A' → S'} {win' : S' → Prop} (rel : S → S' → Prop)
    (wins : ∀ s t, rel s t → win s → win' t)
    (follows : ∀ s t a, rel s t → ∃ b, rel (step s a) (step' t b))
    {s : S} {t : S'} {n : Nat} (related : rel s t) (simple : Bound step' win' t n) :
    Bound step win s n := by
  have copy : ∀ (inputs : List A) (s : S) (t : S'), rel s t →
      ∃ others : List A', others.length = inputs.length ∧
        rel (run step s inputs) (run step' t others) := by
    intro inputs
    induction inputs with
    | nil => intro s t h; exact ⟨[], rfl, h⟩
    | cons a rest ih =>
      intro s t h
      obtain ⟨b, hb⟩ := follows s t a h
      obtain ⟨others, same, close⟩ := ih (step s a) (step' t b) hb
      exact ⟨b :: others, by simp [same], close⟩
  intro inputs won
  obtain ⟨others, same, close⟩ := copy inputs s t related
  have bound := simple others (wins _ _ close won)
  omega

-- States with equal keys may be merged if the key decides wins and the next key.
theorem merging {S A K : Type} {step : S → A → S} {win : S → Prop} (key : S → K)
    (wins : ∀ s t, key s = key t → win s → win t)
    (steps : ∀ s t a, key s = key t → key (step s a) = key (step t a))
    {s t : S} (equal : key s = key t) (n : Nat) :
    Bound step win s n ↔ Bound step win t n :=
  ⟨simulation (fun a b => key a = key b) wins (fun s t a h => ⟨a, steps s t a h⟩) equal.symm,
   simulation (fun a b => key a = key b) wins (fun s t a h => ⟨a, steps s t a h⟩) equal⟩

end RunCertificates
