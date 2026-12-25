import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { chromium } from "playwright-core";
import { localSearch, localIds } from "../src/local.ts";
import { ids, villages } from "../src/routes.ts";
const entry = new URL("../dist/index.html", import.meta.url).href;
const noNotes =
  /\u2014|\bTODO\b|\bFIXME\b|as an AI|AI.generated|internal (note|use only)|developer notes?|work in progress|awaits native review|drafts stay out|we could not reopen|during our last check|hindi namin muling|muling pagsusuri|appgprj_|glazedcrest|lorem ipsum|V1[01] preview/i;
test("V11 • bilingual routes, parish and school aliases and static copy", async () => {
  const built = await readFile(new URL(entry), "utf8");
  assert.doesNotMatch(built, noNotes);
  for (const q of [
    "Salvador Parish",
    "Divine Lord and Savior Parish",
    "Divine Lord & Savior",
    "Parokya sa Salvador",
    "misa sa Salvador",
  ])
    assert.deepEqual(localSearch(q), ["local/salvador"]);
  for (const q of [
    "school records",
    "rekord sa paaralan",
    "CAV",
    "enrollment",
    "sdo leyte",
    "school district",
    "magpatala",
  ])
    assert.deepEqual(localSearch(q), ["local/records"]);
  assert.deepEqual(localSearch("Salvador Parish Batangas"), []);
  assert.deepEqual(localSearch("Salvador Elementary School"), [
    "local/school/121942",
  ]);
  assert.equal(villages.find((b) => b.code === "0803748044").name, "Salvador");
});
test("V11 • all three categories from home, linked Salvador pages, source visibility, FAQ, language and text zoom", async (t) => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH,
  });
  t.after(() => browser.close());
  const axe = await readFile("node_modules/axe-core/axe.min.js", "utf8");
  for (const [width, height] of [
    [320, 568],
    [390, 844],
    [1366, 820],
  ]) {
    const p = await browser.newPage({
      viewport: { width, height },
      offline: true,
    });
    p.setDefaultTimeout(4500);
    const errors = [];
    p.on("request", (r) => {
      if (!r.url().startsWith("file:")) errors.push(r.url());
    });
    p.on("pageerror", (e) => errors.push(e.message));
    const el = (s) => p.locator(s),
      panel = el("dialog"),
      click = (s) => el(s).click();
    const check = async (id, pattern) => {
      await el('dialog[open][data-view="' + id + '"]').waitFor();
      const copy = await panel.innerText();
      assert.match(copy, pattern, id);
      assert.doesNotMatch(copy, noNotes);
      if (id.startsWith("local"))
        assert.match(
          copy,
          id === "local/salvador" ? /15 (Dec|Dis) 2026/ : /14 (Dec|Dis) 2026/,
        );
      for (const size of ["200%", ""]) {
        const overflow = await p.evaluate((size) => {
          document.documentElement.style.fontSize = size;
          const d = document.querySelector("dialog");
          return [
            document.documentElement.scrollWidth - innerWidth,
            d.scrollWidth - d.clientWidth,
          ];
        }, size);
        assert.ok(
          Math.max(...overflow) <= 1,
          JSON.stringify({ width, id, size, overflow }),
        );
      }
      if (width === 320) {
        const violations = await p.evaluate(async () =>
          (
            await window.axe.run({
              runOnly: {
                type: "tag",
                values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"],
              },
            })
          ).violations.map((v) => [
            v.id,
            v.nodes.map((n) => n.target).slice(0, 3),
          ]),
        );
        assert.deepEqual(violations, [], id + " " + JSON.stringify(violations));
      }
    };
    const open = async (slug, pattern) => {
      await click('dialog [data-local-link="local/' + slug + '"]');
      await check("local/" + slug, pattern);
    };
    const home = async () => {
      await click(".homeLink");
      await panel.waitFor({ state: "hidden" });
    };
    const hub = async () => {
      await el(".localEntry button").press("Enter");
      await check("local", /48 (schools|paaralan)/);
    };
    const link = async (pattern) =>
      assert.equal(
        await el('dialog a[href*="' + pattern + '"]').count(),
        1,
        pattern,
      );
    await p.goto(entry);
    await p.evaluate(axe);
    for (const fil of [false, true]) {
      if (fil) await click(".language");
      await hub();
      await open("parishes", /Divine Lord and Savior Parish/);
      await open("salvador", /PSGC 0803748044/);
      await link("2021.pdf#page=2");
      await link("archdioceseofpalo.org/divine-lord");
      await link("barangays/0803748000");
      assert.equal(
        await el(
          "dialog a[href^='tel:'],dialog a[href^='mailto:'],dialog input,dialog form",
        ).count(),
        0,
      );
      assert.doesNotMatch(await panel.innerText(), /₱|\bfiesta\b|\bpista\b/i);
      await click('dialog [data-barangay="0803748044"]');
      await check("0803748044", /Salvador Elementary School/);
      await open("salvador", /Divine Lord and Savior Parish/);
      await open("baptism", fil ? /tinatayang taon/ : /approximate year/);
      assert.match(
        await panel.innerText(),
        fil ? /tirahan mo ngayon/ : /current address/,
      );
      await link("cann460-572");
      await link("cann834-878");
      await home();
      await hub();
      await open("schools", fil ? /Saan magtatanong/ : /Who to ask/);
      assert.equal(
        await el('dialog [data-local-link^="local/school/"]').count(),
        48,
      );
      await open("records", fil ? /Sa paaralan muna/ : /Start with the school/);
      const copy = await panel.innerText();
      for (const pattern of [
        /Candahug, Palo/,
        /Don Pedro St., Buntay/,
        /Don Simeon St., Canramos/,
        /Tanauan III • Salvador/,
        /CAV/,
        fil ? /paghahatid/ : /delivery addresses/,
      ])
        assert.match(copy, pattern);
      await link("sdoleyte.depedleytedivision.com/contact.php");
      await link("rm-no-1299");
      await link("007A-1.pdf#page=42");
      await home();
      await hub();
      await open("festivals", /Pasaka Festival/);
      await link("tpb.gov.ph");
      await link("elibrary.judiciary.gov.ph");
      await home();
      const input = el(".hero input");
      await input.fill(fil ? "parokya sa Salvador" : "Salvador parish");
      await input.press("Enter");
      await check("local/salvador", /Divine Lord and Savior Parish/);
      await home();
    }
    await p.goto(entry + "#/local/salvador");
    await p.reload();
    await p.evaluate(axe);
    await check("local/salvador", /Divine Lord and Savior Parish/);
    assert.deepEqual(errors, []);
    await p.close();
  }
  const noJS = await browser.newPage({
    javaScriptEnabled: false,
    offline: true,
    viewport: { width: 320, height: 568 },
  });
  await noJS.goto(entry);
  const text = await noJS.locator("body").innerText();
  assert.match(text, /chapel name and approximate year/);
  assert.match(text, /pangalan ng kapilya at tinatayang taon/);
  assert.doesNotMatch(text, noNotes);
});
test("V11 • inspect English and Filipino copy across public-facing screens", async (t) => {
  const b = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH,
  });
  t.after(() => b.close());
  const p = await b.newPage({
    offline: true,
    viewport: { width: 390, height: 844 },
  });
  const all = [
    ...new Set([
      ...localIds,
      ...ids,
      ...villages.map((v) => "barangay/" + v.code),
      "services",
      "services/care",
      "services/bills",
      "services/identity",
      "services/work",
      "sources",
      "suggest",
      "history",
      "barangays",
      "offices",
    ]),
  ];
  const copy = [];
  for (const fil of [false, true]) {
    await p.goto(entry);
    if (fil) await p.locator(".language").click();
    copy.push(await p.locator("body").innerText());
    for (const slug of all) {
      await p.goto(entry + "#/" + slug);
      await p
        .locator(
          'dialog[open][data-view="' + slug.replace("barangay/", "") + '"]',
        )
        .waitFor({ timeout: 3000 });
      const text = await p.locator("dialog").innerText();
      assert.doesNotMatch(text, noNotes);
      copy.push(text);
    }
  }
  console.log("Bilingual screens reviewed", copy.length);
});
