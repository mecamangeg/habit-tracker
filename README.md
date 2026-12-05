# habit-tracker

habit-tracker, built by the software factory

This project is built by the software factory: the plan and the decisions live in `.factory/`, and changes arrive as pull requests.

## The app

The app tracks daily habits on one device, with no account. You can add a habit, tick it for today, and see its streak and a row of the last 7 days. You can fix any of those 7 days (tick or untick it), but never a future day. You can rename a habit, and delete one after answering "are you sure?".

A day ends at midnight on the device's clock. A page left open moves to the new day by itself.

### The name rule

The same rule applies when adding and when renaming. A name is trimmed first, then it must be 1 to 80 characters long, and it must be different from every other habit's name, ignoring capitals ("Read" and "read" count as the same name).

### Where your data is kept

Habits are kept in the browser only, on your device. They are stored under the key `habit-tracker:<first folder of the address>:v1`, where the first folder of the address is the first part of the page's path (it is `local` when the page is opened as a file, and also when it is served at the top of the site with no folder, as the test server does). Because of this, production and staging never share data. Clearing the browser's data removes your habits.

## Tests

```
node --test
```

This runs the unit tests with Node's built-in test runner.

```
npm ci
```

This installs the exact packages listed in `package-lock.json`, including the pinned `@playwright/test`.

```
npx playwright install chromium
```

This downloads the Chromium browser that the browser tests use.

```
LAB_PREVIEW_PORT=4173 npx playwright test
```

This runs the browser tests in `e2e/` against the app served on port 4173.

The browser tests are:

- `e2e/journey.spec.mjs` checks that you can add a habit, tick it, close the page, reopen it, and find the habit and tick still there.
- `e2e/week.spec.mjs` checks the 7-day row, fixing yesterday, and renaming and deleting a habit.
- `e2e/day.spec.mjs` checks that refused names show their reason and that the page moves to the new day by itself.
