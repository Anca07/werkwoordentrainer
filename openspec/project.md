# Project context

Werkwoordentrainer is a spaced-repetition trainer for Dutch irregular verbs.

- Java 17, Spring Boot 3, Maven, PostgreSQL, Flyway
- Modular monolith, packages by domain module
- Decisions are recorded in `docs/adr/`

## Workflow
Every feature starts as a change proposal in `openspec/changes/<name>/` (proposal, spec delta, tasks). After it is implemented and verified, it is archived into `openspec/specs/`.
Run `openspec init` in this folder to generate the tool's own templates and commands.
