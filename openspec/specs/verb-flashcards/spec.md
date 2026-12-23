# verb-flashcards Specification

## Purpose

Lets a learner study the forms of Dutch irregular verbs as flip cards with spoken Dutch, marking each card as known or still to practise.

## Requirements

### Requirement: Cards show the infinitive and reveal the forms
Each card SHALL show the infinitive first, and after flipping SHALL show the past singular, past plural, participle and auxiliary verb. Forms that do not exist SHALL be left out of the card, and a verb's note SHALL be shown when it has one.

#### Scenario: Flip a card
- **WHEN** the learner flips a card showing `bakken`
- **THEN** the back shows `bakte`, `bakten`, `gebakken` and the auxiliary verb

#### Scenario: Verb without a participle
- **WHEN** the learner flips the card for `zullen`
- **THEN** no participle is shown and the note that it has none is visible

### Requirement: Cards are marked known or to practise
The learner SHALL be able to mark each card as "ken ik" or "nog oefenen". Marks SHALL persist in the browser between visits. Marking a card SHALL move on to the next card, and a card SHALL carry only one of the two marks at a time.

#### Scenario: Mark as known
- **WHEN** the learner marks a card "ken ik" that was previously "nog oefenen"
- **THEN** the card is known and no longer on the practise-again list

#### Scenario: Return visit
- **WHEN** the learner reopens the trainer in the same browser
- **THEN** earlier marks are still in place

### Requirement: The deck can be narrowed and reshuffled
The deck SHALL be shown in random order and SHALL be restrictable to an alphabetical range, to cards not yet known, and to cards marked "nog oefenen". The learner SHALL be able to reshuffle.

#### Scenario: Skip known cards
- **WHEN** the learner turns on "Sla ken ik over"
- **THEN** cards marked known are not in the deck

#### Scenario: Only cards to practise
- **WHEN** the learner chooses to practise only "nog oefenen" cards
- **THEN** the deck contains exactly those cards

#### Scenario: Deck finished
- **WHEN** the last card has been dealt
- **THEN** a summary shows how many cards are known and offers to repeat the deck, repeat only "nog oefenen" cards, or clear the known marks

### Requirement: Cards can be spoken in Dutch
The system SHALL read the front and back of a card aloud in Dutch on request, and automatically when the learner has turned that option on. Speech SHALL be offered at a slower speed. If the device has no Dutch voice or no speech support, the learner SHALL be told in Dutch and the cards SHALL remain fully usable without sound.

#### Scenario: Automatic reading
- **WHEN** automatic reading is on and a new card appears
- **THEN** its infinitive is read aloud

#### Scenario: No Dutch voice
- **WHEN** the device has no Dutch voice
- **THEN** a message says so and the cards still work silently

### Requirement: The cards are usable by keyboard
The learner SHALL be able to flip, move back and forth, and mark cards using the keyboard only.

#### Scenario: Keyboard flow
- **WHEN** the learner presses space, then the mark key for "ken ik"
- **THEN** the card flips and then the next card is shown, marked as known
