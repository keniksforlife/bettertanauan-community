import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { chromium } from "playwright-core";
import {
  schools,
  matchSchools,
  localSearch,
  schoolRoute,
  localIds,
} from "../src/local.ts";
import { readRoute, ids, villages, schoolByCode } from "../src/routes.ts";
const file = new URL("../dist/index.html", import.meta.url).href;
test("Local Guide • 48 distinct school records, aliases, route and locality checks", () => {
  assert.deepEqual(
    [ids.length, villages.length, schoolByCode.size],
    [17, 54, 26],
  );
  assert.equal(new Set(schools.map((s) => s.id)).size, 48);
  for (const s of schoolByCode.values())
    assert.equal(matchSchools(s.id)[0].name, s.name);
  for (const s of schools) {
    assert.deepEqual(localSearch(String(s.id)), [schoolRoute(s)]);
    assert.ok(localSearch(s.name).includes(schoolRoute(s)));
    assert.match(s.source, /^https:\/\/[\w.]*deped\.gov\.ph\//);
  }
  for (const id of localIds) assert.equal(readRoute("#/" + id), id);
  for (const q of [
    "303423",
    "Tanauan City mass",
    "pasaka Batangas",
    "Tanauan II Central Batangas",
    "121915",
  ])
    assert.deepEqual(localSearch(q), []);
  for (const [q, id] of [
    ["paskaa", "festivals"],
    ["pasaka", "festivals"],
    ["misa", "parishes"],
    ["simbang gabi", "simbang-gabi"],
    ["Misa de Gallo", "simbang-gabi"],
    ["Mass schedule", "parishes"],
    ["binyag", "baptism"],
    ["St. Vincent Ferrer", "vincent"],
    ["Assumption Academy", "school/404703"],
    ["Tanauan I Central", "school/121932"],
    ["Tanauan II Central", "school/121945"],
    ["San Isidro NHS", "school/306324"],
  ])
    assert.deepEqual(localSearch(q), ["local/" + id]);
});
test("Local Guide • homepage to details, language, filters, keyboard, history, deep links and reflow", async (t) => {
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
    p.setDefaultTimeout(3500);
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("request", (r) => {
      if (!r.url().startsWith("file:")) errors.push(r.url());
    });
    const el = (s) => p.locator(s),
      click = (s) => el(s).click();
    const fit = async (id) => {
      await el('dialog[open][data-view="' + id + '"]').waitFor();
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
    const open = async (slug) => {
      const id = "local/" + slug;
      await click('dialog [data-local-link="' + id + '"]');
      await fit(id);
    };
    const count = async (n) =>
      assert.equal(
        await el('dialog [data-local-link^="local/school/"]').count(),
        n,
      );
    await p.clock.setFixedTime(new Date("2027-01-08T01:00:00Z"));
    await p.goto(file);
    await p.evaluate(axe);
    assert.equal(await el(".safetyStrip a").getAttribute("href"), "tel:911");
    await el(".localEntry button").focus();
    await p.keyboard.press("Enter");
    await fit("local");
    assert.equal(await el("#panelTitle:focus").count(), 1);
    await open("schools");
    await count(48);
    for (const [i, n] of [
      [2, 39],
      [4, 3],
      [3, 6],
    ]) {
      await click(".catalog .filters button:nth-child(" + i + ")");
      await count(n);
    }
    const input = el("#schoolTerm");
    await input.fill("San Isidro NHS");
    await count(1);
    await input.press("Enter");
    await fit("local/school/306324");
    await click(".toggle3");
    assert.match(await el("dialog").innerText(), /Hindi pa tiyak/);
    await click(".back");
    await count(1);
    assert.equal(await input.inputValue(), "San Isidro NHS");
    assert.equal(
      await el('dialog [data-local-link="local/school/306324"]:focus').count(),
      1,
    );
    await click(".toggle3");
    await input.fill("Tanauan City Batangas");
    await count(0);
    assert.match(await el(".localGuide").innerText(), /Batangas/);
    await input.fill("303423");
    await count(0);
    await click(".localCount button");
    await count(48);
    assert.equal(await el("#schoolTerm:focus").count(), 1);
    await open("school/408567");
    await open("records");
    assert.equal(await el('dialog a[href^="tel:"]').count(), 2);
    await click(".homeLink");
    await el("dialog").waitFor({ state: "hidden" });
    await click(".localEntry button");
    await open("parishes");
    await open("assumption");
    assert.equal(await el('dialog a[href^="tel:"]').count(), 0);
    await open("baptism");
    assert.match(await el("dialog").innerText(), /civil birth certificate/);
    await open("vincent");
    assert.equal(
      await el('dialog a[href^="tel:"],dialog a[href^="mailto:"]').count(),
      0,
    );
    assert.doesNotMatch(await el("dialog").innerText(), /₱/);
    await click("dialog .archive > summary");
    assert.match(await el("dialog").innerText(), /Misa de Gallo/);
    assert.equal(await el("dialog form").count(), 0);
    await p.goBack();
    await el('dialog[data-view="local/baptism"]').waitFor();
    await p.keyboard.press("Escape");
    await el("dialog").waitFor({ state: "hidden" });
    const home = el(".hero input");
    for (const [q, id] of [
      ["paskaa", "festivals"],
      ["binyag", "baptism"],
      ["mass schedule", "parishes"],
      ["306324", "school/306324"],
    ]) {
      await home.fill(q);
      await home.press("Enter");
      await fit("local/" + id);
      await click(".homeLink");
      await el("dialog").waitFor({ state: "hidden" });
    }
    await home.fill("highschool");
    await home.press("Enter");
    await el("#schoolTerm").waitFor();
    await count(6);
    await click(".homeLink");
    await el("dialog").waitFor({ state: "hidden" });
    await click(".directory");
    await el('dialog[data-view="barangays"]').waitFor();
    await click('dialog [data-local-link="local/schools"]');
    await count(48);
    await click(".homeLink");
    await el("dialog").waitFor({ state: "hidden" });
    await p.goto(file + "#/local/school/451510");
    await p.reload();
    await p.evaluate(axe);
    await fit("local/school/451510");
    assert.match(await el("dialog").innerText(), /17 Real Street/);
    assert.deepEqual(errors, []);
    await p.close();
  }
});
