# Usability test kit (2 peers x 3 tasks)

Use this to run the sessions, then fill the yellow TODO boxes in `../usability_report.tex` with what you really saw.
Do not make up observations or quotes. A short, honest report with real quotes scores higher than a polished invented one.

## Before you start
- Pick **2 peers who have not seen the dashboard or the dataset**. Perumal is not a good tester (he has seen it).
- Open the hosted link on the participant's own screen if you can (laptop, normal browser window).
- Have a phone timer and this sheet. Do not explain how the dashboard works.

## What to say (read it out)
"I am testing the dashboard, not you. There are no wrong answers. Please think aloud: say what you are looking at, what you expect to happen, and what confuses you. I will not help during the tasks. You can stop at any time."

## Tasks (same order for both peers)
Read each task aloud once. Start the timer when they start. Stop after 3 minutes if they are stuck (record "no").

| # | Task | Expected answer | What it tests |
|---|---|---|---|
| T1 | "Find the most expensive person in the data. Tell me their age, whether they smoke, and their BMI." | 54-year-old female smoker, BMI 47.4, Southeast, $63,770 | Hover tooltips |
| T2 | "Select only people aged about 40 to 55 whose charges are above $30k. What share of them are smokers, and which BMI group is most common?" | About 55 people, 50 smokers (91%), Obese most common (48) | Brushing and linking |
| T3 | "Which region has the highest average charges? Does that change if you look only at non-smokers? What does that suggest?" | Southeast overall ($14.7k); among non-smokers Northeast is highest ($9.2k). Region differences are mostly a smoking effect. | Region view, smoker toggle |

Brushing tolerance: a rough box is fine. Accept answers close to the expected ones.

## Observation sheet (copy once per participant)
Participant: ____  Role/background: ____  Device: ____  Date: ____

| Task | Success (yes / partly / no) | Time (s) | Errors and hesitations (what they clicked, what they expected) | Exact quote |
|---|---|---|---|---|
| T1 | | | | |
| T2 | | | | |
| T3 | | | | |

Things to watch for: Did they find the brush without help? Did they notice the selection bar and the chips? Did they notice the Smokers/Non-smokers buttons? Did they read the hint lines? Did they understand the whiskers and n? Did they use the colour switch?

## After the tasks (ask both, write the answers word for word)
1. "What was confusing?"
2. "What would you change first?"
3. "Was there anything you expected to click that did nothing?"

## Severity scale for the issue table
1 = cosmetic, 2 = slows the user down, 3 = blocks the task. Rank issues by severity, then by how many participants hit them.

## After both sessions
1. Write the issues in section 4 of the report, with the participant and task as evidence.
2. Fix the highest-severity ones in the dashboard, then take a before/after screenshot of each fix.
3. Fill sections 5b and 6, and remove every yellow TODO.

## 60-second demo video (optional; the annotated screenshots already meet the requirement)
Record your screen with narration, at most 60 seconds, on the final dashboard:
1. (0-10 s) "Smokers pay 3.8 times more." Point at the headline and the three bands.
2. (10-25 s) Drag a box on the scatter; show the chip, the KPIs and both lower views updating.
3. (25-40 s) Click the Obese bar; show the dark bar and the region view redrawing.
4. (40-52 s) Press Esc; click Colour dots by BMI category to show why there are two smoker bands.
5. (52-60 s) Point at the region view: non-smokers differ by only about $1.1k.
