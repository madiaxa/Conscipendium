import Std

/- optnet-writes.pdf. A slot contains the cue and a payload. A strict
   comparison retains the earlier payload on a tie, including on a
   stream of arbitrarily many lower-rated distractors. -/
namespace Writes

def write {α : Type} (slot item : Nat × α) : Nat × α :=
  if slot.1 < item.1 then item else slot

theorem retained {α : Type} (target : Nat × α) (rest : List (Nat × α))
    (h : ∀ item ∈ rest, item.1 ≤ target.1) :
    rest.foldl write target = target := by
  induction rest with
  | nil => rfl
  | cons x xs ih =>
    have hx : x.1 ≤ target.1 := h x (by simp)
    have stay : write target x = target := by
      unfold write
      split <;> first | rfl | omega
    rw [List.foldl_cons, stay]
    exact ih (fun y hy => h y (by simp [hy]))

def threshold {α : Type} (cut : Nat) (slot item : Nat × α) :=
  if cut ≤ item.1 then item else slot

theorem threshold_counterexample :
    write (9, true) (6, false) = (9, true) ∧
    threshold 5 (9, true) (6, false) = (6, false) ∧
    threshold 8 (9, true) (6, false) = (9, true) := by decide

-- optnet-trials.csv, writes/mid, best versus last, seeds 1000–1011.
-- Each printed percentage is multiplied by 10^9 before pairing.
def trials : List (Int × Int) := [
  (92200000000, 88700000000),
  (93800000000, 89300000000),
  (94300000000, 89800000000),
  (91900000000, 87900000000),
  (94300000000, 90500000000),
  (94500000000, 89800000000),
  (96100000000, 91000000000),
  (97300000000, 92600000000),
  (88600000000, 85000000000),
  (96600000000, 93600000000),
  (89500000000, 85600000000),
  (97100000000, 91600000000)]

def wins := (trials.filter fun p => decide (p.2 < p.1)).length
def total := (trials.map fun p => p.1 - p.2).sum
theorem paired_screen : trials.length = 12 ∧ wins = 12 ∧ total = 50800000000 ∧
    (wins ≥ 9 ∧ total ≥ 12*2*1000000000) := by decide
end Writes
