# Werkwoordentrainer

Java 17, Spring Boot 3, Maven, PostgreSQL + Flyway. Modular monolith (packages by domain).

- Build and test: `mvn verify`
- Specify features in `openspec/changes/` before implementing; record design decisions in `docs/adr/`.
- Keep scheduling behind the `Scheduler` interface (ADR 0003).
- Schema changes only through new Flyway migrations; never edit applied ones.
