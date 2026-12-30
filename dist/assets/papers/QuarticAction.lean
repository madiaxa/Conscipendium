import Std

/- A splitting-field automorphism sends a chosen fourth root a to i^k a
   and i to i^e, with e in {1,-1}. The field-degree argument is external. -/
namespace QuarticAction

set_option maxRecDepth 4096
set_option maxHeartbeats 800000

abbrev Label := Fin 4
abbrev Motion := Label × Bool

def act (m : Motion) (j : Label) : Label :=
  if m.2 then m.1 - j else m.1 + j

def compose (m n : Motion) : Motion :=
  (act m n.1, xor m.2 n.2)

def inverse (m : Motion) : Motion :=
  if m.2 then m else (-m.1, false)

theorem composition :
    ∀ m n : Motion, ∀ j : Label, act (compose m n) j = act m (act n j) := by
  intro m n
  obtain ⟨mShift, mFlip⟩ := m
  obtain ⟨nShift, nFlip⟩ := n
  revert mShift mFlip nShift nFlip
  decide

theorem reversible :
    ∀ m : Motion, compose (inverse m) m = (0, false) ∧
      compose m (inverse m) = (0, false) := by
  intro m
  obtain ⟨mShift, mFlip⟩ := m
  revert mShift mFlip
  decide

theorem faithful :
    ∀ m n : Motion, act m 0 = act n 0 → act m 1 = act n 1 → m = n := by
  intro m n
  obtain ⟨mShift, mFlip⟩ := m
  obtain ⟨nShift, nFlip⟩ := n
  revert mShift mFlip nShift nFlip
  decide

theorem distinctOrders :
    compose (1, false) (0, true) ≠ compose (0, true) (1, false) := by
  decide

theorem associative (m n r : Motion) :
    compose (compose m n) r = compose m (compose n r) := by
  apply faithful
  · simp only [composition]
  · simp only [composition]

end QuarticAction
