# Grip Algebra

[Play](index.html) over HTTP or run `ruby usr/scripts/juggling_preview.rb` from the repository root and open `tmp/20261221163750_the_mathematics_of_juggling/grip_game/index.html`. The settings menu switches between English and Finnish. Scores and settings stay in this browser.

Choose Generate pattern, select 3 to 7 balls and generate a siteswap. Press G on the home screen to change the throws, music and scenery together. Each round has 24 catch opportunities. Replay keeps the same throws. Next pattern keeps the ball count and generates a new rhythm. You can also pick any of the seven original patterns.

Choose Remix or press V to keep the throws and change the objects, platforms, landscape and music. With sound and accompaniment on, you hear the first two beats. The browser remembers the variation so you can replay it or study it in the lab.

## Harmony and tuning

Chords, scales and the rhythm in Drift change on separate timelines. A chord can change halfway through a beat. Each new note follows the harmony at its onset, including a catch or a note in a recorded loop. Sustained notes ring out at their original pitch. The tempo and catch times stay where you set them.

Choose Tuning in Settings or in the mixer during Music. The choices divide the octave into 12, 19, 24 or 31 equal steps (EDO). The default is 12. The 24-step scales use quarter tones. Settings plays five notes from the selected scale when sound is on. The pitched instruments use A4 at 440 Hz. The drum keeps its own sounds.

In microtonal modes, the chord display gives the nearest note name, the difference in cents and the scale degree of the chord root. For example, G+6c means six cents above G. The four-beat display still sets the length of a loop and an Echo call. Hands and Objects retain their original release times. Each landscape has its own echo.

## Four ways to play

- Start with Space. A and L catch on the left and right. Arrow keys and the two touch pads work too. A single catch takes all simultaneous arrivals on that side. For a two-sided packet press both, use the middle control or press Space. In full hold, keep both pads down for eight beats. P pauses and M toggles sound.
- In the pattern lab, step through a cycle or drag the playhead. Vary cascade dwell near one half to see the last all-free interval close. In practice, misses leave the reference score unchanged. Three hearts and timing tolerance are game rules.
- In Grip tour, change one bit at a time with the number keys or the balls. Use Z to undo. The three challenges allow 6, 20 and 26 changes, with deadlines of 3, 7 and 5 respectively. The deadline includes the interval across the seam.
- In Music, play A, L and Space for kantele, handpan and djembe. R toggles overdubbing. Echo alternates a listening bar with a reply. Switch between Hands and Objects at 120 BPM for the two-second bars used in the [switching study](../../pages/20260819100800_grip_algebra/analysis/studies/README.md). Changing the backing score schedules music, without testing whether a juggler can make that transition.

The game uses the supplied second edition, including the lake and portrait illustrations, synthetic instruments and the timing correction from the first edition. Jersey 10 and Press Start 2P retain their [Jersey](fonts/jersey10-OFL.txt) and [Press Start](fonts/pressstart2p-OFL.txt) licenses. Audio starts on interaction. No microphone or external audio service is required.

## Verify

Run `npm run test:grip` and `npx playwright test grip_game.spec.js` in `demo/`. The [cross-check](../../pages/20260819100800_grip_algebra/analysis/studies/checks/verify.py) compares all seven schedules with the current protocol rows and the test expectations with the saved Ruby and Julia outputs. Test the interval just below a dwell of one half separately from the player's input tolerance.
