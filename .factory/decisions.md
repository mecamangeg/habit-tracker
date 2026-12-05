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
- Since milestone 3 ("Last-7-days row, fixing recent days, rename and delete", 2026-12-05): only the 7 days in the row can be changed, never a future day (D11).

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
- Open questions: Is the 7-day row the last 7 days up to today, or the current Monday-to-Sunday week (q13)? Settled 2026-12-05 (milestone 3, "Last-7-days row, fixing recent days, rename and delete"): **the last 7 days up to today**, oldest first; the owner accepted it.

## D11. Editing
- Decision: Rename and delete habits, un-tick today, and fix the last few days, with "are you sure?" before deleting. (Recommended answer, accepted.)
- Because: q11.
- Open questions: How many past days count as "the last few days"? (For example, the same 7 days shown in the row.) Settled 2026-12-05 (milestone 3): **the 7 days in the row**, today included, never a future day (D5); the owner accepted it.

## D12. Left out for now
- Decision: No accounts, payments, reminders, sharing, syncing or app-store apps. (Recommended answer, accepted.)
- Because: q12.
- Open questions: none.

## D13. Language and dates
- Decision: English, week starts on Monday, dates follow the person's device settings. (Recommended answer, accepted.)
- Because: q13.
- Open questions: When does "today" end: at midnight on the person's device clock? Settled 2026-12-06 (the owner, from milestone 3's drift review): **at midnight on the device's clock**, and a page left open moves to the new day by itself, so the 7-day row and today's tick box never show yesterday as today.
- Changed 2026-12-05 (the owner, after milestone 3's drift review): **no Monday week start**, since the 7-day row is the last 7 days up to today (D10) and nothing is shown by week; and **the row's day names are always English** ("Mon", "Tue"), like every other word, whatever the device's language. Dates still follow the device's settings.

## D14. How the demo is judged
- Decision: The owner will go through a checklist made from these answers. (The owner chose this instead of the recommended answer.)
- Because: q14.
- Open questions: The "done when" lines in features.md are offered as that checklist; the owner should confirm they are complete.

## D15. Number of habits
- Decision: Up to about 10 habits per person; a simple list is fine. (Recommended answer, accepted.)
- Because: q15.
- Open questions: Should there be a hard limit, or should it simply allow more than 10? Not decided.

## D16. Habit names
- Decision: A habit's name is trimmed, is 1 to 80 characters long, and differs from every other habit's name, ignoring capitals. The same rule holds when adding and when renaming. (The owner, 2026-12-06, from milestone 3's drift review.)
- Because: milestone 3 made Rename refuse a name another habit uses while Add accepted it, and the 80-character cap was only the add box's `maxlength`.
- Open questions: none.

## D17. Where the data is kept
- Decision: Each copy of the page keeps its data in the browser under its own key: "habit-tracker:", then the first folder of the page's address ("local" when opened as a file, or when served at the top of the site with no folder, as the test server does), then ":v1". So production uses "habit-tracker:habit-tracker:v1" and staging "habit-tracker:habit-tracker-staging:v1", and they never share data. Production copies data saved under the older key "habit-tracker:v1" once, when it has none of its own, and never deletes the old key. The saved shape stays { habits: [ { id, name, days } ] }. (The owner, 2026-12-06, recording what milestone 2 built, PR #14; the top-of-site case added after milestone 4's drift review.)
- Because: the factory's rule that staging and production never share browser data, and D5 (never lose ticks).
- Open questions: none.
