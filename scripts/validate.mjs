import Ajv from "ajv";
import guide from "../data/guide.json" with { type: "json" };
import schema from "../data/guide.schema.json" with { type: "json" };
const validate = new Ajv().compile(schema);
const approved = new Set([
  "lmwd.gov.ph",
  "leyteprovince.gov.ph",
  "www.ble.dole.gov.ph",
  "rsso08.psa.gov.ph",
  "psa.gov.ph",
  "appointment.psa.gov.ph",
]);
// A supported national domain can still contain material for a different LGU.
const reviewedUrls = new Map([
  ["birth", "https://psa.gov.ph/content/public-advisory-109"],
  ["water", "https://lmwd.gov.ph/Website/?page_id=149"],
  [
    "civil",
    "https://rsso08.psa.gov.ph/content/psa-leyte-conducts-inclusive-house-house-registration-senior-citizens-bedridden-and-pwds",
  ],
  [
    "jobs",
    "https://www.ble.dole.gov.ph/wp-content/uploads/2023/02/RO8-PESO-DIRECTORY.pdf#page=2",
  ],
  [
    "land",
    "https://leyteprovince.gov.ph/wp-content/uploads/2026/04/CITIZENS-CHARTER-Leyte-2nd-Edition.pdf#page=38",
  ],
]);
const additionalSources = {
  water: [],
  civil: ["https://psa.gov.ph/lcr-directory/eastern-visayas"],
  jobs: [],
  land: [],
  birth: [
    "https://psa.gov.ph/directory/census-serbilis-center-visayas",
    "https://appointment.psa.gov.ph/",
    "https://psa.gov.ph/birth-certificate",
    "https://rsso08.psa.gov.ph/system/files/publication/Citizens%20Charter%20Handbook%202025%201st%20Edition.pdf#page=55",
    "https://rsso08.psa.gov.ph/content/psa-regional-and-provincial-statistical-offices-eastern-visayas-implement-flexible-work",
  ],
};
function canonicalText(input) {
  let s = JSON.stringify(input)
    .normalize("NFKC")
    .replace(/[\u200b-\u200f\ufeff]/g, "");
  for (let pass = 0; pass < 3; pass++)
    s = s.replace(/%([0-9a-f]{2})/gi, (_, h) =>
      String.fromCharCode(parseInt(h, 16)),
    );
  return s.toLowerCase().replace(/[^a-z0-9]/g, "");
}
export function check(g) {
  if (!validate(g)) throw Error(JSON.stringify(validate.errors));
  if (
    /tanauancity\.gov\.ph|0401031000|Batangas|Tanauan City/i.test(
      JSON.stringify(g),
    )
  )
    throw Error("Excluded jurisdiction");
  if (
    new Set(g.barangays.map((b) => b.code)).size !== 54 ||
    new Set(g.records.map((r) => r.id)).size !== g.records.length
  )
    throw Error("Duplicate identifier");
  for (const d of [
    g.checked,
    g.barangaysAsOf,
    ...g.records.flatMap((r) => [
      r.verifiedOn,
      r.publishedDate,
      ...r.evidence.flatMap((e) => [e.verifiedOn, e.publishedDate]),
      r.volunteerReview?.date,
      r.officialConfirmation?.date,
    ]),
  ].filter(Boolean)) {
    if (new Date(d).toISOString().slice(0, 10) !== d || d > g.checked)
      throw Error("Invalid or out-of-range review date");
  }
  if (/tanauancity|batangas|0401031/.test(canonicalText(g)))
    throw Error("Jurisdiction mismatch");
  for (const r of g.records) {
    if (
      r.verifiedOn !== g.checked ||
      r.evidence.some((e) => e.verifiedOn !== g.checked) ||
      JSON.stringify(r.evidence.map((e) => e.url)) !==
        JSON.stringify(additionalSources[r.id]) ||
      reviewedUrls.get(r.id) !== r.url
    )
      throw Error("Review this specific source and its geography first");
    if (!r.title.trim() || !r.summary.en.trim() || !r.summary.fil.trim())
      throw Error("Incomplete record");
    if (["suggest", "sources", "barangays", "new", "services"].includes(r.id))
      throw Error("Reserved ID");
    for (const link of [
      r.url,
      ...r.evidence.map((e) => e.url),
      r.officialConfirmation?.evidence,
      r.volunteerReview?.evidence,
    ].filter(Boolean)) {
      const url = new URL(link);
      if (
        !approved.has(url.hostname) ||
        url.username ||
        url.password ||
        url.port
      )
        throw Error("Source requires review");
    }
    if (r.status === "historical" && r.steps)
      throw Error("No instructions from a historical source");
  }
  if (!g.records.find((r) => r.id === "birth" && r.steps?.length === 4))
    throw Error("Missing birth guide");
  if (!g.records.find((r) => r.id === "water" && r.steps))
    throw Error("Missing service");
}
check(guide);

import community from "../data/community.json" with { type: "json" };
import communitySchema from "../data/community.schema.json" with { type: "json" };
import { createHash } from "node:crypto";
const match = new Ajv().compile(communitySchema);
export function checkCommunity(d) {
  if (!match(d)) throw Error(JSON.stringify(match.errors));
  if (
    /tanauancity|0401031|batangas|tolosaprim|tolosaelem/.test(canonicalText(d))
  )
    throw Error("Wrong jurisdiction");
  if (d.profiles.reduce((a, b) => a + b.population, 0) !== 60212)
    throw Error("POPCEN mismatch");
  for (const b of guide.barangays) {
    const row = d.profiles.find((r) => r.code === b.code);
    if (
      !row ||
      row.name !== b.name ||
      row.venues.length !== (b.name === "Pago" ? 2 : 1)
    )
      throw Error("Unmatched PSA or COMELEC row");
  }
  // Compare the full dated venue name. Only normalize the recorded
  // Elem. abbreviation, accent marks, spacing and punctuation.
  const schoolKey = (name) =>
    name
      .normalize("NFD")
      .toLowerCase()
      .replace(/\belem\./g, "elementary")
      .replace(/[^a-z0-9]/g, "");
  for (const key of ["id", "code"])
    if (new Set(d.schools.map((s) => s[key])).size !== d.schools.length)
      throw Error("Duplicate school or ambiguous profile");
  for (const school of d.schools)
    if (
      (school.id.startsWith("1915") ? "nid21" : "nid20") !== school.ref ||
      !d.profiles.some(
        (b) =>
          b.code === school.code &&
          b.venues.some((v) => schoolKey(v.name) === schoolKey(school.name)),
      )
    )
      throw Error("School not in historical register");
  if (
    new Set(d.cards.map((c) => c.id)).size !== 15 ||
    d.cards.some((c) => guide.records.some((r) => r.id === c.id))
  )
    throw Error("Invalid route id");
  for (const id of ["emergency", "waste"]) {
    const card = d.cards.find((c) => c.id === id);
    if (
      !card ||
      /(?:2024-(?:18|20)|₱|(?:\d[ -]?){7,}|monday|tuesday|wednesday|thursday|friday|saturday|sunday|lunes|martes|miyerkules|huwebes|biyernes|sabado|linggo)/i.test(
        JSON.stringify(card),
      )
    )
      throw Error("Unverified local detail");
  }
  // Re-check each original publication before changing these evidence pins.
  for (const [value, digest] of [
    [
      d.profiles,
      "6025c943f2801e0af8a550f05a2509ac5b6d4365a2c1369b2e128e286ef77406",
    ],
    [
      d.schools,
      "baad16c48686a4a3d5799975c4c39d597bd5ed206b930b8469d968b727740f4d",
    ],
    [
      d.cards.map((c) => [c.id, c.refs]),
      "9412bf4559c9b21225c83ed95bd33d9db3d9565c03f9df1ed5db894dcb741970",
    ],
  ])
    if (
      createHash("sha256").update(JSON.stringify(value)).digest("hex") !==
      digest
    )
      throw Error("Changed evidence needs review");
}
checkCommunity(community);
