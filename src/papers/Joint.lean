import Std

/- optnet-joint.pdf. The clean labels use an integer scale for the
   difference triple. The shared-only control sees no task ID. -/
namespace Joint

def taskA (x y z : Int) := x+y-z
def taskB (x y z : Int) := x-y+z

theorem sum_rules (x y z : Int) : taskA x y z + taskB x y z = 2*x := by
  unfold taskA taskB
  omega

-- Identical triples can require opposite decisions. No deterministic
-- task-blind rule on triples can realize both target functions.
theorem routing_obstruction (predict : Int → Int → Int → Prop)
    (ha : ∀ x y z, predict x y z ↔ 0 < taskA x y z)
    (hb : ∀ x y z, predict x y z ↔ 0 < taskB x y z) : False := by
  have pos := (ha 0 1 0).mpr (by decide)
  exact (show ¬ 0 < taskB 0 1 0 by decide) ((hb 0 1 0).mp pos)

-- optnet-trials.csv, joint/reversed, combined versus linear, seeds 1000–1011.
-- Each printed percentage is multiplied by 10^9 before pairing.
def trials : List (Int × Int) := [
  (87800000000, 92400000000),
  (88800000000, 90800000000),
  (88600000000, 88900000000),
  (87500000000, 90900000000),
  (90200000000, 89400000000),
  (88900000000, 93200000000),
  (91600000000, 90500000000),
  (93100000000, 89500000000),
  (86300000000, 90800000000),
  (90600000000, 93100000000),
  (88300000000, 94200000000),
  (88500000000, 94300000000)]

def wins := (trials.filter fun p => decide (p.2 < p.1)).length
def total := (trials.map fun p => p.1 - p.2).sum
theorem paired_screen : trials.length = 12 ∧ wins = 3 ∧ total = -27800000000 ∧
    ¬ (wins ≥ 9 ∧ total ≥ 12*2*1000000000) := by decide
end Joint
