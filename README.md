# Mama — Phase 3 review

Tap **Jeda → Cerita Mama** or open `/?scenario=story` to play the full story.
It has its own save. See the [Phase 3 review guide](PHASE_3_REVIEW.md).
The two business scenarios remain available and unchanged.

See also the Phase 2 notes:

Unpaid rent closes the stall for the next day. The game warns you before
sleep. No debt accrues. Only earned income counts toward financial recovery.
Accept a tray only when at least one service opportunity remains before
or at noon.

See the [gameplay review guide](PHASE_2_REVIEW.md) and
[offline installation instructions](M17.md).

Check the forecast before cooking. From day two, a stove upgrade reduces
energy use. After an economic or critical health warning, you have two
more days to recover. If recovery fails, select a recent morning or start
again. A normal reload preserves game over.

At **Rumah**, open **Keuangan keluarga**. Deposit Rp5,000, withdraw all
savings, or sell one ingredient for Rp2,000. The first day has no bills.
From day two, pay Rp6,000 daily or choose **Paket hemat** for Rp3,000.
Education costs Rp8,000 every fifth day. Warung rent costs Rp12,000 every
seventh day. Sleep pays remaining bills in that order from available cash,
using the cheaper daily package if necessary. Missed payments expire.
The summary lists the payments and unmet needs.

Short nights and unmet daily needs reduce health. Skipping family time
reduces closeness. Rest helps mild illness. Severe and critical illness
require **Berobat** (Rp15,000 and two hours), then rest. Critical illness
stops sales in both scenarios. Reopen the warung after treatment.
These trial values are in `src/config/household.ts`. Save version 4 reads
versions 1–3 with zero savings and no prior household transactions.

## Selling cakes through Nenek

Tap **Jeda → Kue titipan** or open `/?scenario=cakes`. Each business has
its own local save. Use **Jeda → Warung Mama** to return. Tap **Lanjut**
if the previous session was paused.

1. Buy ingredients at **Pasar**. This scenario starts with none.
2. At **Rumah**, choose the quantity and tap **Buat kue**.
3. At **Nenek**, select a price, then tap **Titip** to deliver all cakes.
   Nenek sells them while Mama is elsewhere. Demand varies.
4. **Ambil hasil** ends today's delivery and pays Mama for sold cakes only.
   Unsold cakes go to the family. If you sleep first, collect outstanding
   earnings the next day. Each day allows one delivery.

Mobile landscape village prototype. Use the left stick to walk and the right
button to open the nearest location menu. On desktop, drag the stick with
the mouse. Reload to resume the last committed local save.

Tap **Simpan** to save manually. **Tersimpan** confirms the last successful
write. The game also saves every five seconds during play, after actions,
sales, pause and day changes. If a write fails, retry before leaving.
Use one tab. If another tab saves first, reload to use its newer progress.
Menus close and speed returns to normal on reload. Manual pause persists.
Time does not advance while away.

Progress is local to this browser profile and exact site address (including
port). Clearing site data can erase it. There is no cloud copy.
Pause and select **Ekspor cadangan** to download a JSON backup. Select
**Impor cadangan** in the same business to replace progress after confirmation.
An older backup can replace a failed run. A failed backup keeps its failure.

- Tap **1×** to accelerate time to **4×**. Tap again to return to normal.
- **Jeda** pauses play. **Lanjut** resumes it.
- A location menu pauses time and returns the speed to normal. **Amati**
  spends five game minutes on a test interaction. **Batal** cancels it.
- The clock runs while idle and stops at 23:59. You can still walk home.
- Breakfast demand is higher from 06:00 until 07:30. Each new session
  varies customer demand. The stall can open at any time before 23:59.
- At **Rumah**, tap **Tidur** then **Akhiri hari** to end the day and
  review the results. **Batal** returns to play. **Lanjut besok** starts
  the next day at 03:00. **Main lagi** replaces the save after confirmation.
  Cash, ingredients, prepared units, price, health and relationships carry
  forward. Leftover portions go to the family without generating income.
- At **Rumah**, tap **Ajak bicara** from 06:00 until 07:00. Choose how Mama
  responds or tap **Batal** to decide later. After a reply, reopen the home
  menu to read the response. **Hubungan** shows the current relationship.
  Try cooking six portions at 03:00, then decide whether to look at the
  drawing before opening the stall. The action buttons show total time,
  including setup for each batch or shopping trip.
- Check **Energi** on the top bar and **Kesehatan** in any location menu.
  Each work button shows its energy cost. At home, use **Istirahat** to
  rest for one or two hours. Walking remains available at zero energy.
- At **Pasar**, select a quantity with −/+ and tap **Beli bahan**.
- At **Rumah**, tap **Masak nasi kuning** to cook or **Siapkan besok**
  to mark ingredients for tomorrow. The prepared count is part of the total.
- At **Warung**, select **Murah**, **Normal** or **Mahal** to set the price
  per portion. Tap **Buka warung** and stay within reach of the counter.
  Sales run automatically while portions remain. **Tutup warung** closes
  the stall. Reopen the menu to check portions sold and total revenue.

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
`src/core/economy.ts` checks orders and calculates costs and stock changes.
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
