# habit-tracker

habit-tracker, built by the software factory

This project is built by the software factory: the plan and the decisions live in `.factory/`, and changes arrive as pull requests.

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

This downloads the Chromium browser that the browser journey test uses.

```
LAB_PREVIEW_PORT=4173 npx playwright test
```

This runs the browser journey test in `e2e/` against the app served on port 4173.
