# Tasks

## 1. Page shell and verb loading

- [ ] 1.1 Replace `static/index.html` with the trainer page structure (tabs for Overhoren and Flashcards, shared header) and move the prototype's styles to `static/css/style.css` with a system font stack and no external requests; verify the page opens at `http://localhost:8080/` with no network calls other than `/api/...`
- [ ] 1.2 Add `static/js/package.json` (`{"type": "module"}`) and `static/js/api.js` that fetches `GET /api/verbs` and maps each verb to the UI shape (accepted-answer arrays with slash alternatives split, absent forms as `null`, auxiliary mapped); verify with a `node --test` file in `src/test/js/api.test.js` covering `zullen`, `spijten`, `willen` and a normal verb
- [ ] 1.3 Add `static/js/main.js` that loads the verbs, starts the tabs, and shows a Dutch error with a retry button when loading fails; verify by stopping the backend (error shown, retry works after restart)

## 2. Answer matching

- [ ] 2.1 Implement `static/js/matching.js` (`judge`) with case and whitespace normalisation, optional `ik` / `wij` / `we` pronoun by form kind, and slash alternatives; verify with `src/test/js/matching.test.js` covering every scenario in `specs/answer-matching/spec.md` except missing forms
- [ ] 2.2 Implement the askable-fields helper that drops forms a verb does not have and verbs left with nothing to ask; verify with tests for `zullen` (participle only), `spijten` (singular and plural) and a normal verb
- [ ] 2.3 Add a `setup-node` step and `node --test src/test/js` to `.github/workflows/ci.yml`, and document how to run the JS tests in the README; verify both tests pass locally with `node --test src/test/js` and the workflow file is valid YAML

## 3. Storage and speech

- [ ] 3.1 Implement `static/js/store.js` over `localStorage` with the prototype's keys (`ww-totals`, `ww-known`, `ww-again`, `ww-mode`) and an in-memory fallback when storage is unavailable; verify with a node test using a fake storage that throws, and by reloading the page and seeing totals persist
- [ ] 3.2 Implement `static/js/speech.js` with Dutch voice selection, slow mode, and the no-voice / no-support messages; verify in a browser with a Dutch voice and, if available, in one without (message shown, app still works)

## 4. Quiz mode

- [ ] 4.1 Implement `static/js/quiz.js`: practice options (at least one always on), ranges, random order, round start, per-field checking through `matching.js`, give-up, and result display; verify by playing a round against `specs/verb-quiz/spec.md` scenarios (range, nothing selected, correct, mistake, give up)
- [ ] 4.2 Add round summary with retry-mistakes and new round, plus persistent totals, longest streak and clear totals; verify the retry round contains exactly the missed verbs and totals survive a reload
- [ ] 4.3 Add keyboard control (Enter to check and continue, number keys for the auxiliary) with no mouse needed; verify a full round by keyboard only

## 5. Flashcard mode

- [ ] 5.1 Implement `static/js/flashcards.js`: random deck, ranges, flip front and back with forms, auxiliary tag, notes, and skipping absent forms; verify against the flip scenarios, including `bakken` and `zullen`
- [ ] 5.2 Add "ken ik" / "nog oefenen" marks with persistence, skip-known, only-practise-again, reshuffle and the end-of-deck summary; verify each scenario in `specs/verb-flashcards/spec.md` by hand and that marks survive a reload
- [ ] 5.3 Wire speech (automatic and on request, slow mode) and keyboard control (space, arrows, mark keys) into the flashcards; verify a full deck by keyboard with sound on

## 6. Integration

- [ ] 6.1 Walk through both modes end to end in a browser against all three specs, comparing behaviour with the prototype; verify no console errors and that old `localStorage` progress from the prototype is read correctly
- [ ] 6.2 Run `mvn verify` and `node --test src/test/js` and confirm both pass; update the README with a short UI section and screenshots-free usage notes, and verify the `docker compose up` instructions still show the working trainer at `http://localhost:8080/`

## Workflow follow-up

- Run `openspec validate port-the-ui` before starting the apply phase.
- Archive the change after the work is reviewed and the checks above pass.
