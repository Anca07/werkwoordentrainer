# review-logging Specification

## Purpose

Keeps an append-only history of every answer a learner gives, as the source for scheduling and insights.

## Requirements

### Requirement: Quiz answers are recorded per form
The system SHALL record one review for each form asked in the quiz, with quality 4 when correct, 1 when wrong and 0 when the learner gave up.

#### Scenario: Partly correct verb
- **WHEN** the past singular is correct and the participle is wrong
- **THEN** two reviews are recorded, with quality 4 and 1

#### Scenario: Give up
- **WHEN** the learner chooses "Weet ik niet" with three forms asked
- **THEN** three reviews with quality 0 are recorded

### Requirement: Flashcard marks are recorded
The system SHALL record one review of the whole card when it is marked, with quality 4 for "ken ik" and 2 for "nog oefenen".

#### Scenario: Card marked for practice
- **WHEN** the learner marks a card "nog oefenen"
- **THEN** one card review with quality 2 is recorded

#### Scenario: Browsing only
- **WHEN** the learner flips or pages through cards without marking them
- **THEN** nothing is recorded

### Requirement: A review holds what was answered and when
Each review SHALL hold the learner, verb, form tested, quality, time of answering and response time. Recorded reviews SHALL NOT be changed or removed by the application.

#### Scenario: Response time
- **WHEN** a learner answers eight seconds after the verb appeared
- **THEN** the review holds a response time of about 8000 milliseconds

### Requirement: Invalid requests are rejected
The API SHALL reject a request without a valid learner id, or with an unknown verb, unknown form or quality outside 0-5, and SHALL record none of its reviews.

#### Scenario: One bad entry
- **WHEN** a request holds one valid review and one with quality 9
- **THEN** it is rejected as a bad request and nothing is recorded

### Requirement: Practice does not depend on recording
Sending answers SHALL NOT delay or interrupt the quiz or flashcards.

#### Scenario: Server unreachable
- **WHEN** the server cannot be reached while the learner is practising
- **THEN** practice continues without an error message

### Requirement: Unsent answers are sent later
The browser SHALL keep answers that could not be sent and send them on a later answer, on reconnecting or on the next visit. It SHALL keep at least the newest 1000.

#### Scenario: Back online
- **WHEN** answers were given offline and the connection returns
- **THEN** they are recorded with the times they were given

### Requirement: An answer is recorded once
The system SHALL record a given answer only once, however often it is sent.

#### Scenario: Response lost
- **WHEN** the browser resends answers the server already stored
- **THEN** the request succeeds and no duplicates appear
