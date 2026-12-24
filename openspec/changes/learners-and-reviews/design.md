# Design

## Context

`V1__schema.sql` already has `learner`, `review` and `card_state`; nothing uses them. There are no write endpoints. ADR 0005 puts a server-created learner id in a request header. The front end stores JSON in `localStorage` through `store.js`.

## Goals / Non-Goals

**Goals:** a complete, duplicate-free review log that #2 to #4 can build on.

**Non-Goals:** see proposal.md, Out of scope.

## Decisions

- **The server creates the id.** `POST /api/learners` returns `201 {"id": "<uuid>"}`; the browser keeps it in `ww-learner`. It is created before the first send, not on page load, so visitors who never answer leave no row. Alternative: the browser generates the id and the server upserts it; rejected to follow ADR 0005.
- **`POST /api/reviews` takes a list** of 1 to 100 reviews with header `X-Learner-Id`, stored in one transaction, answered `204`. A quiz verb and a queue flush use the same call. Each entry: `id` (client UUID), `verb` (infinitive), `form`, `quality`, `responseMs` (optional, not negative), `answeredAt` (ISO instant).
- **Forms:** `PAST_SINGULAR`, `PAST_PLURAL`, `PAST_PARTICIPLE`, `AUXILIARY`, `CARD`. Quiz fields share the verb's response time.
- **Duplicates:** `V3__review_client_id.sql` adds `review.client_id UUID` with a unique constraint; known ids are skipped.
- **Time:** `reviewed_at` is `answeredAt` in UTC, capped at the server's time, so queued answers keep their order.
- **Status codes:** unknown learner `401` (browser gets a new id and resends); missing or malformed header or invalid entry `400`.
- **Outbox** in a new `js/reviews.js`, stored under `ww-outbox`: add, then send in batches without awaiting in the UI. Network errors and `5xx` keep the batch; `400` drops it so one bad entry cannot block the queue. Flush on add, on start and on the `online` event, one flush at a time.
- **UUIDs** come from `crypto.getRandomValues`, because `randomUUID` is missing on plain-HTTP origins other than localhost.

## Risks / Trade-offs

- [Anyone can create learners and post reviews] → accepted for now; rate limiting is out of scope.
- [The learner id is the only credential] → it guards no personal data (ADR 0005).
- [Two tabs may resend the same batch] → duplicate detection; a concurrent clash fails once and is retried.
- [Blocked storage] → the outbox and id last only for the visit.

## Migration Plan

The migration only adds a nullable column. Rolling back the application leaves it unused.
