# theme-selection Specification

## Purpose

Lets a learner choose the colour theme of the trainer and keeps the feedback colours readable in every theme.

## Requirements

### Requirement: Learner chooses the theme
The trainer SHALL offer a switch, on for dark, whose label reads `Licht` or `Donker` to match the active theme, and applies a change immediately. Until the learner uses it, it SHALL follow the operating system. The control SHALL be available in every mode and when the verbs cannot be loaded.

#### Scenario: First visit
- **WHEN** a learner with no saved choice opens the trainer
- **THEN** the theme matches the operating system and the switch is on only if that theme is dark

#### Scenario: Overriding the operating system
- **WHEN** the operating system is dark and the learner turns the switch off
- **THEN** the trainer is shown in the light theme

#### Scenario: Operating system changes before a choice
- **WHEN** no choice is saved and the operating system theme changes
- **THEN** the trainer and the switch change with it without a reload

### Requirement: Theme choice is remembered
The trainer SHALL keep the choice in the browser and apply it before the page is first shown. If the saved value is unknown or storage is unavailable, the trainer SHALL follow the operating system on load.

#### Scenario: Reload
- **WHEN** the learner turns the switch on and reloads the page
- **THEN** the page appears dark from the start

#### Scenario: Storage blocked
- **WHEN** browser storage is unavailable and the learner uses the switch
- **THEN** the theme still applies for the current visit

### Requirement: Feedback colours are readable
Text shown in the good and bad colours, and on their tinted backgrounds, SHALL have a contrast ratio of at least 4.5:1 in both themes.

#### Scenario: Wrong answer in either theme
- **WHEN** a wrong answer is marked in the light or dark theme
- **THEN** the coloured text is at least 4.5:1 against its background
