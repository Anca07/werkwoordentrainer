# answer-matching Specification

## Purpose

Defines how a typed answer is judged against the correct verb form, so that learners are marked fairly and are never asked for a form that does not exist.

## Requirements

### Requirement: Answers are compared leniently on case and spacing
The system SHALL treat an answer as correct when it equals an accepted form after ignoring letter case and leading, trailing and repeated whitespace.

#### Scenario: Different case and extra spaces
- **WHEN** the correct form is `bakte` and the learner types `  Bakte `
- **THEN** the answer is judged correct

#### Scenario: Wrong spelling
- **WHEN** the correct form is `bakte` and the learner types `bakkte`
- **THEN** the answer is judged incorrect

### Requirement: An optional leading pronoun is accepted
The system SHALL accept an answer that begins with the matching personal pronoun: `ik` for the past singular and `wij` or `we` for the past plural. The pronoun SHALL NOT be required, and it SHALL NOT be accepted for the participle.

#### Scenario: Singular with pronoun
- **WHEN** the correct past singular is `bakte` and the learner types `ik bakte`
- **THEN** the answer is judged correct

#### Scenario: Plural with pronoun
- **WHEN** the correct past plural is `bakten` and the learner types `wij bakten`
- **THEN** the answer is judged correct

#### Scenario: Wrong pronoun
- **WHEN** the correct past plural is `bakten` and the learner types `ik bakten`
- **THEN** the answer is judged incorrect

#### Scenario: Pronoun on the participle
- **WHEN** the correct participle is `gebakken` and the learner types `ik gebakken`
- **THEN** the answer is judged incorrect

### Requirement: Listed alternative forms are all accepted
Where the verb data lists several accepted forms separated by a slash, the system SHALL judge an answer correct if it equals any one of them.

#### Scenario: Either form of willen
- **WHEN** the correct past singular is `wilde/wou` and the learner types `wou`
- **THEN** the answer is judged correct

### Requirement: Forms that do not exist are never asked or scored
The system SHALL NOT present a form for input when the verb has no such form, and SHALL NOT count it towards the score. A verb with no askable form among the selected practice options SHALL be skipped in that round.

#### Scenario: Verb without a participle
- **WHEN** the learner practises only the participle and the verb is `zullen`
- **THEN** `zullen` is not presented and no point is awarded for it

#### Scenario: Verb without a plural
- **WHEN** the learner practises past singular and past plural and the verb is `spijten`
- **THEN** only the past singular is asked and only it is scored
