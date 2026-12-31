# Game design review, 2026-12-31

Method: core loop, player needs, goal density and systems-versus-story checks
from the Game Design Skills Bundle by Stanislav Stankovic. Evidence: the code,
screenshots, and 1.600 simulated stories (16 fixed strategies, 100 seeds each).
No person played for this review, so the judgements about feeling are guesses.

Core loop: buy, talk, cook, sell, rest, buy, sleep. About 8 choices each day,
80 days in a story.

| Need | Score | Why |
|---|---:|---|
| Choice (autonomy) | 2/5 | One plan is always best |
| Skill (competence) | 3/5 | Clear steps and results, but nothing to master |
| Bond (relatedness) | 4/5 | 26 warm conversations; the child grows up |
| Care (benevolence) | 4/5 | Working for the child is the point of the game |

## Problems, most important first

1. **Price is a false choice.** Always expensive with 10 portions ends with a
   median of Rp2.162.000. Normal ends with Rp1.186.000, cheap with Rp3.200.
   High prices do not reduce reputation.
2. **The main dilemma is missing.** The GDD says work and the child compete.
   Time together costs 30 minutes and 5 energy, and it is always the best
   answer. Health ends at 100 (median) in every strategy.
3. **Nothing to work for after the warung opens** (about day 10 of 80). The only
   upgrade is one stove for Rp24.000. After that, money only grows.
4. **Little danger.** None of the 16 working strategies lost a story. A player
   who never works loses on day 18.
5. **Each day is the same.** Weather and crowds change demand, but the best plan
   does not change.
6. **The ending is one short paragraph** after 80 days, and it does not remember
   the player's choices with the child.

Problems 1 to 4 were also there before the morning opening hours.

Update: problems 1 to 3 have fixes, the later years have news and larger goals,
and the ending now recalls big days and kindness. See TEST_REPORT.md. The scores and numbers above are from before.

## Suggested order

1. Make price matter: high prices lose customers and reputation.
2. Add mornings when the child needs Mama during the best selling time.
3. Add visible goals: more menu items, tables, repairs to the house.
4. Write an ending that recalls real moments from this player's story.
