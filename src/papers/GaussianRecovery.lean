import Std

/-!
Conscipendium, The Riemann Zeta Function, "From coefficients to every Gaussian prime".
Run with Lean 4: lean GaussianRecovery.lean
That one command checks the proofs and runs the demonstration at the end.

The formal input is the Euler expansion, coefficient by coefficient. It is NOT a
table of outputs passed to the algorithm. Functions are immutable: removing a
factor reads the old row at both j and j/n, as in a descending in-place pass.
Theorems are conditional on the indicated number-theoretic facts. No complex
analysis, convergence, unique factorization or classification is postulated
as a global axiom. See gaussian_recovery for the precise local hypotheses.
-/
namespace GaussianRecovery

abbrev Row := Nat → Nat

def shifted (n : Nat) (a : Row) (j : Nat) : Nat :=
  if n ≤ j ∧ j % n = 0 then a (j / n) else 0

def eraseOne (n : Nat) (a : Row) : Row := fun j => a j - shifted n a j

def erase (n : Nat) : Nat → Row → Row
  | 0, a => a
  | k + 1, a => erase n k (eraseOne n a)

/-- a = b + n^(-s) a, the geometric series identity for one factor.
We do not assume any formula for the coefficient at n. -/
def Block (n : Nat) : Nat → Row → Row → Prop
  | 0, a, b => a = b
  | k + 1, a, b =>
    ∃ c : Row, (∀ j, a j = c j + shifted n a j) ∧ Block n k c b

/-- The empty part may contain *any* higher factors. No condition above the cutoff. -/
def Gap (n : Nat) (a : Row) : Prop :=
  a 1 = 1 ∧ ∀ j, 2 ≤ j → j < n → a j = 0

def ProductRows (mult : Row) (n : Nat) : Nat → Row → Prop
  | 0, a => Gap n a
  | k + 1, a =>
    ∃ b : Row, Block n (mult n) a b ∧ ProductRows mult (n + 1) k b

theorem block_spec {n k : Nat} {a b : Row} (hn : 2 ≤ n)
    (h : Block n k a b) (g : Gap (n+1) b) :
    Gap n a ∧ a n = k ∧ erase n k a = b := by
  induction k generalizing a with
  | zero =>
    change a = b at h
    subst a
    exact ⟨⟨g.1, fun j hj lt => g.2 j hj (by omega)⟩,
      g.2 n hn (by omega), rfl⟩
  | succ k ih =>
    rw [Block] at h
    rcases h with ⟨c, step, rest⟩
    obtain ⟨gc, ck, ec⟩ := ih rest
    have low (j : Nat) (lt : j < n) : a j = c j := by
      have no : ¬ n ≤ j := by omega
      simpa [shifted, no] using step j
    have one : a 1 = 1 := (low 1 (by omega)).trans gc.1
    have pos : 0 < n := by omega
    have peel : eraseOne n a = c := by
      funext j
      change a j - shifted n a j = c j
      exact (congrArg (fun x => x - shifted n a j) (step j)).trans
        (Nat.add_sub_cancel (c j) (shifted n a j))
    refine ⟨⟨one, fun j hj lt => (low j lt).trans (gc.2 j hj lt)⟩, ?_, ?_⟩
    · simpa [shifted, Nat.mod_self, Nat.div_self pos, one, ck] using step n
    · change erase n k (eraseOne n a) = b
      rw [peel]
      exact ec

/-- The recovery program takes counts and a range only. Outside it the output is zero. -/
def recover (n : Nat) : Nat → Row → Row
  | 0, _ => fun _ => 0
  | k + 1, a => fun j =>
    if j = n then a n else recover (n+1) k (erase n (a n) a) j

theorem recover_spec {mult a : Row} {n k : Nat} (hn : 2 ≤ n)
    (h : ProductRows mult n k a) :
    Gap n a ∧ ∀ j, n ≤ j → j < n + k → recover n k a j = mult j := by
  induction k generalizing n a with
  | zero =>
    exact ⟨h, fun j lo hi => by omega⟩
  | succ k ih =>
    rw [ProductRows] at h
    rcases h with ⟨b, block, rest⟩
    obtain ⟨gb, tail⟩ := ih (n := n+1) (a := b) (by omega) rest
    obtain ⟨ga, head, peel⟩ := block_spec hn block gb
    refine ⟨ga, ?_⟩
    intro j lo hi
    by_cases eq : j = n
    · subst j
      simpa [recover] using head
    · simpa only [recover, ite_eq_right eq, head, peel] using
        tail j (by omega) (by omega)

/-- The upper tail and every coefficient outside the supplied prefix are irrelevant. -/
theorem locality {a b : Row} {N n : Nat} (k : Nat)
    (same : ∀ j, j ≤ N → a j = b j) :
    ∀ j, j ≤ N → erase n k a j = erase n k b j := by
  induction k generalizing a b with
  | zero => exact same
  | succ k ih =>
    apply ih (a := eraseOne n a) (b := eraseOne n b)
    intro j hj
    simp only [eraseOne, shifted, same j hj, same (j/n) (Nat.le_trans (Nat.div_le_self j n) hj)]

theorem prefix_only {a b : Row} {N n : Nat} (k : Nat) (bound : n+k ≤ N+1)
    (same : ∀ j, j ≤ N → a j = b j) : recover n k a = recover n k b := by
  induction k generalizing n a b with
  | zero => rfl
  | succ k ih =>
    have eq := same n (by omega)
    have sub := locality (n := n) (a n) same
    have tail := ih (n := n+1) (by omega) sub
    funext j
    rw [recover, recover, tail, eq]

abbrev Point := Int × Int

def norm (z : Point) : Nat := z.1.natAbs ^ 2 + z.2.natAbs ^ 2

def times (x y : Point) : Point :=
  (x.1*y.1 - x.2*y.2, x.1*y.2 + x.2*y.1)

/-- Irreducibility, equivalent to primality in the Gaussian Euclidean domain. -/
def GaussianPrime (z : Point) : Prop :=
  2 ≤ norm z ∧ ∀ x y, times x y = z → norm x = 1 ∨ norm y = 1

/-- Ordinary prime norms have only unit splits. For an inert prime square q²
the only other split is q times q and q is not a sum of two squares. -/
def AllowedNorm (m : Nat) : Prop :=
  (∀ a b : Nat, a*b = m → a = 1 ∨ b = 1) ∨
  ∃ q : Nat, (∀ x : Point, norm x ≠ q) ∧
    ∀ a b : Nat, a*b = m → a = 1 ∨ b = 1 ∨ (a = q ∧ b = q)

theorem uniform {z : Point} (lo : 2 ≤ norm z)
    (mulNorm : ∀ x y, norm (times x y) = norm x * norm y)
    (allowed : AllowedNorm (norm z)) : GaussianPrime z := by
  refine ⟨lo, ?_⟩
  intro x y xy
  have e : norm x * norm y = norm z := (mulNorm x y).symm.trans (congrArg norm xy)
  rcases allowed with simple | ⟨q, missing, splits⟩
  · exact simple _ _ e
  · rcases splits _ _ e with left | right | both
    · exact Or.inl left
    · exact Or.inr right
    · exact False.elim (missing x both.1)

/-- Read exact coefficients through N from any table agreeing up to N.
Enumerating all integer points in the selected shells recovers exactly the primes. -/
theorem gaussian_recovery {a input mult : Row} {N : Nat}
    (euler : ProductRows mult 2 (N-1) a)
    (digits : ∀ j, j ≤ N → input j = a j)
    (classes : ∀ m, 2 ≤ m → m ≤ N →
      (0 < mult m ↔ ∃ p, GaussianPrime p ∧ norm p = m))
    (shape : ∀ p, GaussianPrime p → AllowedNorm (norm p))
    (mulNorm : ∀ x y, norm (times x y) = norm x * norm y)
    (z : Point) (lo : 2 ≤ norm z) (hi : norm z ≤ N) :
    0 < recover 2 (N-1) input (norm z) ↔ GaussianPrime z := by
  have readback := (recover_spec (by decide) euler).2 (norm z) lo (by omega)
  rw [prefix_only (n := 2) (N := N) (N-1) (by omega) digits, readback, classes _ lo hi]
  constructor
  · rintro ⟨p, hp, eq⟩
    exact uniform lo mulNorm (eq ▸ shape p hp)
  · intro hz
    exact ⟨z, hz, rfl⟩

/-- Uniqueness once the combined error is strictly below half a unit. Integers here are in units of 1/(4*d).
The true coefficient is the unique natural number within half a unit. -/
theorem unique_rounding (d a b : Nat) (measured : Nat)
    (ha : 4*d*a < measured + 2*d ∧ measured < 4*d*a + 2*d)
    (hb : 4*d*b < measured + 2*d ∧ measured < 4*d*b + 2*d) : a = b := by
  have bound (x y : Nat) (lt : x < y) : 4*d*x + 4*d ≤ 4*d*y := by
    rw [← Nat.mul_succ]
    exact Nat.mul_le_mul_left _ lt
  by_cases ab : a < b
  · have h := bound a b ab
    omega
  · by_cases ba : b < a
    · have h := bound b a ba
      omega
    · omega

/-- The integer m represents m/(4*d). The error budget is in units of 1/(4*d).
The table at index zero is a dummy zero. Precisions may vary by coefficient. -/
def Near (d m x : Nat) : Prop :=
  4*d*x < m + 2*d ∧ m < 4*d*x + 2*d

/-- The tail contributes at most a quarter, and the numerical error is
strictly below a quarter. A rounded candidate within half a unit is forced.
The two bounds are imposed directly on the measured scaled remainder. -/
theorem certified_digit {d m x candidate : Nat}
    (lower : 4*d*x < m + d) (upper : m < 4*d*x + 2*d)
    (rounded : Near d m candidate) : candidate = x := by
  exact unique_rounding d candidate x m rounded ⟨by omega, upper⟩

/-- A certified approximation may replace the exact input row. The estimates
are assumptions on the already scaled and subtracted observations. -/
theorem recover_from_samples {a input mult d m : Row} {N : Nat}
    (euler : ProductRows mult 2 (N-1) a)
    (error : ∀ j, j ≤ N →
      4*d j*a j < m j + d j ∧ m j < 4*d j*a j + 2*d j)
    (rounded : ∀ j, j ≤ N → Near (d j) (m j) (input j))
    (classes : ∀ n, 2 ≤ n → n ≤ N →
      (0 < mult n ↔ ∃ p, GaussianPrime p ∧ norm p = n))
    (shape : ∀ p, GaussianPrime p → AllowedNorm (norm p))
    (mulNorm : ∀ x y, norm (times x y) = norm x * norm y)
    (z : Point) (lo : 2 ≤ norm z) (hi : norm z ≤ N) :
    0 < recover 2 (N-1) input (norm z) ↔ GaussianPrime z := by
  have digits : ∀ j, j ≤ N → input j = a j := by
    intro j hj
    exact certified_digit (error j hj).1 (error j hj).2 (rounded j hj)
  exact gaussian_recovery euler digits classes shape mulNorm z lo hi

example : erase 5 2 (fun j => if j = 25 then 3 else if j = 5 then 2 else 1) 25 = 0 := by decide
example : norm (2, -1) = 5 := by decide
example : recover 2 4 (fun j => if j = 5 then 2 else if j = 3 then 0 else 1) 5 = 2 := by decide
#print axioms gaussian_recovery

/-! ## Demonstration: run the program

Everything below is a computation up to the norm 200. It is a test of the
program on real counts and not part of the proof above. -/
namespace Demo

def limit : Nat := 200

/-- Enough coordinates, since 15² > 200. One point stands for its four rotations. -/
def quadrant : List (Nat × Nat) :=
  (List.range 15).flatMap fun a => (List.range 15).filterMap fun b =>
    if 0 < a then some (a, b) else none

def ofNorm (n : Nat) : List (Nat × Nat) :=
  quadrant.filter fun p => p.1 * p.1 + p.2 * p.2 == n

/-- The input row: lattice counts only, with no primality test. -/
def counts : Array Nat := Array.ofFn (n := limit + 1) fun i => (ofNorm i.val).length
def row : Row := fun j => counts.getD j 0

def found (n : Nat) : Nat := recover 2 (limit - 1) row n

/-- An independent answer by trial division in the Gaussian integers. -/
def divides (d z : Nat × Nat) : Bool :=
  let m : Int := d.1 * d.1 + d.2 * d.2
  let re : Int := z.1 * d.1 + z.2 * d.2
  let im : Int := (z.2 : Int) * d.1 - (z.1 : Int) * d.2
  re % m == 0 && im % m == 0

def isPrimePoint (z : Nat × Nat) : Bool :=
  let n := z.1 * z.1 + z.2 * z.2
  decide (2 ≤ n) && !(quadrant.any fun d =>
    let m := d.1 * d.1 + d.2 * d.2
    decide (2 ≤ m) && decide (m < n) && divides d z)

def byDivision (n : Nat) : Nat := ((ofNorm n).filter isPrimePoint).length

def norms : List Nat := (List.range (limit - 1)).map (· + 2)

/-- Norms with at least one prime, and how many classes each has. -/
def recovered : List (Nat × Nat) :=
  (norms.map fun n => (n, found n)).filter fun p => p.2 != 0

#eval recovered
#eval (recovered.length, 4 * (recovered.map (·.2)).sum)
#guard norms.all fun n => found n == byDivision n

end Demo
end GaussianRecovery
