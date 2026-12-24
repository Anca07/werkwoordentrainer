# Tasks

## 1. Colours

- [x] 1.1 Rewrite the tokens in `css/style.css` with `light-dark()` and the `data-theme` rules, and darken light `--good` and `--bad`; verify contrast of the new values is at least 4.5:1

## 2. Theme control

- [x] 2.1 Add `KEYS.theme`, `js/theme.js` and `js/theme-init.js` with `src/test/js/theme.test.js`; verify `node --test "src/test/js/*.test.js"` passes
- [x] 2.2 Add the control to `index.html`, load `theme-init.js` in the head and call `initTheme` in `main.js`; verify the choice applies and survives a reload
- [x] 2.3 Mention the toggle in `README.md`; verify the text matches the UI labels

## 3. Integration

- [x] 3.1 Run `mvn verify`; verify it passes
- [x] 3.2 Check in a browser: follows the OS until used, override works, no flash, both tabs, narrow screen, keyboard, load-error screen, feedback colours readable
