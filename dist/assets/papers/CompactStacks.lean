import Std

/- compact-stacks.pdf, §§1,5,6. Irrational quantities are represented in
   the free additive group on 1 and β (or 1 and h). Independence of those
   generators and reduction of a symmetry to a shift are hypotheses of
   the model. No manifold realization is asserted. -/
namespace CompactStacks

def volume (frames inserts : Int) : Int × Int := (frames, inserts - frames)

theorem ordinary_slice (m n : Int) (h : volume m n = (1,0)) :
    m = 1 ∧ n = 1 := by
  have hm : m = 1 := congrArg Prod.fst h
  have hn : n - m = 0 := congrArg Prod.snd h
  omega

theorem no_common_shift (k m : Int) (h : (k, (0 : Int)) = (0, m)) :
    k = 0 ∧ m = 0 := by
  exact ⟨congrArg Prod.fst h, (congrArg Prod.snd h).symm⟩

-- At height p/q a shift by k frames equals m insertions iff q*k = p*m.
-- The turn must close after m insertions. For h = 5/3 and order six
-- characterize the entire period set, including zero and negative shifts.
theorem rational_control (k : Int) :
    (∃ m : Int, 3*k = 5*m ∧ m % 6 = 0) ↔ k % 10 = 0 := by
  constructor
  · rintro ⟨m,hm,ht⟩
    omega
  · intro h
    exact ⟨6*(k/10), by omega, by omega⟩
end CompactStacks
