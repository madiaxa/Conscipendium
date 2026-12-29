import Std

/- tiling-four-children.pdf, wall records. Write α = a/q, q > 0.
   Scale β by 4q so both branches have integer endpoints. The proof
   concerns the wall dynamics, not recognition of walls from geometry. -/
namespace FourChildren

def nextNumerator (a q : Int) := if 3*a < 4*q then 5*a else 3*a

theorem invariant_interval (a q : Int) (lo : q ≤ a) (hi : 3*a < 5*q) :
    4*q ≤ nextNumerator a q ∧ 3*nextNumerator a q < 20*q := by
  unfold nextNumerator
  split <;> omega

theorem unique_predecessor (a b q : Int)
    (ha : q ≤ a ∧ 3*a < 5*q) (hb : q ≤ b ∧ 3*b < 5*q)
    (h : nextNumerator a q = nextNumerator b q) : a = b := by
  unfold nextNumerator at h
  split at h <;> split at h <;> omega

-- x and y are consecutive top floors, u through z consecutive bottom
-- floors. The two carries at a shared wall cancel exactly.
theorem record_sum (k x y u v w t z : Int) :
    (v-u)+(w-v)+(t-w)+(z-t) = k*(y-x)+(z-k*y)-(u-k*x) := by
  rw [Int.mul_sub]
  omega

theorem digit_bounds (a q i j : Int) (hq : 0 < q)
    (slope : q ≤ a ∧ a < 2*q)
    (left : 0 ≤ i ∧ i < q)
    (right : 0 ≤ i+a-j ∧ i+a-j < q)
    (grid : ∃ digit : Int, j = digit*q) :
    j = q ∨ j = 2*q := by
  obtain ⟨digit,hd⟩ := grid
  have bounds : 0 < j ∧ j < 3*q := by omega
  have pos : 0 < digit := by
    by_cases h : digit ≤ 0
    · have hn := Int.mul_le_mul_of_nonneg_right h (show 0 ≤ q by omega)
      omega
    · omega
  have small : digit < 3 := by
    by_cases h : 3 ≤ digit
    · have hn := Int.mul_le_mul_of_nonneg_right h (show 0 ≤ q by omega)
      omega
    · omega
  have cases2 : digit = 1 ∨ digit = 2 := by omega
  rcases cases2 with e | e <;> subst digit <;> omega
end FourChildren
