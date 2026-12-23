// Finds an installed Chrome for the asset scripts. Set CHROME_PATH to override.
import fs from "node:fs";
import puppeteer from "puppeteer-core";

const CANDIDATES = [
  process.env.CHROME_PATH,
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
];

export const launchChrome = (args = []) => {
  const executablePath = CANDIDATES.find((p) => p && fs.existsSync(p));
  if (!executablePath) throw new Error("Chrome not found. Set CHROME_PATH.");
  return puppeteer.launch({ executablePath, headless: "new", args });
};
