import Std

/- optnet-expert-fatigue.pdf and v2. Scale shares by 256 and clear
   denominators. λ = 4/5, β = 1/5. A lower adjustment means less
   penalty. Neither a latency estimate nor a training guarantee. -/
namespace ExpertFatigue

def trace5 (prior load : Int) := 4*prior + load
def penalty80 (trace : Int) := trace - 16

theorem trace_bounded (p n : Int) (hp : 0 ≤ p ∧ p ≤ 256)
    (hn : 0 ≤ n ∧ n ≤ 256) :
    0 ≤ trace5 p n ∧ trace5 p n ≤ 5*256 := by
  unfold trace5
  omega

theorem rest (p : Int) (busy : p > 0) :
    trace5 p 0 < 5*p ∧ penalty80 16 = 0 := by
  unfold trace5 penalty80
  omega

-- Two realizable batch maxima in units of tokens. The average peak
-- meets the ceiling of six times the fair share while one batch fails.
theorem mean_is_not_capacity :
    (112+80 : Nat) ≤ 2*6*16 ∧ (112 : Nat) > 6*16 := by decide

-- Archived comparison from optnet-review.json in seed order.
-- proportional minus fatigue (raw loss). Each difference is rounded to millionths before summing.
def observations : List Int := [175965, 224251, 164758, 225923, 120250]
def positives := (observations.filter fun x => decide (0 < x)).length
theorem archived_comparison :
    observations.length = 5 ∧ positives = 5 ∧ observations.sum = 911147 := by decide
end ExpertFatigue
