import Std

/- optnet-gate.pdf. With nine signed products there is no teacher
   tie. A correct hard cue retrieves its target regardless of decoys. -/
namespace Gate

theorem odd_vote (positive negative : Int) (h : positive+negative = 9) :
    positive-negative ≠ 0 := by omega

def readCue {n : Nat} (items : Fin n → Fin 9 → Int) (cue : Fin n) := items cue

theorem decoy_invariance {n : Nat} (x y : Fin n → Fin 9 → Int)
    (cue target : Fin n) (correct : cue = target) (agree : x target = y target) :
    readCue x cue = readCue y cue := by
  unfold readCue
  rw [correct, agree]

-- Four times the soft-gate coordinate when the target is ±1 and the
-- average is in [-1,1]. All values share a positive integer scale.
theorem soft_sign (unitScale target avg : Int) (hp : 0 < unitScale)
    (ht : target = unitScale ∨ target = -unitScale)
    (ha : -unitScale ≤ avg ∧ avg ≤ unitScale) :
    (0 < 3*target + avg ↔ 0 < target) := by omega

-- Archived comparison from optnet-transfer.json in seed order.
-- 24/0, first minus second arm (pp). Each difference is rounded to millionths before summing.
def observations : List Int := [44500000, 44625000, 44750000, 43125000, 45500000, 48125000, 45000000, 44500000, 45125000, 41500000]
def positives := (observations.filter fun x => decide (0 < x)).length
theorem archived_comparison :
    observations.length = 10 ∧ positives = 10 ∧ observations.sum = 446750000 := by decide
end Gate
