# Second review: is playing one day fun? 2026-12-31

Method: the `game-design` skill by saschb2b (loop stack, "bare core" test, smell
catalog) and the `game-feel` skill by gamedev-skills. Evidence: a script played
days 1 to 6 of the live build in a real browser, with screenshots. It followed
the tutorial on days 1 and 2 and then repeated one routine. A person reads and
moves more slowly. No person has judged fun, music or art.

Core tension: work or the child. It is clear, and the story supports it.

| Layer | Score | Why |
|---|---:|---|
| Moment to moment | 2/5 | Buy, cook and sell are menu buttons. Nothing to do well |
| One day | 3/5 | Clear order, but quiet days are the same |
| Years | 4/5 | Big days, news, orders and goals ask for real choices |
| Story and child | 4/5 | Warm lines; the ending remembers |
| Feedback (game feel) | 2/5 | A sale or a meal is a small text |

Measured on ordinary days 4 to 6: 36 to 40 seconds and 29 taps for each day. 12
seconds are walking. Selling is one tap and about 2 seconds.

## Problems, most important first

1. **The core is not fun without the story.** Cooking takes 200 game minutes, but
   the player sees only "Kue +6". Selling is the best moment of the day, and one
   button skips it. No action can be done better or worse.
2. **Success has almost no feeling.** Six sales show "Terjual 6" in a small label.
   No coins, no happy customer, no cooking movement.
3. **The tutorial teaches a weak first day.** Followed exactly, the food is ready
   at 10.02, after the rush. Day 1 sells 3 of 6 and cash falls by Rp28.800.
4. **Ten taps each day are wasted.** The amount goes back to 1 in each menu, so 6
   needs five extra taps, for cooking and again for shopping.
5. **Menus show too much.** The home menu has seven lines of status and forecast
   around one decision.
6. **The evening repeats.** The child said the same line on days 1, 4 and 6.
   "Main lagi" (start again) is beside "Lanjut besok".

No ethics problem: no advertisements, payments, streaks or random paid rewards.

## Suggested order

1. Quick repairs: remember the amount, start day 1 with ingredients so the first
   morning sells well, more evening lines, move "Main lagi" away.
2. Feeling: coins that fly, customers who react, steam and movement when cooking.
3. An optional action while selling: a customer asks for something, and a quick
   correct tap gives a tip or reputation. Automatic selling stays. The GDD does
   not want required minigames, so this needs the owner's decision.

Update: steps 1 and 2 are done. See TEST_REPORT.md. Step 3 waits for the owner. The
home menu (problem 5) is not simpler yet. The scores above are from before.

---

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
