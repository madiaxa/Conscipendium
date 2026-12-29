import Std

/- optnet-spread.pdf. Trace units are hundredths. At half spread the
   threshold is a combined trace of 70 and gain is in units of 1/50.
   This is a fixed-point model of the rate rule, not a training proof. -/
namespace Spread

def gain50 (a b : Int) := 50 + (if 0 ≤ a+b-70 then a+b-70 else 0)
theorem shared (a b : Int) : gain50 a b = gain50 b a := by
  unfold gain50
  rw [Int.add_comm a b]

theorem trigger (a b : Int) : 50 < gain50 a b ↔ 70 < a+b := by
  unfold gain50
  split <;> omega

-- Increasing the idle trace alone can cross the firing threshold.
theorem warning : gain50 20 20 = 50 ∧ gain50 20 80 = 80 := by decide

-- optnet-trials.csv, spread/both, spread versus local, seeds 1000–1011.
-- Each printed percentage is multiplied by 10^9 before pairing.
def trials : List (Int × Int) := [
  (20833333333, 18750000000),
  (22916666667, 29166666667),
  (33333333333, 31250000000),
  (35416666667, 27083333333),
  (45833333333, 39583333333),
  (33333333333, 33333333333),
  (45833333333, 45833333333),
  (35416666667, 29166666667),
  (39583333333, 33333333333),
  (33333333333, 29166666667),
  (27083333333, 29166666667),
  (29166666667, 25000000000)]

def wins := (trials.filter fun p => decide (p.2 < p.1)).length
def total := (trials.map fun p => p.1 - p.2).sum
theorem paired_screen : trials.length = 12 ∧ wins = 8 ∧ total = 31249999999 ∧
    ¬ (wins ≥ 9 ∧ total ≥ 12*2*1000000000) := by decide
end Spread
