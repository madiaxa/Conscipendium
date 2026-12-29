import Std

/- optnet-dendrites.pdf and v2. Count the live and the allocated
   parameters separately. Exclude mask buffers and optimizer state. -/
namespace Dendrites

def single (width fan : Nat) := width*(fan+1) + width*10 + 10
def branched (fan : Nat) := (64*4)*(fan+1) + 64*4 + 64*10 + 10

theorem mask_cost (fan full : Nat) (h : fan ≤ full) :
    branched full - branched fan = 256*(full-fan) := by
  unfold branched
  omega

theorem table_counts :
    single 32 784 = 25450 ∧
    single 240 96 = 25690 ∧ single 240 784 = 190810 ∧
    branched 96 = 25738 ∧ branched 784 = 201866 := by decide

-- Archived comparison from optnet-review.json in seed order.
-- branches minus sparse (pp). Each difference is rounded to millionths before summing.
def observations : List Int := [-749999, -190002, 129998, -139999, -99999]
def positives := (observations.filter fun x => decide (0 < x)).length
theorem archived_comparison :
    observations.length = 5 ∧ positives = 1 ∧ observations.sum = -1050001 := by decide
end Dendrites
