import Std

/- optnet-steady-surprise.pdf and v2. A mean in tenths of a loss unit.
   At a fixed positive denominator D = 10(sd + 0.1), multiplying
   the sigmoid argument by D yields 3D minus the scaled mean.
   Monotonicity of the sigmoid and the training outcomes are external. -/
namespace SteadySurprise

def argument (m d : Int) := 3*d-m
theorem steady_penalty (m n d : Int) (h : m < n) :
    argument n d < argument m d := by
  unfold argument
  omega

theorem threshold (m d : Int) : argument m d < 0 ↔ 3*d < m := by
  unfold argument
  omega

-- A noisy-label advantage need not transfer to the clean arm.
-- Units are hundredths of a percentage point in the printed table.
theorem contrast : (308 : Int) - (-2) = 310 ∧ (88 : Int) - (-2) = 90 := by decide

-- Archived comparison from optnet-review.json in seed order.
-- 0.4 steady minus small_loss. Each difference is rounded to millionths before summing.
def observations : List Int := [279999, 1499999, 790000, 450003, 1400000]
def positives := (observations.filter fun x => decide (0 < x)).length
theorem archived_comparison :
    observations.length = 5 ∧ positives = 5 ∧ observations.sum = 4420001 := by decide
end SteadySurprise
