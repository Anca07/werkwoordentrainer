# Proposal

## Why

The working trainer exists only as a single-file prototype with its 144 verbs hard-coded in the page. The backend already serves the same verbs at `GET /api/verbs`, but nothing uses it, and the static page is a placeholder. Moving the prototype into the application makes the verb data single-sourced, gives the later spaced-repetition work a real UI to build on, and lets us fix the answer-checking problems found when reviewing the prototype.

## What Changes

- Port the prototype's quiz mode and flashcard mode into `src/main/resources/static/` as plain JavaScript modules (`api.js`, `quiz.js`, `flashcards.js`, plus a shared answer-matching module), replacing the placeholder `index.html`.
- Load all verbs from `GET /api/verbs` instead of the embedded list.
- Keep the prototype's features: practice options (which forms to test), alphabetical ranges, round summary with mistakes retry, flip cards with "ken ik / nog oefenen", Dutch speech synthesis, and keyboard shortcuts.
- Fix answer checking found in the review:
  - An optional leading pronoun (`ik`, `wij`) in a typed answer is accepted.
  - A form that does not exist (for example the participle of `zullen`, the plural of `spijten`) is never asked and never counted. A round that would have no askable fields for a verb skips that verb.
- Keep progress (scores, known cards, cards to practise again) in the browser's `localStorage`, as the prototype does.

### Out of scope

- Learners, reviews, card state, spaced repetition and any use of `Sm2Scheduler`.
- Accounts or any server-side storage of progress.
- Backend changes: no new endpoints, no schema or migration changes. `GET /api/verbs` is used as it is.
- Accepting alternative forms such as `scheren` → `schoor` or `scheerde`. This needs a modelled variants table and is a later change. The existing `wilde/wou` slash-separated handling is kept as it is.
- A framework, a Node build of the application, or any bundler (ADR 0004). Node is used only to run unit tests.
- New features beyond the prototype: statistics, new modes, content packs.

## Capabilities

### New Capabilities
- `answer-matching`: how a typed answer is compared with the correct form, including optional pronouns and forms that do not exist.
- `verb-quiz`: the quiz mode: choosing what to practise, running a round, scoring and retrying mistakes.
- `verb-flashcards`: the flashcard mode: flipping, marking cards known or to practise again, speech, and keyboard control.

### Modified Capabilities
<!-- None: there are no existing specs. -->

## Impact

- **Code:** `src/main/resources/static/` (new `index.html`, `css/`, `js/` modules). No Java changes.
- **API:** consumes `GET /api/verbs` unchanged. Response shape is fixed by `VerbDto`: `infinitive`, `pastSingular`, `pastPlural`, `pastParticiple`, `auxiliary` (`HEBBEN`, `ZIJN`, `BEIDE`, `NONE`), `note`.
- **Data:** none. Browser `localStorage` keys keep the prototype's names where possible, so existing progress is not lost.
- **Dependencies:** none added. Google Fonts used by the prototype are dropped or made optional so the app works offline.
- **Docs and tests:** README gains a short "UI" note. The answer-matching logic gets unit tests (see design.md for how they run).
