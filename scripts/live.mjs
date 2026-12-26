import { residentManifest } from "./resident-pages.mjs";
import { mkdir, readFile, writeFile, readdir, rm } from "node:fs/promises";
import assert from "node:assert/strict";
import { dirname } from "node:path";
const origin = "https://bettertanauan-leyte.pages.dev";
const townPaths = ["/about-tanauan/", "/about-tanauan/fil/"];
const paths = ["/", ...townPaths, ...residentManifest.map((p) => p.path)];
const allowed = [
  ...paths.map((p) => p.slice(1) + "index.html"),
  "share.png",

  ...[
    "assumption-church-2025-1280",
    "assumption-church-2025-640",
    "church-historical-marker-2025-640",
  ].map((f) => "about-tanauan/photos/" + f + ".webp"),
];
const inputs = (await readdir("dist", { recursive: true, withFileTypes: true }))
  .filter((i) => !i.isDirectory())
  .map((i) => {
    assert(i.isFile());
    return (i.parentPath + "/" + i.name).slice(5).replaceAll("\\", "/");
  });
assert.deepEqual(inputs.sort(), allowed.sort());
await rm("dist-live", { recursive: true, force: true });
async function save(file, body) {
  const path = "dist-live/" + file;
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, body);
}
for (const name of allowed) {
  const bytes = await readFile("dist/" + name);
  if (!name.endsWith("index.html")) {
    await save(name, bytes);
    continue;
  }
  const path = "/" + name.slice(0, -10);
  const pageMeta = residentManifest.find((p) => p.path === path);
  const alternates = pageMeta
    ? [
        ["en", pageMeta.lang === "en" ? path : pageMeta.other],
        ["fil", pageMeta.lang === "fil" ? path : pageMeta.other],
      ]
    : [
        ["en", townPaths[0]],
        ["fil", townPaths[1]],
      ];
  const links =
    path === "/"
      ? '<meta name="description" content="Find services, local offices, schools and all 54 barangays of Tanauan, Leyte in English and Filipino. Independent community guide.">'
      : alternates
          .map(
            ([lang, alt]) =>
              '<link rel="alternate" hreflang="' +
              lang +
              '" href="' +
              origin +
              alt +
              '">',
          )
          .join("");
  const page = bytes.toString();
  const title = page.match(/<title>(.*?)<\/title>/)?.[1] ?? "BetterTanauan";
  const description =
    page.match(/<meta name="description" content="([^"]*)"/)?.[1] ??
    "Independent bilingual community guide for Tanauan, Leyte.";
  const social =
    '<meta property="og:type" content="website"><meta property="og:site_name" content="BetterTanauan"><meta property="og:title" content="' +
    title.replaceAll('"', "&quot;") +
    '"><meta property="og:description" content="' +
    description +
    '"><meta property="og:url" content="' +
    origin +
    path +
    '"><meta property="og:image" content="' +
    origin +
    '/share.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="BetterTanauan, independent community guide for Tanauan, Leyte">';
  assert(page.includes("noindex,nofollow"));
  await save(
    name,
    page
      .replace("noindex,nofollow", "index,follow")
      .replace(
        "</head>",
        '<link rel="canonical" href="' +
          origin +
          path +
          '">' +
          links +
          social +
          "</head>",
      ),
  );
}
await save(
  "sitemap.xml",
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
    paths.map((p) => "<url><loc>" + origin + p + "</loc></url>").join("") +
    "</urlset>\n",
);
await save(
  "robots.txt",
  "User-agent: *\nAllow: /\nSitemap: " + origin + "/sitemap.xml\n",
);
await save(
  "404.html",
  '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="robots" content="noindex"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Page not found | BetterTanauan</title><h1>Page not found</h1><a href="/">Back to BetterTanauan</a><p lang="fil">Hindi nahanap ang pahina. <a href="/?lang=fil">Bumalik sa gabay</a></p></html>',
);
await save(
  "_headers",
  "/*\n  Referrer-Policy: no-referrer\n  X-Content-Type-Options: nosniff\n  X-Frame-Options: DENY\n  Permissions-Policy: camera=(), microphone=(), geolocation=()\n  Cache-Control: public, max-age=0, must-revalidate\nhttps://*.bettertanauan-leyte.pages.dev/*\n  X-Robots-Tag: noindex, nofollow\n",
);
