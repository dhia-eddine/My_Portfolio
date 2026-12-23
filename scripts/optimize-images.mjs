// Turns the original screenshots into the WebP files the site ships, and copies
// the videos. Uses the installed Chrome as the encoder, so there is no native
// dependency. Run after changing src/assets/screenshots: npm run images
import fs from "node:fs";
import path from "node:path";
import { launchChrome } from "./chrome.mjs";

const SOURCE = "src/assets/screenshots";
const OUTPUT = "src/assets/projects";
const QUALITY = 0.86;

const browser = await launchChrome();
const page = await browser.newPage();

const toWebp = (file, width) =>
  page.evaluate(
    async (src, targetWidth, quality) => {
      const image = new Image();
      image.src = src;
      await image.decode();
      const scale = Math.min(1, targetWidth / image.naturalWidth);
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(image.naturalWidth * scale);
      canvas.height = Math.round(image.naturalHeight * scale);
      const context = canvas.getContext("2d");
      context.imageSmoothingQuality = "high";
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      return {
        base64: canvas.toDataURL("image/webp", quality).split(",")[1],
        size: [canvas.width, canvas.height],
      };
    },
    `data:image/png;base64,${fs.readFileSync(file).toString("base64")}`,
    width,
    QUALITY,
  );

const sizes = {};
let shipped = 0;

for (const project of fs.readdirSync(SOURCE).sort()) {
  const folder = path.join(SOURCE, project);
  if (!fs.statSync(folder).isDirectory()) continue;
  fs.mkdirSync(path.join(OUTPUT, project), { recursive: true });

  for (const file of fs.readdirSync(folder).sort()) {
    const { name, ext } = path.parse(file);
    const source = path.join(folder, file);
    if (ext === ".mp4") {
      fs.copyFileSync(source, path.join(OUTPUT, project, file));
      shipped += fs.statSync(source).size;
    }
    if (ext !== ".png") continue;
    const widths = name.startsWith("mobile") ? [420, 840] : [800, 1600];
    for (const [i, width] of widths.entries()) {
      const { base64, size } = await toWebp(source, width);
      const target = path.join(OUTPUT, project, `${name}-${i ? "lg" : "sm"}.webp`);
      fs.writeFileSync(target, Buffer.from(base64, "base64"));
      shipped += fs.statSync(target).size;
      sizes[`${project}/${name}`] = size;
    }
  }
}

// The portrait on the main page.
for (const [suffix, width] of [["sm", 400], ["lg", 720]]) {
  const { base64 } = await toWebp("src/assets/dia_head.jpg", width);
  fs.writeFileSync(`src/assets/portrait-${suffix}.webp`, Buffer.from(base64, "base64"));
}

fs.writeFileSync(
  path.join(OUTPUT, "sizes.json"),
  `${JSON.stringify(sizes, null, 2)}\n`,
);
await browser.close();
console.log(`${Object.keys(sizes).length} images, ${(shipped / 1e6).toFixed(1)} MB shipped`);
