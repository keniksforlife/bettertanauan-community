import { test } from "node:test";
import assert from "node:assert/strict";
import { chromium } from "playwright-core";
import { readFile } from "node:fs/promises";
import {
  profileSections,
  route,
  readRoute,
  profileSearch,
} from "../src/routes.ts";
import { localSearch } from "../src/local.ts";
const file = new URL("../dist/index.html", import.meta.url).href;
const parish = "local/assumption",
  barangay = "0803748046";
test("V12 • profile links, wording, provenance and locality", async () => {
  for (const base of [barangay, parish]) {
    for (const part of profileSections[base]) {
      const id = base + "/" + part;
      assert.equal(readRoute(route(id)), id);
    }
    assert.equal(readRoute(route(base) + "/not-a-page"), "missing");
  }
  for (const name of [
    "San Roque (Pob.)",
    "Brgy San Roque",
    "San Roque Leyte",
    "San Roque officials",
    "mga opisyal ng San Roque",
  ])
    assert.equal(profileSearch(name)[0]?.code, barangay, name);
  for (const alias of [
    "Tanauan Church",
    "Simbahan ng Tanauan",
    "Assumption Parish",
    "AOLP",
  ])
    assert.deepEqual(localSearch(alias), [parish]);
  assert.deepEqual(localSearch("Assumption Parish Batangas"), []);
  assert.deepEqual(profileSearch("San Roque Batangas"), []);
});
test("V12 • both directories, every section in both languages, history, service context, deep links, source checks", async (t) => {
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
    p.setDefaultTimeout(6500);
    const errors = [],
      images = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("request", (r) => {
      if (!r.url().startsWith("file:")) errors.push(r.url());
      if (r.url().endsWith(".webp")) images.push(r.url());
    });
    const el = (s) => p.locator(s),
      click = (s) => el(s).click(),
      view = async (id) => el('dialog[open][data-view="' + id + '"]').waitFor();
    const go = async (id) => {
      await click('dialog [data-local-link="' + id + '"]');
      await view(id);
    };
    const home = async () => {
      await click(".homeLink");
      await el("dialog").waitFor({ state: "hidden" });
    };
    const jump = async (base, slug) => {
      const hash = route(base + "/" + slug);
      const anchor = el('.feature12 nav a[href="' + hash + '"]');
      await anchor.press("Enter");
      await el("#topic-" + slug + ":focus").waitFor();
      assert.ok(p.url().endsWith(hash));
      const box = await el("#topic-" + slug).boundingBox();
      assert.ok(
        box.y >= 0 && box.y < height,
        JSON.stringify({ base, slug, box }),
      );
      const close = await el(".richPage .close").boundingBox();
      assert.ok(
        close.y + close.height <= box.y || close.x >= box.x + box.width,
      );
      assert.equal(await anchor.getAttribute("aria-current"), "location");
    };
    const check = async (base, fil) => {
      await view(base);
      const sections = profileSections[base],
        text = await el(".feature12").innerText();
      assert.equal(await el(".feature12 nav a").count(), sections.length);
      if (width < 760) {
        const menu = el(".feature12 nav a");
        const first = await menu.nth(0).boundingBox();
        const second = await menu.nth(1).boundingBox();
        assert.ok(first.x < second.x && first.y === second.y);
      }
      assert.equal(
        await el(
          ".feature12 input,.feature12 form,.feature12 iframe,.feature12 [href^='tel:'],.feature12 [href^='mailto:']",
        ).count(),
        0,
      );
      assert.doesNotMatch(
        text,
        /\u2014|TODO|lorem ipsum|AI-generated|testing only|test content|generated with|current incumbents/i,
      );
      if (base === parish) {
        assert.equal(await el(".church12 img").count(), 0);
        for (const check of [
          /Buntay/,
          /0995 404 9155/,
          /1704/,
          /1897/,
          /1949/,
          /2021/,
          /2026/,
          /9:30/,
          fil ? /Ikakasal/ : /Getting married/,
        ])
          assert.match(text, check);
        assert.equal(await el('a[href*="340800620"]').count(), 1);
      } else {
        for (const check of [
          /DILG/,
          /Region VIII, Leyte, Tanauan/,
          fil ? /kalihim ng barangay/ : /barangay secretary/,
          /3,542/,
          /23I00008/,
          /C.R.E.A.T.E./,
          /PSGC/,
          /Santiago Street/,
          /Tanauan Public Market/,
          /Yolanda/,
          /Medard/,
          /Mabuhay/,
          fil ? /Hindi pa tiyak/ : /unconfirmed/,
        ])
          assert.match(text, check);
        assert.equal(
          await el('.feature12 a[href*="openstreetmap"]').getAttribute("href"),
          "https://www.openstreetmap.org/way/246053380",
        );
      }
      for (const size of ["200%", ""]) {
        const overflow = await p.evaluate((size) => {
          document.documentElement.style.fontSize = size;
          const d = document.querySelector("dialog");
          return [
            document.documentElement.scrollWidth - innerWidth,
            d.scrollWidth - d.clientWidth,
            Array.from(d.querySelectorAll(".feature12 nav a")).filter(
              (a) => a.getBoundingClientRect().height < 43.9,
            ).length,
          ];
        }, size);
        assert.ok(
          Math.max(...overflow) <= 1,
          JSON.stringify({ width, base, fil, size, overflow }),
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
        assert.deepEqual(
          violations,
          [],
          base + " " + JSON.stringify(violations),
        );
      }
      for (const slug of sections) await jump(base, slug);
      await click(".topic12:last-child .up12 a");
      assert.ok(p.url().endsWith(route(base)));
      assert.equal(await el("#panelTitle:focus").count(), 1);
    };
    await p.clock.setFixedTime(new Date("2026-12-15T05:00:00Z"));
    await p.goto(file);
    await p.evaluate(axe);
    for (const fil of [false, true]) {
      if (fil) await click(".language");
      await click(".directory");
      await el("dialog input").fill("San Roque (Pob.)");
      await click(".places .match");
      await check(barangay, fil);
      assert.equal(images.length, 0);
      await jump(barangay, "services");
      await click(".pickup button");
      await view("waste");
      assert.equal(await el(".areaPicker select").inputValue(), barangay);
      await p.goBack();
      await view(barangay);
      assert.ok(p.url().endsWith("/services"));
      await home();
      await click(".localEntry button");
      await go("local/parishes");
      await go(parish);
      await check(parish, fil);
      await jump(parish, "visit");
      await go("0803748040");
      await go(parish);
      await jump(parish, "records");
      await go("local/baptism");
      await p.goBack();
      await view(parish);
      assert.ok(p.url().endsWith("/records"));
      await home();
    }
    for (const target of ["local/assumption/mass", "0803748046/officials"]) {
      await p.goto(file + route(target));
      await p.reload();
      await el("#topic-" + target.split("/").at(-1) + ":focus").waitFor();
    }
    assert.deepEqual(errors, []);
    console.log("Width", width, "verified 26 section jumps and 2 deep loads");
    await p.close();
  }
});
