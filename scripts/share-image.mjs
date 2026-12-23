// Captures the 1200x630 images that link previews show: the main page's first
// screen, and the top of each project page. Needs the dev server on port 5173.
// Run after changing any of them: npm run share-image
import { launchChrome } from "./chrome.mjs";

const SITE = "http://localhost:5173/My_Portfolio/";

const hero = `
  .header, .hero .button, .hero .button + div, .hero .border-t { display: none !important; }
  .hero { min-height: 630px !important; }
  .hero .page { padding: 64px 72px 56px !important; }
  .hero .arrive-photo { width: 300px !important; }`;
const project = `
  .header { display: none !important; }
  main > header .page { padding: 60px 72px 260px !important; }
  main > .page { padding-inline: 72px !important; }
  [data-morph-into] { margin-top: -212px !important; }`;

const browser = await launchChrome(["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"]);

const capture = async (file, path, content, wait) => {
  const context = await browser.createBrowserContext();
  const page = await context.newPage();
  await page.emulateMediaFeatures([{ name: "prefers-color-scheme", value: "dark" }]);
  await page.setViewport({ width: 1200, height: 630 });
  await page.goto(SITE + path, { waitUntil: "load" });
  await page.waitForSelector("main");
  await page.addStyleTag({ content });
  await new Promise((resolve) => setTimeout(resolve, wait));
  await page.screenshot({ path: `public/${file}`, type: "jpeg", quality: 88 });
  const projects = await page.$$eval("main a[href*='/project/']", (links) =>
    links.map((link) => link.pathname.split("/").filter(Boolean).at(-1)),
  );
  await context.close();
  console.log(`Wrote public/${file}`);
  return new Set(projects);
};

// The points take about two seconds to rise.
const projects = await capture("share.jpg", "", hero, 3500);
await Promise.all(
  [...projects].map((id) => capture(`share-${id}.jpg`, `project/${id}/`, project, 1500)),
);
await browser.close();
