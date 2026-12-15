# Concept exploration — spot the difference

Judging rubric extracted from the brief: AI pairwise judging on screenshots +
source outline. The cover must instantly read as spot-the-difference: two
near-identical pictures side by side, markers on found differences, several
still unfound, and a counter of how many remain. Beyond that, the winner is
the entry whose first screenshot has one memorable idea, a rich detailed
scene (not two flat clip-art panels), and visible depth (more scenes, timer,
hints, score) in the HUD and source outline.

## 12 divergent concepts

Scoring 1–5: N = novelty, S = specificity, L = instant legibility in a
screenshot, T = emotional/causal twist, F = feasibility in one session.

| # | Concept | N | S | L | T | F | Total |
|---|---------|---|---|---|---|---|-------|
| 1 | **Twelve Minutes Later** — an Indonesian warung at dusk, photographed at 17:40 and 17:52; every difference is a story clue about what happened in between (cat woke, banana taken, price chalked up), told in a clue strip as you find them | 5 | 5 | 5 | 5 | 4 | 24 |
| 2 | Darkroom Double — two prints of the same photo developing in trays; differences appear as the print develops, red safelight | 5 | 4 | 3 | 4 | 3 | 19 |
| 3 | Last Train Platform — station clock, departure board flips, a suitcase moves bench to bench | 3 | 4 | 5 | 3 | 4 | 19 |
| 4 | Grandma's Kitchen Table — recipe in progress, ingredients vanish into the pot one by one | 3 | 5 | 4 | 4 | 4 | 20 |
| 5 | Bureaucracy Window No. 4 — permit office, stamps multiply, queue tickets change numbers | 4 | 4 | 3 | 4 | 3 | 18 |
| 6 | Night Market Lanterns — pasar malam stalls, one lantern in fifty changes colour each round | 3 | 4 | 5 | 2 | 4 | 18 |
| 7 | Fishing Harbor, Tide Out — boats settle into mud, reflections break, gulls arrive | 4 | 4 | 5 | 3 | 4 | 20 |
| 8 | Classroom After the Bell — chalkboard sums get solved, chairs tip, a paper plane lands | 3 | 4 | 4 | 4 | 4 | 19 |
| 9 | The Lantern Keeper — scene lit only inside a moving lantern radius; differences hide in the dark | 5 | 3 | 2 | 4 | 3 | 17 |
| 10 | Two Gardens, One Rain — before/after rain: puddles, snails, laundry rescued from the line | 4 | 4 | 4 | 4 | 3 | 19 |
| 11 | Barber Shop Mirror — left is the shop, right is its mirror; differences are what the mirror gets wrong | 5 | 4 | 3 | 5 | 2 | 19 |
| 12 | Rooftop Pigeon Post — coops, antennae, laundry, a message capsule moves pigeon to pigeon | 4 | 5 | 4 | 3 | 3 | 19 |

## Best two developed

**A. Twelve Minutes Later (warung → market → harbor).** One mascot, Kopi the
cat, appears in all three scenes, so the campaign reads as one evening in one
small Indonesian town. The memorable mechanic visible in the first screenshot:
the two panels are labelled with clock times (17:40 BEFORE / 17:52 AFTER) and
a story-clue strip along the bottom narrates each found difference — the
differences are not random edits, they are evidence. Chalk-circle markers with
numbered badges, a big REMAINING counter, timer/score/mistakes/hints in the
HUD. Three hand-drawn canvas scenes (8 + 9 + 10 differences), each object
drawn in code so before/after variants are exact.

**B. Grandma's Kitchen Table.** Warm and specific, ingredients disappearing
into a pot gives every difference a cause. But one kitchen is hard to stretch
to three visually distinct scenes, and food close-ups read less clearly at
screenshot size than a whole street scene.

## Chosen

**A — "Twelve Minutes Later"**: 3 scenes (Warung Kopi at Dusk, Pasar Pagi
Morning Market, Pelabuhan Night Harbor), 27 differences total, each with a
written story clue; combo scoring, mistake time-penalty, 3 hints per scene,
countdown timer, stars, keyboard crosshair + mouse, WebAudio chimes with
mute, pause, title with scene cards, scene-complete story recap, final win
screen. The lantern idea from #9 survives only as decoration (string bulbs),
never darkening the panels — legibility wins.

## Revision — screenshot caps (2026-12-15 afternoon)

Kit check failed `screenshot_caps`: the four screenshots were 1600x900, over
the 1280 long-side cap (RULES.txt: long side at most 1280, short side at
least 480, at most 256 KiB each). Fixed by genuinely re-rendering, not
downscaling: served the game locally and captured each `?shot=` staging
(warung / pasar / pelabuhan / hint, waiting for `window.__shotReady`) in
headless Chromium at a 1280x720 viewport, JPEG quality 92. The canvas is
1600x900 internally and scales to fit, so 1280x720 is an exact full-bleed
render. All four are now 1280x720 and under 256 KiB; the cover still shows
the side-by-side BEFORE/AFTER panels, numbered markers on found differences,
several unfound, and the "5 DIFFERENCES STILL TO FIND" remaining counter.
shots.json declares no dimensions, so it needed no change.
