# Proposal

## Why

The trainer only follows the operating system theme, so a learner cannot pick light or dark for this app alone (issue #10). The issue also asks for a contrast check of the good and bad colours; that check found small failures in the light theme.

## What Changes

- A light/dark switch in the page header, labelled with the current theme (`Licht` or `Donker`). Until it is used, the trainer follows the operating system. This replaces the three states asked for in issue #10.
- The choice is remembered in the browser and applied before the page is first shown.
- The light theme's good and bad colours get slightly darker so text on the tinted backgrounds meets WCAG AA.

## Out of scope

- An `Auto` button to return to following the operating system after choosing.
- Storing the preference on the server.
- Syncing the choice across open tabs or devices.
- Any other palette redesign.

## Capabilities

### New Capabilities
- `theme-selection`: how the learner chooses the colour theme, how that choice is kept, and the readability of the feedback colours.

### Modified Capabilities

None.

## Impact

Front end only (`src/main/resources/static/`), its JavaScript tests and the README. No API, database or dependency change. Stays within ADR 0004, so no new ADR.
