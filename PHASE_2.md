# Mama — Phase 2 proposed milestones

Scope: GDD v0.6 §§2–8 and 11; technical plan v0.4 §§1, 8–9 and 13.
The GDD controls gameplay. The sequence below is a proposal. It keeps the
one-day warung prototype as a regression scenario. The full story begins
with Mama making cakes and selling them through Nenek.

## Decisions before implementation

1. Can an older backup replace a failed playthrough? Recommend allowing
   replacement only after explicit confirmation, for device transfer or
   disaster recovery. This permits deliberate rollback. The alternative is
   to block pre-failure imports for that failed playthrough on this device.
   Either way, never merge states, clear a failure recorded in a backup or
   offer ordinary load as a way around game over.
2. Confirm the proposed Phase 2 placement of persistent saves, manual
   backups and offline installation. Local progress has no cloud copy.

## Sequence and acceptance tests

| ID | Deliverable | Required evidence before moving on |
|---|---|---|
| M8 | Consecutive days in memory | Sleep closes the stall and records the summary once. Continue starts the next morning once. Carry forward money, ingredients, prepared subset, health and relationship. Reset daily totals and dialogue eligibility. Test skipped work, zero resources, repeated taps and fresh restart. |
| M9 | Local save and resume | Version snapshots. Save periodically, after important actions and at day boundaries. Resume the correct day without replaying sales, purchases or sleep. Test failed writes, corrupt data, incompatible versions, competing tabs and background interruptions. Preserve the last valid save. |
| M10 | Mama supplies cakes to Nenek | Mama pays for ingredients and produces cakes. Track delivery, sales, unsold quantities and Mama's share. Settle once. Test no sales, partial sales, sell-out and reload during settlement. No guaranteed income. |
| M11 | Mama accepts cakes at her warung | Record another maker's stock without a purchase. Separate money owed from spendable cash. Pay the maker once and return unsold cakes. Test mixed sales, closing before settlement, reload and duplicate requests. Only commission is Mama's income. |
| M12 | Household budget and recovery | Separate routine household costs, rent, education, treatment, savings and business capital. Test payments once per period, affordable choices, stock and savings recovery, early warnings and a case with no viable recovery. No debt or negative cash. |
| M13 | Work, health and family across days | Track cumulative fatigue, rest and relationship consequences. Test all four health states, mild recovery, paid treatment, forced closure during critical illness and recovery after intervention. A poor relationship cannot end the game. |
| M14 | Events, forecasts, reputation and upgrades | Use reproducible event scenarios. Show uncertain forecasts separately from actual outcomes. Test a forecast miss, adapting production, changing demand, affordable upgrades and their effect on workload. No automatic business success. |
| M15 | Checkpoints, recovery and game over | Test independent financial and health failures, warning periods, successful recovery and expiry. Only unresolved economic or critical health conditions can end play. Restore representative snapshots from different periods without duplicating cash, stock or liabilities. Verify checkpoint or new-game options after reload. |
| M16 | Backup export and import | Validate versions, ranges, obligations, checkpoints and failure status before replacement. Test export to another browser profile, cancellation, invalid import, interrupted replacement and the approved pre-failure backup rule. |
| M17 | Offline installation and integration | Verify complete asset caching before showing offline readiness. Test offline restart, active play without connectivity and a version update without mixed assets or lost saves. Run both business scenarios through multiple days, including recovery, backup and restore. Stop for owner review. |

## Constraints and review points

- M8 needs explicit rules for leftover meals, prepared ingredients and
  overnight recovery. Never create cash from leftovers or count food twice.
- Test both business roles with separate starting scenarios until story
  progression connects them. Do not grant a stall based on school grade.
- Before M12–M15, review costs, warning thresholds, recovery durations,
  checkpoint retention and failure messaging. Keep test values configurable.
  M12–M14 expose risk and recovery; enable terminal failure only in M15.
- Extend snapshot validation and migration tests whenever state changes.
  Include pending settlements, event state and completed actions.
- For each milestone, run type checking, unit tests, browser E2E tests and
  the production build. Record results and limitations in `TEST_REPORT.md`.
  Commit and push tested work. Do not publish the game without approval.
- Phase 3 owns school-year checkpoint scheduling, long time jumps,
  education progression and career endings. No backend or accounts.
