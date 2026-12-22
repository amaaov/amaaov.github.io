import Holding
import Rhythm
import Motion
import Material
import Light

namespace Grip
open Filter Topology
def arrivals (xs : List ℕ) :=
  (List.range xs.length).map fun i => (i+xs[i]!)%xs.length
def sameBits (xs : List (Bool × Bool)) :=
  ((xs.filter (·.1)).length,(xs.filter (·.2)).length,(xs.filter fun p => p.1 == p.2).length)

-- R001 | The initial compulsory flip can be omitted from the return law | At n=2 it takes one step from mixed to pure but two from boundary to boundary. H001.
theorem R001 : HoldingTopology.FirstHit 2 1 (fun i => if i=1 then 1 else 0) ∧ (1:ℕ) ≠ 2^(2-1) := by
  constructor
  · refine ⟨by decide,rfl,rfl,?_⟩
    intro q h k; have : q=1 := by omega
    subst q; decide
  · decide

-- R002 | Individual holding fractions fix mixed time | Both two-tick records hold each bit once. The number of pure ticks is two versus zero. H004 requires independence.
theorem R002 : sameBits [(false,false),(true,true)] = (1,1,2) ∧
    sameBits [(true,false),(false,true)] = (1,1,0) := by decide

-- R003 | If the final batch fits, catches can always happen first | A full one-slot hand exchanging one prop temporarily needs two slots. H017.
theorem R003 : (1:ℕ)+1-1 ≤ 1 ∧ ¬ (1:ℕ)+1 ≤ 1 := by decide

-- R004 | An integer mean guarantees a vanilla siteswap | Word 210 averages one yet sends all slots to residue two. H011–H013 require routed targets.
theorem R004 : [2,1,0].sum = (3:ℕ) ∧ arrivals [2,1,0] = [2,2,2] := by decide

-- R005 | Two valid periodic words can always be spliced | Each five-beat word is valid alone. Their direct ten-beat concatenation has repeated destinations. H020.
theorem R005 : (arrivals [5,5,5,0,0]).Nodup ∧ (arrivals [5,5,0,5,0]).Nodup ∧
    ¬ (arrivals [5,5,5,0,0,5,5,0,5,0]).Nodup := by decide +kernel

-- R006 | Spare slots guarantee a collision-free rotation | Five plus seven is below sixteen, yet every rotation collides. H027.
theorem R006 : 5+7 < 16 ∧ ¬ ∃ j : Fin 16, overlap16 j.val=0 := by
  refine ⟨by decide,?_⟩
  rintro ⟨j,h⟩; have := H027.1 j;omega

-- R007 | A positive lookup shift of two gives one collision | The convention tests i+j for membership. The actual count is two, while shifting the pattern itself right by two uses lookup shift 14. H027.
theorem R007 : overlap16 2 = 2 ∧ overlap16 14 = 1 := by decide +kernel

-- R008 | Equal four-letter counts guarantee equal seven-slot loading | Words E and C have different numbers of windows with four A hits. H025–H026.
theorem R008 : (words E 4).Perm (words C 4) ∧ bursts E E ≠ bursts C C := by decide +kernel

-- R009 | A fitted first-order chain forbids every absent triple | BB has conditional continuation 2/7. BBB is absent even though its conditional chain probability given B is 4/49. H025.
theorem R009 : [0,0,0] ∉ words E 3 ∧ (2/7:ℚ)^2 = 4/49 ∧ (0:ℚ)<4/49 := by
  exact ⟨by decide, by norm_num, by norm_num⟩

-- R010 | Equal cumulative hazard determines survival | For identical sums 1, hazards (1,0) and (1/2,1/2) give survival 0 and 1/4. H036.
theorem R010 : ((1-1)*(1-0):ℚ) ≠ (1-1/2)^2 ∧ (1+0:ℚ) = 1/2+1/2 := by norm_num

-- R011 | Every strictly positive hazard sequence eventually kills all survivors | The reciprocal-square example has positive risk everywhere and survival tends to 1/2. H040.
theorem R011 : (∀ i, 0 < thin i) ∧ ¬ Tendsto (survival thin) atTop (𝓝 0) := by
  refine ⟨fun i => by unfold thin; positivity,?_⟩
  intro t
  have := tendsto_nhds_unique H040.2 t
  norm_num at this

-- R012 | The equal-wait phase is always feasible whenever any phase is | With D=1000/7 ms and needs 90 and 30 ms, equal waits fail. Directed waits 100 and 300/7 ms work. H029.
theorem R012 : (1000/7:ℚ)/2 < 90 ∧ (90:ℚ) ≤ 100 ∧ (30:ℚ) ≤ 1000/7-100 := by norm_num

-- R013 | A longer same-range pass always costs more | At unit mass and range with g=2, lengthening from half a second to one second lowers energy. H047.
theorem R013 : passK 1 1 2 1 < passK 1 1 2 (1/2) := by norm_num [passK]

-- R014 | Equal impulse determines peak force | Two equal-duration bins carrying samples (2,0) or (1,1) have equal sums and different maxima. H060.
theorem R014 : (2:ℕ)+0=1+1 ∧ max 2 0 ≠ max 1 1 := by decide

-- R015 | The 6 and 4 always cost more than two 5s | Let the respective dwell times be 2 and 1/2 beats. Against 5s at matching dwells, the change is negative. H052.
theorem R015 : launch 1 1 1 2 6 + launch 1 1 1 (1/2) 4 <
    launch 1 1 1 2 5 + launch 1 1 1 (1/2) 5 := by norm_num [launch]

-- R016 | Any positive stiffness supports a steady prescribed spin | For unit stiffness, mass, rest length and angular speed, the radial balance cannot hold. H061.
theorem R016 : ¬ ∃ r : ℝ, 0 < r ∧ 1*(r-1)=1*1^2*r := by
  rintro ⟨r,_,h⟩;linarith

-- R017 | Equal contact durations cancel in the restitution estimate | T=10, e=1/2 and equal contact times 2 produce 7/12. H073.
theorem R017 : ((5+2)/(10+2):ℚ) ≠ 1/2 := by norm_num

-- R018 | Energy loss always slows impacts | At unit gravity a speed decrease from two to one cuts floor flight time in half. H071.
theorem R018 : (1:ℝ)^2 < 2^2 ∧ floorT 1 1 < floorT 1 2 := by norm_num [floorT]

-- R019 | An infinite sequence of positive intervals must take infinite time | The geometric intervals 2^(−n) have total two. H080.
theorem R019 : (∀ n : ℕ, 0 < (1/2:ℝ)^n) ∧ HasSum (fun n : ℕ => (1/2:ℝ)^n) 2 := by
  exact ⟨fun _ => by positivity, by simpa using (H080 1).1⟩

-- R020 | Massless constituents imply zero invariant mass of the system | Opposite unit rays give squared rest energy four. H081.
theorem R020 : inv2 (1+1) (1-1) = 4 := by norm_num [inv2]

-- R021 | A finite free mirror always reflects at the incoming energy | X=U=1 and V=1/3 conserve the mass shell. V=1 violates it. H086.
theorem R021 : inv2 (1+1-1/3) (1+1/3) = 1 ∧ inv2 (1+1-1) (1+1) ≠ 1 := by norm_num [inv2]

-- R022 | Equal total internal energy fixes reversible work | Temperatures (9,1) and (5,5) have equal sums and reversible final temperatures 3 and 5, giving work 4 and 0 per heat capacity. H099.
theorem R022 : (9:ℕ)+1=5+5 ∧ 3^2=9*1 ∧ 5^2=5*5 ∧ (9+1-2*3:ℕ) ≠ 5+5-2*5 := by decide

-- R023 | Equal stationary cluster fraction fixes switch flux | Symmetric chains with p=q=1/4 or 3/4 share the same stationary fraction yet have threefold different flux. H034.
theorem R023 : eqC (1/4) (1/4) = eqC (3/4) (3/4) ∧
    eqC (3/4) (3/4)*(3/4) = 3*(eqC (1/4) (1/4)*(1/4)) ∧ 0 < eqC (1/4) (1/4) :=
  by norm_num [eqC]

-- R024 | An exact 70-slot clock implies an exact 12-slot clock | For five SI seconds the first remainder is zero and the second is six in caesium reference cycles. H091.
theorem R024 : 45963158850%70=0 ∧ 45963158850%12=6 := by decide

-- R025 | Lane projection preserves validity in both directions | Two simultaneous departures at different lanes both arrive on lane 0. Beat totals agree and lane counts disagree. H012.
theorem R025 : [0,1].length = [0,0].length ∧ ¬ ([0,1] : List ℕ).Perm [0,0] := by decide
end Grip
