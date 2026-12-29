import Std

/- optnet-sleep-replay.pdf and v2. Two coordinates of a linear head.
   A replayed mean can be exact for its old encoder and still give
   the wrong class after the encoder changes. -/
namespace SleepReplay

def margin (w x : Int × Int) := w.1*x.1 + w.2*x.2

theorem frozen (w old current : Int × Int) (h : current = old) :
    margin w current = margin w old := by rw [h]

theorem drift (a b : Int) (ha : a > 0) (hb : b < 0) :
    margin (a,b) (1,0) > 0 ∧ margin (a,b) (0,1) < 0 := by
  simp [margin, ha, hb]

-- Means and standard deviations versus twenty 28 by 28 images per class.
theorem storage (classes : Nat) (h : 0 < classes) :
    classes*(2*256) < classes*(20*784) := by omega

-- Archived comparison from optnet-review.json in seed order.
-- features_frozen minus buffer. Each difference is rounded to millionths before summing.
def observations : List Int := [-5890000, -290000, 9130001, 12430000, -4859996]
def positives := (observations.filter fun x => decide (0 < x)).length
theorem archived_comparison :
    observations.length = 5 ∧ positives = 2 ∧ observations.sum = 10520005 := by decide
end SleepReplay
