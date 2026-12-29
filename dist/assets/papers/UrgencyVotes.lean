import Std

/- optnet-urgency-votes.pdf and its revision. There are five candidates.
   In units of 1/60, division among 1 to 5 leaders is exact. The first
   index is the correct label in the archived simulation. -/
namespace UrgencyVotes

def old (atTop : Bool) : Nat := if atTop then 60 else 0
def fair (atTop : Bool) (leaders : Nat) : Nat := if atTop then 60 / leaders else 0

theorem split_credit (n : Nat) (lo : 1 ≤ n) (hi : n ≤ 5) :
    n * fair true n = 60 ∧ (fair true n < old true ↔ 1 < n) := by
  have cases5 : n = 1 ∨ n = 2 ∨ n = 3 ∨ n = 4 ∨ n = 5 := by omega
  rcases cases5 with h | h | h | h | h <;> subst n <;> decide

theorem two_way : fair true 2 = 30 ∧ old true = 60 := by decide

-- A falling threshold cannot reject an unchanged lead later.
theorem urgency (lead i j : Nat) (later : i ≤ j)
    (stop : 5*lead ≥ 30-i) : 5*lead ≥ 30-j := by omega

-- Archived comparison from optnet-review.json in seed order.
-- falling minus matched cost (pp). Each difference is rounded to millionths before summing.
def observations : List Int := [7956, 18630, 20382, -11428, 37104, 8132, 4362, 19187, 34948, -30178]
def positives := (observations.filter fun x => decide (0 < x)).length
theorem archived_comparison :
    observations.length = 10 ∧ positives = 8 ∧ observations.sum = 109095 := by decide
end UrgencyVotes
