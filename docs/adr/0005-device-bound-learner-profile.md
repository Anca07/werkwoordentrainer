# 5. Anonymous, device-bound learner profile

Status: accepted

## Context
Progress must be stored per learner, but registration and password handling add work and personal data that the first iteration does not need.

## Decision
On first visit the browser receives a random learner id (UUID). The server creates a `learner` row. The API takes the id as a request header.

## Consequences
- No sign-up, no passwords, no personal data.
- Progress is tied to one browser. An export/import or recovery code can soften that.
- Real login (for example GitHub OAuth2) can be added later as a new ADR; the existing reviews are linked to the account on first login.
