import d from "../data/community.json" with { type: "json" };
import g from "../data/guide.json" with { type: "json" };
const escape = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
function entry(id) {
  const card = d.cards.find((c) => c.id === id);
  const row = g.records.find((r) => r.id === id);
  if (id === "help") {
    return `<li><strong>Tanauan MSWDO</strong> · ${escape(card.summary.en)} <span lang="fil">${escape(card.summary.fil)}</span><br><a rel="noreferrer" href="${escape(d.sources.needs.url)}">DSWD VIII · AICS requirements / <span lang="fil">Mga kailangan ng DSWD</span></a><br>${escape(card.note.en)} <span lang="fil">${escape(card.note.fil)}</span></li>`;
  }
  const title = card?.topic ?? row.topic;
  const href = card ? d.sources[card.refs[0]].url : row.url;
  return (
    '<li><a href="' +
    escape(href) +
    '">' +
    escape(title.en) +
    ' · <span lang="fil">' +
    escape(title.fil) +
    "</span></a></li>"
  );
}
function schoolNote(b) {
  const s = d.schools.find((row) => row.code === b.code);
  if (!s) return "";
  return (
    '<div class="schoolNote">' +
    escape(s.name) +
    ' · <a href="' +
    escape(d.sources[s.ref].url) +
    '">DepEd ' +
    s.id +
    '</a> · <a href="' +
    escape(d.sources.venues.url) +
    "#page=" +
    b.venues[0].page +
    '">COMELEC PDF</a></div>'
  );
}
export function fallback() {
  const list = d.profiles
    .slice()
    .sort((a, b) => a.name.localeCompare(b.name, "fil"))
    .map(
      (b) =>
        "<li><b>" +
        escape(b.name) +
        "</b> · <code>" +
        b.code +
        "</code><br>" +
        b.population.toLocaleString("en-PH") +
        " · " +
        b.category +
        schoolNote(b) +
        "</li>",
    )
    .join("");
  const links = ["birth", "water", ...d.cards.map((c) => c.id)]
    .map(entry)
    .join("");
  return (
    '<section class="offline"><h2>Official links · <span lang="fil">Mga sanggunian</span></h2><p>Check current availability with each provider. <span lang="fil">Tiyakin sa opisina ang kasalukuyang serbisyo.</span></p><ul>' +
    links +
    '</ul><p>For planning only · <a rel="noreferrer" href="' +
    escape(d.sources.planning.url) +
    '">HazardHunterPH</a> · <span lang="fil">Para sa paghahanda lamang. Hindi gabay sa paglikas.</span></p><p>Ask your barangay or MENRO about waste collection days, times, types and stops. <span lang="fil">Tiyakin sa barangay o MENRO ang araw, oras, uri ng basura at lugar ng koleksiyon.</span></p><h2>54 barangays · Tanauan, Leyte</h2><p>PSGC · 2024 population and classification / <span lang="fil">Populasyon noong 2024 at uri</span></p><p>PSA · 31 July 2025 · <a href="' +
    escape(d.sources.census.url) +
    '">Table 4 (PDF)</a> · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a></p><p>Partial school list checked 13 Dec 2026. May 2025 locations do not confirm current services, voting or evacuation sites. <span lang="fil">Hindi kumpleto ang tala ng mga paaralan. Batay ang barangay sa tala noong Mayo 2025. Huwag gamitin para sa pagpapatala, pagboto o paglikas.</span></p><ol>' +
    list +
    "</ol></section>"
  );
}
