# Maths Workbook: how it is built

A study app for Warwick maths modules, in the same visual system as Trading Interview Practice
(its CSS files and in-game kit are reused unchanged; `ma.css` adds the new pieces with the same tokens).

## Tabs

- **Dashboard**: drills solved by topic, lessons, exam readiness, streak, daily set, topic readiness, review queue, weakest areas.
- **Lessons**: one lesson per section of the notes.
- **Drills**: the Trading Questions layout. Exercises (an answer box with Check when the answer is a number, otherwise
  self-rated after the solution), and proofs drilled as proof ordering (with decoys), spot the error and fill the gap.
  Every drill has hints and a step-by-step solution. Grading as in the trading app: Clean, Hinted, Missed; hinted and
  missed drills come back for review after 2, 3 and 7 days. Mark as Solved is separate from grading.
- **Flashcards**: every definition and theorem, flip cards, choose topics and which cards (always shuffled), Again/Hard/Good/Easy spaced repetition.
- **Exams**: one filterable list (type, topic, status) of the two past papers (official Warwick schemes), four practice
  papers in the same format and ten end-of-topic exams (two per examinable topic, 45 minutes, model schemes).
  The trainer layout: settings per exam, then a timed attempt one part at a time (the clock is wall-clock time,
  so it keeps running if you leave), answers typed or attached as photos, PDFs or text files (kept on the device in
  IndexedDB), a submit page, and Claude marking every part against its mark scheme. Quit discards the attempt unmarked.

## Cooldowns (24 Nov 2026)

- **Exams**: starting a paper locks it for 7 days (quitting does not unlock it). Older attempts lock from their marked date.
- **Drills**: 3 attempts per round, then the drill locks for 2 days (`att[id].c` counts the round); it can be read (with its solution) but not answered. Locked drills are left out of review, the daily set and practice sets.
- **Lesson checks**: all questions are answered first, then marked together with Check all; the set then locks for 1 day.
- Locks are worked out from timestamps in the progress documents (`att[id].t`, `papers[id].st`, `lck[lessonId].t`), so they follow you across devices.

## Lesson page (24 Nov 2026)

Learn / Examples / Traps & exam / Check tabs; sections on a timeline; boxes coloured by kind (definitions blue, lemmas purple,
propositions and theorems green, proofs grey, "why it works" amber). `content/ma140/boxes.py` rewrites boxes one claim per line
with $\Rightarrow$ for implications and adds the "why it works" notes; `build.py` applies it.

Timeline dots on the Learn tab cycle to read (blue), done (green), re-do (red) on tap (`rd[lessonId]`); a blue step hides the steps after it.

Spaced repetition: a part marked done comes back as "to read" after 3, then 7, then 21 days (`rdt[lessonId][i] = { t, s }`); a lesson with a part due is not done.

Prerequisite links: `buildRefs` (lessons.jsx) indexes every numbered or named result that has a box; `rtHtml` turns references outside maths into blue underlined links, and `RefPop` shows the result in a card coloured like its box, with Open lesson.

Proof skeletons: Proof boxes reveal one line at a time (Next line / Show all). Exams record time per part while on screen (`cur.pt`, kept as `done[].pt`) and show time against marks; each Claude-marked part can be re-marked once (`parts[id].rm`, old mark in `prev`). Exam documents v3: attempts from before timing were deleted. Text size Normal/Big (`wb-size`, `html[data-size=big]` zooms the body 1.15).

## Lesson card animations (25 Nov 2026)

`art.jsx` ports the card-art system of Trading Interview Practice (`tip_art.jsx`): a 320 x 110 stage, one 6 s SMIL loop
(build, act, payoff, fade), the same colour code (blue main object, amber result, green correct/inside, red wrong/outside,
violet second object) and the same moves (paths draw in, comet tokens, ripple-and-burst results). One scene per lesson,
keyed by the lesson's `art` field (`S.<art>`); no words or numbers in any scene (only the "e" on The number e).
With reduced motion every scene shows a still picture of its final state. "Building continuous functions" now has its own
`algcont` scene (it used to share `cont`).

## Files served

- `index.html`, `app.js` (React + KaTeX bundle), `app.css`, `ui.css`, `cards.css`, `anim.css`, `anim.js`, `tip.css`, `motion.css`, `motion.js`, `ma.css`
- `pdf.min.mjs`, `pdf.worker.min.mjs`: pdf.js, loaded only when an uploaded PDF answer is marked (pages become images for Claude)
- `modules/index.json`: the module list shown in the module menu
- `modules/<id>/module.json`, `lessons.json`, `drills.json`, `cards.json`, `exams.json`: one folder per module

## Source (stored under `src/` with a `.txt` suffix so the artifact can keep it)

- `src/app.jsx`, `core.jsx`, `dashboard.jsx`, `lessons.jsx`, `drills.jsx`, `flashcards.jsx`, `exams.jsx`, `art.jsx`, `icons.json`, `ma.css`
- `content/build.py` builds and checks every module (ids, difficulty, answers, decoys, skills, and that every formula renders in KaTeX exactly as the page renders it)
- `content/ma140/base.py` (meta, topics, skills, constructors EX, ORD, ERR, GAP, CARD), `lessons_*.py`, `drills_*.py`,
  `proofs_as_ordering.py` (proof exercises turned into proof ordering, with their decoys), `cards.py`, `papers.py` (past papers),
  `papers_practice.py`, `papers_topic.py`; `drills_5.py` also lists the drills retired because they overlap an exam question
- `build.sh`: `python3 content/build.py`, copies the static files, then esbuild bundles `src/app.jsx` into `dist/app.js`

## Adding a module (e.g. MA138 Sets and Numbers)

1. Make `content/ma138/` with `base.py` (META, CHAPTERS with topic names only, SKILLS) and lesson, drill, card and paper files using the same constructors.
2. Add `"ma138"` to `MODULES` in `content/build.py`.
3. Run `./build.sh` and publish `modules/ma138/*.json` and the new `modules/index.json`. No app code changes.

Progress is stored per module (`wb-<id>` and `wb-<id>-exam` documents in the artifact database under the viewer's private
path, mirrored to this browser), so modules never mix.

## Mark schemes

The January 2025 and January 2026 papers use Warwick's own model solutions and mark allocations (`"scheme": "official"`).
A paper without one can use a draft scheme (`"scheme": "draft"`).

## MA138 Sets and Numbers (25 Nov 2026)

Second module, built from the MA138 lecture notes (Chapters 1 to 5), exercise sheets and the April 2023, 2025 and 2026
papers. Fields (Chapter 6) is left out: no past paper examines it.

- 26 lessons (Sections 1.1 to 5.7), each with its own card animation in `art.jsx` (26 new scenes, same stage, loop,
  colour code and reduced-motion still frames as MA140).
- 312 drills, 112 flashcards.
- Exams: the April 2026, 2025 and 2023 (MA1380-B) papers with Warwick's solutions (`"scheme": "official"`); 4 practice
  papers in the April 2025/26 format (4 x 25 marks, 2 h, model schemes); 10 topic exams (two per chapter, 2 x 20 marks,
  45 min, model schemes). The 2025 Q3(d) figures are described in words in the question's intro. The official 2026
  solutions give no written answer to Q3(a)(v), so its model answer is our own.
- Notes conventions kept: $\mathbb N$ contains $0$; $\llbracket n\rrbracket=\{0,\dots,n-1\}$; $\subset$ allows equality;
  set difference $X-Y$; operators $\neg,\lor,\land,\to,\leftrightarrow$; truth tables in the order TT, TF, FT, FF;
  composition of permutations right to left; Bézout as $ad-bc=\gcd(a,b)$. Quotients are written `X{/}E` so the page does
  not turn them into fractions.
- `content/ma138/base.py` adds a `WHY` block ("Why it works") to the MA140 constructors.

App changes (MA140 output unchanged): `content/build.py` lists both modules and clears the cached `base` module between
module folders; `lessons.jsx` keeps named-result links per module (`NAMES_BY[mod.id]`) and recognises Corollary and Axiom
titles; `core.jsx` links "Axiom" references.

## Study days (25 Nov 2026, evening)

- Study streak: one record shared by both modules (`wb-study` document, `{days}`). A day counts when real work changes
  something: a drill graded, a flashcard rated, a lesson part ticked or checks submitted, an exam answer or submission.
  Settings, filters and opening pages don't count.
- Daily set week strip (per module): a day ticks only when every drill of that day's Daily set has been answered that day.
  The set is fixed the first time it is started each day (`P.daily = {d, ids}`), so answering drills no longer reshuffles it.
- Progress documents v3: the old study days (recorded on any change at all) were cleared once.
- `motion.js`: a tab click no longer fades the new page in twice (the Lessons tab flashed).

## Bug fixes (26 Nov 2026)

- Phones: an inline formula wider than its line was cut off at the card's edge. It now breaks like text (lists of
  pairs may break between pairs), and one that still cannot fit scrolls sideways on its own (`fitMath` in `core.jsx`,
  `.wb-brk` / `.wb-wide` in `ma.css`).
- A right answer after revealing the solution, or after three wrong tries, no longer marks the drill Solved.
- Daily set: Continue opens only the drills not answered today; the Review button after finishing is gone (reopening
  an answered drill started a second attempt). The dashboard re-renders every minute so the set rolls over at midnight.
- Study streak: starting or quitting an exam no longer counts; restoring a backup no longer counts; a day marked
  while the study document was still loading is kept.
- Proof ordering: Check order is enabled only once every step is placed (an early check used up a try).
- Exams: when time runs out, the last keystrokes are saved before the submit page.
- Backups hold every module plus the shared study days; importing merges the days.
- MA138 drill `e_slow_bound` asked two questions with one answer box; it now asks for the number of steps only.

## Home-screen app and exam focus mode (26 Nov 2026)

- Home-screen app: the GitHub Pages copy (site2) has a web manifest (`manifest.webmanifest`, icons in `icons/`, made by
  `src/icons/make.py`) and a service worker (`sw.js`) that caches the app and both modules, so it opens offline. The
  worker is registered only on `*.github.io` (and `localhost` for testing), never inside the Claude artifact. That copy
  saves progress on the device only; a one-time note says so and points to Export / Import Backup. Claude marking of
  exams is not available there, so exams are self-marked.
- Exam focus mode: while an exam or its submit page is open (`useFocus` in `core.jsx`), the header, tabs, module
  switcher and backup bar are hidden; the clock is larger and turns amber at 10 minutes left and red at 2; leaving the
  exam (back button, a link) asks first, and "Quit without marking" on the submit page asks too.

## Android app (26 Nov 2026)

- `android/` is a small Android project: one activity with a WebView that serves the packed site from the app's
  assets at `https://appassets.androidplatform.net/assets/` (a fixed address, so progress survives updates). It opens
  file pickers and the camera for exam photos and backups, and saves Export Backup through Android's save dialog
  (`window.WBAndroid.saveFile`).
- `.github/workflows/android.yml` copies the built site into the app, builds it, signs it with the key from the
  `KEYSTORE_B64` and `KEYSTORE_PASSWORD` secrets, and attaches `maths-workbook-<version>.apk` to a GitHub Release.
  Run it by pushing a tag such as `v1.0.0`, or from the Actions tab. Without the secrets it only checks that the
  app compiles.
- Icons: `src/icons/*.svg` (bell curve with Σ in the app's navy), rendered to PNG by `src/icons/render.py`.

## Repository layout

The repository root is the built site (served by GitHub Pages). `source/` holds everything needed to rebuild it:
`cd source && npm install && sh build.sh` writes the site to `source/dist/`; copy that over the root to deploy.
Static files not made by the build (`index.html`, the other CSS files, `motion.js`) live in the root; a copy of
`index.html` is kept in `source/src/`.

## Accounts and sync (27 Nov 2026)

- Outside Claude (Cloudflare, GitHub Pages, Android app) an account is required: email and password (with email
  verification) or Google. The Microsoft button shows "coming soon". Firebase project `maths-workbook-aps`.
- `cloud.jsx`: sign-in screens, account menu, and the Firestore adapter (`users/{uid}/docs/{key}`, data as a JSON string).
- `core.jsx`: each account's copy on the device is stored under `wb:u:<uid>:`. Loading, coming back online and
  returning to the app merge the device copy with the account copy per item, newest wins (`merge.js`).
- Progress saved on a device before accounts existed is moved into the first account that signs in there.
- Android: Google sign-in uses Credential Manager (`WBAndroid.googleSignIn`) and hands the ID token to the page.
- Inside the Claude artifact nothing changes: Claude storage, no sign-in.

## Formatting audit fixes (27 Nov 2026)
- Bold text that contains maths (`**in $G$**`) showed raw asterisks: `rtHtml` now pairs the `**` before splitting at formulas.
- Phone tab bar fades on the side that has more tabs past it.
- Drill titles in a lesson's drill list wrap instead of being cut short with "…".
- Content build trims stray spaces at the ends of text.
