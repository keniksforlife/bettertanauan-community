import { createHash } from "node:crypto";
import { readFile, realpath, stat } from "node:fs/promises";
import { isAbsolute, relative, sep } from "node:path";
import assert from "node:assert/strict";
import Ajv from "ajv";
import directorySchema from "../data/directory.schema.json" with { type: "json" };
import ledgerSchema from "../data/directory.ledger.schema.json" with { type: "json" };
import places from "../data/places.json" with { type: "json" };
import council from "../data/council.json" with { type: "json" };
import town from "../data/community.json" with { type: "json" };
const validator = new Ajv();
const validRecords = validator.compile(directorySchema),
  validLog = validator.compile(ledgerSchema);
const validKeys = town.profiles.map((p) => p.code).sort();
const sha = (bytes) => createHash("sha256").update(bytes).digest("hex");
export function requireEmptyDirectory(p = places, c = council) {
  for (const data of [p, c])
    assert.deepEqual(Object.keys(data).sort(), validKeys);
  for (const key of validKeys) {
    assert(
      Array.isArray(p[key]) &&
        p[key].length === 2 &&
        Number.isInteger(p[key][0]) &&
        p[key][0] >= 0 &&
        p[key][1] === "",
      "Default chair slots must stay empty",
    );
    assert(
      Array.isArray(c[key]) &&
        c[key].length === 3 &&
        c[key].every((x) => x === ""),
      "Default council slots must stay empty",
    );
  }
}
export function validateDirectory(bytes, ledger) {
  assert(validLog(ledger), "Invalid review ledger");
  const today = new Date(Date.now() + 28800000).toISOString().slice(0, 10);
  let previous = null,
    lastDate = "";
  for (const entry of ledger) {
    assert(entry.previousSHA256 === previous, "Broken ledger chain");
    for (const day of [entry.checked, entry.reviewed])
      assert(
        new Date(day).toISOString().slice(0, 10) === day && day <= today,
        "Invalid review date",
      );
    assert(
      entry.checked <= entry.reviewed && entry.reviewed >= lastDate,
      "Review dates out of order",
    );
    lastDate = entry.reviewed;
    previous = sha(JSON.stringify(entry));
  }
  const latest = ledger.at(-1);
  assert(
    sha(bytes) === latest.payloadSHA256,
    "The approved payload does not match",
  );
  const payload = JSON.parse(bytes);
  assert(validRecords(payload), "Invalid directory schema");
  for (const [code, row] of Object.entries(payload.records)) {
    assert(validKeys.includes(code), "Unknown barangay");
    const names = [row.chair, ...row.council].filter(Boolean);
    assert(
      names.length > 0 &&
        names.every(
          (n) =>
            n === n.trim() &&
            !/\b(?:demo|example|sample|fictional|test)\b/i.test(n),
        ),
      "Reject missing or example identities",
    );
    assert(
      new Set(names.map((n) => n.toLowerCase())).size === names.length,
      "Duplicate name in one barangay",
    );
  }
  return { records: payload.records, checked: latest.checked };
}
async function externalFile(path) {
  assert(
    isAbsolute(path),
    "Use a private absolute path outside the repository",
  );
  const resolved = await realpath(path);
  assert(
    relative(await realpath("."), resolved).startsWith(".." + sep),
    "Keep input outside this repository",
  );
  const info = await stat(resolved);
  assert(
    info.isFile() && info.size < 262144,
    "Expected a small regular JSON file",
  );
  return readFile(resolved);
}
export async function directoryForBuild(args) {
  requireEmptyDirectory();
  if (!args.length) return null;
  assert(
    args.length === 3 && args[0] === "--review-directory",
    "Expected a payload and a ledger for a separate review",
  );
  return validateDirectory(
    await externalFile(args[1]),
    JSON.parse(await externalFile(args[2])),
  );
}
