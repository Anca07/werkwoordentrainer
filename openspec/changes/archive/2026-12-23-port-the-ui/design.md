# Design

## Context

The prototype is one HTML file with embedded CSS, 144 hard-coded verbs and about 800 lines of script. The application already serves the same verbs at `GET /api/verbs` (`VerbDto`: `infinitive`, `pastSingular`, `pastPlural`, `pastParticiple`, `auxiliary`, `note`; absent forms are `null`). `src/main/resources/static/index.html` is a placeholder. ADR 0004 fixes the approach: plain HTML and JavaScript served by Spring Boot, no Node build. See proposal.md for motivation.

## Goals / Non-Goals

**Goals:**
- Same behaviour as the prototype, with the verb data coming from the API.
- Small modules with one job each, so later changes (learners, reviews) have clear seams.
- Answer matching that is pure and unit-tested.

**Non-Goals:**
- Any state on the server, and any change to Java code or migrations.
- A component framework, bundler, or transpiler.
- Redesigning the look of the app. The visual design is carried over; only the font loading changes.

## Decisions

### D1. Native ES modules, no build
`index.html` loads `js/main.js` with `<script type="module">`. Modules: `api.js` (fetch and map verbs), `matching.js` (answer judging), `store.js` (browser storage), `speech.js` (Dutch speech), `quiz.js`, `flashcards.js`, `main.js` (tabs and start-up). Styles move to `css/style.css`.
*Alternatives:* one inline script (what we have; hard to test and extend), or a bundler (adds a build step ADR 0004 rules out). Modern browsers load ES modules directly, so nothing is lost.

### D2. Map the API to a view model once, in `api.js`
`api.js` turns each `VerbDto` into the shape the UI uses: forms as arrays of accepted answers (the slash-separated `wilde/wou` is split there), absent forms as `null`, auxiliary as `h`, `b`, `hb` or none. Everything else works on that shape and never sees the raw DTO.
*Why:* the slash convention is a data quirk that will go away when variants are modelled (a later change). Isolating it in one place makes that change local.

### D3. `matching.js` is a pure function module
`judge(input, accepted, kind)` returns correct or incorrect. It lowercases, trims and collapses whitespace, then removes one optional leading pronoun by kind (`ik` for past singular, `wij` or `we` for past plural, none for the participle), then compares against every accepted form. It has no DOM or storage access.
*Why:* it is the part with real rules and the part the review found bugs in, so it is the part to test.

### D4. Missing forms are removed when the question is built
When a round starts, each verb's askable fields are computed from the selected options and the verb's non-null forms. A verb with no askable field is dropped from the round before it is shown. The UI therefore never renders a pre-filled "–" input, and scoring never needs a special case.
*Alternative:* keep the prototype's disabled "–" field and special-case scoring. Rejected: it caused the free-point bug.

### D5. Browser storage keeps the prototype's keys
`store.js` wraps `localStorage` under the same keys as the prototype (`ww-totals`, `ww-known`, `ww-again`, `ww-mode`) and swallows storage errors, so private mode or a blocked store degrades to in-memory state. Known and practise-again marks are keyed by infinitive, as before.
*Why:* existing progress from the prototype carries over, and the later move to server-side progress replaces this one module.

### D6. Fonts
The Google Fonts links are dropped in favour of a system font stack, so the app has no external requests and works offline. The look changes slightly; layout and colours are unchanged.

### D7. Testing
`matching.js` (and the pure parts of `api.js`) are tested with Node's built-in runner (`node --test`), using test files under `src/test/js/`. A `package.json` containing only `{"type": "module"}` sits beside the modules so Node treats them as ES modules; the browser ignores it. CI gains a `setup-node` step that runs these tests next to `mvn verify`. Node stays a CI and developer tool, not a build dependency of the application.
*Alternatives:* a JS test framework (extra dependency for very little code), or no JS tests (leaves the new rules unchecked).

### D8. Failure to load verbs
If `GET /api/verbs` fails, `main.js` shows a Dutch error message with a retry button and does not start either mode.

## Risks / Trade-offs

- [Behaviour drifts from the prototype during the port] → Port module by module from the prototype's code, and walk through both modes by hand against the specs before finishing.
- [No browser test automation, so DOM code is checked by hand] → Keep DOM modules thin and put rules in testable pure modules; revisit end-to-end tests in a later change.
- [Speech differs per browser and device] → Unchanged from the prototype. The no-voice message and silent fallback are specified.
- [`localStorage` blocked or full] → Wrapped in `store.js`; the app keeps working for the session.
- [Moving styles and script out of one file may break the flip animation or focus handling] → Covered by the manual walkthrough.

## Migration Plan

Replace `static/index.html` and add `static/css/` and `static/js/`. No data migration; browser progress carries over through the unchanged storage keys. Rollback is a revert of the commit.

## Open Questions

- Whether to extract the Dutch UI strings into one file now or leave them inline. Inline is fine for this change; extraction can wait until a second language is wanted.
