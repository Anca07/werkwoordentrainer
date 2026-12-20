# 2. Modular monolith on PostgreSQL

Status: accepted

## Context
The domain is small (verbs, reviews, scheduling) and has one deployable team. Splitting it into services would add operational cost with no benefit yet.

## Decision
Build one Spring Boot application, organised in packages by domain module (`verb`, `scheduling`, later `review` and `learner`). Use PostgreSQL with Flyway migrations. Tests run on H2 in PostgreSQL mode for speed.

## Consequences
- Simple to run (`docker compose up`) and to test.
- Module boundaries are kept by package discipline, so a module can be extracted later (for example if reviews become event-driven).
- H2 can differ from PostgreSQL; Testcontainers is the planned upgrade for database-specific behaviour.
