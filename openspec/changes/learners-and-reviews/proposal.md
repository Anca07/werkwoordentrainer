# Proposal

## Why

Answers are only counted in the browser, so there is no history to schedule from or to analyse (issue #1). This is the foundation for spaced repetition (#2), insights (#3) and events (#4).

## What Changes

- Each browser gets an anonymous learner id from the server on first use (ADR 0005).
- New endpoints `POST /api/learners` and `POST /api/reviews`.
- Quiz and flashcards record every answer: verb, form tested, quality (0-5), response time and when it was given.
- Answers that cannot be sent are kept in the browser and sent later, without being recorded twice.
- A new Flyway migration adds what duplicate detection needs.

## Out of scope

- Accounts, login or recovery of a learner id.
- Scheduling and updating `card_state` (#2).
- Reading or showing the history (#3).
- Uploading the totals and marks already in the browser; they are still read locally.
- Rate limiting.

## Capabilities

### New Capabilities
- `learner-profile`: anonymous, device-bound learner identity.
- `review-logging`: recording every answer in an append-only history.

### Modified Capabilities

None. Quiz and flashcard behaviour as the learner sees it does not change.

## Impact

New backend packages `learner` and `review` (ADR 0002), one migration, changes to the front-end modules and their tests, README.
