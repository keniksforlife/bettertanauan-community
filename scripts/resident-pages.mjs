import assert from "node:assert/strict";
import { mkdir, writeFile, rm } from "node:fs/promises";
import { posix } from "node:path";
import community from "../data/community.json" with { type: "json" };
import guide from "../data/guide.json" with { type: "json" };
import { ids } from "../src/routes.ts";

const langs = ["en", "fil"];
const t = (lang, en, fil) => (lang === "en" ? en : fil);
const esc = (value) =>
  String(value ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[c],
  );
const safeLink = (url) => {
  const u = new URL(url);
  assert.equal(u.protocol, "https:");
  assert(!u.username && !u.password);
  return esc(url);
};
const slug = (s) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
const routePath = (lang, section, name = "") =>
  "/" +
  (lang === "fil" ? "fil/" : "") +
  section +
  "/" +
  (name ? name + "/" : "");
const rel = (from, to) => {
  const path = posix.relative(from, to);
  return path ? path + "/" : "./";
};
const home = (path, lang, hash = "") =>
  (posix.relative(path, "/") || ".") +
  "/" +
  (lang === "fil" ? "?lang=fil" : "") +
  hash;
const link = (href, label) =>
  '<a href="' + esc(href) + '">' + esc(label) + "</a>";
const official = [
  "https://dilg.gov.ph/barangay-officials-directory/index",
  "https://bis.dilg.gov.ph/bops/default/master?psgc=08",
];
const sorted = [...community.profiles].sort((a, b) =>
  a.name.localeCompare(b.name, "fil"),
);
const services = ids.map((id) => {
  const record =
    community.cards.find((s) => s.id === id) ??
    guide.records.find((s) => s.id === id);
  assert(record, id);
  return record;
});
assert.equal(new Set(sorted.map((b) => slug(b.name))).size, sorted.length);
assert.equal(new Set(services.map((s) => slug(s.id))).size, services.length);

export const residentManifest = langs.flatMap((lang) => [
  ...["barangays", "services"].map((section) => ({
    lang,
    section,
    path: routePath(lang, section),
    other: routePath(lang === "en" ? "fil" : "en", section),
  })),
  ...sorted.map((b) => ({
    lang,
    section: "barangays",
    record: b,
    path: routePath(lang, "barangays", slug(b.name)),
    other: routePath(lang === "en" ? "fil" : "en", "barangays", slug(b.name)),
  })),
  ...services.map((s) => ({
    lang,
    section: "services",
    record: s,
    path: routePath(lang, "services", slug(s.id)),
    other: routePath(lang === "en" ? "fil" : "en", "services", slug(s.id)),
  })),
]);

const css = `
*{box-sizing:border-box}body{margin:0;color:#112c4c;font:1rem/1.65 system-ui,sans-serif;background:#f6faff;overflow-wrap:anywhere}
a{color:#075b91;text-underline-offset:.22em}a:focus-visible{outline:3px solid #a14200;outline-offset:4px}
.wrap{width:min(920px,92%);margin:auto}header{background:#103657;color:white;border-top:4px solid #ffbb44}
header .wrap{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:.6rem;padding:1rem 0}
header a{color:white}.brand{font-size:1.35rem;font-weight:800;text-decoration:none;letter-spacing:-.05em}.brand span{color:#7de2d7}
.skip{position:absolute;left:-100vw}.skip:focus{left:1rem;top:.5rem;background:white;padding:.6rem;z-index:2}
nav{display:flex;flex-wrap:wrap;gap:1rem;margin:1rem 0;font-size:.9rem}nav a,header a{display:inline-flex;align-items:center;min-height:44px}
main{padding:1rem 0 2rem}.hero{padding:0 0 1.2rem}.kicker{color:#075b91;font-weight:750;letter-spacing:.085em;font-size:.76rem;text-transform:uppercase}
h1{font-size:clamp(1.8rem,5vw,2.8rem);line-height:1.15;margin:.65rem 0}h2{font-size:1.25rem;line-height:1.25;margin:0 0 .65rem}p{margin:.5rem 0 1rem}section{background:white;border:1px solid #dce4ed;border-radius:14px;padding:clamp(.9rem,3vw,1.5rem);margin:0 0 1rem}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,210px),1fr));gap:.65rem;list-style:none;padding:0;margin:0}.grid a{display:block;padding:.75rem;border:1px solid #dce4ed;border-radius:8px;font-weight:650;min-height:44px;background:#fff}
.meta{font-size:.85rem;color:#405873}.cta{display:inline-block;background:#075b91;color:#fff;padding:.65rem 1rem;border-radius:8px;font-weight:700;margin:.4rem 0}
.notice{background:#fff4dc;border-color:#e8c985}ol,ul{padding-left:1.4rem}li{margin:.35rem 0}.number{font-size:1.65rem;font-weight:750}footer{border-top:1px solid #dce4ed;padding:1rem 0;background:#eef4fa}
@media print{body{background:white}header,nav,.skip,.cta{display:none}main{width:100%!important}section{break-inside:avoid;border:0;padding:0}a{color:black}}
`;
const tag = (name, content) =>
  "<" + name + ">" + esc(content) + "</" + name + ">";
const sourceItem = (lang, s) => {
  assert(s && s.url && s.title);
  return (
    '<li><a href="' +
    safeLink(s.url) +
    '">' +
    esc(s.title) +
    "</a>" +
    (s.checked || s.verifiedOn
      ? '<br><span class="meta">' +
        esc(t(lang, "Checked: ", "Sinuri: ") + (s.checked || s.verifiedOn)) +
        "</span>"
      : "") +
    "</li>"
  );
};
const section = (heading, html) =>
  "<section>" + tag("h2", heading) + html + "</section>";
function bodyFor(p) {
  const { lang, path, record, section: kind } = p;
  if (!record) {
    const isBarangay = kind === "barangays";
    const title = isBarangay
      ? t(lang, "Barangays of Tanauan, Leyte", "Mga barangay ng Tanauan, Leyte")
      : t(
          lang,
          "Services and everyday tasks in Tanauan, Leyte",
          "Mga serbisyo at pang-araw-araw na gawain sa Tanauan, Leyte",
        );
    const description = isBarangay
      ? t(
          lang,
          "Find all 54 barangays, population figures and official sources.",
          "Hanapin ang 54 na barangay, datos ng populasyon at opisyal na sanggunian.",
        )
      : t(
          lang,
          "Find practical service guides and the right official sources before travelling.",
          "Hanapin ang praktikal na gabay at tamang opisyal na sanggunian bago bumiyahe.",
        );
    const rows = isBarangay ? sorted : services;
    const list = rows
      .map(
        (r) =>
          "<li>" +
          link(
            rel(path, routePath(lang, kind, slug(isBarangay ? r.name : r.id))),
            isBarangay ? r.name : r.topic[lang],
          ) +
          "</li>",
      )
      .join("");
    return {
      title,
      description,
      body: section(
        t(lang, "Choose a page", "Pumili ng pahina"),
        '<ul class="grid">' + list + "</ul>",
      ),
    };
  }
  if (kind === "barangays") {
    const b = record;
    const title = "Barangay " + b.name + ", Tanauan, Leyte";
    const description = t(
      lang,
      "Find population figures, PSGC code, public directory links and verified references for Barangay " +
        b.name +
        ", Tanauan, Leyte.",
      "Hanapin ang datos ng populasyon, PSGC code, direktoryo at sanggunian ng Barangay " +
        b.name +
        ", Tanauan, Leyte.",
    );
    const school = community.schools.find((s) => s.code === b.code);
    const n = new Intl.NumberFormat("en-PH").format(b.population);
    const details =
      '<p class="number">' +
      esc(n) +
      "</p>" +
      tag(
        "p",
        t(
          lang,
          "2024 population (PSA POPCEN)",
          "Populasyon noong 2024 (PSA POPCEN)",
        ),
      ) +
      tag("p", "PSGC: " + b.code) +
      (school
        ? tag(
            "p",
            t(
              lang,
              "Linked school listing: ",
              "Nauugnay na tala ng paaralan: ",
            ) +
              school.name +
              " (DepEd ID " +
              school.id +
              ")",
          )
        : "");
    const dirs =
      tag(
        "p",
        t(
          lang,
          "Select Region VIII, Leyte, Tanauan, then this barangay in the official directory. This guide does not republish officers’ names or contact lists.",
          "Piliin ang Region VIII, Leyte, Tanauan, at ang barangay na ito sa opisyal na direktoryo. Hindi inuulit dito ang mga pangalan o listahan ng contact ng mga opisyal.",
        ),
      ) +
      "<ul>" +
      official
        .map(
          (u, i) =>
            "<li>" +
            link(
              u,
              i === 0
                ? "DILG barangay directory"
                : "DILG Region VIII directory",
            ) +
            "</li>",
        )
        .join("") +
      "</ul>";
    const full =
      '<a class="cta" href="' +
      esc(home(path, lang, "#/barangay/" + b.code)) +
      '">' +
      esc(
        t(
          lang,
          "Open complete interactive barangay guide",
          "Buksan ang buong gabay ng barangay",
        ),
      ) +
      "</a>";
    const refs = [
      community.sources.psgc,
      community.sources.census,
      ...(school ? [community.sources[school.ref]] : []),
    ];
    return {
      title,
      description,
      body:
        section(t(lang, "Barangay facts", "Datos ng barangay"), details) +
        section(
          t(
            lang,
            "Officials and local services",
            "Mga opisyal at lokal na serbisyo",
          ),
          dirs + full,
        ) +
        section(
          t(lang, "Sources", "Mga sanggunian"),
          "<ul>" + refs.map((s) => sourceItem(lang, s)).join("") + "</ul>",
        ),
    };
  }
  const s = record,
    title = s.topic[lang],
    description = s.summary[lang];
  const isRecord = Boolean(s.steps);
  const refs = isRecord
    ? [
        { title: s.source, url: s.url, verifiedOn: s.verifiedOn },
        ...(s.evidence ?? []),
      ]
    : s.refs.map((r) => community.sources[r]);
  const summary =
    (s.note ? tag("p", s.note[lang]) : "") +
    (isRecord && s.requirements
      ? tag("h3", t(lang, "What to bring", "Mga dadalhin")) +
        tag("p", s.requirements[lang])
      : "") +
    (isRecord && s.steps.length
      ? tag("h3", t(lang, "Steps", "Mga hakbang")) +
        "<ol>" +
        s.steps.map((x) => tag("li", x[lang])).join("") +
        "</ol>"
      : "");
  const full =
    '<a class="cta" href="' +
    esc(home(path, lang, "#/" + s.id)) +
    '">' +
    esc(t(lang, "Open complete interactive guide", "Buksan ang buong gabay")) +
    "</a>";
  return {
    title,
    description,
    body:
      section(
        t(lang, "What to do", "Ano ang gagawin"),
        tag("p", s.provider ?? s.title) + summary + full,
      ) +
      section(
        t(lang, "Before you travel", "Bago bumiyahe"),
        tag(
          "p",
          t(
            lang,
            "Confirm current procedures, documents, hours and fees with the issuing office. This independent guide cannot accept applications or payments.",
            "Tiyakin sa tanggapan ang kasalukuyang proseso, dokumento, oras at bayad. Hindi tumatanggap ng aplikasyon o bayad ang malayang gabay na ito.",
          ),
        ),
      ) +
      section(
        t(lang, "Official references", "Mga opisyal na sanggunian"),
        "<ul>" + refs.map((x) => sourceItem(lang, x)).join("") + "</ul>",
      ),
  };
}

export async function writeResidentPages(out) {
  assert.equal(out, "dist");
  // Only remove generated resident outputs; never touch authored source.
  for (const dir of ["barangays", "services", "fil"])
    await rm(out + "/" + dir, { recursive: true, force: true });
  for (const p of residentManifest) {
    const { path, lang, other } = p;
    const { title, description, body } = bodyFor(p);
    const dir = out + path;
    const nav = [
      link(home(path, lang), t(lang, "Interactive home", "Pangunahing gabay")),
      link(
        rel(path, routePath(lang, "barangays")),
        t(lang, "Barangays", "Mga barangay"),
      ),
      link(
        rel(path, routePath(lang, "services")),
        t(lang, "Services", "Mga serbisyo"),
      ),
    ].join("");
    await mkdir(dir, { recursive: true });
    await writeFile(
      dir + "index.html",
      '<!doctype html><html lang="' +
        lang +
        '"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><meta name="referrer" content="no-referrer"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; form-action \'none\'; base-uri \'none\'"><title>' +
        esc(
          title +
            (p.record && p.section === "services" ? " | Tanauan, Leyte" : "") +
            " | BetterTanauan",
        ) +
        '</title><meta name="description" content="' +
        esc(description) +
        '"><style>' +
        css +
        '</style></head><body><a class="skip" href="#main">' +
        esc(t(lang, "Skip to guide", "Pumunta sa gabay")) +
        '</a><header><div class="wrap"><a class="brand" href="' +
        esc(home(path, lang)) +
        '">Better<span>Tanauan</span></a><a lang="' +
        (lang === "en" ? "fil" : "en") +
        '" href="' +
        esc(rel(path, other)) +
        '">' +
        t(lang, "Filipino", "English") +
        '</a></div></header><main class="wrap" id="main"><nav aria-label="' +
        t(lang, "Browse", "Maghanap") +
        '">' +
        nav +
        '</nav><div class="hero"><p class="kicker">Tanauan, Leyte · ' +
        esc(
          t(lang, "Independent community guide", "Malayang gabay ng komunidad"),
        ) +
        "</p>" +
        tag("h1", title) +
        tag("p", description) +
        "</div>" +
        body +
        '<section class="notice">' +
        tag("h2", t(lang, "Emergency?", "Emerhensiya?")) +
        '<a href="tel:911">' +
        esc(t(lang, "Call 911", "Tumawag sa 911")) +
        "</a>" +
        tag(
          "p",
          t(
            lang,
            "This guide cannot dispatch emergency help.",
            "Hindi makapagpapadala ng tulong ang gabay na ito.",
          ),
        ) +
        '</section></main><footer><div class="wrap">' +
        tag(
          "p",
          t(
            lang,
            "Independent volunteer project, not an official municipal website.",
            "Malayang proyekto ng mga boluntaryo, hindi opisyal na website ng munisipyo.",
          ),
        ) +
        "<p>" +
        official
          .map((u, i) =>
            link(u, i === 0 ? "DILG directory" : "DILG Region VIII"),
          )
          .join(" · ") +
        '</p><p><a href="https://github.com/keniksforlife/bettertanauan-community/issues/new?template=resident-correction.yml">' +
        esc(
          t(
            lang,
            "Suggest a public correction on GitHub",
            "Magmungkahi ng pampublikong pagwawasto sa GitHub",
          ),
        ) +
        "</a> · " +
        esc(
          t(
            lang,
            "Do not share private information. GitHub account required.",
            "Huwag magbahagi ng pribadong impormasyon. Kailangan ng GitHub account.",
          ),
        ) +
        "</p></div></footer></body></html>",
    );
  }
}
