# Mama — M2

Mobile landscape village prototype. Use the left stick to walk and the right
button to open the nearest location menu. On desktop, drag the stick with
the mouse. Reload to return home at 03:00.

- Tap **1×** to accelerate time to **4×**. Tap again to return to normal.
- **Jeda** pauses play. **Lanjut** resumes it.
- A location menu pauses time and returns the speed to normal. **Amati**
  spends five game minutes on a test interaction. **Batal** cancels it.
- The clock runs while idle. At 23:59, reload to start a new test.

Tested tools: Node 26.4.0, npm 12.0.1, Babylon.js 9.40.0, TypeScript 7.1.2,
Vite 8.4.6. Use this Node version for native TypeScript tests.

```sh
npm ci
npm run typecheck
npm test
npm run build
npm run preview -- --host 127.0.0.1 --port 14678
```

Open the URL printed by Vite. Add `?fps` for two-second averages.
For development, use `npm run dev`. The static build is in `dist/`.

`src/core/session.ts` handles time, interruptions and menu actions.
`src/core/map.ts` handles movement, bounds and proximity. `src/world.ts`
draws the scene. `src/input.ts` and `src/main.ts` handle browser input and
display. Temporary values and Indonesian text are in `src/config/`.

## Browser tests

Install Google Chrome and run `npm run test:e2e` after `npm ci`.
Playwright builds `dist-e2e/` and starts a temporary local preview on port
14681. Only this build exposes the read-only scene snapshot used by tests.
Failed tests save screenshots and traces in `test-results/`. Inspect them
before the next run. No image comparisons are used.

See [TEST_REPORT.md](TEST_REPORT.md) for the Android test.
