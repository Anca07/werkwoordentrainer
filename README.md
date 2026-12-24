# Werkwoordentrainer

A spaced-repetition trainer for Dutch irregular verbs (*onregelmatige werkwoorden*): quiz mode, flashcards, and a review schedule that adapts to how well you know each verb.

> Status: the quiz and flashcard UI work against the verb API. The SM-2 scheduler exists but is not wired in yet; learners and reviews come next (see the roadmap).

## Architecture

```mermaid
flowchart LR
    UI[Web UI<br/>plain HTML/JS] -->|REST| API[Spring Boot<br/>modular monolith]
    API --> DB[(PostgreSQL)]
    subgraph API
        V[verb] --- S[scheduling<br/>SM-2]
    end
```

Decisions are recorded as ADRs in [`docs/adr`](docs/adr). Features are specified first, using [OpenSpec](openspec/config.yaml).

## Run it

```bash
docker compose up --build   # app on http://localhost:8080, PostgreSQL on 5432
```

Or run the app against your own PostgreSQL:

```bash
mvn spring-boot:run
```

Open http://localhost:8080/ for the trainer (quiz and flashcards). API: `GET /api/verbs`, `GET /api/verbs/{infinitive}`.

### Recorded answers

Each browser gets an anonymous learner id on its first answer (ADR 0005). The quiz records one review per asked form (quality 4 correct, 1 wrong, 0 given up) and a flashcard mark records one per card (4 "ken ik", 2 "nog oefenen"), each with its response time. Answers that cannot be sent wait in the browser and are sent later, without duplicates.

```bash
curl -X POST http://localhost:8080/api/learners            # 201 {"id":"<uuid>"}
curl -i -X POST http://localhost:8080/api/reviews \
  -H "Content-Type: application/json" -H "X-Learner-Id: <uuid>" \
  -d '[{"id":"6f1c2a9e-1111-4222-8333-944445555666","verb":"bakken","form":"CARD","quality":4,"responseMs":2500,"answeredAt":"2026-01-02T03:04:05Z"}]'   # 204
```

`form` is `PAST_SINGULAR`, `PAST_PLURAL`, `PAST_PARTICIPLE`, `AUXILIARY` or `CARD`; `quality` is 0-5; `responseMs` is optional; a request holds 1 to 100 reviews.

## Develop

```bash
mvn verify                             # Java: unit tests and API tests (H2 in PostgreSQL mode)
node --test "src/test/js/*.test.js"    # JavaScript: answer matching, verb mapping, storage (Node 20+, no install needed)
```

The front end is plain ES modules in `src/main/resources/static/js/` (no build step). Node is only used to run its unit tests.

CI runs the same build on every push (`.github/workflows/ci.yml`).

## Roadmap

1. **Foundation** – verb API, schema and seed, CI, quiz and flashcard UI on the API (done).
2. **Spaced repetition** – learners, reviews, due-card sessions on top of SM-2.
3. **Insights** – weak verbs and accuracy per form.
4. **Events** – publish `ReviewSubmitted` and compute stats asynchronously.
5. **Stretch** – FSRS, sentence mode, Kubernetes manifests.
