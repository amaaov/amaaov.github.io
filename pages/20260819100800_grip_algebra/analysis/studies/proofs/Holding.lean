import Base
namespace Grip
open Excursion HoldingTopology

-- H001 | One bit from the boundary | For n ≥ 2 every solution of the scaled uniform-flip recurrence satisfies d + e(1) = d·2^(n−1). The extra d counts entry. This discharges the repository proposition.
theorem H001 : ∀ n d : Nat, 2 ≤ n → ∀ e, FirstHit n d e → d + e 1 = d * 2^(n-1) :=
  returnTime

-- H002 | A stationary aggregate | Across all labelled bit strings, summing the observable f(held count) over all single flips gives n times its original sum. No independence of successive states is needed.
theorem H002 (n : ℕ) (f : ℕ → ℕ) : cube n (near n f) = n * cube n f := sumNear n f

-- H003 | Identifiability of the entire hitting profile | Two solutions at the same scale agree on every reachable occupancy. Values supplied outside 0 through n are irrelevant.
theorem H003 {n d : ℕ} {e f : ℕ → ℕ} (hn : 2 ≤ n)
    (he : FirstHit n d e) (hf : FirstHit n d f) (i : ℕ) (hi : i ≤ n) : e i = f i :=
  uniqueProfile hn he hf i hi

def mix (n : ℕ) (p : ℝ) := if n = 0 then 0 else 1 - p^n - (1-p)^n

-- H004 | Adding a labelled prop | For n ≥ 1 and iid retention with probability p, adding one prop increases mixed probability by the sum of the two ways a pure snapshot becomes mixed.
theorem H004 (n : ℕ) (p : ℝ) (hn : 0 < n) :
    mix (n+1) p - mix n p = p^n*(1-p) + (1-p)^n*p := by
  simp only [mix, Nat.succ_ne_zero, Nat.ne_of_gt hn, if_false]
  rw [pow_succ,pow_succ]
  ring

-- H005 | Exact penalty for bias | For three independent props the drop below the maximum mixed share is three times the squared bias of p away from one half.
theorem H005 (p : ℝ) : 3/4 - mix 3 p = 3*(p-1/2)^2 := by simp [mix]; ring

-- H006 | Exchange with arbitrary ordering | From q held out of n, r distinct releases and c captures on disjoint labels keep every intermediate count mixed in every order iff r < q and q + c < n. The rectangle enumerates all possible prefix counts.
theorem H006 (n q r c : ℕ) :
    (∀ i ≤ r, ∀ j ≤ c, i < q+j ∧ q+j < n+i) ↔ r < q ∧ q+c < n := by
  constructor
  · intro h
    have := h r (le_refl r) 0 (by omega)
    have := h 0 (by omega) c (le_refl c)
    omega
  · intro h i hi j hj; omega

-- H007 | Drop accounting in an open domain | If each stage keeps or hands off all objects except explicit losses and new entries, terminal inventory plus cumulative loss equals initial stock plus arrivals. Internal transfers cancel.
theorem H007 (n : ℕ) (stock enter lost : ℕ → ℤ)
    (step : ∀ i < n, stock (i+1) + lost i = stock i + enter i) :
    stock n + ∑ i ∈ Finset.range n, lost i = stock 0 + ∑ i ∈ Finset.range n, enter i := by
  induction n with
  | zero => simp
  | succ n ih =>
    rw [Finset.sum_range_succ, Finset.sum_range_succ]
    have := ih (fun i hi => step i (by omega))
    have := step n (by omega)
    omega

-- H008 | Lost identity under compression | A distance exceeding twice the per-record error budget rules out a common corrupted record whenever the distance obeys the triangle inequality.
theorem H008 {X : Type} (D : X → X → ℕ) (tri : ∀ x y z, D x z ≤ D x y + D y z)
    (x z : X) (k : ℕ) (sep : 2*k < D x z) :
    ¬ ∃ y, D x y ≤ k ∧ D y z ≤ k := by
  rintro ⟨y,h,g⟩
  have := tri x y z
  omega

-- H009 | Uncertain event order | For two closed timestamp intervals, every admissible first event precedes every admissible second event exactly when their nearest endpoints are strictly separated.
theorem H009 (a b c d : ℝ) (ab : a ≤ b) (cd : c ≤ d) :
    (∀ x ∈ Set.Icc a b, ∀ y ∈ Set.Icc c d, x < y) ↔ b < c := by
  constructor
  · intro h; exact h b ⟨ab,le_rfl⟩ c ⟨le_rfl,cd⟩
  · intro h x hx y hy; exact lt_of_le_of_lt hx.2 (lt_of_lt_of_le h hy.1)

-- H010 | Impulse forces a peak | In a periodic vertical impulse budget, the impulse supplied by other supports J reduces the hand requirement. If sample impulses are bounded by F times duration, F times total active duration is at least MgT minus J.
theorem H010 (n : ℕ) (imp dur : ℕ → ℝ) (F M g T J : ℝ)
    (h : ∀ i < n, imp i ≤ F * dur i)
    (balance : (∑ i ∈ Finset.range n, imp i) + J = M*g*T) :
    M*g*T-J ≤ F * ∑ i ∈ Finset.range n, dur i := by
  rw [← balance,add_sub_cancel_right, Finset.mul_sum]
  exact Finset.sum_le_sum (fun i hi => h i (Finset.mem_range.mp hi))

/- Fixed-length phrases. A slot can additionally carry a hand, performer or stage. -/
def hop (N s t : ℤ) := N+t-s

-- H011 | One-phrase routing | A source slot s and target t in a frame of N ticks determine a unique height between 1 and 2N−1 landing at the requested next-frame slot.
theorem H011 (N s t : ℤ) (hs : 0 ≤ s ∧ s < N) (ht : 0 ≤ t ∧ t < N) :
    1 ≤ hop N s t ∧ hop N s t < 2*N ∧ ∀ h : ℤ, s+h = N+t ↔ h = hop N s t := by
  unfold hop; refine ⟨by omega,by omega,?_⟩; intro h; omega

-- H012 | Multiplex capacity is transported | For any labelled list of routes, counting arrivals at a next-frame time and lane gives exactly its multiplicity in the target list. Multiple copies are permitted.
theorem H012 (N : ℤ) (routes : List (ℤ × ℤ × ℕ)) (t : ℤ) (lane : ℕ) :
    (routes.filter (fun r => decide (r.1 + hop N r.1 r.2.1 = N+t ∧ r.2.2 = lane))).length =
    (routes.filter (fun r => decide (r.2.1 = t ∧ r.2.2 = lane))).length := by
  have h : ∀ a b : ℤ, a + hop N a b = N+t ↔ b=t := by unfold hop; intros; omega
  simp only [h]

-- H013 | Closed route conservation | A labelled object crossing one frame per hop accrues exactly mN height in m frames when its slot returns. Summing this per label gives the ordinary object count.
theorem H013 (N : ℤ) (m : ℕ) (s : ℕ → ℤ) (closed : s m = s 0) :
    (∑ i ∈ Finset.range m, hop N (s i) (s (i+1))) = (m:ℤ)*N := by
  have aux : ∀ j, (∑ i ∈ Finset.range j, hop N (s i) (s (i+1))) =
      (j:ℤ)*N + s j - s 0 := by
    intro j; induction j with
    | zero => simp
    | succ j ih => rw [Finset.sum_range_succ,ih]; unfold hop; push_cast; ring
  rw [aux,closed]; ring

-- H014 | Exchange cost | For ordered departures a,b and ordered targets x,y the crossed assignment adds 2(b−a)(y−x) to the sum of squared flight ticks. A common frame or dwell offset cancels.
theorem H014 (N a b x y : ℝ) :
    (N+y-a)^2+(N+x-b)^2-((N+x-a)^2+(N+y-b)^2) = 2*(b-a)*(y-x) := by ring

-- H015 | Bottleneck uncrossing | If both crossed heights lie in an allowed interval then both order-preserving heights also fit that interval.
theorem H015 (N a b x y l u : ℤ) (ha : a ≤ b) (hx : x ≤ y)
    (p : l ≤ hop N a y ∧ hop N a y ≤ u) (q : l ≤ hop N b x ∧ hop N b x ≤ u) :
    (l ≤ hop N a x ∧ hop N a x ≤ u) ∧ (l ≤ hop N b y ∧ hop N b y ≤ u) := by
  unfold hop at *; omega

-- H016 | Paired passes | For two performers exchanging objects without creation or loss, return to the initial stock requires equal total passes in both directions. Individual frames need not balance.
theorem H016 (m : ℕ) (s give take : ℕ → ℤ)
    (close : s m = s 0) (h : ∀ i < m, s (i+1) + give i = s i + take i) :
    (∑ i ∈ Finset.range m, give i) = ∑ i ∈ Finset.range m, take i := by
  have := H007 m s take give h
  omega

-- H017 | Synchronous batches | With simultaneous captures c and releases r the net update fits capacity K but a captures-first implementation overfills exactly in the stated strip above K.
theorem H017 (K q c r : ℕ) (hr : r ≤ q) :
    (q+c-r ≤ K ∧ K < q+c) ↔ (K < q+c ∧ q+c ≤ K+r) := by omega

-- H018 | Relaying through a stage | Routing through an arbitrary intermediate slot takes one frame longer than a direct throw when each leg targets the following frame. Intermediate timing cancels.
theorem H018 (N s u t : ℤ) : hop N s u + hop N u t = hop N s t + N := by unfold hop; ring

-- H019 | Hybrid return | A controlled hold a before each toss and a post-catch hold b leave a positive flight window under a deadline T exactly when their sum is below T.
theorem H019 (a b T : ℝ) : (∃ f : ℝ, 0 < f ∧ a+f+b ≤ T) ↔ a+b < T := by
  constructor
  · rintro ⟨f,h,g⟩; linarith
  · intro h; exact ⟨T-a-b, by linarith, by linarith⟩

-- H020 | General mask transitions | A closed path of the five-slot E/C generator preserves three-ball mean even when motifs change. The change in the last occupied slot is a telescoping correction to 15.
def lastSlot (v : Bool) : ℤ := if v then 3 else 2
def block (v w : Bool) : List ℤ := if v then [5,5,0,hop 5 3 (lastSlot w),0]
                                  else [5,5,hop 5 2 (lastSlot w),0,0]
theorem H020 (m : ℕ) (s : ℕ → Bool) (hc : s m = s 0) :
    (∑ i ∈ Finset.range m, (block (s i) (s (i+1))).sum) = 15*(m:ℤ) := by
  have bh : ∀ a b, (block a b).sum = hop 15 (lastSlot a) (lastSlot b) := by
    intro a b; cases a <;> cases b <;> decide
  simp only [bh]
  rw [H013 15 m (fun i => lastSlot (s i)) (by simp [hc])]
  ring
end Grip
