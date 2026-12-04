/* ==========================================================================
   Aipot - Theme ini
   ========================================================================== */

(() => {
  const read = (key) => {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  };
  const query = new URLSearchParams(location.search);
  const root = document.documentElement;

  // Shows the preloader until
  root.classList.add("cs_preload");

  const mode = query.get("theme") || read("aipot-theme");
  const dark = mode === "dark" || (mode !== "light" && matchMedia("(prefers-color-scheme: dark)").matches);
  if (dark) root.dataset.theme = "dark";

  const dir = query.get("dir") || read("aipot-dir");
  if (dir === "rtl") root.dir = "rtl";
})();
