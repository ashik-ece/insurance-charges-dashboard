# Usability test script

The protocol used for the usability sessions (3 tasks per participant). Results are in the usability report.

## Participants
Peers testing the hosted dashboard. Any participant who had seen an earlier version is flagged as prior exposure in the report.

## Before each session
- Open the hosted link in a normal browser window on a laptop (own device or screen-share).
- Press Esc so nothing is selected.
- Have a timer and the observation sheet. Do not explain how the dashboard works.

## Read out at the start
"I am testing the dashboard, not you. There are no wrong answers. Please think aloud: say what you are looking at, what you expect to happen, and what confuses you. I will not help during the tasks. You can stop at any time."

## Tasks (same order for every participant)
Read each task aloud once. Start the timer when the participant starts. Stop after 3 minutes (record "no").

| # | Task | Expected answer | What it tests |
|---|---|---|---|
| T1 | "Find the most expensive person in the data. Tell me their age, whether they smoke, and their BMI." | 54-year-old female smoker, BMI 47.4, Southeast, $63,770 | Hover tooltips |
| T2 | "Select only people aged about 40 to 55 whose charges are above $30k. What share of them are smokers, and which BMI group is most common?" | About 55 people, 50 smokers (91%), Obese most common (48) | Brushing and linking |
| T3 | "Which region has the highest average charges? Does that change if you look only at non-smokers? What does that suggest?" | Southeast overall ($14.7k); among non-smokers Northeast is highest ($9.2k). Region differences are mostly a smoking effect. | Region view, smoker toggle |

Brushing tolerance: a rough box is fine. Accept answers close to the expected ones.

## Observation sheet (one per participant)
Participant: ____  Role/background: ____  Device: ____  Date: ____

| Task | Success (yes / partly / no) | Time (s) | Errors and hesitations (what they clicked, what they expected) | Exact quote |
|---|---|---|---|---|
| T1 | | | | |
| T2 | | | | |
| T3 | | | | |

Things to watch for: finding the brush without help; noticing the selection bar, chips and Smokers/Non-smokers buttons; reading the hint lines; understanding the whiskers and n; using the colour switch.

## After the tasks (write the answers word for word)
1. "What was confusing?"
2. "What would you change first?"
3. "Was there anything you expected to click that did nothing?"

## Severity scale
1 = cosmetic, 2 = slows the user down, 3 = blocks the task. Rank issues by severity, then by how many participants hit them.
