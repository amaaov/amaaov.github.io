# The Mathematics of Juggling

Holding Topology · Published: 23 December 2026 · amaaov · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)

[English](20261221163750_the_mathematics_of_juggling.md) · [Русский](20261221163750_the_mathematics_of_juggling_ru.md) · [Suomi](20261221163750_the_mathematics_of_juggling_fi.md) · [HTML](20261221163750_the_mathematics_of_juggling.html)

---

## 1. From a throw to a number

Where does the ball go next? Keep that question in mind. By the end you will be trying to reconstruct a whole performance from just three marks on a strip of paper.

Put a narrow strip of tape around one of three balls. You can still see the little seam where the two ends of the tape overlap. In a moment you will be able to say exactly when the ball comes back. Keep an eye on the seam. There is one question about its return that all the arithmetic in the next few pages will leave unanswered.

Start with a cascade. Count aloud each time a hand sends a ball away, beginning at zero with the marked ball. On three the other hand sends it back. On six you have the first hand again. If someone outside the room hears only the count and asks for the length of the pattern, you already have three good answers. The instruction repeats every beat, the same ball comes up every three, and the same ball in the same hand every six.

### One square for every beat

Draw a long row of squares. A digit in a square gives the distance to the next appointment of the same ball, measured in beats. In vanilla siteswap you take turns with the hands and have one square per beat. Write a three in every square. The pen can stop after the first one if you agree to repeat the writing indefinitely in both directions. That compact instruction is `3`.

Now try `531`. Start at the five in square zero and advance five squares. You reach the one. One further step takes you to the next five. The marked ball alternates a high crossing with a quick pass across. Every three along the middle of the written pattern belongs to a different route. In the experiment below, select the landing view and follow the two ends of each line.

[Open the experiment](20261221163750_the_mathematics_of_juggling.html#lab-6)

Bend the row into a loop of $p$ squares. Number them from 0 to $p - 1$ and call the digit in square $i$ its height $h(i)$. Folding all the copies together gives the destination map

$$
\pi(i) = (i + h(i)) \bmod p
$$

For `531` the destinations in order are 2, 1, 0. Every place has exactly one predecessor. Mathematicians call such a rearrangement a permutation. A zero reserves its own square as empty. A two brings the same ball back to the same hand two beats later, and for now you can simply keep it there. The square marks a scheduled turn. The catch that prepares it can happen earlier.

Take the ring apart again. A turn in copy $k$ lands in copy $k + \left\lfloor \frac{i+h(i)}{p}\right\rfloor$. Once you know the destination square, its unique predecessor tells you which digit to use, and subtraction recovers the starting copy. This is why the finite test works on the infinite line. If two lines enter the same square on the ring, you can always choose starting copies so that both claim the very same beat.

### How many balls cross the cut?

Slip a finger between the last square and the first. Count each line that crosses your finger, including every lap of a line that goes round twice. In a repeating schedule each ball has one current assignment across that cut. A hold counts too. Move the cut one square along and the number stays the same, since the incoming assignment simply gives way to the outgoing one.

There is a second way to count. The line from $i$ crosses $h(i)$ gaps. Sum those lengths and you have counted each ball once at each of the $p$ cuts. Dividing by $p$ gives the [average rule](20260819100800_grip_algebra/analysis/lean/Juggling/Siteswap.lean). On the ring the same proof is a cancellation. Each destination occurs once, so the sum of the destination numbers equals the sum of the starting numbers.

$$
b = \frac{1}{p}\sum_{i=0}^{p-1} h(i)
$$

The tempting shortcut is to do the division first and go straight to the cupboard for the balls. Try `0022`. Its mean is one. The two in square 2 points right back to the empty square 0. Both of those entries claim zero. Among [55,986 test strings](20260819100800_grip_algebra/analysis/lean/validation/catalogues.json) of one to six digits from 0 through 5, there were 8,502 invalid strings with an integer mean. The cupboard can wait.

### The spare copy of a ball

Return to `531` and put a small pencil mark beside each five that belongs to the taped ball. There are two fives in six beats. The marked ball takes only one. While it travels for five beats and comes back in one, another ball has to start the second copy of that same route. Meanwhile the ball on the threes manages its route alone.

Follow one cycle of the permutation until you reach your original square. Add the heights along it to obtain $S$. The number of beats travelled is a whole multiple of $p$, and $\frac{S}{p}$ balls share the route. Skip zero cycles. On a shortest spelling the return of all labelled balls and the alternating hands takes the least common multiple of 2 and the positive cycle sums. This calculation tracks the planned turns. A drawing of the hands could repeat sooner.

The same calculation makes a small puzzle out of `23456` and `25364`. Both use four balls. The first has sums 15 and 5, the second 5, 5 and 10. Ask the two jugglers to begin together and stop at ten. One is home. The other still owes you twenty beats. The [study of permutations of balls](https://sites.math.washington.edu/~billey/classes/561.fall.2021/past.articles/Butler.Chung.Cummings.Graham.juggling_cards.pdf) gives another way to keep track of who has changed places.

### What the next hand knows

Erase the ball names and stand just before a beat. Place a counter in every future square that already has an appointment, including the square about to pass under your hand. With maximum height nine, nine places suffice. Read the counters from left to right, writing 1 for occupied and 0 for free. Before the five in `531` you should see `111000000`.

Lift the first counter and slide the rest one place to the left. The five puts your counter in the fifth place of the shortened view. You now have `110010000`. The next three takes you to `101100000`. A one restores the row you began with. If the first place is empty you can only slide. In the state view you can watch each entire row become a single vertex of a graph, with the digit on the edge between successive rows.

Move one counter to a vacant square before you start. Could the same three throws bring this row back too? The [landing queue theorem](20260819100800_grip_algebra/analysis/lean/Juggling/ClosedQueue.lean) answers the question for every nonempty vanilla siteswap. The word passes the permutation test exactly when some starting row allows every move and returns after one period. Fix the starting beat and there is only one such arrangement. Two counters sharing a square would eventually reach the front together, where you could take only one.

Now try `423`. The row of three adjacent counters returns before the instruction does. A walk can revisit a state even when the digits have no shorter repeating block. This distinction matters in [Chung and Graham’s work on first returns](https://fanchung.ucsd.edu/wp/pjs.pdf). It is also an invitation to improvise. Once the same row comes round, you may take another route out of it, provided you can carry out the throws.

### How many instructions fit on the page?

Imagine printing every possible instruction of length $p$ for $b$ balls on a separate slip. Count rotations and repeated spellings separately. With nonnegative heights and no upper limit, the [classical count](https://cs.uwaterloo.ca/journals/JIS/VOL22/Butler/butler12.pdf) is

$$
N(p,b) = (b+1)^p - b^p
$$

For three balls and three beats that gives 37 slips. The longest possible throw is nine, since the total is nine. Increase the period to four and a throw of twelve becomes possible. A printer with just ten keys, zero through nine, will now leave things out. You can see the missing pattern without a search. Put all twelve beats on the first throw and leave three zeros after it.

A bounded count is a different experiment. Keep those ten keys, allow one to ten beats, and require at least one ball. The [generator run](20260819100800_grip_algebra/analysis/lean/validation/generated.json) produced 4,960,806 distinct written instructions. Counting closed walks of the same lengths on the nine-place graph reproduced each subtotal by ball count. After choosing one starting point and the shortest spelling of each loop, [517,407 classes](20260819100800_grip_algebra/analysis/lean/validation/boundaries.json) remain. A number this large becomes useful when the two methods have different ways of going wrong.

## 2. The time a ball spends in your hand

Your count tells you when to throw again. Try to close your fingers on the exact beat when the ball arrives. How much time lies between those two gestures?

### Between the squares

Set the pencil down and listen to the catches. A ball makes a soft sound when it settles in the fingers. Try to make the sound earlier while keeping your releases on the beat. For a flight of height $h$ starting at beat $i$, call the time spent in the hand before the next slot $D$. The interval in the air then runs from $i$ up to $i + h - D$. Count the ball as free at release and held at the instant of capture.

A one exposes a problem in that sentence. At $D = 1.6$ the catch would precede the release. In the experiment choose between giving the one half a beat of flight and moving its release earlier. The latter follows the [tested Juggling Lab timing](20260819100800_grip_algebra/analysis/lean/validation/short-flights.md) in the displayed range. Its shortest flight lasts 0.3 beats. For `13` the ball leaving on the one can now arrive on either side of the catch from the three.

The distinction has a physical counterpart worth measuring carefully. [Beek and Turvey](https://research.vu.nl/en/publications/temporal-patterning-in-cascade-juggling/) studied the time in hand as a fraction of a hand cycle in cascade juggling. For a regular two-hand cascade one hand repeats every two beats. Divide $D$ by two to make that comparison. Once you let a hand hold through a turn, check what the experimenters took as the beginning and end of a cycle before carrying the conversion across.

### The shape of a handful

Write down the letters of all the balls you hold in either hand at time $t$. Call the set $H(t)$. You have just made a second kind of state. The earlier row of counters looked ahead to future appointments. This set says what you could put down on a table right now.

$$
H(t) \subseteq \{A,B,\ldots\}
$$

$$
x(t) \in \{0,1\}^{b}
$$

Give each ball its own switch. With three switches you have eight settings, the corners of a cube. A single catch or release takes you along an edge. A simultaneous exchange changes two switches at once. If you draw a diagonal for it, keep that mark distinct from an edge. Splitting it into two edges forces you to decide which hand moved first. That decision inserts a state you may never have seen.

Keep the same $n$ balls in view and count the ones you hold. Call that count $q$. A ball in both hands counts once. For a nonempty group, [Holding Topology](20260819100800_grip_algebra_en.html) gives you three signs. At $q=0$ you see α (a), at $q=n$ you see κ (k), and between them, at $0<q<n$, you see ακ (ak). The sign ∅ belongs to a world with no active balls. Empty hands with three balls in flight still give α.

There is one way to hold none and one way to hold all. That leaves $2^n-2$ mixed sets of named balls. With one ball you get zero, with two you get two and with three you get six. With nine you get 510. Require at least four balls in hand and at least four free and only 252 remain, 126 on each of the two middle levels.

Here holding topology means the visited contact states and their allowed transitions, with the oriented walk retained whenever order matters. Two walks can use the same graph. In the [five-ball experiment](20261221163750_the_mathematics_of_juggling.html#text-4) you can even return to the same pair of letters and have a different ball arrive next. To reconstruct the performance you need the visit as well as the address.

Select `13`, the early release and $D = 1.5$. In the contact view start at AB, with both hands full. The two buttons show the next states recorded on different visits. Choose B. From there you can go to empty hands or back to AB. You can even click back and forth forever. Look down at the score and find where the actual performance makes you leave that little loop.

Try a different rule with the switches. Start with all of them off. At every step choose one of the $n$ switches uniformly and independently and flip it. Stop the first time after the start that all switches agree. With three switches the mean is four steps, including the first flip. With five it is sixteen. For two or more switches the answer is $2^{n-1}$. The [proof of the return law](20260819100800_grip_algebra/analysis/lean/Juggling/Excursion.lean) also shows that the equations determine the mean at every intermediate count. In the game you can choose your next move, so try to keep the switches mixed instead.

### The Ball That Never Leaves

Give someone three identical balls and ask for one back. In a cascade the easiest one to name might be the ball just arriving in the palm. By the time you have pointed it out, the hand may already have sent it across. There is another way to keep three balls in a pattern. Put two in motion with one hand and let the other hand close around the third. You can take your time pointing.

Start with 3 on the left and 42 on the right. Keep the initial dwell times for now. Let your eyes follow the hands for a few beats. Whenever you pause, count the balls in contact with either palm. The two counts can disagree at that instant. Over a whole cycle, though, each pair of hands spends half the time holding one ball and half holding two. Imagine getting just those two percentages back from a recording.

[Open the interactive edition](20261221163750_the_mathematics_of_juggling.html#lab-2)

The numbers come from a deliberate choice of rhythm. A siteswap digit tells you how many beats will pass before the same ball is due again. In the cascade, written 3, give every ball a beat and a half in hand out of its three beats. For 42, let each flying ball spend one beat in hand out of four. Read the 2 as a continuing hold. The hand can move, even trace quite an elaborate figure, while the ball stays with it.

Track the letters now. In 3 you visit all six mixed sets, A, B, C, AB, AC and BC. In 42 you see only B, AB and BC. The sign stays ακ throughout both cycles. The fraction beside the sets counts different combinations you visit. The percentages tell you how long you spend under each sign. Revisit B as often as you like and it still counts as one set.

Choose “Track individual balls” and find the unbroken band. Run a finger along it while the other bands come and go. Each ball in the cascade spends 50% of its time in a hand. In 42 the shares are 25%, 25% and 100%. They add to 150% because two hands can be occupied at once. In both cases the average is one and a half balls.

Now let the balls disappear and keep the graph. A point marked AB means that A and B are held together. A line joins consecutive sets. The cascade visits all three single letters and all three pairs. In 42 every point contains the same letter. Its three points form a path, and the walk doubles back through the middle. One ball belongs to every stop along the way.

There is a small practical trap here. The instruction to keep the 2 in hand belongs to this experiment. [Juggling Lab](https://jugglinglab.org/html/ssnotation.html) also lets you write 2T and throw that ball. Try picturing the instant when the closed hand opens. The count you started with can tell you how busy the hands were. To answer the person still waiting for a ball, you need to know which one you can give back without interrupting the other two.

Try 55500 / 50505. At one beat of dwell you see ακ for 60% of each cycle. Raise both dwell times to one and a half beats. Each ball now spends 30% of its time in a hand. Select just one letter below the pictures to check. Yet the mixed shares are 70% and 80%. The first pattern has two pairs of consecutive throws. The second has just one, across the join between repetitions. Each pair puts two balls in your hands together for half a beat.

Now choose 12 beats · 4 balls and set both dwell times to one and a half again. Leave three letters checked. The two numbers below the pictures tell you how often all three are in hand together, whether or not you hold the fourth. Omit a different letter. The readings still agree. Try any pair or any single ball. Only when you select all four does the difference appear. The first pattern holds all four for half a beat, the second never does. A and C return every six beats, B and D every four. Only C has moved in the schedule. With the hands alternating, the mixed share rises from 70.8% to 79.2%. Try counting the possible starting phases. Each ball has two choices for a four and three for a six. Among all 625 schedules, the individual and pair times distinguish 62 classes. Triples leave those classes intact. Measuring all four balls together gives you 66. The [twelve-beat proof](20260819100800_grip_algebra/analysis/studies/scheduled_shares.md) explains why you cannot do this in fewer beats if each hand keeps its own two balls and the throws follow the same timing rules.

Look at the two consecutive zeros in the first pattern. Could you ban them? Keep two balls assigned to each hand, alternate hands and allow at least four beats from one release of a ball to its next. After two consecutive doubles you have to leave two beats empty. If you forbid consecutive rests, you can calculate the mixed share from individual holding times and the joint time for each hand’s own pair. Try 4 / 4[44]40 with both dwell times at one and a half. Each ball spends 37.5% of its time in hand. Now select B and C. On the right they always come back together.

Compare 4 with [44]0 and then with (4,4). At one beat of dwell every ball spends a quarter of its time in a hand. The mixed share drops from the whole cycle to half in both comparisons. In [44]0 one hand takes both balls together. In (4,4) each hand takes one. The letters alone leave that distinction out.

Use the 441 / 531 button and follow A. With dwell set to one beat, both patterns keep one ball in hand for five sixths of the time and leave both hands empty for the rest. Look at the percentages. In 441 all three balls share the work equally. In 531 one ball spends a third of its time in hand, the others a quarter each. Both words take three beats to say. After six beats the balls in 531 are back where they started. In 441 you have to wait until beat eighteen. Try another pair from [Jack Boyce’s workshop notes](https://www.jonglage.net/theorie/notation/siteswap-avancee/refs/Jack%20Boyce%20-%20Siteswap%20Workshop%20Notes%20-%20Lodi%20Juggling%20Festival%20-%20B.pdf#page=1). Even a familiar 3 leaves room for surprise. As the [Juggling Lab guide](https://jugglinglab.org/html/ssnotation.html) points out, the cascade and Mills Mess share that number. The way you cross your arms is yours to supply.

Keep 441 and compare a full cycle with the [calculator](../demo/holding_calculator/index.html) at 50% dwell. This animation gives a 1 at least half a beat in flight. The calculator allows a flight as short as one twentieth of a beat. The share of α falls from one sixth to one sixtieth. Now try [32]1. Both readings give ακ throughout, yet the share with exactly one ball held falls from 25% to 2.5%. Across [560 comparisons](20260819100800_grip_algebra/analysis/studies/signs.md), the three signs conceal twenty differences of this kind.

Now select [32]3 and set the dwell to half a beat. Count the balls in hand, then read the letters. In a [comparison with Juggling Lab](20260819100800_grip_algebra/analysis/lean/validation/check_classics.mjs) at this dwell, the counts agreed for 111 of the 112 entries, sampled halfway through each quarter beat over a common cycle. The exception was 41x(4x,3). Even after renaming the balls, three more entries gave different individual histories. In [32]3 the labelled cycles lasted six beats here and eight in Juggling Lab, in [54]24 eighteen and thirty, and in (4,2)(2x,[44x]) eight and twelve.

### The Order of Contact

Open one hand a little before the other closes. For a moment both palms are empty. Reverse those two gestures and for a moment you have a ball in each hand. Put the gestures exactly together and a curious difficulty arises for anyone keeping count. One ball has left, another has arrived, and the pencil has stayed at one.

Keep the releases on the beat. The slider changes how early the hand takes a ball before its next release. Here a dwell of one means one beat. A larger value brings the catch forward. Watch the little stretch between the end of one coloured bar and the start of the next in the cascade, marked 3.

[Open the interactive edition](20261221163750_the_mathematics_of_juggling.html#lab-3)

At one beat the gap closes. A catch and a release share an instant, and six exchanges take the cascade through a full cycle of the three named balls and both hands. Move a quarter beat either way. Each exchange now takes two steps. The extra stop is empty hands on one side of the mark and a pair of balls on the other.

Look across at 42. The ball in one hand stays there. The working hand throws every second beat. As the catch passes the intervening beat, it meets an empty place in the release schedule. Its place in the sequence survives the crossing. That quiet beat explains why an integer on the dial can matter so much to one pattern and so little to its neighbour.

You can make a precise claim in this model. Fix every ball’s route, the holds and the beats of release. Give the throws a common dwell measured in whole ticks of a clock. Between two successive whole numbers of beats the order of the labelled contact states stays fixed. All catches move together within the beat. Lengthening one phase shortens its neighbour until a phase disappears at the boundary. The [Lean proof](20260819100800_grip_algebra/analysis/lean/Juggling/ContactOrder.lean) allows the two clocks to tick at different rates.

You can look for a possible exchange in the written pattern itself. For a throw of height $h$ on beat $i$, look one beat short of its return, at $i + h - 1$. Does another ball leave then? This test picked out 74 of the [first 108 words](20260819100800_grip_algebra/analysis/lean/validation/external/order-short.json). On [418 further words](20260819100800_grip_algebra/analysis/lean/validation/external/order-long.json) it predicted all 304 changes and 114 unchanged sequences at half, one and one and a half beats of dwell.

The [comparison with Juggling Lab](20260819100800_grip_algebra/analysis/lean/validation/contact-order.md) covered valid nonempty patterns with at least one ball, one to six digits drawn from 0, 2, 3, 4 and 5, and held twos. The general boundary rule remains a conjecture. Return the slider to one. The pencil could draw a straight line all afternoon and miss every exchange underneath it.

### The Two That Flies

Keep one ball and give it three beats. On the first beat leave a hand empty. On the second send the ball across. On the third close the receiving hand around it and carry it through to the next turn of that hand. Written with the empty beat first, the pattern is `012`.

Try the same thing again with a small upward toss from the receiving hand. The ball can leave and return in the time you had allowed for keeping it. Run the two readings side by side and stop just after the two. Look for a ring around the letter.

[Open the experiment](20261221163750_the_mathematics_of_juggling.html#lab-8)

Why would the previous throw matter? In [JuggleMaster 2.0.1](https://www.npmjs.com/package/jmlib/v/2.0.1) the movement flag can stay on after the quick pass. In the default style the following two then takes the flight branch. In [Juggling Tools 1.1.0](https://www.npmjs.com/package/@juggling-tools/simulator/v/1.1.0) the chosen setting keeps every two at the hand. The drawings above reconstruct these decisions with a common clock. In the original check one observation came from movement flags and the other from ball and hand positions.

The pair `12` picked out [40 differences in 227 patterns](20260819100800_grip_algebra/analysis/lean/validation/animators.json). Then came a fresh set of seven-digit patterns. It found [all 60 differences in 264](20260819100800_grip_algebra/analysis/lean/validation/animators-long.json) without a false alarm. Rotate `012` to `201`. The two is the first thing you read, and the reason it flies is the last thing on the page. Moving the pair across the join preserved all [100 differences](20260819100800_grip_algebra/analysis/lean/validation/animators-seam.json).

Try `42` as a control. You can still toss its two if you choose. To tell someone exactly what you did, add the missing instruction. [Juggling Lab](https://jugglinglab.org/html/ssnotation.html) spells that choice `2T`.

## 3. When two clocks disagree

Keep the numbers fixed and move the catches a little earlier. Listen for the first pair of events that change places.

### Cover up the high throws

Go back to the row of digits. Leave out ones, keep every two in hand and give each flight the same dwell $D$ between zero and two beats. Cover every digit above two with a scrap of paper. Provided the original pattern was valid, you can still tell how many balls you are holding at every instant. To see why, put a mark $T$ under a two and a mark $Z$ under a zero. Read a mark as one and a blank as zero.

Freeze the count just after beat $j$. First imagine that every flying ball lands exactly when its next turn begins. Only a two can occupy a hand across the beat. It could have started now or one beat ago. Give each flying ball one beat of dwell and you must also count the arrival for the next turn, unless that turn is empty or already supplied by the preceding two. Another beat of dwell brings in the turn after that. Write these [three counts](20260819100800_grip_algebra/analysis/lean/validation/word-structure.md) on separate lines.

$$
q_0(j) = T(j) + T(j - 1)
$$

$$
q_1(j) = 1 + T(j) - Z(j + 1)
$$

$$
q_2(j) = 2 - Z(j + 1) - Z(j + 2)
$$

Try $D = 1.6$. For the first four tenths of each beat use the middle line. For the remaining six tenths use the last. Below one beat you blend the first two lines in the same way. Look for a three anywhere on the page. Every expression stops at two. To put the paper tour into your hands you will have to relax at least one of the rules you just used.

### An exchange you can hear after the count goes quiet

Set $D$ to one and compare `0246` with `0642`. Imagine calling out the number of balls in your hands just after every beat. In the first pattern the calls go 1, 2, 1, 0. In the second the caller can keep saying one. Yet the second pattern has two exchanges, each a release and a catch at the same instant, in every four beats. You can trace the difference to the order of three neighbouring digits.

Suppose a long throw leaves on beat $j$. A simultaneous catch would supply slot $j + 1$. If that slot is empty, nothing arrives. If the preceding slot $j - 1$ holds a two, its ball already supplies $j + 1$. Those are the only ways to exclude a long arrival here, since $j$ itself contains a long throw. You can test for an exchange by covering the rest of the page.

$$
h(j) > 2
$$

$$
h(j - 1) \ne 2
$$

$$
h(j + 1) \ne 0
$$

Try to eliminate every exchange using only digits up to nine and no ones. Each release needs a distinct catch beat. With all those beats separate, at most half the digits can be releases. Their heights are at most nine, the others at most two. The mean is at most 5.5. This [bound](20260819100800_grip_algebra/analysis/lean/Juggling/ExchangeBound.lean) rules out six balls at any period. The small pattern `28` shows you how close you can get with an integer count. Allow height ten and the same arrangement of a hold and a high throw reaches six.

### Two catches in the same tenth of a beat

A second boundary appears when you bring the one back. Put a one in slot $j$ and let it fly for half a beat. At $D = 1.5$ a long throw due at $j + 2$ arrives at that same half beat. Look at `123`. The two keeps a ball in the receiving hand after the short catch. The three has brought the other ball to the opposite hand at exactly the same instant.

Nudge the long dwell up to 1.6. In `13` one catch now falls at 0.4, the other at 0.5. Under the early release convention the short catch has already happened, at $-0.6$. You still count eight changes in four beats in either case. To hear what changed, say the letter of the ball at release and then the letter of the very next event. In one version the same letter answers immediately.

### Which Ball Comes Back First?

Say A as the ball leaves your fingers. Keep your mouth ready to say the next letter as soon as anything happens to either ball. In the two-ball shower `13` you can get two quite different little songs out of the same four beats.

Read both columns from the release of A. The minus sign means a release and the plus sign a catch. Time wraps at the end of the cycle. Begin at 1.6 beats of dwell on the threes and cover the last column of each score, the one that tells you which balls remain in hand.

[Open the experiment](20261221163750_the_mathematics_of_juggling.html#lab-9)

In the first reading A flies for half a beat. B left on the previous three and has only four tenths of a beat left to fly. You say A, B, A. In the second reading the one leaves early enough to fit a flight of three tenths before its scheduled catch. You say A, A. That pair of sounds records an immediate return, a release followed at the very next event by a catch of the same ball.

Try changing the tape colours. The letters change, but a repeated letter stays repeated. Starting the recording a beat later only moves the pair along the loop. That makes the number of immediate returns useful when two simulators assign different names to the balls. Count round the join too.

Slide down to 1.5. In the fixed version the two catches share a row. At 1.6 they split, and their order matters again. In [312 patterns containing a one](20260819100800_grip_algebra/analysis/lean/validation/short-flights.md) the two rules gave the same number of changes at 1.6, yet 246 cyclic orders differed. All the way through that experiment the easiest question to ask aloud was still the useful one. Whose name came next?

#### Give the hands different clocks

Go back to `13`. Set the hands separately, giving the even beats 1.6 and the odd beats 1.4. The three from beat $-1$ supplies beat 2, so the even hand decides when it arrives. At 0.4 you hear B before the fixed catch of A. Swap the hands. The three now arrives at 0.6. Both scores put A first. The three has kept its place on the page throughout.

Try the same exchange on the [312 patterns](20260819100800_grip_algebra/analysis/lean/validation/hands.json). With the longer dwell on even beats the rules disagree 220 times. With it on odd beats they disagree 205 times. You might expect fifteen patterns to have changed sides. In fact 41 differences vanish and 26 appear. In all, 67 patterns notice the swap. The split between the two directions depends on where you put beat zero.

#### Where the voices meet

Give both hands the same dwell $D$ again. A one flies for a fixed time $v$ in the first score. In the second it gets at least $u$ beats in the air. Let the one leave at zero in the first score. The competing long throw due at beat two arrives at $2 - D$. When that catch reaches the fixed one, the two names share a row. A separate boundary is reached when the early release slides back a full beat onto a preceding long release.

$$
D + v = 2
$$

$$
D + u = 2
$$

The fixed flight lasts 0.5 beats and the minimum is 0.3. That puts the boundaries at 1.5 and 1.7. Try `0134` at 1.6 and [reverse it](20261221163750_the_mathematics_of_juggling.html#text-10) to `0413`. One difference disappears. At 1.7 another appears, this time in the releases. The [general rule and its assumptions](20260819100800_grip_algebra/analysis/lean/validation/clocks.md) explain why you need to watch both ends of a flight. If a pair of voices falls silent, listen for them at the other end.

### How to compare two performances

Suppose the two recordings start at different times and someone has changed the colours of all the balls. Choose a common span containing whole labelled cycles. Keep one copy of each consecutive run of identical held sets, including the run that may straddle the join. You may slide one circular list along the other. You may rename the balls once, keeping the names for the whole recording. If the lists now match in the forward direction, call their contact orders equivalent. This definition lets a pause stretch. It preserves the difference between a pair of successive events and a tie.

For a fixed set of labelled routes and holds, give every flight the same rational dwell $D = k + f$, with integer $k$ and $0 < f < 1$. All releases stay on the beat. All catches move together to offset $1 - f$. In the first part of each beat you see the state calculated at integer dwell $k$. In the second you see the one at $k + 1$. Change $f$ inside the interval and the phases stretch without changing order. [The proof in Lean](20260819100800_grip_algebra/analysis/lean/Juggling/ContactOrder.lean) even permits two clocks with different tick rates. At the endpoint one phase disappears.

In the experiment with ones the short and long throws have different rules. Across [two groups of 312 patterns in total](20260819100800_grip_algebra/analysis/lean/validation/short-flights.md), at $D = 1.6$, the fixed model and Juggling Lab gave equal numbers of changes for every pattern. In 246 the order differed. [Give one hand 1.4 beats in the model](20261221163750_the_mathematics_of_juggling.html#text-9) and the other 1.6, then swap their clocks. For [67 of the 312 patterns](20260819100800_grip_algebra/analysis/lean/validation/clocks.md) that swap changes whether the two rules agree. At $D = 1.25$ the sampled times still disagreed but all the cyclic orders matched. You can ask a much sharper question of a simulator once you know exactly which differences you are prepared to ignore.

### When Simulators Disagree

Write 13 on a strip of paper, over and over, and tape the ends together. Put a finger on a 1. Read four digits aloud. Move the finger one place and begin again. You get two ways into the same rhythm. If a pair of juggling programs agree on the second reading and disagree on the first, where would you look for the difference?

Begin at beat zero. A 1 sends a ball to the other hand for a new throw one beat later. A 3 gives it three beats. Start with the first two rows, recorded from [Juggling Lab](https://github.com/jkboyce/jugglinglab/tree/28a141ad37ae1101f9b0f5dc73f4b024bee231b8) and [gswap](https://github.com/yDgunz/gswap/tree/d14a538a4b8e90293a381a6c2dea0784a509624c). Each column gives the throws due on that beat. Move through the intervening quarter beats to see which balls are in hand.

[Open the interactive edition](20261221163750_the_mathematics_of_juggling.html#lab-5)

With 13 selected, stop at the second column. Juggling Lab gives the returning ball its 3. In gswap two balls leave together, one for three beats and one for a single beat. The brackets in [31] put those throws on the same beat. Two columns later there is a zero, an empty slot. Change the input to 31 and the brackets disappear.

The trouble begins before the first catch. The [gswap juggler](https://github.com/yDgunz/gswap/blob/d14a538a4b8e90293a381a6c2dea0784a509624c/js/Juggler.js) gives the two balls successive starting slots. When the first throw is a 1, the first ball needs that second slot too. The next throw is assigned as each ball comes back. A perfectly repeatable rhythm can grow out of the double booking.

This is where a careful test can give a reassuring answer to the wrong question. Follow either ball in that unexpected loop. Each arrives in time for its own next throw. The recorded contacts agree with those routes. A second check has to read the entire strip back, including every empty place, and compare it with the digits you typed. In the [recorded comparison](20260819100800_grip_algebra/analysis/lean/validation/external/README.md), 45 of 112 valid words using only the digits 1 through 5, up to four digits long, changed in gswap even after allowing a different starting point.

Try 2 before deciding what a disagreement means. In Juggling Lab the ball stays in the hand. In this gswap run it flies. Juggling Lab can give you the second reading too, with [2T](https://jugglinglab.org/html/ssnotation.html). Here the useful repair is to tell the other person how you read a two. With 13 you can settle the convention, take the paper round again, and still have two fingers asking for the same place.

Choose 312 and read the heights alone. Six rows give the same answer. Now include holds and watch the 2 that follows the 1. In [JMLib](https://www.npmjs.com/package/jmlib/v/2.0.1) and gswap the ball takes flight. In [Juggling Tools](https://www.npmjs.com/package/@juggling-tools/simulator/v/1.1.0) and Juggling Lab it stays in hand. Rotate one beat to 123. You still have the same three digits in the same circular order. Which program now puts two throws in one column?

The [comparison](20260819100800_grip_algebra/analysis/lean/validation/check_panel.mjs) covers every valid string of one to four digits from 1 to 5. The four external programs agreed on heights for 67 of the 112 inputs. Follow individual balls through the whole cycle and the number falls to 39. The last two rows let you check this site’s animator and FM-1 separately. The recordings sample four instants per beat. An exchange between samples can escape you.

Wrap the strip around your finger twice and 13 becomes 1313. Move your finger and it becomes 3131. Counting repetitions and changes of starting point together leaves 30 families. In four, all four external programs agreed on the contact histories for every input in the family. In thirteen they never all agreed. In the remaining thirteen the answer depended on the spelling. These numbers describe these programs and settings. They tell you little about a simulator chosen at random.

Once both routes agree, [give the two hands different clocks](20261221163750_the_mathematics_of_juggling.html#text-9). With 13 the same three can arrive on either side of the catch from the one.

Let the release times drift too. Start with a ball in each hand and a third in flight. Each time a hand lets go, have it catch the ball that was already free, halfway to the next release by either hand. A gap of 240 milliseconds gives the catch 120 milliseconds on either side. A gap of forty gives it twenty. [Two hands ticking at fixed, incommensurable periods](20260819100800_grip_algebra/analysis/studies/polytempo-clocks.md) can bring that margin as close to zero as you like while at least one ball is held at every instant. The catch was placed with advance knowledge of the next release. What could you do if you heard the cue only as it came?

### What a proof can check

Open the Lean view. Change a digit and see which proposition you are asking the computer to check. The line beginning with `example` asserts that a particular list passes the vanilla definition. Copy it with its imports into the [Lean project](20260819100800_grip_algebra/analysis/lean/README.md). The page writes the statement. The proof checker runs in the project. For a general result open [the neighbour lemmas](20260819100800_grip_algebra/analysis/lean/Juggling/Neighbours.lean) and look for the quantifier over slots. The proof has to work even on a ring so short that two neighbours are the same square.

A proof can also expose a very ordinary mistake in a calculator. The word `00505` has a particularly easy landing map. Each entry is zero or a whole lap, so each points to itself. Yet [one validator](20260819100800_grip_algebra/analysis/lean/validation/catalogues.json) reported a period of 2.5 and rejected it. It had compared the contents of repeated runs without comparing their lengths. A [local repair](20260819100800_grip_algebra/analysis/lean/validation/catalogues-repaired.json) removed twenty discrepancies in the finite test. A proof about a word, a diagnosis of a program and a successful retest each warrant a different sentence.

You can hear how much a proof depends on the observation you choose. Play the [six short studies](20261221163750_the_mathematics_of_juggling/studies.webm). Eleven seconds in, count five pulses against seven. At sixteen seconds, follow the two rings. Start counting at zero. The outer ring sounds on 0, 1, 5, 8 and 10. The inner one sounds on 0, 1, 4, 9 and 11. Both loops have sixteen slots.

Slide a window four slots wide around each ring. Every sequence of hits and rests occurs equally often on the two rings. Even the number of hit pairs at each cyclic distance agrees. Widen the window by one slot. The inner ring opens with three hits where the outer ring can fit at most two anywhere. [Lean checks both loops](20260819100800_grip_algebra/analysis/lean/Juggling/MatchedRhythms.lean). Would a flexible handle still be vibrating at that third hit? The [experiment with material memory](20260819100800_grip_algebra/analysis/studies/README.md) needs a sensor to answer that question.

## 4. Rearranging the throws

Now put the clock back where it was. What freedom do you have if the only things you can move are the digits?

### Three ways to turn a row of cards

With the cards still on the table, try to run `0134` backwards. Reading from the right gives `4310`. Both the four and the three send a ball to square zero. Instead, put each height where its ball lands and read that row in reverse around the ring, keeping zero fixed. You get `0413`. In [Juggling Backwards](20261221163750_the_mathematics_of_juggling.html#text-10) you can check what happens to the pairs of catches when you reverse twice.

Turn `531` round by a different rule. Read from the right and subtract each digit from nine. You get `864`, a six-ball pattern. The original three balls and the new six add up to your chosen ceiling. [Change the ceiling on paper](20261221163750_the_mathematics_of_juggling.html#text-11) and the sum changes with it. You have switched the question from what an individual ball does on its way back to how much room each number leaves below a limit.

Finally, keep all the cards and release the order. [The Arithmetic of Contact](20261221163750_the_mathematics_of_juggling.html#text-7) lets you compare the legal circles one at a time. If you have only ten beats before the next passage of music, take those circles to the [rehearsal table](20261221163750_the_mathematics_of_juggling.html#text-12). You can ask for a short return, few exchanges or many paired catches. Before choosing a winner, decide which event you want the audience to hear.

### Juggling Backwards

Write `0134` on a piece of glass. Turn it round and read from the other side, taking care to turn the individual numerals the right way up again. You get `4310`. Try juggling the result on paper. The four and the three both ask for square zero.

Imagine running a film backwards. Your first throw on the return journey used to be a catch. Before turning the glass, make a second row. Under each destination write the height of the throw that supplies it. That row reads `0314`. Keep square zero where it is and read round the ring in the other direction.

[Open the experiment](20261221163750_the_mathematics_of_juggling.html#lab-10)

That gives `0413`. Press the button twice and the original comes back, down to its starting point. For a throw from $i$ to $i + h$ the return trip starts at $-(i + h)$ and ends at $-i$. The distance is still $h$. You can find the same construction, with a different choice of origin, in [Ben Beevers’s guide](https://www.jonglage.net/theorie/notation/siteswap-avancee/refs/Ben%20Beevers%20-%20Guide%20to%20Juggling%20Patterns.pdf#page=37).

Now draw two marks on the glass. The one in slot $j$ supplies $j + 1$. A long throw supplies $j + 2$. At a long dwell of 1.5 and a short flight of half a beat both arrive at $j + 0.5$. Count this as B. Turn the glass. The long throw starts at $-j - 2$, the one at $-j - 1$. The two starts are neighbours.

Under the [early release rule](20260819100800_grip_algebra/analysis/lean/validation/short-flights.md) at 1.7 the one leaves a whole beat early. Those neighbours now leave together. Count this as P. Compare B on one side with P on the other. The [Lean proof](20260819100800_grip_algebra/analysis/lean/Juggling/Neighbours.lean) follows each marked pair through the reversal. To turn the two catches into two releases you quietly did something else as well as turning the glass. You changed clocks.

Try to pair up the patterns that have only the catch condition with those that have only the release condition. Reverse each pattern to find its partner. In the [larger search](20260819100800_grip_algebra/analysis/lean/validation/clocks.md) each pile contains 25,498 patterns. The equal totals follow from the pairing. In the smaller sample of 312 patterns containing a one there are 33 in each pile and another 33 with neither condition. The third pile has no reason to follow the first two. When the search grows, it holds just 4,843.

### The Other Half of Nine

Put nine beads on a wire. Slide three towards you and six away. The next wire gets the same treatment, and so does the one after it. Viewed from your end the row reads `333`. Walk round the table and you see `666`. Each wire still carries nine beads.

Try an uneven row. Take five beads on the first wire, three on the next and one on the last. From the far side you meet the last wire first. Its eight unused beads begin the new word. The others supply six and four. Try to guess the number of balls in `864` before turning the frame.

[Open the experiment](20261221163750_the_mathematics_of_juggling.html#lab-11)

Every digit and its partner add up to nine. The two averages therefore add up to nine as well. This explains the ball count. To see why every partner is jugglable in the formal sense, follow the landing slots. Number the wires from zero. The wire that used to have index $i$ now has index $p - 1 - i$ and height $9 - h(i)$. Its new destination is

$$
(8 - (i + h(i))) \bmod p
$$

Reflecting every old destination about the same point keeps distinct places distinct. Turn the frame twice and every wire resumes its old position. The argument works with any fixed ceiling $H$ if you put $H$ beads on every wire. Replace eight in the formula by $H - 1$.

In [the count through ten beats](20260819100800_grip_algebra/analysis/lean/validation/generated.json) the three-ball and six-ball shelves each have 66,569 patterns after rotations and repetitions are identified. The four-ball and five-ball shelves have 184,113 apiece. There is one apparently lonely nine-ball pattern. Enter `9` and turn it over. Its partner is the empty hand, which the positive-ball count left outside the room.

### The Arithmetic of Contact

Deal four cards face up. Give them the digits 0, 2, 4 and 6. With the zero on your left, try to lay the other three down so that every card points to a different place. Count to the right by the value of the card, wrapping back to the first card at the end of the row.

At the two, take two steps. You arrive at the six. Now try the six. Its first lap costs four steps, leaving two more, enough to reach the two. The other cards point to themselves. All four places are taken once. You have found a permutation of the places by choosing a particular permutation of the cards.

[Open the experiment](20261221163750_the_mathematics_of_juggling.html#lab-7)

Switch to `0642`. The mean is still three, and the same two numbers trade places on the landing diagram. Call out the number of balls in your hands after each beat with a dwell of one. In `0246` you pass through a moment with empty hands. In `0642` one ball is always there. Try drawing the little join between the last two and the first zero on your cards.

Here is a shortcut for words without ones. Begin with one ball in hand on each beat. Add one if the current digit is two, then subtract one if the next digit is zero. A held two contributes now and again on the next beat, when it takes the place of an ordinary catch. That cancellation leaves just two neighbouring cards in the [count formula](20260819100800_grip_algebra/analysis/lean/validation/word-structure.md).

Keep the two and the four and deal a second copy of each. Lay out [`2424`](../demo/holding_numerology/arithmetic.html#s=2424&k=1). Double every height, then triple the original heights. You can go on multiplying by any positive integer and the landings will still fit. Slide the two fours together to make `2244`. From the first two you land on a four that already claims that place.

Put `2424` back and mark the fours in pencil. Let every card move two places, then give the marked cards their extra two steps. The only places left for them are the ones they would have occupied after the first move. So the extra shift must carry the set of marks onto itself. Once it does, repeat that shift as often as you like. For [any two heights](../demo/holding_numerology/README.md#two-heights), a row closes exactly when the length of its shortest repeating block divides their difference. Here the block `24` fits twice in the row.

Bring a third height into play. The digits of [`531`](../demo/holding_numerology/arithmetic.html#s=531&k=2) add up to nine. Double them and the sum is eighteen. Both sums reduce to nine, yet all three doubled throws land in the same place. On a closed row the digit sum is the number of beats times the number of balls. The digital root tells you what remains of that product after repeated digit sums. To see the collision you still need the positions.

Enter `23456` and go through the three orders. The counts stay put. Watch the return time instead. You can shorten a thirty-beat rehearsal to ten without changing a single digit in the pack. To find the shortest return in a larger hand, take the cards to [the sorting table](20261221163750_the_mathematics_of_juggling.html#text-12).

### Can You Juggle the Same Numbers Differently?

You have ten beats before the music changes. Four balls have to return to their starting assignments and the same hand must be ready to begin again. Someone has written the five digits `23456` on the rehearsal sheet. You may move them about. Can you finish on time?

There are 120 ways to line up five different cards. Treat five choices of where to begin as one circle and you have 24 circles. Most send two balls to the same slot. The table keeps the three circles that work and lists each from its smallest rotation. Choose the shortest return.

[Open the experiment](20261221163750_the_mathematics_of_juggling.html#lab-12)

Take `25364`. The two leads to the three and the three back to the two, a trip of five beats. The five makes its own circuit. Six and four share the remaining ten-beat route. At ten all three circuits and both hands are ready. With either of the other orders the slow circuit takes fifteen beats, and the hands demand a second lap.

Change the cards to `022842` and minimise the number of exchanges at one beat of dwell. Two orders tie. Imagine having to pass every ball to a partner at some point in the rehearsal. Exclude patterns with a permanent hold. The order `028242` disappears. Its three twos occupy every other place, keeping one ball in the same hand indefinitely. The remaining winner is `022248`.

The search prunes a branch as soon as a second card claims an occupied slot. It keeps whole repetitions in the inventory and uses the shortest spelling to time the return. The [larger search](20260819100800_grip_algebra/analysis/lean/validation/word-structure.md) groups shortest spellings only. Neither search judges the comfort of a catch. Put the ten-beat winner into [the moving diagram](20261221163750_the_mathematics_of_juggling.html#part-1), take four balls and find out which hand you wish you could spare.

## 5. A tour through every grip

Set the height cards aside. On the back of each card draw the balls you would like to have in hand together. Can you visit every card before any ball waits too long?

### Can you perform a walk through the cube?

Cut out five paper discs and write a letter on each. Put two on the table and keep the others to one side. Each time you move a disc you must leave either two or three on the table. Try to show every possible group of two and every possible group of three, then come home. Before you look for a route, pick one of the absent letters and ask how long you can afford to make it wait.

You can promise yourself a complete tour in twenty moves. There are ten choices of a pair and ten ways of leaving a pair out. A tour that short has to spend each visit on a fresh combination until the last move closes the loop. Follow the [twenty-move tour](20261221163750_the_mathematics_of_juggling.html#text-4) and watch the longest wait. One letter stays out for seven moves. On the longer tour you spend six extra moves visiting familiar groups. Suddenly every missing letter comes back within five.

Four is out of reach. Look down at the original pair. You owe three letters a place on the table, and in the next four moves you can add a letter only on the first and third. The third arrival has to wait at least until move five. Read the [Lean statement](20260819100800_grip_algebra/analysis/lean/Juggling/Certificates.lean) aloud with that in mind.

$$
(\exists p,\, \mathrm{Feasible}\;5\;1\;p\;d) \iff 5 \le d
$$

For five balls, changing one contact at a time, some period $p$ meets your deadline $d$ exactly when you allow at least five steps. The word “some” is doing real work. The proof gives you a period of 26 for the tight deadline. Could you save two moves? A [search through the possible orders of catches](20260819100800_grip_algebra/analysis/lean/validation/coverings.md) rules out every shorter tour. [With seven discs](20261221163750_the_mathematics_of_juggling.html#text-13) the shortest tour that brings each back within seven moves takes 80 moves. [With nine](20261221163750_the_mathematics_of_juggling.html#text-14) you can visit every one of the 252 states exactly once and still bring each ball back within nine moves. Now try to put the tour into your hands. What would you have to change in an ordinary siteswap to visit even one of those triples?

### The Geometry of Return

Cover the centre of the wheel with a coin. Choose a ring and follow its pale stretch clockwise, all the way to the colour coming back. At the top you may have to carry your count past the little mark where the drawing begins. The ball has no occasion to come back just because you have turned the page.

There are five rings, one for each ball. Each step changes whether one ball is held. A catch adds its letter to the centre, a release takes it away. Keep either two or three letters there at all times. This is a puzzle about which balls are held together. You can play it with five coins, turning over a single coin at a time.

[Open the interactive edition](20261221163750_the_mathematics_of_juggling.html#lab-4)

Lift the coin. There are ten possible pairs in the centre and ten triples. Ask for a walk that visits every one of them and comes back to the start. In the shorter of the two walks here, each set appears once in twenty steps. Mathematicians call such a circuit a Hamilton cycle. These two sizes of set form the middle levels of the five-dimensional cube. [Torsten Mütze’s theorem](https://arxiv.org/abs/1404.4442) gives such cycles for the middle two levels of every odd-dimensional cube of dimension at least three.

Leave the wheel on twenty steps and jump to the longest absence. Count forward until your letter comes back. Seven steps. Elsewhere the same ball returns in three. Now give the walk permission to revisit a set it has already used. On the twenty-six-step route every absence lasts five steps. The extra room goes to the ball that had to wait longest.

Could you promise four? Start anywhere with two letters showing. Three are missing. The first step has to be a catch, since a release would leave just one. Then you have to release, catch and release. In four steps you have had only two chances to bring back the three missing letters. Every covering walk visits a pair, so every such promise fails somewhere.

Five is therefore the tightest possible guarantee under these rules. The [checked walks](20260819100800_grip_algebra/analysis/lean/Juggling/Five.lean) and [proof of the bound](20260819100800_grip_algebra/analysis/lean/Juggling/Certificates.lean) give you a route. A separate [exhaustive search](20260819100800_grip_algebra/analysis/lean/validation/coverings.md) shows that the 26 steps are necessary. Even if you allow a sixth step of waiting, you cannot shorten the tour. Each step counts a change of contact. Finding a way to juggle the walk would still require a clock, hands and flight paths.

On the longer walk stop at step two, then step four. Both times the centre reads DE. Advance once from each stop. The first time A arrives, the second time B. Far enough into the walk, even a perfectly legible centre needs a memory.

Try the same choice with seven balls in [The Mathematics of Waiting](20261221163750_the_mathematics_of_juggling.html#text-13). Start with 567 and see which ball has waited longest.

### The Mathematics of Waiting

Write the numbers one to seven on seven scraps of paper. Pull 5, 6 and 7 towards you. Leave the other four on the far side of the table. Slide 1 across to join your three, then send it straight back. Your side of the table looks exactly as it did a moment ago. Which number should you take next?

In the experiment, leave the wait limit at seven. Advance one step at a time. At step zero the near side reads `567`. At step two you see `567` again. Take one more step and you will see the decision that the two identical pictures concealed.

[Open the experiment](20261221163750_the_mathematics_of_juggling.html#lab-13)

This time you take 2. The first time, 1 had been away for seven steps, counting across the join where the end of the tour meets its beginning. Now 2 has waited its turn. For the next few minutes you can read the life of each ball along one line of the score. A square is a moment in the hand. Count the hollow circles between squares to see how long the ball was away.

#### What do ten extra steps buy?

Treat the near side as everything you have in your hands. A catch brings one ball in and a release takes one out. Keep three or four balls near you. Starting with three forces your next move to be a catch, then a release, then a catch. All four balls on the far side need a turn. The first four chances to catch them come on steps 1, 3, 5 and 7. One of them must wait at least seven.

There are 35 ways to choose the three in your hands. There are also 35 ways to choose the three you leave out when you hold four. Visit all 70 sets and come back to the start. Give yourself nine steps of waiting and choose the longest absence in the experiment. Follow the highlighted row from zero to nine. The tour covers every set in exactly 70 moves. One stretch of nine passes without that ball touching a hand.

Lower the limit to eight. The tour grows to 80 steps, and the longest wait falls all the way to seven. Try to make a wait of eight with your paper. A ball leaves on a release. The next step is a catch, and every second step thereafter is another catch. A return can happen only an odd number of steps after the release. You can spend the eighth step on another ball. You cannot spend it catching the one that has been away since zero.

On [five balls](20261221163750_the_mathematics_of_juggling.html#text-4) the numbers change in the same way. A twenty-step tour lets one ball wait seven. The shortest tour that promises five takes 26 steps. If you have found one such tour, you have found them all in a precise sense. Move the starting mark and rename the balls once throughout the score. Those two freedoms account for every shortest solution for five.

#### Write down only the catches

Return to seven balls and the limit of seven. Give the four waiting balls the four appointments you counted earlier. There is no room to call the same number twice. If you know the next four catches, you know exactly which four balls are missing now. Cross out the first number when you catch it. The next number you uncover at the far end of the row tells you which ball to release.

Here is the whole 80-step tour in forty catches. Each digit names a ball, so you can set aside the usual siteswap reading of a digit as a height. Read them as you would read names on a waiting list, returning to the beginning after the final seven.

`1234152673415634257162351246573164723547`

Cover everything after `1234`. The numbers you cannot see among those four are `567`, the ones near you. Slide the opening one place right. You read `2341`. Look at the next catches at steps zero and two to see both windows. The missing set is unchanged, so `567` reappears. Now the next catch is 2. A record of which balls you hold can lose the order in which you owe them a turn.

#### Why you cannot stop at 78

Imagine shortening the list to 35 catches. You would need to see every set of four exactly once through the opening. Make the opening one digit narrower and you would also need every triple exactly once. The first requirement accounts for the moments before a catch, the second for the moments just after. Mathematicians study such circular lists under the name [universal cycles](https://arxiv.org/abs/0809.3725). Here the same list has to work at two widths.

Pick a digit and count how often it occurs. Call the number $f$. Each occurrence passes through four positions in the wider opening. Of the 35 required sets, exactly twenty contain your digit, since you can choose its three companions from the other six in twenty ways. Subtract those twenty appearances to count the extras for your digit.

$$
4f - 20 = 4(f - 5)
$$

Every digit needs at least five places on the list. If even one quartet repeats, all four of its members need a sixth place. The list jumps straight from 35 to at least 39. At exactly 39 the four extra places are used up, so every repeated quartet must be the same quartet. You can try to make a circle by writing those four numbers first.

The [exhaustive search](20260819100800_grip_algebra/analysis/lean/validation/coverings.md) tries both remaining lengths, 35 and 39. At every extension it checks the last three and four digits, then brings the beginning round to check the join. Neither length works. The forty catches you have in front of you do. [Lean checks the walks](20260819100800_grip_algebra/analysis/lean/Juggling/Certificates.lean) and [the odd waiting times](20260819100800_grip_algebra/analysis/lean/Juggling/Deadline.lean). The exclusion of shorter lists still relies on the separate search.

#### How many ways back?

Go back to your forty digits. Circle every digit that appears six times. You will circle five different names. The other two appear five times each. Could another shortest tour distribute the work differently?

A seventh appearance of any digit would put it into eight extra windows of four. You have only five extra windows to spend. So the five spare places in your list go to five different digits. Each of those digits belongs to four of the five extra windows. Lay the five circled names on the table and take one away in turn. You have just made all five repeated quartets.

Start at either appearance of any repeated quartet. That gives ten places to cut the circle. Name its first four digits in order, then give the fifth frequent digit the number 5. Name the remaining two as you meet them. [Listing all the resulting strings](20260819100800_grip_algebra/analysis/lean/validation/symmetry.md) gives 92. Why does dividing by ten leave a remainder?

$$
8 \times 10 + 6 \times 2 = 92
$$

Eight tours give ten different strings apiece. On six others you can move eight catches along, change the names and read exactly the same tour. Your ten cuts give only two different strings on each of those circles. That makes fourteen tours up to renaming and choice of start. Read each backwards and you can lay them out in seven pairs.

Draw four circles on your side of the table, one for each hand of two jugglers. Stop just after the first catch and put 1, 5, 6 and 7 in the circles from left to right. Each time you push a scrap away, put the next one you take in the circle you just emptied. Read across after eighty moves. You have 5, 7, 6 and 1. Put a finger on the 6. It’s home. The other three need two more trips round the score to get back to their own hands.

Try a fifth circle. Leave it empty at the start. Counting the next catch as one, put catches 36 through 39 in the circle that was already empty before the release. On every other catch follow the old rule. After eighty moves even the empty circle is back where it started. [All fourteen tours](20260819100800_grip_algebra/analysis/studies/continuation.md#which-hand-gets-the-ball) close in one round with a spare hand, though the places to use it vary.

#### Two more scraps

Cut two more scraps and write 8 and 9. Choose nine balls above and move the wait limit from nine to eleven. The tour stays at 252 steps. There are 126 choices of four and just as many of five, and this time you visit each exactly once. [See how eighteen catches generate the whole tour](20261221163750_the_mathematics_of_juggling.html#text-14).

On paper you can hold four balls together as easily as three. To turn this into a juggling pattern you would still have to decide who holds them, how the hands share the work and how much time passes between changes. In [ordinary two-hand siteswap under the assumptions used here](20261221163750_the_mathematics_of_juggling.html#part-1), the count stops at two. The scraps let you ask a question that a pair of hands would interrupt.

### A Turn of Nine

Write this line across the top of a sheet. Draw a ring around every 8 and 9.

`125643815942675948`

Copy the line underneath. Leave the circled numbers alone. Add one to each of the others, turning 7 into 1. Your second line begins `23675`. Keep copying the most recent line until you have seven rows. An eighth would take you straight back to the top.

Each digit names the next ball you catch. Read the rows as one continuous loop. You can now visit every way of holding four or five of the nine balls exactly once. Even the last ball you let go of comes back within nine changes of contact. The two circled numbers do as much work as any of the others.

#### The first release

Cover everything except the first five digits. Those five balls are away. You hold `3789`. Catch 1 and slide your opening one place to the right. A 3 has just entered from the far edge. Release 3. Count from that release until you catch 3, giving a step to each catch and each release.

You catch 2, 5, 6, 4 and finally 3. Four releases fall between those five catches. The same count works anywhere on the page provided every strip of five contains five different names. At the end of a row try reading across the join. At the bottom right keep going from the top left.

$$
5 + 4 = 9
$$

[Open the experiment](20261221163750_the_mathematics_of_juggling.html#lab-14)

#### Two ways to miss

Set the shift to two and ask for the first problem. At position 16 you read `94834`. You would need two missing balls with the same number 4. The list fails before you even start counting sets.

Now set the shift to five. All 126 windows pass the test. Find the first repeated five and move back one place. At positions 17 and 18 you read `48673` and `86734`. The 4 leaves by one edge and comes in by the other. You start both times with `1259` in your hands. You have kept your promise about the wait and missed seven sets on each level.

Return the shift to one. Count the five missing names before a catch and the four still missing just afterwards. Ignore their order. Each counter reaches 126, the number of ways to choose four balls from nine or to leave four out. Taking the complementary sets tells you exactly what you held.

$$
2 \times 7 \times 18 = 252
$$

Each step accounts for one state. With 252 states to visit you have no step to spare. [The Lean proof](20260819100800_grip_algebra/analysis/lean/Juggling/Certificates.lean) checks the closed walk and proves that 252 is the minimum for every wait limit of nine or more. For a smaller limit [the waiting bound](20260819100800_grip_algebra/analysis/lean/Juggling/Deadline.lean) rules out any tour. Try changing the limit in [the earlier experiment](20261221163750_the_mathematics_of_juggling.html#text-13). With five or seven balls, a longer wait can buy a shorter route. With nine you have already reached both limits at once.

#### Why circle two numbers?

Look down the column of the first 8. You catch it once there in every row, and once more near the end. That makes fourteen catches. Pick any of the fourteen uncircled columns. Read down and you will see every number from 1 to 7 once. Each of those balls also gets fourteen catches.

You could balance the numbers another way. Write nine rows of fourteen and shift all nine names. This idea has a close relative in [a problem posed by Knuth](https://arxiv.org/abs/2007.07164). Merino, Mička and Mütze proved that a cyclic shift works for the middle levels when you prescribe how the labels change between blocks. Their problem leaves you free to choose which missing ball comes back next. Here the oldest absence must end first.

[An exhaustive search](20260819100800_grip_algebra/analysis/lean/validation/symmetry.md) tried every possible first row under each of these two rules, including the windows running over its edge. Moving all nine names by one gives no solution at 252 steps with a nine-step limit. Moving seven gives 56 rows starting with 1. Once you let yourself rename the balls and start anywhere, only two tours remain in that family. Read one backwards to get the other.

Why do the missing sets come in sevens when you shift by five? Cut the page into rows. You have the same seven strips as before in a different order. Only windows across a cut can change. Every time you move down one row, all seven moving names advance by five again. Repeating this shift visits all seven names before returning to the first. A missing set contains some of those names and cannot contain them all. Its six other shifts are distinct and missing too.

#### A different fold

The sheet records identities. To juggle it you would still need to assign hands and flight times, and sometimes hold five balls at once. If you want another paper experiment, cut the 126 catches into three rows of 42. Cycle the names within each of the groups `123`, `456` and `789`.

Try this first row. The next one begins with 2 because 1 advances to 2.

`124356724158376158943712658973268174956381`

Count from one. At position 30 you see `32681`. At position 39 you have only `6381` left on the line. Bring down the first digit of the next row and you get `63812`. Arrange both windows in increasing order. Twice you are missing `12368`, so twice you are holding `4579`.

Could another first row save the fold? [The exhaustive search](20260819100800_grip_algebra/analysis/lean/validation/symmetry.md) rules out all three-row tours with these rotating triples at 252 steps and a wait limit of nine. Together with the earlier searches this means that any further solution must have no rotational symmetry, even if you are allowed to rename the balls.

Go back to the seven rows. Keep every 1, 8 and 9 in place and erase everything else. You have 84 blanks. Try filling them differently. For this choice of three balls, and for all 83 other choices, [the only completions](20260819100800_grip_algebra/analysis/lean/validation/symmetry.md) give you the original tour up to renaming the six erased balls. [What happens if you keep just two?](20261221163750_the_mathematics_of_juggling.html#text-15)

## 6. Reconstructing a performance

Hand the finished strip to a friend. Let them cover most of it. You know how to build a tour now. How much of the strip do you need to see to recognise this one?

### How Many Balls Must You Watch?

Put a ring around the eighth ball and let the other eight fade from view. You still hear every catch. Write a dot for each sound and an 8 whenever you see the ring. In the first eighteen places you write two eights, at 7 and 18. The next line looks exactly the same.

Seven rows later you have a complete record of one ball. The experiment offers you two ways to fill the dots. Look at the ninth catch in each version. One row brings back the ball from the third position. The other gives you a ball you have yet to see.

[Open the experiment](20261221163750_the_mathematics_of_juggling.html#lab-15)

#### A clock you cannot turn over

Start both records at the same tick and keep reading forwards. You can rename a hidden ball if you change its name everywhere. No such change can make the third and ninth catches of the same ball into catches of two different balls. The difference survives even if you peel off all the numbers.

These are [the nine-ball tours](20261221163750_the_mathematics_of_juggling.html#text-14) with four or five balls in hand, one change of contact per step and a wait of at most nine steps. The clock here counts catches. A release falls between each pair of ticks. A full record has 126 ticks and 252 steps. The numbers tell you which ball returns, so reading them as siteswap heights would give you a different problem.

Count the ticks from one 8 to the next. The gaps alternate between eleven and seven. Read backwards and choose where to begin. You can make exactly the same marks. Ball 9 has its own alternating gaps of six and twelve. Try watching it alone, then watch both together. The backwards reading that fits the eights puts the nines one place too early.

For nine balls the counter compares all rotationally symmetric optima. You get 36 different records once you include all starts and both directions, giving hidden balls their names in order of appearance. Any two complete schedules distinguish these records. Even a single ball numbered 1 through 7 will do. If an asymmetric optimum exists, it lies outside this counter.

#### Three balls that keep a secret

Switch to seven balls. Keep 1, 5 and 7 visible. Here are the two lists under the dots.

`1234152631745327465132741267341675246357`

`1234156241735427635124731647321675236457`

Your three balls agree all the way round. At the seventh catch the first list brings back the second ball. The second list introduces a sixth ball. Put a ring on 2 and the ambiguity disappears. Take off the other three rings. You still know which tour you saw.

The seven-ball comparison includes [all shortest tours at the tightest deadline](20260819100800_grip_algebra/analysis/lean/validation/symmetry.md). Fourteen circular orders give 368 records on a clock with a fixed start. Among all pairs of different records, 80 pairs share three complete schedules. None share four. With five balls the largest overlap is just one. In that case any two rings are enough.

#### How many rings guarantee an answer?

Take two different records and lay them on top of each other. Keep only the balls whose complete schedules match. As long as you put the rings on those balls, you cannot tell the records apart. Let $m$ be the largest number you can keep for any two different records in your collection. The smallest number of rings that works no matter where you put them is $r$.

$$
r = m + 1
$$

One more ring than the largest overlap must land outside it. That is the [general rule checked in Lean](20260819100800_grip_algebra/analysis/lean/Juggling/Reconstruction.lean). To use it you still have to specify your collection and [count the overlaps](20260819100800_grip_algebra/analysis/lean/validation/reconstruction.md). If you get to choose a revealing ball in advance, the number can be smaller.

#### Two rings without a symmetry assumption

Go back to nine balls. Clear your selection and mark 1 and 3. Between them they occupy 28 of the 126 places. For a moment forget the seven rows. Allow the other seven balls to fill the 98 blanks in any order that gives a shortest tour with the same nine-step wait limit.

Pick a hidden ball. You know something about its company before you know a single one of its positions. Every four-ball set has to appear once in the window of missing balls. How many of those sets contain your ball and both marked balls? You need one more ball and have six left to choose from. On widening the window to five, you choose two of those six. This gives fifteen sets. A proposed schedule for the hidden ball must meet both counts.

[The full search](20260819100800_grip_algebra/analysis/lean/validation/reconstruction.md) leaves one completion for 1 and 3. Try 1 and 2. Again there is only one. Advance the starting point by eighteen catches and these two results give you 2 with 4 and 2 with 3. Continue round the seven moving names. You now have fourteen pairs that determine this tour even if you admit every possible asymmetric competitor. For the other 22 pairs, the unrestricted question remains open here.

Leave just the ring on 1. The counter still shows one, but read the line underneath it. This time you know which symmetric tour you saw. Whether those fourteen marks alone force the other 112 catches remains open here.

### When a Catch Goes Missing

Watch ball 1. It appears at the first catch and again at the eighth. At the twenty-first catch you still have two possible tours. Advance the strip by one square. The ball you are watching is nowhere in sight, and now you know which tour you saw.

The clock starts at the same place as in [the previous experiment](20261221163750_the_mathematics_of_juggling.html#text-15). Each square stands for one catch, however long the interval between catches. For nine balls you are choosing among 36 shortest tours with rotational symmetry and a wait of at most nine changes of contact. You can rename the balls once. You cannot move the starting line.

[Open the experiment](20261221163750_the_mathematics_of_juggling.html#lab-16)

#### The difference between a dot and a hole

Cover square 22 with your thumb. The other tour comes back. It would have put ball 1 there. A dot rules that out. Your thumb leaves both possibilities open.

Now keep only catches `1, 32 and 40`. They all belong to ball 1. You can still identify the tour. Try hiding any one of the three. Among the fourteen catches of this ball there are 91 pairs, and every pair has a rival. Of the 364 triples, `197` suffice. If your recorder logs only sightings, the first decisive triple ends at catch 40.

Suppose someone else chooses what to hide. Line up the whole strip with each rival, trying every possible choice of the marked ball. Count the squares that disagree. The smallest count is 16. To make a rival fit you must cover every difference with that rival. You can safely leave one fewer gap than that.

$$
16 - 1 = 15
$$

Each strip has fourteen marks. For every mark lost on one side there is one gained on the other. The nearest rival therefore misses eight of your marks. Even if you lose any seven sightings, the remaining seven suffice. Choose ball 8 instead and two tours fit even a perfect record.

#### Take away the symmetry

Keep all fourteen marks for ball 1. Try to place a second ball in the empty squares. Its catches must be at least six places apart, even across the seam. There must be 21 stretches of four consecutive catches containing both balls and 35 stretches of five. These tests still leave `71,109,406,270` possible schedules for that second ball. How many can share the strip with seven more balls? The question of uniqueness for ball 1 remains open here.

Try balls 3 and 4 together. Even allowing asymmetric tours, their first `111` squares force the remaining fifteen squares of those two schedules. The [earlier search](20260819100800_grip_algebra/analysis/lean/validation/reconstruction.md) then fixes the other seven schedules. A shorter observation might work. Even a single gap anywhere in the full pair of strips is harmless. Count how many of the fourteen marks of each colour you have left.

#### Two hands on the same beat

Follow the third ball in the ordinary siteswaps `3` and `423`. In both, starting the count at zero, it leaves on beats 2 and 5 of every six, alternating hands. You could follow it forever. To tell the patterns apart you need to look elsewhere.

In `(4,4)` and `(4x,4x)` even all four balls give you identical groups of arrivals. Write down which hand receives each ball and you can see the crossing. In `[33]` two balls travel together to the same hand. Give them one timestamp and keep both names. In the mixed rhythm `41x(4x,3)` two balls leave together on beat 2, yet only one arrives there by air. You were already holding the other one.

The [notation](https://jugglinglab.org/html/ssnotation.html) tells you what to ask the animator to play. In ten examples the hand contact of each ball agreed between Juggling Lab and the Lean model at all 312 sampled instants. To make this comparison you must also agree on how long the hand keeps a ball and whether a short throw leaves the hand.

#### Where is the middle with six balls?

Hold three of six balls. Catch one and you hold four. Release one instead and you hold two. If you want to explore every combination while changing one contact at a time, you can choose either two and three or three and four as your permitted hand counts. In both versions the shortest tour at the tightest wait limit takes `48` changes. The wait limits differ, seven changes in the first version and five in the second.

Take any one ball. Ten of the twenty possible triples of missing balls contain it. At the tight limit each occurrence of its name on the catch strip accounts for three consecutive triples. Three occurrences would cover only nine. You need at least four per ball. Each catch comes with one release, and [both constructions](20260819100800_grip_algebra/analysis/lean/validation/observations.md) attain the bound.

$$
6 \times 4 \times 2 = 48
$$

Choose four balls in the experiment. With two or three in hand, ball 1 leaves three possibilities out of 22. Switch to one or two in hand and it leaves two out of six. In both examples adding ball 2 settles the question.

With six balls the larger catalogue can be easier to narrow down. For three or four in hand, watching balls 1 and 2 in the first example of the [enumeration](20260819100800_grip_algebra/analysis/lean/validation/observations.md) leaves just three tours out of 598,680. For two or three in hand, the same choice in the corresponding example leaves seven out of 8,184. In both cases ball 3 breaks the tie. The size of the catalogue alone is a poor guide to how many tours will survive.

#### Did you drop it?

Imagine hearing the second and third catches of a cascade while the first is lost in noise. At the fourth catch the first ball should be back. If it rolled away, the empty square at the start has consequences for every later appearance of that ball. Mark the exit, record the pickup separately and look for the next stretch of steady rhythm.

[Benjamin Outram](https://www.benjaminoutram.com/writing/juggling-motion-tracking-data-free-download/) tracked three balls and two hands with OptiTrack at Keio University. He used the data in the VR game Neutrino. The 30 frames of his animation clip `cL.csv` cover one sixth of a cascade. The file gives positions without marking catches. Its companion `cR.csv` mirrors the movement.

Use frame 1 as a baseline. Count a new pair when a ball and its nearest hand are closer than your limit in file units. At 0.11 only ball 1 enters on the left. At 0.14 ball 3 enters on the right before ball 1 on the left. At 0.17 only ball 3 enters. Ball 1 starts inside the limit.

Changing the limit changed the sequence in all 68 clips. To check the dot in square 22, compare it with catches, releases and drops marked independently on synchronized video.

### Ten Beats to Name a Pattern

Cover the last column of two strips of paper. On both strips the first two beats are empty. Then you catch and throw A, B, C and A in turn. Two empty beats follow. B comes back. You have seen nine beats and could still exchange the strips without anyone noticing.

Move the first slider to ten. On the strip before the drop the next ball is C. Move the other slider. After the restart it is A. The first strip reads `003555` and the second `003564`. You can decide between them without knowing which ball rolled away.

[Open the experiment](20261221163750_the_mathematics_of_juggling.html#lab-17)

#### What counts as one reading?

Each strip begins at beat zero. The top letter tells you which ball arrived for that beat, the bottom one which ball you threw. With half a beat of dwell you catch the ball half a beat before throwing it. A held two makes no flight. The letters stay with the balls throughout a strip. You can give them fresh names on the other side of the interruption.

Choose six digits from zero to six, with repetitions, whose sum is eighteen. Keep a row if its six landing positions are distinct around the circle. This gives `883` three-ball siteswaps. The starting square matters. You can write the cascade as `333333`. Shorter repeats are welcome.

Select `423423` and show 36 beats, a common period of all the labelled records here. With only catch times the 883 rows fall into 51 groups. Adding throw times gives 192. Keeping the ball names for catches alone gives 475. Four patterns still fit your marked catches. Look at their different choices of when to open a hand.

#### Eight squares on a ten-beat strip

Restore both rows of letters. Ten consecutive beats distinguish every pattern in the catalogue. You can even cover beats 3 and 7. The same eight squares work for every pattern. With seven squares chosen in advance you will always miss at least one distinction, however far apart you place them.

Why ten? Follow a ball released on beat 3. Even a six brings it back for beat 9. On beat 4, if you see a release but no return by the end, only a six can explain it. Now only the last digit might have two possible flight heights. Their difference is one. The total must be eighteen, and changing a blank into a hold would change the total by two. The [full argument](20260819100800_grip_algebra/analysis/lean/validation/recovery.md) also explains how to locate the holds.

On the [nine-ball strip](20261221163750_the_mathematics_of_juggling.html#text-16) you knew the tour you wanted to distinguish. For ball 1, exactly 350 triples of positions identify that tour among the 36 symmetric possibilities. In 197 triples you catch the marked ball three times. In the other 153 you catch it twice and see another ball once. Here you have to pick the same squares before you know which pattern anyone will juggle.

#### A wrong letter costs two

Use both letters for 36 beats. Even after the best renaming, any two different patterns disagree in at least six columns. A covered column can hide one difference. A wrong letter can move you one step away from the right answer and one closer to a rival. Let $e$ count incorrect columns and $s$ count known gaps. The [error-correction rule](https://pages.jh.edu/bcooper8/sigma_files/6-451-spring-2005/contents/lecture-notes/chap6.pdf#page=14) guarantees recovery when the following inequality holds.

$$
2e + s < 6
$$

Try two errors and a gap. Both strips still have a single best match. To see the limit, compare `000666` and `001566`. After matching names, they differ only on beats 2, 8, 14, 20, 26 and 32. Copy the first three of those columns from the second strip to the first. Now the two originals are equally close.

How long must you watch to be sure? With a perfect record the answer is ten beats. As soon as you allow at least one error or gap, the exact length $L$ for this catalogue is

$$
L = 6(2e + s + 1)
$$

Allow a single gap and you need twelve beats. Allow a single wrong column and you need eighteen. Every additional six beats buy one more guaranteed difference. You can [derive the longer lengths](20260819100800_grip_algebra/analysis/lean/validation/recovery.md) by joining blocks of twelve and eighteen beats.

#### Where the recording breaks

Reset the strips. With nine beats on either side you have two choices before and two after, four pairs in all. Reveal the tenth beat on just one side. Two pairs remain. Reveal it on both and only one pair survives. This works because you marked the interruption and allowed either pattern to follow either one. The [Lean proof](20260819100800_grip_algebra/analysis/lean/Juggling/Reconstruction.lean) makes those assumptions explicit.

Erase the dividing line between two ten-beat strips. For `003555` followed by `003564`, only one of the nineteen possible cuts works. Now try `333333` followed by `531531`. Give the last beat of the cascade to the second strip. You have nine beats of `333333` followed by eleven of `153153`. The letters have stayed in exactly the same places. Even a longer recording cannot settle which side owns that beat.

With the cut marked, you can name both patterns. You still cannot say which hand picked the ball up. For that you would have to keep the very frames you cut out between the two strips.

### Can you change the tune in mid-air?

Open [Grip Algebra](../demo/grip_game/index.html), choose Music and set the tempo to 120 BPM. Listen to Hands, then Objects. Tap along with one hand in the first bar. In the second, follow the notes of just one ball. The steady pulse has moved from the hand to the ball. Each two-second bar still contains ten releases. You can change the music whenever you like. Which of those changes could the balls follow?

Divide each bar into sixty ticks, starting at zero. H keeps the hands regular and O keeps the balls regular. Let each catch last four ticks before release. At tick 55 in both bars your hands are empty. Look for B. In H you have sixteen ticks to catch it with the right hand. In O the same hand has only seven.

[Open the experiment](20261221163750_the_mathematics_of_juggling.html#lab-18)

Select “Next events” and try 49 / 25. B will leave your left hand in one tick. In seven ticks A will land on the left and C on the right. You can honour all three appointments. The moment B leaves, you must choose. Continuing H sends it right for a catch 21 ticks later. Switching to O sends it left for a catch after 16.

Keep the dwell at four and compare signs. Neither score reaches κ. Pair the 28 ticks of α in H with the 32 in O, then the 32 ticks of ακ with the 28 in O. You get 1,792 matches. Ask for the same number of balls in hand and 1,376 remain. Ask for the same balls, allowing them to change hands, and you have 1,120.

Compare every pair of ticks just after the events at that tick. Of the 3,600 pairs, 1,024 put exactly the same balls in the same hands. Only 48 / 24 and 49 / 25 preserve every named ball’s next event, hand and waiting time. They are two instants in one window. Allow a single exchange of the names A and C and ten more pairs work, starting at 20 / 26.

Shorten the dwell to one tick. Now 2,715 pairs have identical grips. The two labelled matches stay put. To see why, write down the next release for each ball. If its next event is a catch, add the common dwell to the time remaining. If it is a release, you already have the answer. You can undo that calculation for any shared dwell that fits both scores. This [equivalence](20260819100800_grip_algebra/analysis/lean/Juggling/Switching.lean) assumes that a ball stays in the catching hand until release.

Compare four ticks of dwell with five. At four, H leaves both hands empty for 28 ticks and O for 32. At five the counts are 20 and 26. The difference is a fifth of a second at this tempo. Try six. The gap shrinks again. In H, four more pairs of holds start to overlap as soon as the dwell exceeds five. With those overlaps H loses empty time more slowly than O. For these scores the largest gap occurs exactly at five, even if you allow fractions of a tick.

Set the dwell back to four. At 49 / 25 A has eleven ticks of flight in H and eight in O. Both flights have seven ticks left. Under constant gravity with equal release and catch heights, the longer flight ends with a greater downward speed. Ask for the same vertical arrival velocities as well and the last two marks disappear. The [calculation](20260819100800_grip_algebra/analysis/studies/README.md) lets you redirect the next throw freely. It leaves reach, collisions and your reaction time to a physical trial.

### Three changes and a third clock

Put the rows `0246135` and `2640135` one above the other. Read one row with each hand. Each hand throws back to itself, one digit per beat, and a two counts as a throw. On the first beat only the hand playing the lower row throws. On the fourth only the one playing the upper row does. The other five beats have two throws apiece. Put both rows in one hand with room for two balls and those five beats become multiplexes. Both readings conserve the landing slots. You still have to find room for the flights.

How little could you have changed in the first row? Keep one copy of each height from zero to six. Exchange any two cards and one of the new flights will miss both of the landing slots you vacated. Three cards give you a choice. On the first row you can turn the cards in positions 0, 1 and 3 one place round to obtain the second.

[Open the experiment](20261221163750_the_mathematics_of_juggling.html#lab-19)

The top row comes from counting by twos around seven squares. Choose a multiplier of one. All fourteen choices disappear. With four they come back. For a period of length $n$, start at zero and take steps of size $a$. The heights must visit every square once, and the destinations take steps of size $a+1$. That gives you [two coprimality tests](20260819100800_grip_algebra/analysis/lean/Juggling/Hybrid.lean). To count the possible three-card changes, take one more greatest common divisor.

$$
g=\mathrm{gcd}(n,a^2+a+1)
$$

$$
N=\frac{n(g-1)}{3}
$$

Try nine squares. You can step by one, four or seven. All three give six changes. Select the nonlinear row and you get fifteen. At eleven squares each of the nine allowed multipliers gives zero, yet the nonlinear row gives six. The [full count](20260819100800_grip_algebra/analysis/studies/hybrids.md) keeps the starting beat fixed while you change the cards. A change can move the zero itself.

At nine, go back to a step of one. Cover positions 0, 3 and 6. The hidden cards can turn either way around the triangle. Including the original, you have three readings. That is why the six changes here give just three ambiguous triples of positions. On the nonlinear row twelve of the 84 possible triples hide at least one alternative. Cover any two positions instead and you can always recover the row from the remaining cards and the known inventory.

Can you recover the number of hidden triples from the number of changes alone? At fifteen beats, [two rows](20260819100800_grip_algebra/analysis/studies/overlap.md#words-and-erased-positions) each have five alternatives. In one row you can hide them under five different triples of cards. In the other you need just four triples, because one triple hides two alternatives.

Pair that nine-beat row with the seven-beat row you started from. Each beat gets its height by satisfying both remainders at once. The combined loop runs for 63 beats. You can change three cards in 861 ways. Even the best constant step gives only 420. The same construction works for every positive power of seven in place of seven.

Now cover the lower strip in the clock diagram. Each of three separate grips lasts for the first third of its own cycle. With rates $1$, $\sqrt{2}$ and $1+\sqrt{2}$, every pair spends one ninth of the time together in the long run. How much time would you give all three?

Uncover the strip. Start all three together and the fraction tends to $\frac{1}{18}$. Advance C by one third of a turn and the strip goes completely dark. Whenever A and B are both holding, their two phases add to less than two thirds. Add the advance and C is already outside its grip. At five sixths the shared time rises to $\frac{1}{12}$, the most this trio can achieve.

Watch the row marked ακ as you move C. Its limiting share stays at two thirds. To see why, count pairs with one ball held and one free. Every mixed instant contributes two pairs. Both α and κ contribute zero. Add the three durations of disagreement and halve the sum. This [rule for three balls](20260819100800_grip_algebra/analysis/studies/signs.md) works even on a short recording. Here each ball is held for a fraction $d$ of its cycle and every pair overlaps for the product of those fractions in the limit. The mixed share therefore tends to $3d(1-d)$. Whatever time κ gains comes out of α.

Return C to one third. Lengthen each grip by one step of the slider. The phase follows the smallest possible overlap. Even at that best setting the three grips now coincide for a fraction of time approaching $\frac{1}{1600}$. The first five cycles can easily hide that sliver of time. Restore the original grip by moving the slider back one step.

Replace the last rate with $\sqrt{3}$. Every pair still gives one ninth. The three now give $\frac{1}{27}$ at every starting phase of C in the long run. Try $\sqrt{8}$ instead. Now C makes exactly two turns for every turn of B. The radical signs alone tell you very little about which contacts can occur.

Try a fourth ball on paper. Write down all sixteen settings. Spend one tick in each setting with an even number held. Then make a second recording using only the odd settings. Hide any one ball. The remaining three show every combination once in each recording, though the order may differ. Yet the first recording spends six ticks in ακ and the second all eight. With nine balls, the time shares for all groups of eight suffice to recover mixed time. Groups of seven can still miss it.

Try to perform those two four-ball recordings with just one catch or release at a time. The first move changes the parity of the number in your hands. Neither list lets you make that move. Now close the walk and give each step the same duration. Half the steps start with an odd number held. In this case [the six pairs suffice](20260819100800_grip_algebra/analysis/studies/closed_observations.md) to recover mixed time. Allow two balls to change together and even all four triples can miss the answer.

### The seam comes round

Turn the view of the hands a little. You can change the apparent crossing of two paths without changing a single appointment. The illustration uses a simple parabolic rise and a projection. It has no test for balls striking each other. In passing, even a destination number needs a partner and a hand. In a multiplex, one square may contain several throws. The [formal schedule](20260819100800_grip_algebra/analysis/lean/Juggling/Realization.lean) therefore balances arrivals and departures at each time and lane, then asks each labelled ball to complete its own route.

A practical next experiment would let the hands keep slightly different time. Film `13` from the side, mark the earliest and latest possible frame of each catch and leave the order undecided where those intervals overlap. It would be useful to know how much asymmetry the immediate return test can tolerate. The finite computations here leave that question open.

Go back to the cascade. On the count of six the marked ball leaves the first hand again. Where is the seam? You can turn the ball once between finger and thumb and give the entire performance again, changing none of the mathematics of contact. The seam may come to rest against your skin. To predict which way it faces, the next page of your notebook will need a place to record spin.

## Try your own pattern

Take the same pattern to the calculator and the animator, or compare it with a recording of your own.

- [Holding Calculator](../demo/holding_calculator/index.html)
- [Holding Topology Animator](../demo/holding_topology_animator/index.html)
- [Holding Topology FM-1](../demo/holding_topology_fm1/index.html)
- [Juggling Video Lab](../demo/juggling_video/index.html)
