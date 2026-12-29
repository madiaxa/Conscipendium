import Std

/- optnet-shortcut.pdf. The paired intervention keeps the signed
   measurement margin m and reverses the background contribution b.
   Midpoint convexity is an input, not a proof about the optimizer. -/
namespace Shortcut

def MidpointConvex (loss : Int → Int) : Prop :=
  ∀ x y z, x+y = 2*z → 2*loss z ≤ loss x + loss y

theorem paired_bound (loss : Int → Int) (h : MidpointConvex loss) (m b : Int) :
    2*loss m ≤ loss (m+b) + loss (m-b) := by
  exact h (m+b) (m-b) m (by omega)

theorem strict_cost (loss : Int → Int)
    (h : ∀ x y z, x+y = 2*z → x ≠ y → 2*loss z < loss x + loss y)
    (m b : Int) (hb : b ≠ 0) :
    2*loss m < loss (m+b) + loss (m-b) := by
  exact h (m+b) (m-b) m (by omega) (by omega)

-- Archived comparison from optnet-transfer.json in seed order.
-- 0.05, first minus second arm (pp). Each difference is rounded to millionths before summing.
def observations : List Int := [43125000, 56875000, 59000000, 50750000, 62250000, 46375000, 30750000, 44500000, 36500000, 59625000]
def positives := (observations.filter fun x => decide (0 < x)).length
theorem archived_comparison :
    observations.length = 10 ∧ positives = 10 ∧ observations.sum = 489750000 := by decide
end Shortcut
