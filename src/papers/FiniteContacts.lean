import Std

/- finite-contacts.pdf. The lift with denominator three. Inputs a,b are
   translation numerators. The four projection intervals and the choice
   of lift come from the paper. This does not construct the marked tiling. -/
namespace FiniteContacts

theorem lattice (i j : Int) : ((5*i-16*j) - 2*(i-5*j)) % 3 = 0 := by omega

theorem sufficient_residue (a b : Int) (h : (a-2*b) % 3 = 0) :
    ∃ i x y : Int, a = 5*i + 3*x ∧ b = i + 3*y := by
  exact ⟨b,(a-5*b)/3,0,by omega,by omega⟩

def window : List (Int × Int) :=
  (List.range 25).flatMap fun x => (List.range 10).map fun y =>
    (Int.ofNat x - 5, Int.ofNat y - 1)
def shifts := window.filter fun p => decide ((p.1-2*p.2) % 3 = 0)
def contacts := shifts.filter fun p =>
  let a := p.1
  let b := p.2
  decide (-15 ≤ 16*b-5*a ∧ 16*b-5*a ≤ 57 ∧ -3 ≤ 5*b-a ∧ 5*b-a ≤ 24)

set_option maxRecDepth 8192
set_option maxHeartbeats 3000000
theorem lift_count : window.length = 250 ∧ shifts.length = 84 ∧
    contacts.length = 38 := by decide
end FiniteContacts
