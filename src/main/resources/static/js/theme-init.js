// Classic script, loaded in <head>: applies a saved theme before the first paint.
// It cannot import store.js, so it repeats the key (KEYS.theme).
(function () {
  try {
    var theme = JSON.parse(localStorage.getItem("ww-theme"));
    if (theme === "light" || theme === "dark") document.documentElement.dataset.theme = theme;
  } catch (e) { /* blocked storage or corrupt value: follow the OS */ }
})();
