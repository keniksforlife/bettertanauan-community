import { test } from "node:test";
import assert from "node:assert/strict";
import { chromium } from "playwright-core";
import { readFile } from "node:fs/promises";
import { localSearch } from "../src/local.ts";
const file = new URL("../dist/index.html", import.meta.url).href;
test("V13 • three offline schedules, date/place filters, inline resident answers and sources", async (t) => {
  const b = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH,
  });
  t.after(() => b.close());
  const axe = await readFile("node_modules/axe-core/axe.min.js", "utf8");
  for (const [width, height] of [
    [320, 568],
    [390, 844],
    [1366, 820],
  ]) {
    const p = await b.newPage({ offline: true, viewport: { width, height } });
    p.setDefaultTimeout(4500);
    const errors = [];
    p.on("request", (r) => {
      if (!r.url().startsWith("file:")) errors.push(r.url());
    });
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("popup", () => errors.push("external tab"));
    const el = (s) => p.locator(s),
      see = async (id) => el('dialog[open][data-view="' + id + '"]').waitFor(),
      go = async (id) => el('dialog [data-local-link="' + id + '"]').click();
    const guide = "local/simbang-gabi";
    const check = async () => {
      const links = await el("dialog a[href^='http']").evaluateAll((a) =>
        a.map((x) => [
          x.href,
          x.target,
          x.rel,
          x.textContent,
          !!x.closest(".refs13,figcaption,.source3,.external13,.editProfile"),
        ]),
      );
      assert(
        links.some(
          (l) =>
            l[0] ===
            "https://www.facebook.com/AOLPTanauanLeyte/posts/pfbid02K4Su6eUFDZTXCamAYpjp1wtWNPKSAyW1bHLMt2CL49nqeYC9DXkYrvSqnnac5Rbvl",
        ),
      );
      assert(
        links.some(
          (l) =>
            l[0] ===
            "https://www.facebook.com/photo/?fbid=1507471831595626&set=pcb.1507476984928444",
        ),
      );
      for (const [url, target, rel, name, grouped] of links) {
        assert(
          url.startsWith("https://") &&
            target === "_blank" &&
            rel.includes("noreferrer") &&
            name.trim() &&
            (grouped || url.includes("creativecommons.org")),
          JSON.stringify([url, target, rel, name, grouped]),
        );
      }
      for (const size of ["200%", ""]) {
        const n = await p.evaluate((v) => {
          document.documentElement.style.fontSize = v;
          const d = document.querySelector("dialog");
          return d.scrollWidth - d.clientWidth;
        }, size);
        assert(n <= 1, "overflow " + n + " at " + width);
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
            v.nodes.map((n) => n.target).slice(0, 3),
          ]),
        );
        assert.deepEqual(issues, []);
      }
      return links.length;
    };
    const timetable = async () =>
      el(".assumption15 .series13 dl div").evaluateAll((rows) =>
        rows.map((row) => [
          row.querySelector("time").dateTime,
          row.querySelector("dd").innerText,
        ]),
      );
    const matches = async (selector, patterns) => {
      const content = await el(selector).evaluate((node) => {
        let c = node.cloneNode(true);
        c.querySelectorAll("a,button,.refs13").forEach((x) => x.remove());
        return c.textContent;
      });
      for (const pattern of patterns) assert.match(content, pattern);
    };
    await p.clock.setFixedTime(new Date("2026-12-15T05:00:00Z"));
    await p.goto(file);
    await p.evaluate(axe);
    for (const fil of [false, true]) {
      if (fil) await el(".language").click();
      await el(".localEntry button").click();
      await go(guide);
      await see(guide);
      const count = await check();
      const normal = await timetable();
      assert.deepEqual(normal, [
        ["16:00", "Magay"],
        ["17:00", "Atipolo · Sacme · Sta. Cruz"],
        [
          "18:00",
          (fil ? "Pangunahing simbahan" : "Main Church") +
            " (Buntay) · Catmon · Naliwatan · Sto. Niño",
        ],
        ["19:00", "Bislig · Calogcog"],
        [
          "04:00",
          fil ? "Pangunahing simbahan (Buntay)" : "Main Church (Buntay)",
        ],
        ["04:30", "Cabuynan · San Roque"],
      ]);
      await matches(".sched13:not(.salvador16)", [
        /15–23, 2026/,
        /16–24, 2026/,
        /4:30 a.m./,
        /PHT/,
        /Divine Lord and Savior Parish/,
      ]);
      const date = el(".filter13 select").nth(0),
        place = el(".filter13 select").nth(1);
      await date.selectOption("15");
      assert.equal((await timetable()).length, 4);
      await place.selectOption("San Roque");
      assert.equal((await timetable()).length, 0);
      assert.match(
        await el(".sched13:not(.salvador16)").innerText(),
        fil ? /Walang nakalistang/ : /No Mass or event listed/,
      );
      await date.selectOption("24");
      assert.deepEqual(await timetable(), [["04:30", "San Roque"]]);
      await place.selectOption("Buntay");
      await date.selectOption("16");
      assert.deepEqual(
        (await timetable()).map((x) => x[0]),
        ["04:00", "18:00"],
      );
      await el(".sched13 button").first().press("Enter");
      assert.deepEqual(await timetable(), normal);
      await go("local/assumption/mass");
      await see("local/assumption");
      await el("#topic-mass:focus").waitFor();
      assert.deepEqual(await timetable(), normal);
      await matches(
        '[aria-labelledby="topic-records"]',
        fil
          ? [
              /kapilya/,
              /pahintulot/,
              /ID/,
              /magkano/,
              /Gaano katagal/,
              /kumuha/,
              /Ikakasal/,
            ]
          : [
              /chapel/,
              /authorization/,
              /ID/,
              /fee/,
              /how long/,
              /pick it up/,
              /Getting married/,
            ],
      );
      await matches(".feature12", [
        /1704/,
        /9:30/,
        /Asuncion Street/,
        /0995 404 9155/,
        /assumptionofourladyparish@gmail.com/,
        fil ? /Tapos na/ : /date has passed/,
      ]);
      const church = await check();
      await go(guide);
      await see(guide);
      await go("0803748046/overview");
      await see("0803748046");
      assert.deepEqual(await timetable(), [["04:30", "San Roque"]]);
      await matches(".feature12", [
        /3,542/,
        /60,212/,
        /Region VIII, Leyte, Tanauan/,
        fil ? /kalihim ng barangay/ : /barangay secretary/,
        /Santiago Street/,
        /121928/,
        /Tanauan Public Market/,
        /23I00008/,
        /₱50/,
        /PESO/,
        /NBI/,
        /JobStart/,
        /MSWDO/,
        fil ? /anim na buwan/ : /six months/,
        fil ? /tatlong buwan/i : /three-month/,
        fil ? /libreng sertipikasyon/ : /free certification/,
      ]);
      assert.equal(await el(".officials17 dd").count(), 0);
      assert.deepEqual(
        await el(".officials17 a").evaluateAll((nodes) =>
          nodes.map((node) => node.href),
        ),
        [
          "https://dilg.gov.ph/barangay-officials-directory/index",
          "https://bis.dilg.gov.ph/bops/default/master?psgc=08",
        ],
      );
      assert.match(
        await el(".officials17").innerText(),
        fil ? /Direktoryo ng mga barangay ng DILG/ : /DILG barangay directory/,
      );
      const village = await check();
      await go(guide);
      await see(guide);
      await el(".homeLink").click();
      await el("dialog").waitFor({ state: "hidden" });
      await el(".hero input").fill("Simbang Gabi 2026");
      await el(".hero input").press("Enter");
      await see(guide);
      await el(".homeLink").click();
      await el("dialog").waitFor({ state: "hidden" });
      console.log(width, fil ? "fil" : "en", count, church, village, "anchors");
    }
    assert.deepEqual(errors, []);
    await p.goto(file + "#/" + guide);
    await p.reload();
    await see(guide);
    assert.equal((await timetable()).length, 6);
    await p.close();
  }
  assert.deepEqual(localSearch("simbang gabi Batangas"), []);
});
