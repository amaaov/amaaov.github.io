import Juggling.Neighbours

namespace Timing.ShortFlight

-- All offsets are integer ticks measured from the written beat of a one.
structure Clock where
  beat : Int
  dwell : Int
  fixed : Int
  minimum : Int
  valid : 0 < dwell ∧ 0 < fixed ∧ fixed < beat ∧ 0 < minimum ∧
    minimum < beat ∧ dwell + minimum ≤ 2 * beat

variable (c : Clock)

def Clock.release := -max 0 (c.dwell + c.minimum - c.beat)
def Clock.capture := c.beat - c.dwell
def sameOrder (a b t : Int) := (a < t ↔ b < t) ∧ (a = t ↔ b = t)

theorem separated :
    -c.beat ≤ c.release ∧ c.release ≤ 0 ∧ c.release < c.capture ∧
      c.capture < c.release + c.beat := by
  have := c.valid
  unfold Clock.release Clock.capture
  omega

-- A different release has a different written beat.
theorem releaseBoundary (start : Int) (other : start ≤ -c.beat ∨ c.beat ≤ start) :
    sameOrder 0 c.release start ↔
      ¬ (start = -c.beat ∧ c.dwell + c.minimum = 2*c.beat) := by
  have := c.valid
  unfold sameOrder Clock.release
  omega

theorem captureAgainstRelease (start : Int) (other : start ≤ -c.beat ∨ c.beat ≤ start) :
    sameOrder c.fixed c.capture start := by
  have := c.valid
  unfold sameOrder Clock.capture
  omega

-- The one already occupies the destination one beat ahead.
theorem releaseAgainstCatch (due : Int) (other : due ≤ 0 ∨ 2*c.beat ≤ due) :
    sameOrder 0 c.release (due-c.dwell) := by
  have := c.valid
  unfold sameOrder Clock.release
  omega

theorem catchBoundary (due : Int)
    (other : due ≤ 0 ∨ due = 2*c.beat ∨ 3*c.beat ≤ due) :
    sameOrder c.fixed c.capture (due-c.dwell) ↔
      ¬ (due = 2*c.beat ∧ 2*c.beat ≤ c.dwell+c.fixed) := by
  have := c.valid
  unfold sameOrder Clock.capture
  omega

theorem catchInversion :
    (c.capture < 2*c.beat-c.dwell ∧ 2*c.beat-c.dwell < c.fixed) ↔
      2*c.beat < c.dwell+c.fixed := by
  have := c.valid
  unfold Clock.capture
  omega

-- A second destination may have its own dwell. Both are longer than a beat.
theorem independent (late : c.beat < c.dwell) (other : Int)
    (bounds : c.beat < other ∧ other < 2*c.beat) :
    (-c.beat ≤ c.release ∧ c.release < c.capture ∧ c.capture < 0) ∧
    (0 < 2*c.beat-other ∧ 2*c.beat-other < c.beat) ∧
    (sameOrder c.fixed c.capture (2*c.beat-other) ↔ other+c.fixed < 2*c.beat) := by
  have := c.valid
  unfold sameOrder Clock.release Clock.capture
  omega

end Timing.ShortFlight
