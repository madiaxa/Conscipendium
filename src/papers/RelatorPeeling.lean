import Std

/- Two relators in an arbitrary group. The informal argument specializes G
   to a free group. A path uses no stabilizations or changes of generators. -/
namespace RelatorPeeling

structure Laws (G : Type) where
  mul : G → G → G
  inv : G → G
  one : G
  assoc : ∀ a b c, mul (mul a b) c = mul a (mul b c)
  rightOne : ∀ a, mul a one = a
  leftOne : ∀ a, mul one a = a
  rightInv : ∀ a, mul a (inv a) = one
  leftInv : ∀ a, mul (inv a) a = one
  involution : ∀ a, inv (inv a) = a
  invMul : ∀ a b, inv (mul a b) = mul (inv b) (inv a)

variable {G : Type} (g : Laws G)

def conjugate (w x : G) : G := g.mul (g.mul w x) (g.inv w)

inductive Path (ops : Laws G) : G × G → G × G → Prop where
  | stay (p) : Path ops p p
  | invert (a b) : Path ops (a, b) (a, ops.inv b)
  | change (a b w) : Path ops (a, b) (conjugate ops w a, b)
  | append (a b) : Path ops (a, b) (a, ops.mul b a)
  | swap (a b) : Path ops (a, b) (b, a)
  | chain {p q r} : Path ops p q → Path ops q r → Path ops p r

theorem joinPaths {p q r : G × G} (first : Path g p q) (last : Path g q r) :
    Path g p r := @Path.chain G g p q r first last

theorem undo (w x : G) : conjugate g (g.inv w) (conjugate g w x) = x := by
  unfold conjugate
  rw [g.involution, ← g.assoc (g.inv w) (g.mul w x) (g.inv w),
      ← g.assoc (g.inv w) w x, g.leftInv, g.leftOne,
      g.assoc, g.leftInv, g.rightOne]

theorem appendConjugate (a b w : G) :
    Path g (a, b) (a, g.mul b (conjugate g w a)) := by
  have restore := @Path.change G g (conjugate g w a) (g.mul b (conjugate g w a)) (g.inv w)
  rw [undo] at restore
  exact joinPaths g (@Path.change G g a b w)
    (joinPaths g (@Path.append G g (conjugate g w a) b) restore)

-- Invert the donor by swapping twice. The target stays fixed.
theorem invertFirst (a b : G) : Path g (a, b) (g.inv a, b) :=
  joinPaths g (@Path.swap G g a b)
    (joinPaths g (@Path.invert G g b a) (@Path.swap G g b (g.inv a)))

theorem peel (a b w : G) :
    Path g (a, g.mul b (conjugate g w a)) (a, b) := by
  have invConj : conjugate g w (g.inv a) = g.inv (conjugate g w a) := by
    unfold conjugate
    rw [g.invMul, g.invMul, g.involution, g.assoc]
  have middle := appendConjugate g (g.inv a) (g.mul b (conjugate g w a)) w
  rw [invConj, g.assoc b, g.rightInv, g.rightOne] at middle
  have restore := invertFirst g (g.inv a) b
  rw [g.involution] at restore
  exact joinPaths g (invertFirst g a _) (joinPaths g middle restore)

def decorate (a b : G) : List G → G
  | [] => b
  | w :: ws => g.mul (decorate a b ws) (conjugate g w a)

theorem eraseSuffix (a b : G) (ws : List G) :
    Path g (a, decorate g a b ws) (a, b) := by
  induction ws with
  | nil => exact @Path.stay G g _
  | cons w ws ih => exact joinPaths g (peel g a (decorate g a b ws) w) ih

theorem triangular (x y : G) (us vs : List G) :
    let r := decorate g y x us
    Path g (r, decorate g r y vs) (x, y) := by
  let r := decorate g y x us
  exact joinPaths g (eraseSuffix g r y vs)
    (joinPaths g (@Path.swap G g r y)
      (joinPaths g (eraseSuffix g y x us) (@Path.swap G g y x)))

end RelatorPeeling

/-! ## Part 2. Free groups, normal closures and the two theorems of the lesson

Everything below is proved from the definitions. A free group is a set of words
in which neighboring inverse letters may be cancelled. -/
namespace AndrewsCurtis

class Grp (G : Type) extends Mul G, One G, Inv G where
  assoc : ∀ a b c : G, a * b * c = a * (b * c)
  one_mul : ∀ a : G, 1 * a = a
  mul_one : ∀ a : G, a * 1 = a
  inv_mul : ∀ a : G, a⁻¹ * a = 1
  mul_inv : ∀ a : G, a * a⁻¹ = 1

open Grp

section Laws
variable {G : Type} [Grp G]

theorem inv_mul_left (a b : G) : a⁻¹ * (a * b) = b := by rw [← assoc, inv_mul, one_mul]
theorem mul_inv_left (a b : G) : a * (a⁻¹ * b) = b := by rw [← assoc, mul_inv, one_mul]
theorem eq_inv {a b : G} (h : a * b = 1) : b = a⁻¹ := by
  have k := congrArg (a⁻¹ * ·) h
  simpa only [inv_mul_left, mul_one] using k
theorem inv_inv (a : G) : a⁻¹⁻¹ = a := (eq_inv (inv_mul a)).symm
theorem inv_one : (1 : G)⁻¹ = 1 := (eq_inv (one_mul 1)).symm
theorem mul_inv_rev (a b : G) : (a * b)⁻¹ = b⁻¹ * a⁻¹ := by
  refine (eq_inv ?_).symm
  rw [assoc, mul_inv_left, mul_inv]
end Laws

/-- Normalize both sides of an identity that holds in every group. -/
macro "group" : tactic => `(tactic|
  simp only [assoc, one_mul, mul_one, inv_mul, mul_inv, inv_mul_left, mul_inv_left,
    inv_inv, inv_one, mul_inv_rev])

/-! ### Free groups -/

inductive Step {α : Type} : List (α × Bool) → List (α × Bool) → Prop
  | cancel (u v : List (α × Bool)) (a : α) (b : Bool) :
      Step (u ++ (a, b) :: (a, !b) :: v) (u ++ v)

/-- Words in the letters `a` and `a⁻¹`, up to cancelling neighbors. -/
def Free (α : Type) : Type := Quot (@Step α)

namespace Free
variable {α : Type}

def word (w : List (α × Bool)) : Free α := Quot.mk _ w

theorem cancel (u v : List (α × Bool)) (a : α) (b : Bool) :
    word (u ++ (a, b) :: (a, !b) :: v) = word (u ++ v) := Quot.sound (Step.cancel u v a b)

def flip (w : List (α × Bool)) : List (α × Bool) := (w.map fun l => (l.1, !l.2)).reverse

def mul : Free α → Free α → Free α :=
  Quot.lift (fun u => Quot.lift (fun v => word (u ++ v))
      (by
        rintro _ _ ⟨p, q, a, b⟩
        have h := cancel (u ++ p) q a b
        simpa only [List.append_assoc] using h))
    (by
      rintro _ _ ⟨p, q, a, b⟩
      funext x
      induction x using Quot.ind with
      | mk v =>
        have h := cancel p (q ++ v) a b
        simpa only [List.append_assoc, List.cons_append] using h)

def inv : Free α → Free α :=
  Quot.lift (fun u => word (flip u))
    (by
      rintro _ _ ⟨p, q, a, b⟩
      have h := cancel (flip q) (flip p) a b
      simpa [flip, List.append_assoc] using h)

theorem flip_cancel (w : List (α × Bool)) : word (flip w ++ w) = word [] := by
  induction w with
  | nil => rfl
  | cons l w ih =>
    have h := cancel (flip w) w l.1 (!l.2)
    rw [Bool.not_not] at h
    have e : flip (l :: w) ++ l :: w = flip w ++ (l.1, !l.2) :: (l.1, l.2) :: w := by
      simp [flip]
    rw [e, h, ih]

theorem flip_flip (w : List (α × Bool)) : flip (flip w) = w := by
  simp [flip, List.map_reverse, Function.comp_def]

instance : Grp (Free α) where
  mul := mul
  one := word []
  inv := inv
  assoc a b c := by
    induction a using Quot.ind with | mk u =>
    induction b using Quot.ind with | mk v =>
    induction c using Quot.ind with | mk w =>
    exact congrArg word (List.append_assoc u v w)
  one_mul a := by
    induction a using Quot.ind with | mk u => rfl
  mul_one a := by
    induction a using Quot.ind with | mk u => exact congrArg word (List.append_nil u)
  inv_mul a := by
    induction a using Quot.ind with | mk u => exact flip_cancel u
  mul_inv a := by
    induction a using Quot.ind with | mk u =>
      have h := flip_cancel (flip u)
      rw [flip_flip] at h
      exact h

/-- The generator named `a`. -/
def of (a : α) : Free α := word [(a, true)]

theorem letter (a : α) (b : Bool) : word [(a, b)] = if b then of a else (of a)⁻¹ := by
  cases b <;> rfl

/-- To prove something for every element, prove it for generators, products and inverses. -/
theorem induct {P : Free α → Prop} (one : P 1) (gen : ∀ a, P (of a))
    (mul : ∀ a b, P a → P b → P (a * b)) (inv : ∀ a, P a → P a⁻¹) : ∀ g, P g := by
  intro g
  induction g using Quot.ind with | mk w =>
  induction w with
  | nil => exact one
  | cons l w ih =>
    have h : P (word [l]) := by
      obtain ⟨a, b⟩ := l
      rw [letter]
      cases b
      · exact inv _ (gen a)
      · exact gen a
    exact mul (word [l]) (word w) h ih
end Free

/-- A map that respects products. -/
structure Hom (G H : Type) [Grp G] [Grp H] where
  map : G → H
  mul : ∀ a b, map (a * b) = map a * map b

namespace Hom
variable {G H : Type} [Grp G] [Grp H] (f : Hom G H)
theorem one : f.map 1 = 1 := by
  have h := congrArg ((f.map 1)⁻¹ * ·) (f.mul 1 1)
  simpa only [Grp.one_mul, inv_mul, inv_mul_left] using h.symm
theorem inv (a : G) : f.map a⁻¹ = (f.map a)⁻¹ :=
  eq_inv (by rw [← f.mul, mul_inv, f.one])
end Hom

namespace Free
variable {α : Type} {H : Type} [Grp H]

def value (f : α → H) (l : α × Bool) : H := if l.2 then f l.1 else (f l.1)⁻¹
def product (f : α → H) : List (α × Bool) → H
  | [] => 1
  | l :: w => value f l * product f w

theorem product_append (f : α → H) (u v : List (α × Bool)) :
    product f (u ++ v) = product f u * product f v := by
  induction u with
  | nil => exact (one_mul _).symm
  | cons l u ih => simp only [List.cons_append, product, ih, assoc]

/-- Values chosen for the generators extend to the whole free group. -/
def lift (f : α → H) : Hom (Free α) H where
  map := Quot.lift (product f) (by
    rintro _ _ ⟨p, q, a, b⟩
    simp only [product_append, product]
    cases b <;> simp [value, inv_mul_left, mul_inv_left])
  mul a b := by
    induction a using Quot.ind with | mk u =>
    induction b using Quot.ind with | mk v =>
    exact product_append f u v

theorem lift_of (f : α → H) (a : α) : (lift f).map (of a) = f a := mul_one (f a)

theorem hom_ext (f g : Hom (Free α) H) (h : ∀ a, f.map (of a) = g.map (of a)) :
    ∀ x, f.map x = g.map x := by
  apply induct
  · rw [f.one, g.one]
  · exact h
  · intro a b ha hb; rw [f.mul, g.mul, ha, hb]
  · intro a ha; rw [f.inv, g.inv, ha]
end Free

/-! ### Moves on a tuple of relators -/
section Moves
variable {ι G : Type} [DecidableEq ι] [Grp G]

/-- The tuple `t` with entry `i` replaced by `g`. -/
def put (t : ι → G) (i : ι) (g : G) : ι → G := fun j => if j = i then g else t j

omit [Grp G] in
theorem put_same (t : ι → G) (i : ι) (g : G) : put t i g i = g := ite_eq_left rfl
omit [Grp G] in
theorem put_other (t : ι → G) {i j : ι} (g : G) (h : j ≠ i) : put t i g j = t j := ite_eq_right h
omit [Grp G] in
theorem put_put (t : ι → G) (i : ι) (g h : G) : put (put t i g) i h = put t i h := by
  funext j; unfold put; split <;> rfl
omit [Grp G] in
theorem put_self (t : ι → G) (i : ι) : put t i (t i) = t := by
  funext j; unfold put; split
  · next h => rw [h]
  · rfl

/-- The Andrews–Curtis moves. No generator is added and none is removed.
Reordering is not assumed. It is derived in `swap`. -/
inductive Reach : (ι → G) → (ι → G) → Prop
  | stay (t) : Reach t t
  | invert (t i) : Reach t (put t i (t i)⁻¹)
  | append (t) {i j} (h : i ≠ j) : Reach t (put t i (t i * t j))
  | conj (t i) (w : G) : Reach t (put t i (w * t i * w⁻¹))
  | chain {t u v} : Reach t u → Reach u v → Reach t v

namespace Reach

theorem to {t u v : ι → G} (h : Reach t u) (e : u = v) : Reach t v := e ▸ h

theorem appendInv (t : ι → G) {i j : ι} (h : i ≠ j) : Reach t (put t i (t i * (t j)⁻¹)) := by
  refine ((invert t j).chain ((append _ h).chain (invert _ j))).to ?_
  funext k
  by_cases hi : k = i
  · subst hi; simp [put, h]
  · by_cases hj : k = j
    · subst hj; simp [put, hi, inv_inv]
    · simp [put, hi, hj]

/-- Every move can be undone. -/
theorem symm {t u : ι → G} (h : Reach t u) : Reach u t := by
  induction h with
  | stay => exact stay _
  | invert t i => exact (invert _ i).to (by rw [put_put, put_same, inv_inv, put_self])
  | @append t i j h =>
    refine (appendInv _ h).to ?_
    rw [put_put, put_same, put_other _ _ (Ne.symm h), assoc, mul_inv, mul_one, put_self]
  | conj t i w =>
    refine (conj _ i w⁻¹).to ?_
    rw [put_put, put_same]
    have e : w⁻¹ * (w * t i * w⁻¹) * w⁻¹⁻¹ = t i := by group
    rw [e, put_self]
  | chain _ _ a b => exact b.chain a

/-- Two entries can change places without a separate rule. -/
theorem swap (t : ι → G) {i j : ι} (h : i ≠ j) : Reach t (put (put t i (t j)) j (t i)) := by
  have h' := Ne.symm h
  refine ((append t h).chain ((appendInv _ h').chain ((append _ h).chain
    ((conj _ i (t i)⁻¹).chain (invert _ j))))).to ?_
  funext k
  by_cases hi : k = i
  · subst hi; simp only [put, ite_true, ite_eq_right h, ite_eq_right h']; group
  · by_cases hj : k = j
    · subst hj; simp only [put, ite_true, ite_eq_right h, ite_eq_right h']; group
    · simp [put, hi, hj]
end Reach

/-- Products of conjugates of `r` and of its inverse. -/
inductive Conjugates (r : G) : G → Prop
  | one : Conjugates r 1
  | pos {p} (w : G) : Conjugates r p → Conjugates r (p * (w * r * w⁻¹))
  | neg {p} (w : G) : Conjugates r p → Conjugates r (p * (w * r⁻¹ * w⁻¹))

namespace Conjugates
variable {r : G}
theorem mul {p q : G} (hp : Conjugates r p) (hq : Conjugates r q) : Conjugates r (p * q) := by
  induction hq with
  | one => rw [mul_one]; exact hp
  | pos w _ ih => rw [← assoc]; exact pos w ih
  | neg w _ ih => rw [← assoc]; exact neg w ih
theorem self (w : G) : Conjugates r (w * r * w⁻¹) := by simpa only [one_mul] using pos w (one (r := r))
theorem selfInv (w : G) : Conjugates r (w * r⁻¹ * w⁻¹) := by
  simpa only [one_mul] using neg w (one (r := r))
theorem inv {p : G} (hp : Conjugates r p) : Conjugates r p⁻¹ := by
  induction hp with
  | one => rw [inv_one]; exact one
  | @pos p w _ ih =>
    have e : (p * (w * r * w⁻¹))⁻¹ = (w * r⁻¹ * w⁻¹) * p⁻¹ := by group
    rw [e]; exact (selfInv w).mul ih
  | @neg p w _ ih =>
    have e : (p * (w * r⁻¹ * w⁻¹))⁻¹ = (w * r * w⁻¹) * p⁻¹ := by group
    rw [e]; exact (self w).mul ih
theorem conj {p : G} (v : G) (hp : Conjugates r p) : Conjugates r (v * p * v⁻¹) := by
  induction hp with
  | one => rw [mul_one, mul_inv]; exact one
  | @pos p w _ ih =>
    have e : v * (p * (w * r * w⁻¹)) * v⁻¹ = (v * p * v⁻¹) * ((v * w) * r * (v * w)⁻¹) := by group
    rw [e]; exact pos _ ih
  | @neg p w _ ih =>
    have e : v * (p * (w * r⁻¹ * w⁻¹)) * v⁻¹ = (v * p * v⁻¹) * ((v * w) * r⁻¹ * (v * w)⁻¹) := by group
    rw [e]; exact neg _ ih
end Conjugates

/-- The normal closure of the entries of a tuple. -/
inductive Closure (t : ι → G) : G → Prop
  | entry (i) : Closure t (t i)
  | one : Closure t 1
  | mul {a b} : Closure t a → Closure t b → Closure t (a * b)
  | inv {a} : Closure t a → Closure t a⁻¹
  | conj {a} (w) : Closure t a → Closure t (w * a * w⁻¹)

/-- These products are exactly the normal closure of `r`. -/
theorem closure_one (r g : G) : Closure (fun _ : Unit => r) g ↔ Conjugates r g := by
  constructor
  · intro h
    induction h with
    | entry => have k := Conjugates.self (r := r) 1; rwa [one_mul, inv_one, mul_one] at k
    | one => exact .one
    | mul _ _ a b => exact a.mul b
    | inv _ a => exact a.inv
    | conj w _ a => exact a.conj w
  · intro h
    induction h with
    | one => exact .one
    | pos w _ ih => exact .mul ih (.conj w (.entry ()))
    | neg w _ ih => exact .mul ih (.conj w (.inv (.entry ())))

namespace Reach
/-- Attach one conjugate of entry `j` to entry `i` and restore entry `j`. -/
theorem attach (t : ι → G) {i j : ι} (h : i ≠ j) (w : G) :
    Reach t (put t i (t i * (w * t j * w⁻¹))) := by
  refine ((conj t j w).chain ((append _ h).chain (conj _ j w⁻¹))).to ?_
  funext k
  by_cases hi : k = i
  · subst hi; simp [put, h]
  · by_cases hj : k = j
    · subst hj; simp only [put, ite_true, ite_eq_right hi]; group
    · simp [put, hi, hj]

theorem attachInv (t : ι → G) {i j : ι} (h : i ≠ j) (w : G) :
    Reach t (put t i (t i * (w * (t j)⁻¹ * w⁻¹))) := by
  refine ((invert t j).chain ((attach _ h w).chain (invert _ j))).to ?_
  funext k
  by_cases hi : k = i
  · subst hi; simp [put, h]
  · by_cases hj : k = j
    · subst hj; simp [put, hi, inv_inv]
    · simp [put, hi, hj]

/-- The peeling step with both signs: any product of conjugates of the donor can be
attached, and therefore also removed. -/
theorem attachAll (t : ι → G) {i j : ι} (h : i ≠ j) {p : G} (hp : Conjugates (t j) p) :
    Reach t (put t i (t i * p)) := by
  induction hp with
  | one => exact (stay t).to (by rw [mul_one, put_self])
  | pos w _ ih =>
    refine (ih.chain (attach _ h w)).to ?_
    rw [put_put, put_same, put_other _ _ (Ne.symm h), assoc]
  | neg w _ ih =>
    refine (ih.chain (attachInv _ h w)).to ?_
    rw [put_put, put_same, put_other _ _ (Ne.symm h), assoc]
end Reach

/-- The presented group is trivial when the relators generate everything. -/
def Trivial (t : ι → G) : Prop := ∀ g, Closure t g

omit [DecidableEq ι] in
theorem Closure.mono {t u : ι → G} (h : ∀ i, Closure u (t i)) {g : G} (hg : Closure t g) :
    Closure u g := by
  induction hg with
  | entry i => exact h i
  | one => exact .one
  | mul _ _ a b => exact .mul a b
  | inv _ a => exact .inv a
  | conj w _ a => exact .conj w a

theorem closure_forward {t u : ι → G} (h : Reach t u) : ∀ i, Closure t (u i) := by
  induction h with
  | stay t => exact Closure.entry
  | invert t i => intro k; unfold put; split; exact (Closure.entry i).inv; exact .entry k
  | @append t i j h => intro k; unfold put; split; exact .mul (.entry i) (.entry j); exact .entry k
  | conj t i w => intro k; unfold put; split; exact .conj w (.entry i); exact .entry k
  | chain _ _ a b => intro i; exact Closure.mono a (b i)

/-- The moves keep the normal closure, hence also the presented group. -/
theorem closure_invariant {t u : ι → G} (h : Reach t u) (g : G) : Closure t g ↔ Closure u g :=
  ⟨Closure.mono (closure_forward h.symm), Closure.mono (closure_forward h)⟩

omit [DecidableEq ι] in
theorem Closure.map {H κ : Type} [Grp H] (f : Hom G H) {t : ι → G} {u : κ → H}
    (h : ∀ i, Closure u (f.map (t i))) {g : G} (hg : Closure t g) : Closure u (f.map g) := by
  induction hg with
  | entry i => exact h i
  | one => rw [f.one]; exact .one
  | mul _ _ a b => rw [f.mul]; exact .mul a b
  | inv _ a => rw [f.inv]; exact .inv a
  | conj w _ a => rw [f.mul, f.mul, f.inv]; exact .conj _ a
end Moves

/-- A map that erases every relator erases the whole normal closure. -/
theorem Closure.erased {ι G H : Type} [Grp G] [Grp H] (f : Hom G H) {t : ι → G}
    (h : ∀ i, f.map (t i) = 1) {g : G} (hg : Closure t g) : f.map g = 1 := by
  induction hg with
  | entry i => exact h i
  | one => exact f.one
  | mul _ _ a b => rw [f.mul, a, b, one_mul]
  | inv _ a => rw [f.inv, a, inv_one]
  | conj w _ a => rw [f.mul, f.mul, a, f.inv, mul_one, mul_inv]

/-! ### What the exponent counts forget -/
section Counts

instance : Grp (Int × Int) where
  mul a b := (a.1 + b.1, a.2 + b.2)
  one := (0, 0)
  inv a := (-a.1, -a.2)
  assoc _ _ _ := Prod.ext (Int.add_assoc ..) (Int.add_assoc ..)
  one_mul _ := Prod.ext (Int.zero_add _) (Int.zero_add _)
  mul_one _ := Prod.ext (Int.add_zero _) (Int.add_zero _)
  inv_mul _ := Prod.ext (Int.add_left_neg _) (Int.add_left_neg _)
  mul_inv _ := Prod.ext (Int.add_right_neg _) (Int.add_right_neg _)

/-- Signed counts of x (`false`) and y (`true`). -/
def counts : Hom (Free Bool) (Int × Int) := Free.lift fun b => if b then (0, 1) else (1, 0)

/-- The counts of xy and yx agree. -/
theorem counts_forget_order : counts.map (Free.of false * Free.of true) =
    counts.map (Free.of true * Free.of false) := by decide

theorem unit_cases {u v : Int} (h : u * v = 1) : u = 1 ∨ u = -1 := by
  have k := congrArg Int.natAbs h
  rw [Int.natAbs_mul] at k
  have e : u.natAbs = 1 := Nat.eq_one_of_mul_eq_one_right k
  omega

/-- Integer rows that reach both unit vectors have determinant 1 or -1. -/
theorem determinant (a b c d p q r s : Int)
    (h1 : p*a + q*c = 1) (h2 : p*b + q*d = 0) (h3 : r*a + s*c = 0) (h4 : r*b + s*d = 1) :
    a*d - b*c = 1 ∨ a*d - b*c = -1 := by
  have h : (a*d - b*c) * (p*s - q*r) = 1 := by grind
  exact unit_cases h

/-- Permutations of five places. -/
structure Perm5 where
  to : Fin 5 → Fin 5
  back : Fin 5 → Fin 5
  left : ∀ i, back (to i) = i
  right : ∀ i, to (back i) = i

theorem Perm5.ext {a b : Perm5} (h : ∀ i, a.to i = b.to i) : a = b := by
  have h1 : a.to = b.to := funext h
  have h2 : a.back = b.back := by
    funext i
    have k := a.left (b.back i)
    rw [h, b.right] at k
    exact k
  cases a; cases b; cases h1; cases h2; rfl

instance : Grp Perm5 where
  mul a b := ⟨fun i => a.to (b.to i), fun i => b.back (a.back i),
    fun i => by rw [a.left, b.left], fun i => by rw [b.right, a.right]⟩
  one := ⟨id, id, fun _ => rfl, fun _ => rfl⟩
  inv a := ⟨a.back, a.to, a.right, a.left⟩
  assoc _ _ _ := rfl
  one_mul _ := rfl
  mul_one _ := rfl
  inv_mul a := Perm5.ext a.left
  mul_inv a := Perm5.ext a.right

/-- (12)(34), written with places 0 to 4. -/
def px : Perm5 := ⟨fun i => [1, 0, 3, 2, 4][i], fun i => [1, 0, 3, 2, 4][i], by decide, by decide⟩
/-- (135), which sends 1 to 3, 3 to 5 and 5 to 1. -/
def py : Perm5 := ⟨fun i => [2, 1, 4, 3, 0][i], fun i => [4, 1, 0, 3, 2][i], by decide, by decide⟩

def threeRelators : Fin 3 → Free Bool :=
  let x := Free.of false
  let y := Free.of true
  fun i => match i with
    | 0 => x * x
    | 1 => y * y * y
    | 2 => (x*y) * (x*y) * (x*y) * (x*y) * (x*y)

/-- The counts of the three relators are (2,0), (0,3) and (5,5). They generate all of ℤ². -/
theorem rows_generate : (∀ i, counts.map (threeRelators i) = [(2,0), (0,3), (5,5)][i]) ∧
    ∀ m n : Int, ∃ p q r : Int, p*2 + r*5 = m ∧ q*3 + r*5 = n := by
  refine ⟨by decide, fun m n => ?_⟩
  refine ⟨-7*m + 10*n, 7*n - 5*m, 3*m - 4*n, ?_, ?_⟩ <;> omega

/-- The permutations satisfy all three relations and x does not act as the identity.
So the presented group is not trivial, although the counts cannot tell. -/
theorem counts_are_not_enough : ¬ Trivial threeRelators := by
  intro h
  let f : Hom (Free Bool) Perm5 := Free.lift fun b => if b then py else px
  have all : ∀ i, f.map (threeRelators i) = 1 := by
    intro i
    apply Perm5.ext
    revert i
    decide
  have bad := congrArg (fun p => p.to 0) (Closure.erased f all (h (Free.of false)))
  revert bad
  decide
end Counts

/-! ### Removing one generator -/
section Pivot
variable {α : Type}

/-- Words in the old letters, read as words with one more letter available. -/
def incl : Hom (Free α) (Free (Option α)) := Free.lift fun a => Free.of (some a)

/-- The extra generator. -/
def fresh : Free (Option α) := Free.of none

/-- Substitute `w⁻¹` for the extra generator. -/
def collapse (w : Free α) : Hom (Free (Option α)) (Free α) :=
  Free.lift fun a => match a with
    | none => w⁻¹
    | some a => Free.of a

theorem collapse_fresh (w : Free α) : (collapse w).map fresh = w⁻¹ := Free.lift_of _ _

theorem collapse_incl (w g : Free α) : (collapse w).map (incl.map g) = g := by
  have h := Free.hom_ext (α := α)
    ⟨fun g => (collapse w).map (incl.map g), fun a b => by rw [incl.mul, (collapse w).mul]⟩
    ⟨fun g => g, fun _ _ => rfl⟩
    (fun a => by
      change (collapse w).map (incl.map (Free.of a)) = Free.of a
      unfold incl; rw [Free.lift_of]; exact Free.lift_of _ _)
  exact h g

/-- Every word differs from its substituted form by conjugates of the pivot relator. -/
theorem substitute (w : Free α) (s : Free (Option α)) :
    Conjugates (fresh * incl.map w) ((incl.map ((collapse w).map s))⁻¹ * s) := by
  let c : Hom (Free (Option α)) (Free (Option α)) :=
    ⟨fun s => incl.map ((collapse w).map s), fun a b => by rw [(collapse w).mul, incl.mul]⟩
  change Conjugates _ ((c.map s)⁻¹ * s)
  refine Free.induct (P := fun s => Conjugates _ ((c.map s)⁻¹ * s)) ?_ ?_ ?_ ?_ s
  · rw [c.one, inv_mul]; exact .one
  · intro a
    cases a with
    | none =>
      have e : c.map (Free.of none) = (incl.map w)⁻¹ := by
        change incl.map ((collapse w).map fresh) = _
        rw [collapse_fresh, incl.inv]
      rw [e]
      have k := Conjugates.self (r := fresh * incl.map w) (incl.map w)
      have e' : incl.map w * (fresh * incl.map w) * (incl.map w)⁻¹ =
          (incl.map w)⁻¹⁻¹ * Free.of none := by
        change _ = (incl.map w)⁻¹⁻¹ * fresh
        group
      rw [← e']; exact k
    | some a =>
      have e : c.map (Free.of (some a)) = Free.of (some a) := by
        change incl.map ((collapse w).map (Free.of (some a))) = _
        have h : (collapse w).map (Free.of (some a)) = Free.of a := Free.lift_of _ _
        rw [h]; exact Free.lift_of _ _
      rw [e, inv_mul]; exact .one
  · intro a b ha hb
    have e : (c.map (a * b))⁻¹ * (a * b) =
        ((c.map b)⁻¹ * ((c.map a)⁻¹ * a) * (c.map b)⁻¹⁻¹) * ((c.map b)⁻¹ * b) := by
      rw [c.mul]; group
    rw [e]; exact (ha.conj _).mul hb
  · intro a ha
    have e : (c.map a⁻¹)⁻¹ * a⁻¹ = (c.map a * ((c.map a)⁻¹ * a) * (c.map a)⁻¹)⁻¹ := by
      rw [c.inv]; group
    rw [e]; exact (ha.conj _).inv

/-- The kernel argument: a word is erased by the substitution exactly when it is a
product of conjugates of the pivot relator and its inverse. -/
theorem kernel (w : Free α) (s : Free (Option α)) :
    (collapse w).map s = 1 ↔ Conjugates (fresh * incl.map w) s := by
  constructor
  · intro h
    have k := substitute w s
    rw [h, incl.one, inv_one, one_mul] at k
    exact k
  · intro h
    have r : (collapse w).map (fresh * incl.map w) = 1 := by
      rw [(collapse w).mul, collapse_fresh, collapse_incl, inv_mul]
    induction h with
    | one => exact (collapse w).one
    | pos v _ ih => rw [(collapse w).mul, ih, (collapse w).mul, (collapse w).mul, r, (collapse w).inv]; group
    | neg v _ ih =>
      rw [(collapse w).mul, ih, (collapse w).mul, (collapse w).mul, (collapse w).inv, r, (collapse w).inv]
      group

/-- The generators themselves, as a tuple. -/
def gens (α : Type) : α → Free α := Free.of

/-- A tuple with first entry `r` and the other entries taken from `t`. -/
def extend (r : Free (Option α)) (t : α → Free α) : Option α → Free (Option α)
  | none => r
  | some a => incl.map (t a)

variable [DecidableEq α]

/-- Moves on the smaller tuple can be performed while `r` is held fixed. -/
theorem reach_extend (r : Free (Option α)) {t u : α → Free α} (h : Reach t u) :
    Reach (extend r t) (extend r u) := by
  have step : ∀ (t : α → Free α) (i : α) (g : Free α),
      put (extend r t) (some i) (incl.map g) = extend r (put t i g) := by
    intro t i g
    funext k
    cases k with
    | none => simp [put, extend]
    | some k => by_cases e : k = i <;> simp [put, extend, e]
  induction h with
  | stay => exact .stay _
  | invert t i => exact (Reach.invert _ (some i)).to (by rw [← step, incl.inv]; rfl)
  | @append t i j h =>
    exact (Reach.append _ (i := some i) (j := some j) (by simpa using h)).to
      (by rw [← step, incl.mul]; rfl)
  | conj t i w =>
    exact (Reach.conj _ (some i) (incl.map w)).to (by rw [← step, incl.mul, incl.mul, incl.inv]; rfl)
  | chain _ _ a b => exact a.chain b

/-- Once the other generators are restored, any word in them can be attached to the first entry. -/
theorem attach_word (g : Free α) (r : Free (Option α)) :
    Reach (extend r (gens α)) (extend (r * incl.map g) (gens α)) := by
  have hput : ∀ r r' : Free (Option α),
      put (extend r (gens α)) none r' = extend r' (gens α) := by
    intro r r'; funext k; cases k <;> simp [put, extend]
  revert r
  refine Free.induct (P := fun g => ∀ r, Reach (extend r (gens α))
    (extend (r * incl.map g) (gens α))) ?_ ?_ ?_ ?_ g
  · intro r; rw [incl.one, mul_one]; exact .stay _
  · intro a r
    exact (Reach.append _ (i := none) (j := some a) (by simp)).to (hput _ _)
  · intro a b ha hb r
    rw [incl.mul, ← assoc]; exact (ha r).chain (hb _)
  · intro a ha r
    have k := (ha (r * incl.map a⁻¹)).symm
    have e : r * incl.map a⁻¹ * incl.map a = r := by rw [incl.inv]; group
    rw [e] at k; exact k

/-- Peel several entries, one after another, with the first entry as donor. -/
theorem peel_list (T U : Option α → Free (Option α))
    (h : ∀ a, Conjugates (T none) ((T (some a))⁻¹ * U (some a))) :
    ∀ l : List α, Reach T (fun k => match k with
      | none => T none
      | some a => if a ∈ l then U (some a) else T (some a)) := by
  intro l
  induction l with
  | nil => exact (Reach.stay T).to (by funext k; cases k <;> simp)
  | cons b l ih =>
    refine ih.chain ?_
    by_cases hb : b ∈ l
    · refine (Reach.stay _).to ?_
      funext k
      cases k with
      | none => rfl
      | some a => by_cases e : a = b <;> simp [e, hb]
    · let S : Option α → Free (Option α) := fun k => match k with
        | none => T none
        | some a => if a ∈ l then U (some a) else T (some a)
      have e : S (some b) = T (some b) := by simp [S, hb]
      refine (Reach.attachAll S (i := some b) (j := none) (by simp) (h b)).to ?_
      rw [e]
      funext k
      cases k with
      | none => simp [put, S]
      | some a =>
        by_cases e : a = b
        · subst e; simp [put, mul_inv_left]
        · simp [put, e, S]

/-- One relator contains the fresh letter once. Its other letters are old ones. -/
def IsPivot (r : Free (Option α)) : Prop :=
  ∃ u v : Free α, r = incl.map u * fresh * incl.map v ∨ r = incl.map u * fresh⁻¹ * incl.map v

/-- **Reducing the rank.** Let the first relator be `x w` with `w` in the other generators.
If the substituted smaller tuple can be reduced to the other generators, then the original
tuple can be reduced to all generators, without stabilization. `l` lists the old generators. -/
theorem reduce_rank (l : List α) (hl : ∀ a, a ∈ l) (w : Free α) (T : Option α → Free (Option α))
    (first : T none = fresh * incl.map w)
    (small : Reach (fun a => (collapse w).map (T (some a))) (gens α)) :
    Reach T (gens (Option α)) := by
  let t : α → Free α := fun a => (collapse w).map (T (some a))
  have h1 : Reach T (extend (T none) t) := by
    refine (peel_list T (extend (T none) t) (fun a => ?_) l).to ?_
    · have k := (substitute w (T (some a))).inv
      rw [first]
      have e : ((incl.map ((collapse w).map (T (some a))))⁻¹ * T (some a))⁻¹ =
          (T (some a))⁻¹ * incl.map ((collapse w).map (T (some a))) := by group
      rw [e] at k; exact k
    · funext k; cases k with
      | none => rfl
      | some a => simp [hl a]
  have h2 := reach_extend (T none) small
  have h3 := attach_word w⁻¹ (T none)
  refine h1.chain (h2.chain (h3.to ?_))
  funext k
  cases k with
  | none =>
    change T none * incl.map w⁻¹ = fresh
    rw [first, incl.inv]; group
  | some a => exact Free.lift_of _ _

/-- Inversion and one conjugation put any pivot into the form `x w`. -/
theorem normalize (T : Option α → Free (Option α)) (h : IsPivot (T none)) :
    ∃ w : Free α, Reach T (put T none (fresh * incl.map w)) := by
  obtain ⟨u, v, h | h⟩ := h
  · refine ⟨v * u, (Reach.conj T none (incl.map u)⁻¹).to ?_⟩
    congr 1
    rw [h, incl.mul]; group
  · refine ⟨u⁻¹ * v⁻¹, ((Reach.invert T none).chain (Reach.conj _ none (incl.map v))).to ?_⟩
    rw [put_put, put_same]
    congr 1
    rw [h, incl.mul, incl.inv, incl.inv]; group
end Pivot

/-! ### Rank two -/
section RankTwo

/-- The integers under addition. -/
structure Count where
  n : Int

instance : Grp Count where
  mul a b := ⟨a.n + b.n⟩
  one := ⟨0⟩
  inv a := ⟨-a.n⟩
  assoc _ _ _ := congrArg Count.mk (Int.add_assoc ..)
  one_mul _ := congrArg Count.mk (Int.zero_add _)
  mul_one _ := congrArg Count.mk (Int.add_zero _)
  inv_mul _ := congrArg Count.mk (Int.add_left_neg _)
  mul_inv _ := congrArg Count.mk (Int.add_right_neg _)

def exponent : Hom (Free Unit) Count := Free.lift fun _ => ⟨1⟩

/-- The k-th power of the single generator. -/
def power : Int → Free Unit
  | .ofNat n => Free.word (List.replicate n ((), true))
  | .negSucc n => Free.word (List.replicate (n + 1) ((), false))

theorem power_up (k : Int) : Free.of () * power k = power (k + 1) := by
  cases k with
  | ofNat n => rfl
  | negSucc n =>
    have h := Free.cancel [] (List.replicate n ((), false)) () true
    cases n with
    | zero => exact h
    | succ n => exact h

theorem power_down (k : Int) : (Free.of ())⁻¹ * power k = power (k - 1) := by
  have h := power_up (k - 1)
  rw [Int.sub_add_cancel] at h
  rw [← h, inv_mul_left]

/-- With one generator, a word is determined by its exponent. -/
theorem one_generator (g : Free Unit) : g = power (exponent.map g).n := by
  induction g using Quot.ind with | mk w =>
  induction w with
  | nil => rfl
  | cons l w ih =>
    obtain ⟨⟨⟩, b⟩ := l
    have e : (exponent.map (Free.word (((), b) :: w))).n =
        (if b then 1 else -1) + (exponent.map (Free.word w)).n := by cases b <;> rfl
    have s : Free.word (((), b) :: w) = Free.word [((), b)] * Free.word w := rfl
    change Free.word _ = power (exponent.map (Free.word (((), b) :: w))).n
    change Free.word w = power (exponent.map (Free.word w)).n at ih
    rw [e, s, Free.letter]
    cases b with
    | true =>
      have k := power_up (exponent.map (Free.word w)).n
      rw [← ih] at k
      simpa [Int.add_comm] using k
    | false =>
      have k := power_down (exponent.map (Free.word w)).n
      rw [← ih] at k
      have c : (-1 : Int) + (exponent.map (Free.word w)).n =
        (exponent.map (Free.word w)).n - 1 := by omega
      simpa [c] using k

/-- A cyclic presentation ⟨y | yᵈ⟩ is trivial precisely when d is 1 or -1. -/
theorem cyclic_trivial (t : Unit → Free Unit) :
    Trivial t ↔ (exponent.map (t ())).n = 1 ∨ (exponent.map (t ())).n = -1 := by
  constructor
  · intro h
    have divides : ∀ g, Closure t g → ∃ m, (exponent.map g).n = (exponent.map (t ())).n * m := by
      intro g hg
      induction hg with
      | entry => exact ⟨1, (Int.mul_one _).symm⟩
      | one => exact ⟨0, by rw [exponent.one, Int.mul_zero]; rfl⟩
      | @mul a b _ _ ha hb =>
        obtain ⟨m, hm⟩ := ha
        obtain ⟨n, hn⟩ := hb
        refine ⟨m + n, ?_⟩
        rw [exponent.mul, Int.mul_add, ← hm, ← hn]; rfl
      | @inv a _ ha =>
        obtain ⟨m, hm⟩ := ha
        refine ⟨-m, ?_⟩
        rw [exponent.inv, Int.mul_neg, ← hm]; rfl
      | @conj a w _ ha =>
        obtain ⟨m, hm⟩ := ha
        refine ⟨m, ?_⟩
        rw [exponent.mul, exponent.mul, exponent.inv, ← hm]
        change (exponent.map w).n + (exponent.map a).n + -(exponent.map w).n = _
        omega
    obtain ⟨m, hm⟩ := divides _ (h (Free.of ()))
    exact unit_cases (v := m) hm.symm
  · intro h
    have y : Closure t (Free.of ()) := by
      rcases h with h | h
      · have e := one_generator (t ())
        rw [h] at e
        have e' : t () = Free.of () := e
        exact e' ▸ Closure.entry ()
      · have e := one_generator (t ())
        rw [h] at e
        have e' : t () = (Free.of ())⁻¹ := e
        have c := (Closure.entry (t := t) ()).inv
        rw [e', inv_inv] at c
        exact c
    exact Free.induct .one (fun _ => y) (fun _ _ => .mul) (fun _ => .inv)

/-- **The rank two theorem.** Name the generators x (`none`) and y (`some ()`). Suppose the
first relator contains x or its inverse once and otherwise only powers of y, and suppose the
two relators present the trivial group. Then the moves turn the pair into (x, y). -/
theorem rank_two (T : Option Unit → Free (Option Unit)) (pivot : IsPivot (T none))
    (trivial : Trivial T) : Reach T (gens (Option Unit)) := by
  obtain ⟨w, hw⟩ := normalize T pivot
  let U := put T none (fresh * incl.map w)
  have u0 : U none = fresh * incl.map w := put_same _ _ _
  refine hw.chain (reduce_rank (T := U) [()] (by simp) w u0 ?_)
  let t : Unit → Free Unit := fun a => (collapse w).map (U (some a))
  have small : Trivial t := by
    intro g
    have h := (closure_invariant hw (incl.map g)).mp (trivial _)
    have k := h.map (u := t) (collapse w) (fun i => by
      cases i with
      | none =>
        change Closure t ((collapse w).map (U none))
        rw [u0, (collapse w).mul, collapse_fresh, collapse_incl, inv_mul]; exact .one
      | some a => exact .entry a)
    rwa [collapse_incl] at k
  rcases (cyclic_trivial t).mp small with h | h
  · refine (Reach.stay t).to ?_
    funext a
    have e := one_generator (t ())
    rw [h] at e
    exact e
  · refine (Reach.invert t ()).to ?_
    funext a
    have e := one_generator (t ())
    rw [h] at e
    rw [show a = () from rfl, put_same, e]
    exact inv_inv (Free.of ())

/-- Conversely, a pair that reaches the generators presents the trivial group. -/
theorem trivial_of_reach {α : Type} [DecidableEq α] {T : α → Free α} (h : Reach T (gens α)) :
    Trivial T := by
  intro g
  refine (closure_invariant h g).mpr ?_
  exact Free.induct .one (fun a => .entry a) (fun _ _ => .mul) (fun _ => .inv) g
end RankTwo

/-! ### Repeating the reduction -/

/-- `n` generators, the newest one first. -/
def Gen : Nat → Type
  | 0 => Empty
  | n + 1 => Option (Gen n)

def Gen.dec : (n : Nat) → DecidableEq (Gen n)
  | 0 => fun a => nomatch a
  | n + 1 => fun a b => @Option.instDecidableEq _ (Gen.dec n) a b
instance (n : Nat) : DecidableEq (Gen n) := Gen.dec n

def Gen.all : (n : Nat) → List (Gen n)
  | 0 => []
  | n + 1 => none :: (Gen.all n).map some

theorem Gen.mem_all : ∀ (n : Nat) (a : Gen n), a ∈ Gen.all n
  | 0, a => nomatch a
  | _ + 1, none => List.mem_cons_self
  | n + 1, some a => List.mem_cons_of_mem _ (List.mem_map_of_mem (Gen.mem_all n a))

/-- A fresh pivot is visible at every stage, possibly after moves that expose it. -/
inductive Visible : (n : Nat) → (Gen n → Free (Gen n)) → Prop
  | done (T) : Visible 0 T
  | step {n} (T U : Gen (n + 1) → Free (Gen (n + 1))) (w : Free (Gen n))
      (expose : Reach T U) (pivot : U none = fresh * incl.map w)
      (rest : Visible n fun a => (collapse w).map (U (some a))) : Visible (n + 1) T

/-- If that happens, the procedure reaches the generators. The number of generators left
decreases at every stage, so it stops. -/
theorem visible_reaches {n : Nat} {T : Gen n → Free (Gen n)} (h : Visible n T) :
    Reach T (gens (Gen n)) := by
  induction h with
  | done T => exact (Reach.stay T).to (by funext a; exact nomatch a)
  | @step n T U w expose pivot _ ih =>
    exact expose.chain (reduce_rank (α := Gen n) (Gen.all n) (Gen.mem_all n) w U pivot ih)

/-- The worked example (xyz, xz, z). -/
theorem worked_example :
    let x : Free (Gen 3) := Free.of none
    let y : Free (Gen 3) := Free.of (some none)
    let z : Free (Gen 3) := Free.of (some (some none))
    Reach (fun i : Gen 3 => match i with
      | none => x * y * z
      | some none => x * z
      | some (some none) => z) (gens (Gen 3)) := by
  intro x y z
  let T : Gen 3 → Free (Gen 3) := fun i => match i with
    | none => x * y * z
    | some none => x * z
    | some (some none) => z
  let y' : Free (Gen 2) := Free.of none
  let z' : Free (Gen 2) := Free.of (some none)
  refine reduce_rank (α := Gen 2) (Gen.all 2) (Gen.mem_all 2) (y' * z') T rfl ?_
  let S : Gen 2 → Free (Gen 2) := fun i => match i with
    | none => z'⁻¹ * y'⁻¹ * z'
    | some none => z'
  have e : (fun a => (collapse (y' * z')).map (T (some a))) = S := by
    funext a
    match a with
    | none => rfl
    | some none => rfl
  refine (Reach.stay _).to e |>.chain ?_
  refine ((Reach.invert S none).chain (Reach.conj _ none z')).to ?_
  funext a
  match a with
  | none =>
    change z' * (z'⁻¹ * y'⁻¹ * z')⁻¹ * z'⁻¹ = y'
    group
  | some none => rfl

/-- The expression traced in the lesson: with donor xy², the second word
y(xrx⁻¹)(y⁻¹ry) is peeled back to y, and the pair then becomes (x, y). -/
theorem traced_example :
    let x : Free (Option Unit) := Free.of none
    let y : Free (Option Unit) := Free.of (some ())
    let r := x * y * y
    Reach (fun i => match i with
      | none => r
      | some () => y * (x * r * x⁻¹) * (y⁻¹ * r * y)) (gens (Option Unit)) := by
  intro x y r
  let T : Option Unit → Free (Option Unit) := fun i => match i with
    | none => r
    | some () => y * (x * r * x⁻¹) * (y⁻¹ * r * y)
  refine reduce_rank [()] (by simp) (Free.of () * Free.of ()) T rfl ?_
  refine (Reach.stay _).to ?_
  funext a
  have h : (collapse (Free.of () * Free.of ())).map r = 1 :=
    (kernel _ _).mpr (by
      have k := Conjugates.self (r := fresh * incl.map (Free.of () * Free.of ())) 1
      rw [one_mul, inv_one, mul_one] at k
      exact k)
  change (collapse (Free.of () * Free.of ())).map (y * (x * r * x⁻¹) * (y⁻¹ * r * y)) = Free.of ()
  have hy : (collapse (Free.of () * Free.of ())).map y = Free.of () := Free.lift_of _ _
  simp only [Hom.mul, Hom.inv, h, hy]
  group

/-! ## Part 5. A classical test case

The presentation ⟨x, y | x² = y³, xyx = yxy⟩ of the trivial group is the second in the Akbulut–Kirby
series. Its reduction to the generators is classical. The nineteen moves below were found by a
breadth-first search that keeps the total length of the two relators at most thirteen. -/

/-- A pair of relators. -/
def pair {G : Type} (a b : G) : Bool → G := fun i => if i then b else a
theorem put_first {G : Type} (a b c : G) : put (pair a b) false c = pair c b := by
  funext i; cases i <;> rfl
theorem put_second {G : Type} (a b c : G) : put (pair a b) true c = pair a c := by
  funext i; cases i <;> rfl
section Steps
variable {G : Type} [Grp G] {a b c : G}
theorem turnA (w : G) (h : w * a * w⁻¹ = c) : Reach (pair a b) (pair c b) :=
  (Reach.conj _ false w).to ((put_first a b _).trans (congrArg (pair · b) h))
theorem turnB (w : G) (h : w * b * w⁻¹ = c) : Reach (pair a b) (pair a c) :=
  (Reach.conj _ true w).to ((put_second a b _).trans (congrArg (pair a) h))
theorem joinA (h : a * b = c) : Reach (pair a b) (pair c b) :=
  (Reach.append _ (i := false) (j := true) (by decide)).to ((put_first a b _).trans (congrArg (pair · b) h))
theorem joinB (h : b * a = c) : Reach (pair a b) (pair a c) :=
  (Reach.append _ (i := true) (j := false) (by decide)).to ((put_second a b _).trans (congrArg (pair a) h))
theorem dropB (h : b * a⁻¹ = c) : Reach (pair a b) (pair a c) :=
  (Reach.appendInv _ (i := true) (j := false) (by decide)).to ((put_second a b _).trans (congrArg (pair a) h))
end Steps

theorem akbulut_kirby_two :
    let x : Free Bool := Free.of false
    let y : Free Bool := Free.of true
    Reach (pair (x * x * y⁻¹ * y⁻¹ * y⁻¹) (x * y * x * y⁻¹ * x⁻¹ * y⁻¹)) (pair x y) := by
  intro x y
  refine (turnA (x⁻¹) (c := x * y⁻¹ * y⁻¹ * y⁻¹ * x) (by group)).chain ?_
  refine (turnA (x⁻¹) (c := y⁻¹ * y⁻¹ * y⁻¹ * x * x) (by group)).chain ?_
  refine (turnB (x⁻¹) (c := y * x * y⁻¹ * x⁻¹ * y⁻¹ * x) (by group)).chain ?_
  refine (turnB (x⁻¹) (c := x⁻¹ * y * x * y⁻¹ * x⁻¹ * y⁻¹ * x * x) (by group)).chain ?_
  refine (dropB (c := x⁻¹ * y * x * y⁻¹ * x⁻¹ * y * y) (by group)).chain ?_
  refine (turnA (y) (c := y⁻¹ * y⁻¹ * x * x * y⁻¹) (by group)).chain ?_
  refine (joinB (c := x⁻¹ * y * x * y⁻¹ * x * y⁻¹) (by group)).chain ?_
  refine (turnA (y⁻¹) (c := y⁻¹ * y⁻¹ * y⁻¹ * x * x) (by group)).chain ?_
  refine (turnA (x) (c := x * y⁻¹ * y⁻¹ * y⁻¹ * x) (by group)).chain ?_
  refine (joinA (c := x * y⁻¹ * y⁻¹ * x * y⁻¹ * x * y⁻¹) (by group)).chain ?_
  refine (turnA (x⁻¹) (c := y⁻¹ * y⁻¹ * x * y⁻¹ * x * y⁻¹ * x) (by group)).chain ?_
  refine (turnA (y) (c := y⁻¹ * x * y⁻¹ * x * y⁻¹ * x * y⁻¹) (by group)).chain ?_
  refine (dropB (c := x⁻¹ * y * y * x⁻¹ * y) (by group)).chain ?_
  refine (turnB (x) (c := y * y * x⁻¹ * y * x⁻¹) (by group)).chain ?_
  refine (turnA (y) (c := x * y⁻¹ * x * y⁻¹ * x * y⁻¹ * y⁻¹) (by group)).chain ?_
  refine (joinA (c := x * y⁻¹) (by group)).chain ?_
  refine (joinB (c := y * y * x⁻¹) (by group)).chain ?_
  refine (joinB (c := y) (by group)).chain ?_
  refine (joinA (c := x) (by group)).chain ?_
  exact Reach.stay _
#print axioms akbulut_kirby_two
#print axioms rank_two
#print axioms reduce_rank
#print axioms kernel
#print axioms visible_reaches
#print axioms counts_are_not_enough
end AndrewsCurtis
