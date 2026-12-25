import { test } from "node:test";
import assert from "node:assert/strict";
import { chromium } from "playwright-core";
import { localSearch } from "../src/local.ts";
import { readFile } from "node:fs/promises";
const entry = new URL("../dist/index.html", import.meta.url);
test("San Roque belongs to Assumption and the retired chapel route is absent", async () => {
  const html = await readFile(entry, "utf8");
  assert.doesNotMatch(
    html,
    /local\/chapel\/053|Sr\. San Roque under Tugop|Sr\. San Roque sa Tugop|parish affiliation, opening|Simbang Gabi times remain unconfirmed|archived entry|appgprj_|\.chatgpt\.site|\/workspace\/|TODO|—/i,
  );
  assert.deepEqual(localSearch("Sr. San Roque Chapel"), ["local/chapel/046"]);
  assert.deepEqual(localSearch("Canramos Simbang Gabi"), [
    "local/simbang-gabi",
  ]);
  assert.deepEqual(localSearch("Canramos Simbang Gabi Batangas"), []);
});
test("St. Vincent Ferrer source, dawn devotion, Mass, Christmas events and date boundaries", async (t) => {
  const b = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
  });
  t.after(() => b.close());
  for (const width of [320, 390, 1366]) {
    const page = await b.newPage({
      offline: true,
      viewport: { width, height: 820 },
    });
    page.setDefaultTimeout(5500);
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("request", (r) => {
      if (!r.url().startsWith("file:")) errors.push(r.url());
    });
    const el = (s) => page.locator(s);
    const open = async (id) => {
      await el('dialog [data-local-link="' + id + '"]').click();
      await el('dialog[data-view="' + id + '"]').waitFor();
    };
    const times = async () =>
      el(".vincent15 time").evaluateAll((xs) => xs.map((x) => x.dateTime));
    const check = async (fil) => {
      assert.deepEqual(await times(), [
        "03:00",
        "04:00",
        "20:00",
        "21:00",
        "10:00",
      ]);
      const box = el(".vincent15");
      const copy = await box.innerText();
      assert.match(copy, /16–24, 2026/);
      assert.match(copy, /PHT/);
      assert.match(copy, fil ? /Nobena at Gozos/ : /Novena & Gozos/);
      assert.match(copy, /Misa de Gallo/);
      assert.match(
        copy,
        fil ? /Konsiyerto ng parokya/ : /Parish Christmas Concert/,
      );
      assert.match(copy, fil ? /Bisperas ng Pasko/ : /Christmas Eve Mass/);
      assert.match(copy, fil ? /Araw ng Pasko/ : /Christmas Day Mass/);
      assert.match(copy, fil ? /Walang nakasaad na oras/ : /no chapel times/);
      assert.deepEqual(
        await box.locator("a").evaluateAll((xs) => xs.map((x) => x.href)),
        [
          "https://www.facebook.com/SVFdeTanauan/posts/pfbid0342x1Qu9TZF26Td6eboroaTkCng4TiuQ1XjHFVtxpaBdwq53ExpDtvknuRP1bBdihl",
          "https://www.facebook.com/photo?fbid=1534536985488333&set=pcb.1534543938820971",
        ],
      );
    };
    await page.clock.setFixedTime(new Date("2026-12-15T05:00:00Z"));
    await page.goto(entry.href);
    for (const fil of [false, true]) {
      if (fil) await el(".language").click();
      await el(".directory").click();
      await el("dialog input").fill("Canramos");
      await el(".places .match").click();
      await open("local/vincent");
      await check(fil);
      assert.equal(await el(".assumption15").count(), 0);
      await open("local/simbang-gabi");
      await check(fil);
      const filters = el(".filter13 select");
      await filters.nth(1).selectOption("Canramos");
      assert.equal(await el(".assumption15").count(), 0);
      for (let day = 15; day <= 25; day++) {
        await filters.nth(0).selectOption(String(day));
        assert.deepEqual(
          await times(),
          day === 15
            ? []
            : day === 25
              ? ["10:00"]
              : day === 24
                ? ["03:00", "04:00", "20:00", "21:00"]
                : ["03:00", "04:00"],
        );
      }
      await filters.nth(0).selectOption("24");
      await filters.nth(1).selectOption("San Roque");
      assert.deepEqual(await times(), []);
      assert.equal(
        await el(".assumption15 time").getAttribute("datetime"),
        "04:30",
      );
      await el(".sched13 button").first().click();
      await check(fil);
      await el(".homeLink").click();
      await el("dialog").waitFor({ state: "hidden" });
    }
    assert.deepEqual(errors, []);
    await page.close();
  }
});
