import Std

/- optnet-separation.pdf. A vote is a signed similarity on an integer
   scale. Pair each labeling with its opposite. No distributional
   assumption is needed for the deterministic margin bound. -/
namespace Separation

def score : List Int → Int
  | [] => 0
  | v :: vs => v + score vs
def budget : List Int → Int
  | [] => 0
  | v :: vs => (if v < 0 then -v else v) + budget vs

theorem opposite (vs : List Int) :
    score (vs.map (fun v => -v)) = -score vs := by
  induction vs with
  | nil => decide
  | cons v vs ih =>
    simp only [List.map_cons, score, ih]
    omega

theorem bounded (vs : List Int) : -budget vs ≤ score vs ∧ score vs ≤ budget vs := by
  induction vs with
  | nil => decide
  | cons v vs ih =>
    simp only [budget, score]
    split <;> omega

theorem correct (signal : Int) (vs : List Int) (h : budget vs < signal) :
    0 < signal + score vs := by
  have b := bounded vs
  omega

-- Archived comparison from optnet-transfer.json in seed order.
-- 1, first minus second arm (pp). Each difference is rounded to millionths before summing.
def observations : List Int := [5078125, 1953125, 2343750, 15625000, 6250000, 12500000, -2734375, 781250, 11718750, 1171875]
def positives := (observations.filter fun x => decide (0 < x)).length
theorem archived_comparison :
    observations.length = 10 ∧ positives = 9 ∧ observations.sum = 54687500 := by decide
end Separation
