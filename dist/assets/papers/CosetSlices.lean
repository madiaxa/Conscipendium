import Std

/- A finite partition may be restricted to ANY subset. Its intersection
   sizes add to the size of that subset. This file starts at that identity. -/
namespace CosetSlices

theorem sumZero (p : Nat) (xs : List Nat)
    (hz : ∀ n ∈ xs, n % p = 0) : xs.sum % p = 0 := by
  induction xs with
  | nil => simp
  | cons x xs ih =>
    have hx := hz x (by simp)
    have ht := ih (fun n hn => hz n (by simp [hn]))
    rw [List.sum_cons, Nat.add_mod, hx, ht]
    simp

theorem anotherHit (p total first : Nat) (others : List Nat)
    (partition : first + others.sum = total)
    (whole : total % p = 0) (hit : first % p ≠ 0) :
    ∃ k ∈ others, k % p ≠ 0 := by
  apply Classical.byContradiction
  intro none
  have rest : others.sum % p = 0 := by
    apply sumZero
    intro n hn
    exact Classical.byContradiction (fun h => none ⟨n, hn, h⟩)
  rw [← partition, Nat.add_mod, rest, Nat.add_zero, Nat.mod_mod] at whole
  exact hit whole

-- Equal indices follow when the surviving sizes have a single possible value.
theorem repeatedSize (p total first : Nat) (others : List Nat)
    (partition : first + others.sum = total)
    (whole : total % p = 0) (hit : first % p ≠ 0)
    (uniqueSize : ∀ k ∈ others, k % p ≠ 0 → k = first) :
    first ∈ others := by
  obtain ⟨k, hk, h⟩ := anotherHit p total first others partition whole hit
  rw [← uniqueSize k hk h]
  exact hk

end CosetSlices
