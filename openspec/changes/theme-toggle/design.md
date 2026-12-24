# Design

## Context

Colours are custom properties in `css/style.css`, with a `prefers-color-scheme` block for dark. `store.js` writes JSON to `localStorage` with an in-memory fallback. Modules are deferred, so they run after the first paint may already have happened.

## Goals / Non-Goals

**Goals:** one definition per colour token; no flash of the wrong theme.

**Non-Goals:** see proposal.md, Out of scope.

## Decisions

- **`light-dark()` plus `color-scheme`.** Each token is defined once; `data-theme` on `<html>` only switches `color-scheme`, which also themes native controls. Alternative: repeat the dark token block for `[data-theme="dark"]` and the media query, which duplicates every value.
- **A small classic script in `<head>` (`theme-init.js`).** It applies a saved light or dark choice before paint. Alternative: apply from `main.js`, which flashes. It repeats the storage key because it cannot import a module; a test covers it.
- **`theme.js` module wired at top level in `main.js`.** So the control works on the load-error screen.
- **One switch (`role="switch"`), no `Auto`.** With no saved choice, `data-theme` stays unset so CSS follows the OS, and `theme.js` uses `matchMedia` only to set the switch position. Alternative: separate buttons including `Auto`, dropped on the user's request.
- **A button styled as a switch.** Keyboard support comes from the native button; the track is a pseudo-element.

## Risks / Trade-offs

- [`light-dark()` needs Chrome 123, Safari 17.5 or Firefox 120; older browsers lose the colours] → accepted.
