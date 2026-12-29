import Std

/- optnet-slow-weights.pdf and v2. Exact update after SGD. Use a
   common denominator 500 for visible weight w and hidden partner s. -/
namespace SlowWeights

def visible (w s : Int) := 500*w + 10*(s-w)
def hiddenRow (w s : Int) := 500*s - (s-w)

theorem contraction (w s : Int) :
    hiddenRow w s - visible w s = 489*(s-w) := by
  unfold hiddenRow visible
  omega

theorem conserved (w s : Int) :
    visible w s + 10*hiddenRow w s = 500*(w+10*s) := by
  unfold hiddenRow visible
  omega

-- The measurement follows the update at zero-based index i.
theorem measured_updates :
    ([0,10,25,50,100,299] : List Nat).map Nat.succ =
    [1,11,26,51,101,300] := by decide

-- Archived comparison from optnet-review.json in seed order.
-- visit 3 step 26 fastslow minus plain. Each difference is rounded to millionths before summing.
def observations : List Int := [38620001, 32859999, 21679997, 31860000, 29519999]
def positives := (observations.filter fun x => decide (0 < x)).length
theorem archived_comparison :
    observations.length = 5 ∧ positives = 5 ∧ observations.sum = 154539996 := by decide
end SlowWeights
