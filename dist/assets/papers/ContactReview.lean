import Std

/- tiling-review.pdf §3. Integer units with a common scale. L,R are
   the extreme shears j*l,j*r and X,Y the projected target interval.
   Closed inequalities matter even when the intersection is one point.
   Irrational endpoint comparisons in check_extensions.py are separate. -/
namespace ContactReview

theorem contact_iff (a width L R X Y : Int)
    (hw : 0 ≤ width) (hs : L ≤ R) (ht : X ≤ Y) :
    (∃ u v : Int, a ≤ u ∧ u ≤ a+width ∧ L ≤ v ∧ v ≤ R ∧
      X ≤ u+v ∧ u+v ≤ Y) ↔ X-width-R ≤ a ∧ a ≤ Y-L := by
  constructor
  · rintro ⟨u,v,h⟩
    omega
  · intro h
    by_cases left : X ≤ a+L
    · exact ⟨a,L,by omega⟩
    · by_cases mid : X ≤ a+R
      · exact ⟨a,X-a,by omega⟩
      · exact ⟨X-R,R,by omega⟩

theorem boundary (a width R u v : Int)
    (hu : u ≤ a+width) (hv : v ≤ R) (hit : a+width+R ≤ u+v) :
    u = a+width ∧ v = R := by omega
end ContactReview
