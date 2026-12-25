import { test } from "node:test";
import assert from "node:assert/strict";
import data from "../data/guide.json" with { type: "json" };
import { check } from "../scripts/validate.mjs";
import { reviewed } from "../src/export.ts";
test("PSGC scope and negative controls", () => {
  check(data);
  for (const patch of [
    { title: "Tanauan", url: "https://tanauancity.gov.ph/" },
    { title: "Tanauan", url: "https://archive.tanauancity.gov.ph/" },
    { title: "Tanauan", psgc: "0401031000" },
    {
      title: "Tanauan",
      psgc: "0401031000",
      url: "https://tanauancity.gov.ph/",
    },
    { title: "Tanauan", url: "https://lmwd.gov.ph.example.org/" },
    { title: "Tanauan City, Batangas" },
  ]) {
    const g = structuredClone(data);
    Object.assign(g.records[0], patch);
    assert.throws(() => check(g));
  }
  const g = structuredClone(data);
  g.records[1].steps = g.records[0].steps;
  assert.throws(() => check(g));
});
test("only published volunteer-reviewed records export, official confirmation independent", () => {
  const g = structuredClone(data);
  assert.deepEqual(reviewed(g).records, []);
  const proof = { date: g.checked, evidence: g.records[0].url };
  g.records[0].officialConfirmation = proof;
  assert.equal(reviewed(g).records.length, 0);
  g.records[0].officialConfirmation = null;
  g.records[0].volunteerReview = proof;
  g.records[1].volunteerReview = proof;
  check(g);
  assert.deepEqual(reviewed(g).records, [g.records[0]]);
});

import { makeDraft, parseDraft, validateDraft } from "../src/draft.ts";
import { search } from "../src/guide.ts";
import { readFile } from "node:fs/promises";
test("all names and codes, accent and punctuation handling, alternate jurisdiction", () => {
  for (const b of data.barangays) {
    assert.equal(search(b.code, data).places[0].name, b.name);
    assert.ok(search("Brgy. " + b.name, data).places.includes(b));
  }
  assert.equal(search("  ", data).offices.length, data.records.length);
  assert.equal(search("...?!", data).places.length, 0);
  assert.equal(search("1234555555", data).places.length, 0);
  assert.equal(search("TUBIG    bayad", data).offices[0].id, "water");
  assert.equal(search("SANTO NIÑO", data).places[0].name, "Santo Niño Pob.");
  assert.equal(search("0401031000", data).places.length, 0);
  for (const patch of [
    {
      title: "Tanauan",
      url: "https://psa.gov.ph/classification/psgc/barangays/%2530%2534%2530%2531%2530%2533%2531%2530%2530%2530",
    },
    { title: "Tanauan", url: "https://lmwd.gov.ph/?agency=tanauancity.gov.ph" },
    { title: "Tanauan", keywords: "TanaUan-CITY" },
    { title: "Tanauan", source: "Tanauan, Batan​gas" },
    { hours: "9am" },
    { contact: "not a real detail" },
  ]) {
    const g = structuredClone(data);
    Object.assign(g.records[0], patch);
    assert.throws(() => check(g));
  }
});
test("reject wrong locality, markup, private details and oversize or unexpected imports", () => {
  const valid = {
    ...makeDraft("new"),
    proposal: "Example public entry",
    source: "Public notice 2026",
  };
  assert.deepEqual(parseDraft(JSON.stringify(valid), ["new"]), valid);
  for (const edit of [
    { entry: "invalid" },
    { entry: "0401031000" },
    { psgc: "0401031000" },
    { proposal: "Contact details mail@example.test" },
    { proposal: "Call 0917 000 0000" },
    { proposal: "<script>example</script>" },
    { source: "https://tanauancity.gov.ph/" },
    { source: "https://lmwd.gov.ph/?token=private" },
    { source: "http://example.gov.ph/" },
    { source: "https://lmwd.gov.ph@wrong.example/" },
    { source: "https://www.psa.gov.ph/0401031000" },
    { proposal: " ".repeat(22) },
    { proposal: "a".repeat(601) },
    { proposal: null },
    { reporter: "example" },
    { status: "reviewed" },
  ])
    assert.throws(() =>
      parseDraft(JSON.stringify({ ...valid, ...edit }), ["new"]),
    );
  assert.throws(() =>
    parseDraft(" ".repeat(12300) + JSON.stringify(valid), ["new"]),
  );
  assert.equal(
    validateDraft(
      { ...valid, source: "https://lmwd.gov.ph/Website/?page_id=149" },
      ["new"],
    ),
    null,
  );
});
test("no test reporters, known secrets, dynamic integrations or external scripts in distribution", async () => {
  const content = await readFile(
    new URL("../dist/index.html", import.meta.url),
    "utf8",
  );
  assert.doesNotMatch(
    content,
    /mail@example|0917 000 0000|Sample new office|Sample public change|BEGIN (RSA |OPENSSH )?PRIVATE KEY|gh[pousr]_[A-Za-z0-9]{25}|sk-[a-zA-Z0-9]{30}|Bearer [a-zA-Z0-9]{24}|<script [^>]*src=|<iframe|<form[ >]|[?&]access_token=|@invalid.example/i,
  );
  assert.match(content, /default-src 'none'/);
});

test("Filipino queries and shorthand barangays", () => {
  for (const [q, id] of [
    ["Magbayad ng tubig", "water"],
    ["sertipiko ng kapanganakan", "civil"],
    ["naghahanap ng trabaho", "jobs"],
  ])
    assert.ok(search(q, data).offices.some((r) => r.id === id));
  for (const [q, name] of [
    ["Barangay Ada", "Ada"],
    ["Sto. Niño", "Santo Niño Pob."],
    ["Binongtoan", "Binongto-an"],
    ["  Brgy. 🏠 Ada  ", "Ada"],
  ])
    assert.ok(search(q, data).places.some((b) => b.name === name));
  for (const q of ["🚰", "@#%", ".."])
    assert.deepEqual(search(q, data), { offices: [], places: [] });
});

import { createHash } from "node:crypto";
test("the exact PSA name/code pairs, source URL and separate municipality checks remain pinned", () => {
  assert.equal(
    createHash("sha256").update(JSON.stringify(data.barangays)).digest("hex"),
    "81a7b30de599f83c40edd4755260154027644f3dd88d75c3188dd98860289040",
  );
  const birth = data.records.find((r) => r.id === "birth");
  assert.equal(birth.fees, null);
  assert.equal(birth.evidence[1].url, "https://appointment.psa.gov.ph/");
  for (const r of data.records.filter((r) => r.id !== "birth"))
    for (const field of ["requirements", "contact", "hours", "address", "fees"])
      assert.equal(r[field], null);
  const bad = structuredClone(data);
  bad.records.at(-1).evidence[0].url =
    "https://psa.gov.ph/classification/psgc/barangays/0401031000";
  assert.throws(() => check(bad));
  const valid = {
    ...makeDraft("new"),
    proposal: "Check the public advisory",
    source: "PSA advisory 2026-03-26",
  };
  assert.equal(validateDraft(valid, ["new"]), null);
});
