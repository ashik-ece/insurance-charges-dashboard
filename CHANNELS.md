# Channel justification: final dashboard

This table matches what is on screen. It updates the Week 5 proposal table; the changes are listed at the bottom.
(The same table is in `../reflection.tex`.)

| Data variable | Type | Mark | Channel | Principle | Justification | View |
|---|---|---|---|---|---|---|
| Charges | Quantitative | Point (scatter), bar (bar charts) | Vertical position / bar length on a common baseline | Effectiveness | Most important variable, so it gets the strongest channel (Cleveland & McGill). | 1, 2, 3 |
| Age | Quantitative | Point | Horizontal position | Effectiveness | Second key quantity; position shows the age trend precisely. | 1 |
| Smoker status | Nominal (2) | Point, bar | Hue: orange `#E69F00` / blue `#0072B2` | Expressiveness | Hue is an identity channel for nominal data. The pair is colour-blind safe and differs in lightness (greyscale gap 24.6 L\*). Direct labels in the scatter; a two-item key in the region view. | 1, 3 |
| BMI category | Ordinal (4) | Bar; point (optional) | Position in WHO order (bars); light-to-dark viridis ramp when the dots are coloured by BMI | Expressiveness | Order is carried by position and lightness, never by hue. Never sorted by value. Ramp steps differ by 17 L\* or more. | 2, 1 |
| Region | Nominal (4) | Bar row | Spatial separation, sorted by overall average | Effectiveness / similarity | Unordered categories get one row each; sorting makes the ranking easy to read. | 3 |
| Uncertainty and n | Derived | Whisker, text | 95% interval on the same scale as the bar; n as a label (asterisk if n < 30) | Effectiveness | Lets viewers judge reliability, mainly for the small Underweight group (n = 20). | 2, 3 |
| Sex, children, BMI value | Nominal / ordinal / quantitative | none | Tooltip text | Details on demand | Low-priority variables kept off the marks to protect the data-ink ratio. | 1 |
| Selection state | Interaction | Highlight, chip | Dark vs light grey bars (lightness), dimmed dots, removable chips | Similarity | No new hue is introduced for selection. | all |

Dimensions encoded on marks: 5 (charges, age, smoker, BMI category, region), plus derived uncertainty and n. Three more are in the tooltip.

## Accessibility checks
Run `python3 check_accessibility.py` from the project root. It writes `ACCESSIBILITY.md` (luminance, contrast and lightness numbers) and simulated screenshots (`screenshots/accessibility_*.png`) for greyscale, deuteranopia, protanopia and tritanopia. Legends are limited to 4 items (BMI mode) and 2 items (region view, where the key also works as the smoker filter); the scatter uses direct labels.

## Changes from the Week 5 proposal
1. **Tool:** D3.js v7 instead of Tableau Public. The assignment allows D3, and Tableau's web editor was too slow to build the linked views reliably.
2. **Global smoker toggle** (Everyone / Smokers / Non-smokers), from the grader's proposal feedback. It filters all views and the KPIs.
3. **Region bars split by smoker status** and drawn side by side (TA mid-submission feedback), so the "mostly a smoking effect" argument needs no toggle.
4. **Confidence whiskers and n** on the BMI and region bars (TA feedback).
5. **Optional BMI colouring** of the scatter dots, to explain the bands (TA feedback).
6. **Selection styling:** a selected bar is dark grey and the others light grey (lightness, not hue); points outside the selection fade; active filters appear as chips.
7. **Filter semantics:** each view is filtered by every selection except its own, so the other categories stay visible for comparison.
