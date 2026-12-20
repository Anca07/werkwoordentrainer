# 3. SM-2 scheduling behind a `Scheduler` interface

Status: accepted

## Context
Cards need a review schedule. SM-2 is simple, well known and easy to test. FSRS is more accurate but needs more parameters and tuning.

## Decision
Implement SM-2 first (`Sm2Scheduler`) behind a `Scheduler` interface. Store every answer in an append-only `review` table, including timestamp and response time.

## Consequences
- A working, unit-tested scheduler quickly.
- The review log holds what FSRS needs, so a later switch does not lose history and can be recorded as a new ADR that supersedes this one.
