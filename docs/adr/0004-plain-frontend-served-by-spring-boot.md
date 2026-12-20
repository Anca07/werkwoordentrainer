# 4. Plain HTML/JS front end served by Spring Boot

Status: accepted

## Context
A working prototype already exists as plain HTML, CSS and JavaScript. The project's focus is the backend design.

## Decision
Serve a plain front end from `src/main/resources/static/`, split into small JavaScript modules that call the REST API. No Node build step.

## Consequences
- One artifact, one command to run.
- Revisit if the UI outgrows plain modules.
