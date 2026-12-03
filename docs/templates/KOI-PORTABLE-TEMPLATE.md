# Koi portable template: Bangkok Type, living profiles, UI/UX and principal features

Use this to move Koi's best parts into another app. Paste "The prompt" (last section) into a new project, point it at this folder, and it has everything: the quiz engine (runnable, tested), the profile spec, the UI rules and the feature rules, each with its own test.

Everything user-facing is bilingual English / Thai. Values in `code` are stored keys.

## 0. What is in the box

| Piece | File | Status |
|---|---|---|
| Bangkok Type quiz engine (scoring, seeded generator, 16 types) | `bangkok-type/bangkok-type.ts`, `bangkok-type/btypes.ts` | Runnable. `node --experimental-strip-types bangkok-type/self-test.ts` passes. |
| Profile spec: prompt kinds, option lists, deck rules | section 4, source `app/src/bank.ts`, `app/src/profiles.ts` | Implemented in Koi |
| Prompt views (slider, scale, choice, multi, rank) | `app/src/components/PromptViews.tsx` | Implemented in Koi |
| Original spec this grew from | `jurrgun-profile-master-prompt.md` (the 984-line profile spec) | Source of option lists |
| Quiz design record | Jurrgun repo: `design/reference/vibe-quiz-v3.md`, `src/vibe/` | Source of the algorithm |
| Principal features and rules | section 6, source `app/src/rules/pinky-core.ts`, `koi-rules.ts` | Implemented, with Playwright tests |

## 1. Hard rules (carry these over unchanged)

1. The type is **never** used to rank, filter or hide people. It is a playful self-description.
2. Quiz items are about leisure only. Nothing about policy, religion, income, gender or identity. (Jurrgun retired its earlier civic quiz because those answers can reveal political opinion, which is sensitive data under Thailand's PDPA.)
3. Showing the type on a profile is the member's choice and is **off by default**. They can hide or delete it any time.
4. No score, percentage or "compatibility" about people is ever shown.
5. Short text answers: up to 140 characters. Photo captions: up to 80. Contact details typed into free text are masked.
6. Sensitive fields (gender text, orientation) are never shown to anyone. "Shown on profile" and "used only for matching" are labelled next to every field.
7. Everything works in Thai and English, with Reduce Motion respected and 44pt tap targets.

## 2. The Bangkok Type model

Six categories, each a pair of poles. Four make the 4-letter code (16 types); two are flavours that add a badge, not a letter.

| Category | + pole | − pole | Letter | Why it matters |
|---|---|---|---|---|
| energy | Buzz: crowds, big tables | Chill: small, quiet, one to one | B / C | Group size, venue comfort |
| explore | Discover: new places and food | Familiar: favourite spots | D / F | Novelty |
| motion | Move: walking, sport, hands-on | Savour: long meals, galleries, talk | M / S | Activity vs conversation |
| culture | New-scene: galleries, design, indie | Heritage: temples, old markets | N / H | Which routes appeal |
| rhythm | Night owl | Early riser | badge | Which time slots people turn up to |
| plan | Spontaneous | Planner | badge | Last minute vs booked ahead |

The 16 codes are every combination of B/C, D/F, M/S, N/H: `BDMN BDMH BDSN BDSH BFMN BFMH BFSN BFSH CDMN CDMH CDSN CDSH CFMN CFMH CFSN CFSH`. Each has a name and tagline in both languages (`btypes.ts`), for example CDSH "The Story Collector" and BDMH "The Old-Town Adventurer". `oppositeCode` flips all four letters.

## 3. The algorithm

### Item formats (all score onto one category, −1 to +1)

| Format | The member does | Score |
|---|---|---|
| `choice` | Taps A or B | The chosen option's pole. A `reversed` ("which do you skip?") item scores the **opposite** pole. |
| `scale` | 1 to 5 "how much is this you?" | (answer − 3) / 2 × the statement's pole |
| `slider` | Drags 0 to 100 between two phrases | (value − 50) / 50 × the right end's pole |
| `rank` | Orders four activities, two from each pole | Weights 3, 1, −1, −3 by position × pole, then ÷ 8 |

Jurrgun also has `bothers` (which annoyance bothers you more, scored reversed) and `budget` (spread 10 coins over four activities, score = Σ coins × pole ÷ 10). Add them if you want the longer quiz.

### Session generation (deterministic and balanced)

- **Seed:** `accountId + ":" + attemptCount`. The server can rebuild any session from its seed to score it, so nothing needs storing, and nobody gets the same quiz twice.
- **Balanced:** the same number of items per category (default 3 per category, 18 in total, about 3 minutes), at least one scale item per category.
- **No gaming:** the "+" option sits on side A about half the time (tested at 40 to 60%), and each category has a reversed item, so always picking A or always picking the fun-sounding option does not give an extreme result.
- **Ordering:** the same category never appears twice in a row.
- **Retakes** avoid ids already seen. No id repeats inside a session.
- **Public view:** the browser never receives the category or pole (`toPublic`).
- **Personalisation (optional):** lean scenes toward the member's district and interests.
- **Variety comes from the bank.** Jurrgun's bank has 168 activities (14 per pole across 12 poles), 72 statements, 72 slider ends, 60 "bothers" items, 39 places, 19 situations, 15 times and 18 companions. Its design record puts the question space at about 93.7 million distinct questions. Adding one activity to a pole adds dozens of questions.

### Scoring

For each category: score = the mean of its item scores (skipped or invalid answers ignored).

| abs(score) | Strength |
|---|---|
| 0.60 or more | strong |
| 0.25 to 0.59 | leans |
| below 0.25 | balanced |

The code letter is the sign of the score. An exact tie leans to the member's latest answer by a hair (`1e-9`). Jurrgun additionally computes a 95% margin of error per letter and asks a follow-up when a letter is not settled; the portable module leaves that out, so add it if you need ranges.

**Type-linked scenarios** (Jurrgun's other half): each answer is written in the voice of one of the 16 types, usually at a real Bangkok place. A question shows four answers from four types: two opposite pairs, so every letter has two answers on each side. Picking one moves all four letters at once and counts as a vote for that type. Rule for new content: an answer must fit **all four** of its letters.

### Test it

`node --experimental-strip-types bangkok-type/self-test.ts` checks: 16 types, opposites; same seed gives the same session, different seeds differ; 3 items per category, no category twice in a row, unique ids; "+" on side A within 40 to 60% over 400 sessions; **all 16 types reachable** by answering to the poles you want; strength thresholds; slider and rank scoring.

## 4. Living profiles (the spec Koi implements)

**A person is a world, not a stats card.** Each profile has:

1. **Header:** name, age, rough area (never a position), and the Bangkok Type badge (tap for the tagline) when they chose to show it.
2. **A deck of 6 prompts**, drawn from the bank but **fixed for that person**, always mixed: two short texts they wrote, one slider, one scale, one this-or-that choice, and one multi-pick or rank. The deck order turns daily so the profile feels alive. Members can swap a prompt for another; a swapped prompt does not come straight back.
3. **Facets line:** rhythm, plan style, languages, a quirk or two.
4. **More about them (collapsed):** *How I connect* (style, energy), *My Bangkok* (story, time here), *Out and about* (the bill, punctuality, getting around).
5. **Interests as lily pads** that bob and ripple when touched.

### Prompt kinds

| Kind | Rendered as |
|---|---|
| `text` | A large quoted line |
| `slider` | A dot that glides along a track, with both end labels |
| `scale` | Five dots, the chosen one larger |
| `choice` | The options as words; the chosen one is larger, underlined and green |
| `multi` | Soft chips for the picks (up to N, default 3) |
| `rank` | A numbered list that fades down |

The bank in `app/src/bank.ts` has 40 prompts with exact English and Thai strings, plus the option lists (communication, energy, story, time in Bangkok, bill, punctuality, travel). The full Jurrgun bank of 90 prompts, with photo and emoji kinds, is in `jurrgun-profile-master-prompt.md`.

## 5. UI/UX principles (the part that makes it feel like Koi)

- **Open sections, not boxes.** Fewer cards and buttons; text links, hairlines and big type.
- **Ground:** cool paper `#F4F6F1` by day, pond `#14201B` at night. **Rose `#C42E57` only for primary actions and the unlock moment**; leaf `#2E7D5B` means yours, private, safe, confirmed. Type: Bricolage Grotesque for headings, Inter for reading, Noto Sans Thai for Thai.
- **One person per screen** (a horizontal pager with dots and "3 of 8 today"): a short set, then you are done. There is no swipe-to-judge; dragging just moves between people.
- **Hold to confirm** for the big moments, with a keyboard, double-tap or screen-reader alternative. Plain taps cannot complete them.
- **Water is the motion language:** a ripple from every touch and every pin, a koi that swims while you are findable and rests when you are hidden, slow petals. All of it stops under Reduce Motion, and state changes stay visible without it.
- **Tickets for plans:** place in big type, time, a countdown in words ("tomorrow", "in 3h"), and a four-step trail (hooked, place, time, both in).
- **Real map, any public place.** OpenFreeMap tiles by default, Mapbox when a token is set. People are never on the map. A five-slot shelf shows your pins. Tiles are the only thing that touches a map server, and the app says so plainly.
- **Every state is designed:** empty, offline (a schematic fallback map), long text, Thai.
- **Copy is warm and plain.** No jargon on the website: say what happens to the person, not how it works.

## 6. Principal features and their rules (each needs its own test)

1. **Place first.** Pin 3 to 5 public places. Pins are private and never shown to others until a mutual unlock.
2. **Private mutual hook.** "Hook a pinky" by holding. The other person learns only if they hooked you too. Stepping back tells nobody.
3. **A match is a plan.** On a mutual hook, Koi proposes one shared place and one shared time (`sharedPlace`, `nextSharedSlot`). It reveals only that place and time, never anyone's full list or week.
4. **Chat is anchored to the plan.** The first line can start from the shared place. No read receipts, typing indicators or streaks. Links never send; money talk gets a plain warning; contact details are held until both confirm the plan.
5. **Ghost-free close.** After the plan, each person is asked privately if they would like to see the other again. Two yeses open a second plan; anything else ends kindly for both. A plan that goes quiet closes after 5 days.
6. **Neutral notifications.** The lock screen only ever says "Something nice is waiting for you".
7. **No swiping, scores, boosts or paid visibility.** A short daily set, then done.
8. **Adults only.** Age is checked at sign-up and again at unlock.
9. **People never on the map; counts are rounded and never live.**

Each rule above has a function in `app/src/rules/` and a Playwright test in `site/e2e/app.spec.ts` (the full hook, unlock, plan, chat, close flow; the real map; duels; the fallback map).

## 7. Porting checklist

1. Copy `bangkok-type/` into the new app. Run the self-test.
2. Replace `DEMO` templates and statements with your own bank. Keep the content rule (leisure only) and write every item in both languages.
3. Wire the generator: seed = `accountId:attemptCount`; send `toPublic(item)` to the client; score on the server with `scoreSession`.
4. Store only the 4-letter code and the member's "show on profile" choice. Throw raw answers away unless the member opted in to research.
5. Add `showType` (default off) and a delete-my-result action.
6. Copy `bank.ts`, `profiles.ts` and `PromptViews.tsx` for profiles; adapt the colours to your tokens.
7. Rebuild the principal features one at a time, writing each rule's test first.
8. Have a native Thai writer review all Thai copy. The Thai in this template is a working draft.

## 8. The prompt

> Build [APP NAME] using `KOI-PORTABLE-TEMPLATE.md`, the `bangkok-type/` module and `jurrgun-profile-master-prompt.md` in this folder as the spec. Start by running `bangkok-type/self-test.ts`. Port the Bangkok Type quiz with my own bank of questions (leisure only, bilingual), then the profile deck and prompt views, then the UI/UX principles in section 5, then the principal features in section 6 one at a time, each with its own test. Ask before changing any hard rule in section 1. Propose the plan before writing code.
