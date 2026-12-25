import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { chromium } from "playwright-core";
import { chapels, chapelMatches, directories } from "../src/chapels.ts";
import { localSearch, schools } from "../src/local.ts";
import {
  villages,
  ids,
  readRoute,
  route,
  profileSections,
  profileSearch,
} from "../src/routes.ts";
const file = new URL("../dist/index.html", import.meta.url).href;
const areas = [
  [
    "0803748040",
    "Buntay",
    "assumption",
    [
      "Region VIII, Leyte, Tanauan",
      "888 Real",
      "827",
      "1973",
      "Fatima",
      "121932",
      "404703",
      "mtc2tnn000@judiciary.gov.ph",
      "leyte.tanauan@comelec.gov.ph",
      "2027",
      "Real Street",
    ],
  ],
  [
    "0803748041",
    "Canramos",
    "vincent",
    [
      "Region VIII, Leyte, Tanauan",
      "3,347",
      "₱20",
      "2.98",
      "2013",
      "Civic Center",
      "E. Ramos",
      "121945",
      "303388",
      "303437",
      "Don Simeon",
    ],
  ],
  [
    "0803748044",
    "Salvador",
    "salvador",
    [
      "Region VIII, Leyte, Tanauan",
      "1,262",
      "1,470,513.37",
      "OSCA",
      "National Road",
      "Tanauan III",
      "121942",
      "2017",
    ],
  ],
];
test("V14 • directory identity, routes and locality", () => {
  assert.deepEqual(
    [
      villages.length,
      ids.length,
      schools.length,
      chapels.length,
      new Set(chapels.map((c) => c.id)).size,
      new Set(chapels.filter((c) => c.code).map((c) => c.code)).size,
    ],
    [54, 17, 48, 21, 21, 20],
  );
  assert.deepEqual(
    chapels.filter((c) => !c.code).map((c) => c.place),
    ["Sitio Lay-ahan"],
  );
  for (const c of chapels) {
    assert.equal(readRoute(route(c.id)), c.id);
    if (c.code)
      assert.equal(villages.find((b) => b.code === c.code)?.name, c.place);
  }
  for (const [q, key] of [
    ["Sr. San Roque", "046"],
    ["Sr San Roque chapel", "046"],
    ["Kapilya ng San Roque", "046"],
    ["Guingauan chapel", "025"],
    ["chapel in Kiling", "054"],
    ["Layahan", "lay-ahan"],
    ["Sacred Heart", "037"],
    ["Kapilya ng Cogon", "023"],
  ])
    assert.deepEqual(localSearch(q), ["local/chapel/" + key], q);
  for (const q of [
    "Batangas chapel",
    "Tugop chapel",
    "kapilya sa Tugop",
    "Sr San Roque Tugop",
    "chapel in Linao",
    "Mohon chapel",
    "Cabalagnan chapel",
  ])
    assert.deepEqual(chapelMatches(q), []);
  assert.equal(readRoute("#/local/chapel/053"), "missing");
  assert.deepEqual(localSearch("kapilya sa Tugop"), []);
  assert.deepEqual(
    chapels.filter((c) => c.title.includes("San Roque")).map((c) => c.code),
    ["0803748046"],
  );
  for (const [code, name] of areas) {
    for (const slug of profileSections[code])
      assert.equal(readRoute(route(code + "/" + slug)), code + "/" + slug);
    assert.equal(readRoute(route(code) + "/missing"), "missing");
    for (const q of ["kapitan ng " + name, name + " projects"])
      assert.equal(profileSearch(q)[0]?.code, code);
  }
});
test("V14 • bilingual chapel search, all joins and neighborhood evidence through the home page", async (t) => {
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
    p.setDefaultTimeout(5000);
    const faults = [];
    p.on("pageerror", (e) => faults.push(e.message));
    p.on("request", (r) => {
      if (!r.url().startsWith("file:")) faults.push(r.url());
    });
    const el = (s) => p.locator(s),
      panel = el("dialog"),
      click = (s) => el(s).click(),
      view = async (id) => el('dialog[open][data-view="' + id + '"]').waitFor();
    const go = async (id) => {
      await click('dialog [data-local-link="' + id + '"]');
      await view(id);
    };
    const home = async () => {
      await click(".homeLink");
      await panel.waitFor({ state: "hidden" });
    };
    const fit = async (id) => {
      await view(id);
      for (const zoom of ["200%", ""]) {
        const dx = await panel.evaluate((d, v) => {
          document.documentElement.style.fontSize = v;
          return Math.max(
            d.scrollWidth - d.clientWidth,
            document.documentElement.scrollWidth - innerWidth,
          );
        }, zoom);
        assert.ok(dx <= 1, [id, width, zoom, dx].join(" "));
      }
      if (width === 320) {
        const issues = await p.evaluate(async () =>
          (
            await window.axe.run({
              runOnly: {
                type: "tag",
                values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"],
              },
            })
          ).violations.map((v) => [
            v.id,
            v.nodes.slice(0, 3).map((n) => n.target),
          ]),
        );
        assert.deepEqual(issues, [], id + JSON.stringify(issues));
      }
      if (width === 390 || width === 1366)
        await p.screenshot({
          path:
            "test-results/v14-" +
            width +
            "-" +
            id.replaceAll("/", "-") +
            ".png",
        });
    };
    await p.clock.setFixedTime(new Date("2026-12-15T05:00:00Z"));
    await p.goto(file);
    await p.evaluate(axe);
    for (const fil of [false, true]) {
      if (fil) await click(".language");
      await el(".localEntry button").press("Enter");
      await go("local/chapels");
      await fit("local/chapels");
      const list = el(".entry14"),
        input = el("#chapelQuery");
      assert.equal(await list.count(), 21);
      for (const [i, n] of [
        [2, 7],
        [3, 13],
        [4, 1],
        [1, 21],
      ]) {
        await click(".choice14 button:nth-child(" + i + ")");
        assert.equal(await list.count(), n);
      }
      await input.fill(fil ? "kapilya sa Tugop" : "Tugop chapel");
      assert.equal(await list.count(), 0);
      for (const [term, key] of [
        [fil ? "Kapilya ng San Roque" : "Sr. San Roque Chapel", "046"],
      ]) {
        await input.fill(term);
        assert.equal(await list.count(), 1);
        await input.press("Enter");
        await fit("local/chapel/" + key);
        const details = await panel.innerText();
        assert.doesNotMatch(details, /Tugop|4:30/);
        assert.match(details, /Assumption of Our Lady Parish/);
        await go("local/assumption");
        await go("local/chapel/046");
        await p.goBack();
        await view("local/assumption");
        await p.goBack();
        await view("local/chapel/046");
        assert.match(details, fil ? /Lokal na ulat/ : /Local report/);
        await go("0803748" + key);
        const block = await el(".join14").innerText();
        assert.match(block, /Sr\. San Roque/);
        if (key === "046") {
          assert.doesNotMatch(block, /Tugop|Canramos|4:30/);
          assert.match(await el(".profile").innerText(), /4:30/);
        }
        await p.goBack();
        await view("local/chapel/" + key);
        await p.goBack();
        await view("local/chapels");
      }
      await input.fill("Batangas");
      assert.match(await panel.innerText(), /Tanauan City, Batangas/);
      assert.equal(await list.count(), 0);
      await click(".total14 button");
      assert.equal(await el("#chapelQuery:focus").count(), 1);
      assert.equal(await list.count(), 21);
      await input.fill("Guingauan");
      await input.press("Enter");
      await fit("local/chapel/025");
      assert.match(await panel.innerText(), /Guingawan/);
      await go("0803748025");
      await go("local/chapel/025");
      await p.goBack();
      await view("0803748025");
      await p.goBack();
      await view("local/chapel/025");
      await p.goBack();
      await view("local/chapels");
      assert.equal(await input.inputValue(), "Guingauan");
      assert.equal(await el(".entry14:focus").count(), 1);
      await click(".total14 button");
      if (width === 320)
        for (const c of chapels) {
          await go(c.id);
          const copy = await panel.innerText();
          assert.ok(copy.includes(c.place));
          if (c.parish) assert.ok(copy.includes(directories[c.parish].name));
          else {
            assert.equal(c.code, "0803748046");
            assert.doesNotMatch(copy, /Tugop|Canramos|Vincent Ferrer|4:30/);
            assert.equal(
              await el(
                "dialog a[href*='archdioceseofpalo.org/st-vincent']",
              ).count(),
              0,
            );
          }
          assert.match(copy, fil ? /Disyembre 15, 2026/ : /December 15, 2026/);
          if (c.parish)
            assert.equal(
              await el(
                'dialog a[href="' + directories[c.parish].url + '"]',
              ).count(),
              1,
            );
          assert.equal(
            await el('dialog [data-local-link^="080"]').count(),
            c.code ? 1 : 0,
          );
          if (c.code) {
            await go(c.code);
            assert.equal(
              await el('.join14 [data-local-link="' + c.id + '"]').count(),
              1,
            );
            await p.goBack();
            await view(c.id);
          }
          await p.goBack();
          await view("local/chapels");
        }
      await go("local/chapel/lay-ahan");
      await fit("local/chapel/lay-ahan");
      await home();
      for (const [code, name, church, facts] of areas) {
        await click(".directory");
        await el("dialog input").fill(name);
        await click(".places .match");
        await fit(code);
        const body = await panel.innerText();
        for (const fact of facts)
          assert.ok(body.includes(fact), [name, width, fil, fact].join(" "));
        assert.match(body, fil ? /kalihim ng barangay/ : /barangay secretary/);
        for (const slug of profileSections[code]) {
          const hash = route(code + "/" + slug);
          await el('nav a[href="' + hash + '"]').press("Enter");
          await el("#topic-" + slug + ":focus").waitFor();
          assert.ok(p.url().endsWith(hash));
          const box = await el("#topic-" + slug).boundingBox();
          assert.ok(
            box.y >= 0 && box.y < height,
            JSON.stringify({ width, slug, box }),
          );
        }
        await go("local/" + church);
        if (church !== "assumption") {
          await fit("local/" + church);
          for (const anchor of [
            "record14",
            "office14",
            "list14",
            "history14",
          ]) {
            await el('.jump14 button[aria-controls="' + anchor + '"]').press(
              "Enter",
            );
            await el("#" + anchor + ":focus").waitFor();
          }
          const words = await panel.innerText();
          assert.match(words, fil ? /rehistro|tala/ : /register/);
          assert.doesNotMatch(words, /\+63|@/);
          assert.equal(
            await el(
              "dialog a[href^='tel:'],dialog a[href^='mailto:']",
            ).count(),
            0,
          );
          assert.match(words, /2005/);
          assert.equal(
            await el('dialog [data-local-link="local/chapel/053"]').count(),
            0,
          );
          assert.doesNotMatch(
            await el(".context14").innerText(),
            /Sr\. San Roque/,
          );
          if (church === "salvador") {
            assert.match(words, /3:30 a.m./);
            assert.match(words, /4:00 a.m./);
            assert.doesNotMatch(words, /₱/);
          } else {
            assert.match(words, /4:00 a.m./);
            assert.match(words, /0945 536 1142/);
          }
          assert.equal(
            await el('dialog [data-local-link^="local/chapel/"]').count(),
            church === "vincent" ? 7 : 13,
          );
          await click('dialog [data-barangay="' + code + '"]');
          await view(code);
        }
        await home();
      }
    }
    for (const [term, target] of [
      ["Sr San Roque chapel", "local/chapel/046"],
      ["parokya sa Canramos", "local/vincent"],
      ["Buntay parish", "local/assumption"],
    ]) {
      await el(".hero input").fill(term);
      await el(".hero input").press("Enter");
      await view(target);
      await home();
    }
    for (const [code] of areas) {
      await p.goto(file + route(code + "/officials"));
      await p.reload();
      await view(code);
      await el("#topic-officials:focus").waitFor();
    }
    assert.deepEqual(faults, []);
    await p.close();
  }
});
