import { test } from "node:test";
import assert from "node:assert/strict";
import { chromium } from "playwright-core";
import { readFile } from "node:fs/promises";
import { gzipSync } from "node:zlib";
import { ids, servicesMatching, readRoute } from "../src/routes.ts";
const file = new URL("../dist/index.html", import.meta.url);
test("static handoff and exact bilingual aliases", async () => {
  const html = await readFile(file, "utf8");
  assert.ok(gzipSync(html).length < 100 * 1024);
  assert.doesNotMatch(
    html
      .replaceAll("tanauanleyterhu@gmail.com", "")
      .replaceAll("assumptionofourladyparish@gmail.com", ""),
    /glazedcrest|chatgpt\.site|appgprj_|PRIVATE KEY|private volunteer prototype|private prototype|\.openai\/|@gmail\.com|tel:\+639|<script[^>]+src=|<iframe|google-analytics|googletagmanager|cloudflareinsights|\.sites-checkout|localhost|127\.0\.0\.1|\/workspace\/|sourceMappingURL=/i,
  );
  assert.deepEqual(
    [...new Set(html.match(/[\w.-]+@[\w.-]+\.[a-z]{2,6}/gi))].sort(),
    [
      "assumptionofourladyparish@gmail.com",
      "leyte.ro8@deped.gov.ph",
      "leyte.tanauan@comelec.gov.ph",
      "mtc2tnn000@judiciary.gov.ph",
      "tacloban.pro8@philhealth.gov.ph",
      "tanauanleyterhu@gmail.com",
      "tc.guidance@evsu.edu.ph",
    ],
  );
  for (const q of ["hospital bill", "bayarin sa ospital", "ayuda", "DSWD AICS"])
    assert.deepEqual(servicesMatching(q), ["help"]);
  for (const q of ["Batangas", "Tanauan City", "MSWDO Batangas"])
    assert.deepEqual(servicesMatching(q), []);
  for (const slug of ["identity", "care", "work", "bills"])
    assert.equal(readRoute("#/services/" + slug), "services/" + slug);
});
test("V9 home, categories, urgent paths, search, history, focus, direct loads and reflow", async (t) => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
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
    p.setDefaultTimeout(3200);
    const unexpected = [];
    p.on("request", (r) => {
      if (!r.url().startsWith("file:")) unexpected.push(r.url());
    });
    await p.goto(file.href);
    await p.evaluate(axe);
    const el = (s) => p.locator(s),
      click = (s) => el(s).click(),
      route = async (id) =>
        el('dialog[open][data-view="' + id + '"]').waitFor();
    const fits = async () =>
      assert.equal(
        await p.evaluate(
          () =>
            document.documentElement.scrollWidth <= innerWidth &&
            [...document.querySelectorAll("dialog[open]")].every(
              (d) => d.scrollWidth <= d.clientWidth + 1,
            ),
        ),
        true,
      );
    assert.ok((await el(".stories [data-story]").count()) >= 2);
    assert.equal(await el(".safetyStrip a").getAttribute("href"), "tel:911");
    for (const s of [
      ".safetyStrip a",
      ".crisis",
      ".viewAll9",
      ".stories button:first-child",
    ]) {
      const r = await el(s).boundingBox();
      assert.ok(r.y + Math.min(r.height, 44) <= height, JSON.stringify([s, r]));
      assert.ok(r.height >= 44);
      if (s.includes("first-child"))
        console.log(width, "first service starts", Math.round(r.y));
    }
    if (width < 600) {
      await click(".mobileLinks button:first-child");
      assert.ok(
        (await el('[data-category="bills"]').boundingBox()).y < height - 45,
      );
      assert.equal(await el("#categories:focus").count(), 1);
    }
    await click(".crisis");
    await route("help");
    assert.equal(await el("dialog a[href^='tel:']").count(), 0);
    await click("dialog .close");
    await click(".viewAll9");
    await route("services");
    assert.deepEqual(
      await el(".catalog .task").evaluateAll((ns) =>
        ns.map((n) => n.dataset.task),
      ),
      ids,
    );
    const violations = await p.evaluate(async () =>
      (
        await window.axe.run({
          runOnly: {
            type: "tag",
            values: ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"],
          },
        })
      ).violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
    );
    assert.deepEqual(violations, []);
    await p.keyboard.press("Tab");
    assert.equal(await el(".catalog input:focus").count(), 1);
    await click("[data-group=care]");
    await route("services/care");
    assert.equal(await el(".catalog .task").count(), 4);
    const search = el(".catalog input");
    await search.fill("hospital bill");
    assert.equal(await el(".catalog .task").count(), 1);
    await search.press("Enter");
    await route("help");
    await click("dialog .back");
    await route("services/care");
    assert.equal(await search.inputValue(), "hospital bill");
    assert.equal(await el(".catalog [data-task=help]:focus").count(), 1);
    await search.fill("Batangas");
    assert.match(
      await el(".catalog .empty").innerText(),
      /Tanauan City, Batangas/,
    );
    await click(".reset9");
    await route("services");
    assert.equal(await el(".catalog .task").count(), 17);
    await click(".toggle3");
    assert.match(await el("#panelTitle").innerText(), /Lahat ng serbisyo/);
    await fits();
    await p.evaluate(() => (document.documentElement.style.fontSize = "200%"));
    await fits();
    await p.evaluate(() => (document.documentElement.style.fontSize = ""));
    await click(".toggle3");
    await click(".homeLink");
    await el("dialog").waitFor({ state: "hidden" });
    await click("[data-category=bills]");
    await route("services/bills");
    await click(".catalog [data-task=waste]");
    await route("waste");
    await p.goBack();
    await route("services/bills");
    assert.equal(await el(".catalog .task").count(), 5);
    await p.goForward();
    await route("waste");
    await p.goto(file.href + "#/services/work");
    await p.reload();
    await route("services/work");
    assert.equal(await el(".catalog .task").count(), 3);
    await click(".homeLink");
    await el("dialog").waitFor({ state: "hidden" });
    await el(".search input").fill("Tanauan Batangas");
    assert.match(await el(".empty").innerText(), /Tanauan City, Batangas/);
    await el(".search input").fill("bayarin sa ospital");
    await el(".search input").press("Enter");
    await route("help");
    assert.deepEqual(unexpected, []);
    await p.close();
  }
});
