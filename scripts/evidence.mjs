// Offline, review-only import. Never edit approved data or contact a publisher.
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import d from "../data/community.json" with { type: "json" };
import g from "../data/guide.json" with { type: "json" };
import { check, checkCommunity } from "./validate.mjs";

export const digest = (value) =>
  createHash("sha256").update(JSON.stringify(value)).digest("hex");
const shape = (x, keys) =>
  x &&
  typeof x === "object" &&
  Object.keys(x).sort().join() === keys.sort().join();
export function compare(candidate) {
  if (
    !shape(candidate, [
      "psgc",
      "edition",
      "checked",
      "census",
      "source",
      "table",
      "rows",
      "population",
    ]) ||
    candidate.psgc !== g.psgc ||
    candidate.source !== d.sources.psgc.url ||
    candidate.table !== d.sources.census.url ||
    candidate.census !== 2024 ||
    !Array.isArray(candidate.rows) ||
    candidate.rows.length !== 54 ||
    !Number.isInteger(candidate.population) ||
    candidate.edition > candidate.checked ||
    candidate.checked < g.checked ||
    candidate.checked > new Date().toISOString().slice(0, 10) ||
    ![candidate.checked, candidate.edition].every(
      (date) =>
        /^\d{4}-\d\d-\d\d$/.test(date) &&
        new Date(date).toISOString().slice(0, 10) === date,
    )
  )
    throw Error(
      "Expected the two reviewed Tanauan, Leyte releases and 54 rows",
    );
  const byCode = new Map();
  for (const r of candidate.rows) {
    if (
      !shape(r, [
        "name",
        "code",
        "category",
        "population",
        "tablePopulation",
      ]) ||
      !d.profiles.some((b) => b.code === r.code && b.name === r.name) ||
      byCode.has(r.code) ||
      !["Rural", "Urban"].includes(r.category) ||
      !Number.isSafeInteger(r.population) ||
      r.population < 1 ||
      r.population > candidate.population ||
      r.population !== r.tablePopulation
    )
      throw Error("Identity or source disagreement. Hold for review.");
    byCode.set(r.code, r);
  }
  if (
    candidate.rows.reduce((sum, r) => sum + r.population, 0) !==
      candidate.population ||
    candidate.population !== 60212
  )
    throw Error("Unexpected population total");
  const changes = [];
  for (const b of d.profiles)
    for (const key of ["population", "category"]) {
      const next = byCode.get(b.code)[key];
      if (next !== b[key])
        changes.push({
          code: b.code,
          field: key,
          previous: b[key],
          candidate: next,
        });
    }
  return {
    psgc: g.psgc,
    checked: candidate.checked,
    edition: candidate.edition,
    state: "local-comparison-only",
    digest: digest(candidate),
    changes,
  };
}
export function ledger() {
  check(g);
  checkCommunity(d);
  const refs = Object.entries(d.sources).map(([key, s]) => [
    key,
    s.url,
    s.checked,
  ]);
  for (const r of g.records)
    for (const [n, e] of [r, ...r.evidence].entries())
      refs.push([r.id + "." + n, e.url, e.verifiedOn]);
  return {
    psgc: g.psgc,
    checked: g.checked,
    profileCount: d.profiles.length,
    edition: d.edition,
    profiles: digest(d.profiles),
    schools: digest(d.schools),
    guide: digest(g),
    community: digest(d),
    references: digest(refs),
    evidence: digest(JSON.parse(readFileSync("data/psa-import.json", "utf8"))),
  };
}
export function verify() {
  const history = JSON.parse(readFileSync("data/verification.json", "utf8"));
  if (!Array.isArray(history) || history.length < 1)
    throw Error("Missing history");
  let prev = null;
  for (const item of history) {
    if (
      item.previous !== prev ||
      item.snapshot.psgc !== g.psgc ||
      item.hash !== digest([prev, item.snapshot])
    )
      throw Error("Broken review chain");
    prev = item.hash;
  }
  const last = history.at(-1).snapshot;
  if (digest(ledger()) !== digest(last))
    throw Error(
      "Evidence changed. Check sources before appending a new snapshot.",
    );
  const result = compare(
    JSON.parse(readFileSync("data/psa-import.json", "utf8")),
  );
  if (
    result.changes.length ||
    result.edition !== d.edition ||
    result.checked !== g.checked
  )
    throw Error("Open evidence differences");
  return result;
}
if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  const [mode, input, output] = process.argv.slice(2);
  if (mode === "compare") {
    if (!input || !output || !output.endsWith(".json"))
      throw Error("Supply the input and a new local JSON report path");
    const contents = readFileSync(input);
    if (contents.length > 40000) throw Error("Input too large");
    const report = compare(JSON.parse(contents));
    writeFileSync(output, JSON.stringify(report, null, 2) + "\n", {
      flag: "wx",
    });
    console.log(
      report.changes.length,
      "differences for review. Approved data unchanged.",
    );
    if (report.changes.length) process.exitCode = 2;
  } else if (mode === "snapshot") {
    const previous =
      JSON.parse(readFileSync("data/verification.json", "utf8")).at(-1)?.hash ??
      null;
    const snapshot = ledger();
    console.log(
      JSON.stringify(
        { previous, snapshot, hash: digest([previous, snapshot]) },
        null,
        2,
      ),
    );
  } else if (!mode) {
    verify();
    console.log("PSA cross-check and evidence snapshot passed");
  } else throw Error("Unknown operation");
}
