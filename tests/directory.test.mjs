import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import { createHash } from "node:crypto";
import { chromium } from "playwright-core";
import { villages, route } from "../src/routes.ts";
import places from "../data/places.json" with { type: "json" };
import council from "../data/council.json" with { type: "json" };
import sample from "../examples/sample-town/town.json" with { type: "json" };
import {
  requireEmptyDirectory,
  directoryForBuild,
  validateDirectory,
} from "../scripts/directory.mjs";
const urls = [
  "https://dilg.gov.ph/barangay-officials-directory/index",
  "https://bis.dilg.gov.ph/bops/default/master?psgc=08",
];
test("Default slots are empty and the public build never accepts injected roles", async () => {
  assert.equal(await directoryForBuild([]), null);
  const code = villages[0].code;
  assert.throws(() =>
    requireEmptyDirectory({ ...places, [code]: [1, "!"] }, council),
  );
  assert.throws(() =>
    requireEmptyDirectory(places, { ...council, [code]: ["", "", "", "!"] }),
  );
  await assert.rejects(directoryForBuild(["--review-directory"]));
  await assert.rejects(
    directoryForBuild([
      "--review-directory",
      process.cwd() + "/data/council.json",
      process.cwd() + "/data/places.json",
    ]),
    /outside/,
  );
});
test("A reviewed dataset needs real locality keys, explicit approval and a matching digest chain", () => {
  const hash = (value) => createHash("sha256").update(value).digest("hex");
  const make = (code, extra = {}) =>
    Buffer.from(
      JSON.stringify({
        municipality: "0803748000",
        records: { [code]: { chair: "", council: ["", "", ""], ...extra } },
      }),
    );
  const entry = (bytes) => ({
    source: urls[0],
    checked: "2025-01-01",
    reviewed: "2025-01-02",
    approval: "approved-for-private-review",
    permissionRef: "audit-id",
    payloadSHA256: hash(bytes),
    previousSHA256: null,
  });
  const code = villages[0].code,
    bytes = make(code);
  const log = entry(bytes);
  assert.throws(
    () => validateDirectory(bytes, [{ ...log, approval: "pending" }]),
    /Invalid review ledger/,
  );
  assert.throws(
    () => validateDirectory(bytes, [{ ...log, source: urls[0] + "?city=1" }]),
    /Invalid review ledger/,
  );
  assert.throws(
    () => validateDirectory(bytes, [{ ...log, checked: "2025-01-03" }]),
    /out of order/,
  );
  assert.throws(() => validateDirectory(bytes, [log, log]), /chain/);
  assert.throws(
    () => validateDirectory(Buffer.concat([bytes, Buffer.from(" ")]), [log]),
    /does not match/,
  );
  assert.throws(
    () =>
      validateDirectory(bytes, [
        log,
        { ...log, previousSHA256: hash(JSON.stringify(log)) },
      ]),
    /missing or example/,
  );
  const outside = make("0803748027");
  assert.throws(
    () => validateDirectory(outside, [entry(outside)]),
    /Unknown barangay/,
  );
  for (const invalid of [
    { chair: "<script>" },
    { phone: "0" },
    { chair: "@" },
    { council: [] },
    { email: "@" },
  ]) {
    const invalidBytes = make(code, invalid);
    assert.throws(
      () => validateDirectory(invalidBytes, [entry(invalidBytes)]),
      /schema/,
    );
  }
  const fake = make(code, { chair: sample.exampleOfficials[0] });
  assert.throws(() => validateDirectory(fake, [entry(fake)]), /example/);
});
test("No separate roster scripts or sample identities ship in either Tanauan output", async () => {
  for (const dir of ["dist", "dist-live"]) {
    const paths = await readdir(dir, { recursive: true, withFileTypes: true });
    for (const file of paths.filter((p) => p.isFile())) {
      assert.doesNotMatch(
        file.name,
        /\.(?:js|json|csv|xlsx?)$|council|roster/i,
      );
      const bytes = await readFile(file.parentPath + "/" + file.name);
      for (const name of sample.exampleOfficials) assert(!bytes.includes(name));
      if (!file.name.endsWith(".html") || file.name === "404.html") continue;
      const html = bytes.toString();
      assert.doesNotMatch(
        html,
        /<script[^>]+src=|__OFFICER_REVIEW__|reviewed-roles|\bfetch\(|XMLHttpRequest|sendBeacon/i,
      );
      for (const url of urls) assert.ok(html.includes(url));
    }
  }
  for (const file of ["index.html", "fil.html"]) {
    const html = await readFile("dist-sample/" + file, "utf8");
    for (const name of sample.exampleOfficials) assert.ok(html.includes(name));
  }
});
test("Every real barangay links to both official destinations in English and Filipino without fetching a list", async (t) => {
  const b = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
  });
  t.after(() => b.close());
  const home = new URL("../dist-live/index.html", import.meta.url).href;
  for (const fil of [false, true]) {
    const p = await b.newPage({
      viewport: { width: fil ? 390 : 320, height: 740 },
      offline: true,
    });
    p.setDefaultTimeout(4900);
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("request", (req) => {
      if (req.resourceType() !== "document" || !req.url().startsWith(home))
        errors.push(req.url());
    });
    const root = home + (fil ? "?lang=fil" : "");
    await p.goto(root);
    const card = p.locator('[data-story="0803748046/officials"]');
    await card.focus();
    await card.press("Enter");
    await p.locator("#topic-officials:focus").waitFor();
    for (const v of villages) {
      await p.goto(root + route(v.code));
      const panel = p.locator(
        'dialog[open][data-view="' + v.code + '"] .officials17',
      );
      await panel.waitFor();
      const text = await panel.innerText();
      assert.ok(text.includes(v.name), v.name);
      assert.match(text, fil ? /kalihim ng barangay/ : /barangay secretary/);
      assert.match(text, /Region VIII, Leyte, Tanauan/);
      assert.deepEqual(
        await panel
          .locator("a")
          .evaluateAll((links) => links.map((a) => [a.href, a.target, a.rel])),
        urls.map((url) => [url, "_blank", "noreferrer"]),
      );
      assert.equal(await panel.locator("dd,button,script,form").count(), 0);
      assert.ok(
        await panel.evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
      );
    }
    assert.deepEqual(errors, []);
    await p.close();
  }
});
