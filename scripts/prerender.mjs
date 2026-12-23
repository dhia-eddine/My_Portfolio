// Runs after both Vite builds: writes one finished HTML file per page into
// dist, so pages read without JavaScript and each has its own title, link
// preview and search entry. GitHub Pages then serves them as plain files.
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const DIST = "dist";
const SERVER = "node_modules/.cache/prerender";

const { notFoundPage, pages, render, siteMeta, socials, technologies } = await import(
  pathToFileURL(path.resolve(SERVER, "entry-server.js")).href
);

const template = fs.readFileSync(path.join(DIST, "index.html"), "utf8");
const site = siteMeta.url.replace(/\/$/, "");

const escape = (text) =>
  text
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");

const portrait = fs
  .readdirSync(path.join(DIST, "assets"))
  .find((name) => name.startsWith("portrait-lg"));

const person = {
  "@type": "Person",
  name: siteMeta.fullName,
  alternateName: ["Dia Mandouj", "Dhia Mandhouj", "Mandhouj Dhia Eddine"],
  url: siteMeta.url,
  image: `${site}/assets/${portrait}`,
  jobTitle: siteMeta.role,
  knowsAbout: technologies,
  address: { "@type": "PostalAddress", addressCountry: "TN" },
  sameAs: socials.map(({ href }) => href),
};

/** The main page is about one person, which search engines have a type for. */
const profile = {
  "@context": "https://schema.org",
  "@type": "ProfilePage",
  url: siteMeta.url,
  mainEntity: person,
};

/** What a project page is, and where it sits under the main page. */
const caseStudy = (page) => [
  {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: page.project.name,
    description: page.project.description,
    url: urlOf(page),
    image: `${site}/${page.image}`,
    keywords: page.project.tools.join(", "),
    creator: { "@type": "Person", name: siteMeta.fullName, url: siteMeta.url },
  },
  {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: siteMeta.fullName, item: `${site}/` },
      { "@type": "ListItem", position: 2, name: page.project.name, item: urlOf(page) },
    ],
  },
];

const urlOf = (page) => site + page.path;

const head = (page) => {
  const title = escape(page.title);
  const description = escape(page.description);
  const tags = [
    `<title>${title}</title>`,
    `<meta name="description" content="${description}" />`,
  ];
  if (!page.path) return [...tags, '<meta name="robots" content="noindex" />'];
  tags.push(
    `<link rel="canonical" href="${urlOf(page)}" />`,
    '<meta name="robots" content="index, follow, max-image-preview:large" />',
    '<meta property="og:type" content="website" />',
    `<meta property="og:site_name" content="${siteMeta.fullName}" />`,
    `<meta property="og:title" content="${title}" />`,
    `<meta property="og:description" content="${description}" />`,
    `<meta property="og:url" content="${urlOf(page)}" />`,
    `<meta property="og:image" content="${site}/${page.image}" />`,
    '<meta property="og:image:width" content="1200" />',
    '<meta property="og:image:height" content="630" />',
    `<meta property="og:image:alt" content="${escape(page.imageAlt)}" />`,
    '<meta name="twitter:card" content="summary_large_image" />',
  );
  const data = page.project ? caseStudy(page) : profile;
  tags.push(
    `<script type="application/ld+json">${JSON.stringify(data).replaceAll("<", "\\u003c")}</script>`,
  );
  return tags;
};

const META = /<!--page-meta-->[\s\S]*?<!--\/page-meta-->/;
const ROOT = '<div id="root"></div>';
if (!META.test(template) || !template.includes(ROOT))
  throw new Error("index.html lost its page-meta markers or root element");

const write = (file, page, markup, attribute) => {
  const target = path.join(DIST, file);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(
    target,
    template
      .replace(META, () => head(page).join("\n    "))
      .replace(ROOT, () => `<div id="root"${attribute}>${markup}</div>`),
  );
};

for (const page of pages) {
  const file = path.join(page.path, "index.html");
  write(file, page, render(page.path), ` data-path="${page.path}"`);
}
// GitHub Pages serves this for any unknown address.
write("404.html", notFoundPage, render("/not-found"), "");

fs.writeFileSync(
  path.join(DIST, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map((page) => `  <url><loc>${urlOf(page)}</loc></url>`).join("\n")}
</urlset>
`,
);
console.log(`Prerendered ${pages.length} pages and 404.html`);
