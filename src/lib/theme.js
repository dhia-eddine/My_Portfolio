/**
 * The site follows the device until someone picks a mode with the button.
 * A choice is kept as data-theme on <html>, which index.html restores before
 * the first paint. Choosing what the device already uses goes back to following it.
 */
const KEY = "theme";
const LIGHT = "(prefers-color-scheme: light)";
const CHANGED = "themechange";

const deviceTheme = () =>
  window.matchMedia(LIGHT).matches ? "light" : "dark";

export const currentTheme = () =>
  document.documentElement.dataset.theme ?? deviceTheme();

/** Browsers tint their own bars with this. */
export const tintBrowser = () => {
  const background = getComputedStyle(document.body).backgroundColor;
  document
    .querySelectorAll('meta[name="theme-color"]')
    .forEach((meta) => meta.setAttribute("content", background));
};

export const toggleTheme = () => {
  const next = currentTheme() === "light" ? "dark" : "light";
  const root = document.documentElement;
  const followsDevice = next === deviceTheme();
  if (followsDevice) delete root.dataset.theme;
  else root.dataset.theme = next;
  try {
    if (followsDevice) localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, next);
  } catch {
    // Storage is blocked, so the choice lasts until the page is reloaded.
  }
  tintBrowser();
  window.dispatchEvent(new Event(CHANGED));
};

/** Calls back when the button is used or the device changes. Returns a stop. */
export const onThemeChange = (callback) => {
  const device = window.matchMedia(LIGHT);
  const onDevice = () => {
    tintBrowser();
    callback();
  };
  device.addEventListener("change", onDevice);
  window.addEventListener(CHANGED, callback);
  return () => {
    device.removeEventListener("change", onDevice);
    window.removeEventListener(CHANGED, callback);
  };
};
