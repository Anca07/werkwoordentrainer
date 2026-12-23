# verb-quiz Specification

## Purpose

Lets a learner practise the forms of Dutch irregular verbs by typing answers in rounds, with immediate feedback and a way to repeat the mistakes.

## Requirements

### Requirement: Verbs come from the backend
The quiz SHALL take its verbs from the application's verb API and SHALL NOT contain its own copy of the verb list.

#### Scenario: Verb list loads
- **WHEN** the learner opens the trainer
- **THEN** the quiz is built from the verbs returned by the API

#### Scenario: API unavailable
- **WHEN** the verb list cannot be loaded
- **THEN** the learner sees a clear message in Dutch and no quiz is started

### Requirement: Learner chooses what to practise
The quiz SHALL let the learner select any combination of past singular, past plural, participle and auxiliary verb, and restrict the round to an alphabetical range of verbs. At least one practice option SHALL always remain selected.

#### Scenario: Range selection
- **WHEN** the learner selects the range `a – g` and starts a round
- **THEN** only verbs whose infinitive starts with a letter from a to g are asked, in random order

#### Scenario: Nothing selected
- **WHEN** the learner clears every practice option
- **THEN** past singular is selected again automatically

### Requirement: Answers are checked and explained
After the learner submits a verb, the quiz SHALL mark each asked field correct or incorrect, show the correct forms for any mistake, and show the full set of forms with the auxiliary verb. The learner SHALL also be able to give up on a verb, which counts as incorrect.

#### Scenario: Correct verb
- **WHEN** every asked field is correct
- **THEN** the verb is counted as good and the streak increases

#### Scenario: Mistake
- **WHEN** at least one asked field is wrong
- **THEN** the verb is counted as wrong, the streak resets, and the correct forms are shown

#### Scenario: Give up
- **WHEN** the learner chooses "Weet ik niet"
- **THEN** the verb is counted as wrong and the correct forms are shown

### Requirement: A round ends with a summary and a retry
When all verbs of a round have been answered, the quiz SHALL show the score and the verbs answered wrongly, and SHALL let the learner repeat only those verbs or start a new round.

#### Scenario: Retry mistakes
- **WHEN** a round ends with three wrong verbs and the learner chooses to retry
- **THEN** a new round contains exactly those three verbs

### Requirement: Scores persist between visits
The quiz SHALL keep the learner's total good and wrong counts and longest streak in the browser, so that they are still there on the next visit, and SHALL let the learner clear them.

#### Scenario: Return visit
- **WHEN** the learner reopens the trainer in the same browser
- **THEN** the totals from earlier visits are shown

#### Scenario: Clearing totals
- **WHEN** the learner chooses to clear the total score
- **THEN** the totals and longest streak are reset to zero

### Requirement: The quiz is usable by keyboard
The quiz SHALL let the learner submit and continue with the Enter key and choose the auxiliary verb with number keys, without using the mouse.

#### Scenario: Submit and continue
- **WHEN** the learner presses Enter after typing, then Enter again
- **THEN** the answer is checked and the next verb is shown
