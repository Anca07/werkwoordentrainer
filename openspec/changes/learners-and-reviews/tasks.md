# Tasks

## 1. Learners

- [x] 1.1 Add the `learner` package (entity, repository, `POST /api/learners`); verify an API test gets `201` with a UUID and finds the row

## 2. Reviews API

- [x] 2.1 Add `V3__review_client_id.sql` and the `review` entity and repository; verify the application starts with schema validation
- [x] 2.2 Add `POST /api/reviews` storing a valid list; verify API tests for stored fields, time capping and resending without duplicates
- [x] 2.3 Reject bad input; verify API tests for `400` (header, verb, form, quality, list size, nothing stored) and `401` (unknown learner)

## 3. Browser

- [x] 3.1 Add `js/reviews.js` (learner id, outbox, sending) and its storage keys; verify JavaScript tests for offline, `400`, `401`, `5xx`, the 1000 cap and batching
- [x] 3.2 Record quiz answers; verify tests of the quality mapping and that a checked verb sends one entry per asked field
- [x] 3.3 Record flashcard marks and wire flushing in `main.js`; verify in a browser that marks are stored and browsing stores nothing

## 4. Wrap-up

- [x] 4.1 Document the endpoints and what is recorded in `README.md`; verify the examples run as written
- [x] 4.2 Run `mvn verify`, the JavaScript tests and an offline-then-online check against PostgreSQL; verify no duplicates in `review`
