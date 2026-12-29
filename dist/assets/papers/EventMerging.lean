import Std

/- optnet-event-merging.pdf and v2. Boundary scores are in descending
   order. Zero (the mandatory starting position) is kept separately.
   Pruning the lowest scores retains a prefix of this ranking. -/
namespace EventMerging

theorem prune {α : Type} (kept extra : List α) :
    (kept ++ extra).take kept.length = kept := by
  induction kept with
  | nil => rfl
  | cons x xs ih => simp [ih]

-- The ordering assumption follows for any strict top-k selection when
-- the new boundaries come from the same original set of candidates.
theorem removed_first (cutoff : Int) (kept extra : List Int)
    (hk : ∀ s ∈ kept, cutoff ≤ s) (he : ∀ s ∈ extra, s < cutoff)
    (x y : Int) (hx : x ∈ kept) (hy : y ∈ extra) : y < x := by
  have a := hk x hx
  have b := he y hy
  omega

-- Length 12, budget three segments, cap eight. Original internal cuts
-- 1 and 2 rank above the added cut 10. The last segment has length ten.
theorem cap_failure :
    ([1,2,10] : List Nat).take 2 = [1,2] ∧ (12-2 : Nat) > 8 := by decide

-- Archived comparison from optnet-kv0.json through optnet-kv4.json in seed order.
-- changed losses per 300 windows, ratio then seed. Counts are exact.
def observations : List Int := [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
def positives := (observations.filter fun x => decide (0 < x)).length
theorem archived_comparison :
    observations.length = 15 ∧ positives = 0 ∧ observations.sum = 0 := by decide
end EventMerging
