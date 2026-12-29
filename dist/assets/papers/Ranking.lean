import Std

/- optnet-ranking.pdf. Integer coordinates at any common fixed scale.
   The readout is arbitrary and need not be linear. -/
namespace Ranking

def diff (a b : Fin 8 → Int) := fun i => a i - b i
def shift (a c : Fin 8 → Int) := fun i => a i + c i

theorem translation (readout : (Fin 8 → Int) → Int) (a b c : Fin 8 → Int) :
    readout (diff (shift a c) (shift b c)) = readout (diff a b) := by
  have h : diff (shift a c) (shift b c) = diff a b := by
    funext i
    unfold diff shift
    omega
  rw [h]

theorem centered_twice (a b : Int) :
    (2*a-(a+b), 2*b-(a+b)) = (a-b, -(a-b)) := by
  have first : 2*a-(a+b) = a-b := by omega
  have second : 2*b-(a+b) = -(a-b) := by omega
  rw [first,second]

-- Archived comparison from optnet-transfer.json in seed order.
-- 4, first minus second arm (pp). Each difference is rounded to millionths before summing.
def observations : List Int := [42875000, 30625000, 29250000, 21250000, 26125000, 18625000, 31375000, 24750000, 26875000, 24625000]
def positives := (observations.filter fun x => decide (0 < x)).length
theorem archived_comparison :
    observations.length = 10 ∧ positives = 10 ∧ observations.sum = 276375000 := by decide
end Ranking
