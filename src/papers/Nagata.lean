import Std

/- algebraiccurves-nagata.pdf, §§1–2. A block may itself be triangular.
   The diagonal rank hypotheses, the degeneration and the passage to
   very general points remain mathematical inputs. -/
namespace Nagata

-- The first output determines the first input. Once it is known, the
-- lower left block is fixed and the second diagonal block can be used.
def lower {A B C D : Type} (f : A → C) (g : A → B → D) (x : A × B) : C × D :=
  (f x.1, g x.1 x.2)

theorem lower_injective {A B C D : Type} (f : A → C) (g : A → B → D)
    (hf : ∀ x y, f x = f y → x = y)
    (hg : ∀ a x y, g a x = g a y → x = y)
    (x y : A × B) (h : lower f g x = lower f g y) : x = y := by
  rcases x with ⟨a,b⟩
  rcases y with ⟨c,d⟩
  have e : a = c := hf a c (congrArg Prod.fst h)
  subst c
  have q : b = d := hg a b d (congrArg Prod.snd h)
  subst d
  rfl

theorem lower_surjective {A B C D : Type} (f : A → C) (g : A → B → D)
    (hf : ∀ u, ∃ a, f a = u) (hg : ∀ a v, ∃ b, g a b = v)
    (y : C × D) : ∃ x, lower f g x = y := by
  rcases y with ⟨u,v⟩
  obtain ⟨a,ha⟩ := hf u
  obtain ⟨b,hb⟩ := hg a v
  exact ⟨(a,b), by simp [lower, ha, hb]⟩

-- The root bound includes multiplicities. A nonzero polynomial cannot
-- have B roots if it has at most C terms and C ≤ B.
theorem diagonal_contradiction (terms roots B C : Nat)
    (support : terms ≤ C) (requested : B ≤ roots)
    (fewnomial : roots < terms) (fits : C ≤ B) : False := by omega

-- Reconstruct the actual integer interval of each row, including k = 0.
-- s = p/q > 3, q positive. Scan up to ceil(sd), inclusive.
def ceilMul (p q k : Nat) := (p*k+q-1)/q
def rowHit (p q k x : Nat) : Bool :=
  if k = 0 then x == 0 else decide (ceilMul p q k ≤ x+3*k ∧ x < ceilMul p q k)
def support (d p q a : Nat) : Nat :=
  ((List.range (ceilMul p q d + 1)).filter fun x =>
    decide (a < ((List.range (d/3+1)).filter fun j =>
      rowHit p q (d-3*j) x).length)).length
def profile (d p q depth : Nat) :=
  (List.range depth).map (support d p q)
def demand (orders : List Nat) (depth : Nat) :=
  (List.range depth).map fun a => (orders.map fun m => m-a).sum

set_option maxHeartbeats 2000000
set_option maxRecDepth 4096
theorem ten_triples : profile 9 10 3 4 = [30,18,7,0] ∧
    demand (List.replicate 10 3) 4 = [30,20,10,0] := by decide
theorem unequal : profile 10 18 5 4 = [35,22,9,0] ∧
    demand (List.replicate 9 3 ++ [2,2,2,2]) 4 = [35,22,9,0] ∧
    demand (List.replicate 9 3 ++ [2,2,2,1]) 4 = [34,21,9,0] := by decide
theorem mixed : profile 4 7 2 3 = [13,2,0] ∧
    demand (List.replicate 5 2) 3 = [10,5,0] := by decide
end Nagata
