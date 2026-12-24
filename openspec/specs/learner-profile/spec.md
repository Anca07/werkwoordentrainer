# learner-profile Specification

## Purpose

Gives each browser an anonymous learner identity, so that progress can be stored per learner without accounts or personal data.

## Requirements

### Requirement: A browser gets an anonymous learner id
The system SHALL create a learner with a random id when a browser that has none first needs to record an answer, and the browser SHALL keep and reuse that id. No personal data SHALL be asked for or stored.

#### Scenario: First answer
- **WHEN** a learner without an id answers for the first time
- **THEN** a learner is created and the answer is recorded under it

#### Scenario: Return visit
- **WHEN** the same browser records an answer on a later visit
- **THEN** it is recorded under the same learner

### Requirement: An unknown learner id is replaced
If the server does not know the browser's learner id, the browser SHALL obtain a new one and record the waiting answers under it.

#### Scenario: Database was reset
- **WHEN** a browser sends answers with an id the server does not know
- **THEN** a new learner is created and the answers are recorded under it
