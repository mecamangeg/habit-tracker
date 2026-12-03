# Decisions

## D1. Name and visibility
- Decision: The project is called "habit-tracker" and stays public. (Recommended answer, accepted.)
- Because: q1. Matches `.factory/project.yaml` (name: habit-tracker).
- Open questions: none.

## D2. Who it is for
- Decision: One person at a time, tracking their own daily habits on their own phone or computer. (Recommended answer, accepted.)
- Because: q2.
- Open questions: none.

## D3. Core of the first version
- Decision: Add a habit, mark it done for today with one tap, and see a streak for each habit. (Recommended answer, accepted.)
- Because: q3.
- Open questions: What should the streak show after a missed day: does it go back to zero? (q5's question mentioned not "making people feel bad when they miss a day", but the owner's answer did not cover this.)

## D4. Definition of done
- Decision: Done when the owner can add three habits, tick them for a few days in a row, close the browser, come back, and find everything (with streaks) still there. (Recommended answer, accepted.)
- Because: q4.
- Open questions: none.

## D5. What must never happen
- Decision: Never lose or quietly change ticks, and never tick a day off by mistake. (Recommended answer, accepted.)
- Because: q5.
- Open questions: Should the wording avoid making people feel bad about a missed day? The question raised it, the answer did not decide it.

## D6. Data stays on the device
- Decision: Everything is kept on the person's own device; no accounts, nothing sent anywhere. (Recommended answer, accepted.)
- Because: q6.
- Open questions: If someone clears their browser data, their habits will be gone and cannot be recovered. Is that acceptable for the first version? (No backup or export was asked for, so none is planned.)

## D7. Devices
- Decision: Made mostly for phones, but must also work well on a computer. (Recommended answer, accepted.)
- Because: q7.
- Open questions: none.

## D8. Look and feel
- Decision: Calm and simple: plenty of white space, one main colour, big easy-to-tap tick boxes, friendly short words. (Recommended answer, accepted.)
- Because: q8.
- Open questions: Which main colour? Not decided.

## D9. First screen
- Decision: Today's list of habits with a tick box next to each, and a clear button to add a new habit. (Recommended answer, accepted.)
- Because: q9.
- Open questions: In what order are habits listed (order added, or chosen by the person)? Not decided.

## D10. Progress view
- Decision: A streak count for each habit plus a small row showing the last 7 days. (Recommended answer, accepted.)
- Because: q10.
- Open questions: Is the 7-day row the last 7 days up to today, or the current Monday-to-Sunday week (q13)? Not decided.

## D11. Editing
- Decision: Rename and delete habits, un-tick today, and fix the last few days, with "are you sure?" before deleting. (Recommended answer, accepted.)
- Because: q11.
- Open questions: How many past days count as "the last few days"? (For example, the same 7 days shown in the row.) Not decided.

## D12. Left out for now
- Decision: No accounts, payments, reminders, sharing, syncing or app-store apps. (Recommended answer, accepted.)
- Because: q12.
- Open questions: none.

## D13. Language and dates
- Decision: English, week starts on Monday, dates follow the person's device settings. (Recommended answer, accepted.)
- Because: q13.
- Open questions: When does "today" end: at midnight on the person's device clock? Assumed but not stated.

## D14. How the demo is judged
- Decision: The owner will go through a checklist made from these answers. (The owner chose this instead of the recommended answer.)
- Because: q14.
- Open questions: The "done when" lines in features.md are offered as that checklist; the owner should confirm they are complete.

## D15. Number of habits
- Decision: Up to about 10 habits per person; a simple list is fine. (Recommended answer, accepted.)
- Because: q15.
- Open questions: Should there be a hard limit, or should it simply allow more than 10? Not decided.
