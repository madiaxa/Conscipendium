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

theorem undo (w x : G) : conjugate g (g.inv w) (conjugate g w x) = x := by
  unfold conjugate
  rw [g.involution, ← g.assoc (g.inv w) (g.mul w x) (g.inv w),
      ← g.assoc (g.inv w) w x, g.leftInv, g.leftOne,
      g.assoc, g.leftInv, g.rightOne]

theorem appendConjugate (a b w : G) :
    Path g (a, b) (a, g.mul b (conjugate g w a)) := by
  have restore := Path.change g (conjugate g w a) (g.mul b (conjugate g w a)) (g.inv w)
  rw [undo] at restore
  exact Path.chain (Path.change g a b w)
    (Path.chain (Path.append g (conjugate g w a) b) restore)

-- Invert the donor by swapping twice. The target stays fixed.
theorem invertFirst (a b : G) : Path g (a, b) (g.inv a, b) :=
  Path.chain (Path.swap g a b)
    (Path.chain (Path.invert g b a) (Path.swap g b (g.inv a)))

theorem peel (a b w : G) :
    Path g (a, g.mul b (conjugate g w a)) (a, b) := by
  have invConj : conjugate g w (g.inv a) = g.inv (conjugate g w a) := by
    unfold conjugate
    rw [g.invMul, g.invMul, g.involution, g.assoc]
  have middle := appendConjugate g (g.inv a) (g.mul b (conjugate g w a)) w
  rw [invConj, g.assoc b, g.rightInv, g.rightOne] at middle
  have restore := invertFirst g (g.inv a) b
  rw [g.involution] at restore
  exact Path.chain (invertFirst g a _) (Path.chain middle restore)

def decorate (a b : G) : List G → G
  | [] => b
  | w :: ws => g.mul (decorate a b ws) (conjugate g w a)

theorem eraseSuffix (a b : G) (ws : List G) :
    Path g (a, decorate g a b ws) (a, b) := by
  induction ws with
  | nil => exact Path.stay g _
  | cons w ws ih => exact Path.chain (peel g a (decorate g a b ws) w) ih

theorem triangular (x y : G) (us vs : List G) :
    let r := decorate g y x us
    Path g (r, decorate g r y vs) (x, y) := by
  let r := decorate g y x us
  exact Path.chain (eraseSuffix g r y vs)
    (Path.chain (Path.swap g r y)
      (Path.chain (eraseSuffix g y x us) (Path.swap g y x)))

end RelatorPeeling
