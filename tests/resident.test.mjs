import { test } from "node:test";
import assert from "node:assert/strict";
import { chromium, webkit } from "playwright-core";
import { readFileSync, existsSync } from "node:fs";
import { compare, verify } from "../scripts/evidence.mjs";
import candidate from "../data/psa-import.json" with { type: "json" };
import d from "../data/community.json" with { type: "json" };
import { ids, profileSearch, referrals, villageHash } from "../src/routes.ts";
const entry = new URL("../dist/index.html", import.meta.url).href;
test("two official tables, change detection, rejection and source bounds", () => {
  assert.deepEqual(verify().changes, []);
  const modified = structuredClone(candidate);
  modified.rows[0].category = "Urban";
  assert.equal(compare(modified).changes.length, 1);
  for (const p of [
    (x) => (x.psgc = "0401031000"),
    (x) => (x.rows[2].name = "Tanauan"),
    (x) => (x.rows[1].code = x.rows[0].code),
    (x) => x.rows[3].tablePopulation++,
    (x) => (x.source = "https://tanauancity.gov.ph/"),
    (x) => (x.rows[0].email = "x"),
    (x) => x.rows.pop(),
    (x) => (x.checked = "2026-01-01"),
    (x) => (x.rows[4].population = -1),
  ]) {
    const copy = structuredClone(candidate);
    p(copy);
    assert.throws(() => compare(copy));
  }
  for (const b of d.profiles) {
    for (const alias of [
      b.name,
      b.code,
      "Barangay " + b.name + ", Tanauan, Leyte",
      "Brgy. " +
        b.name
          .normalize("NFD")
          .replace(/\p{Mark}/gu, "")
          .replaceAll("-", ""),
      "PSGC " + b.code,
    ]) {
      assert.equal(profileSearch(alias)[0]?.code, b.code, alias);
    }
  }
  for (const [word, id] of [
    ["saan ang rhu", "health"],
    ["BHW", "health"],
    ["tanggapan ng koreo", "post"],
    ["id para sa pwd", "pwd"],
    ["matanda", "senior"],
    ["PHILID", "national"],
    ["hanap trabaho", "work"],
    ["permit sa negosyo", "business"],
    ["walang kuryente", "power"],
  ])
    assert.equal(referrals(word)[0]?.id, id);
  const html = readFileSync("dist/index.html", "utf8");
  assert.doesNotMatch(
    html,
    /sample new office|\.sites-checkout|appgprj_|0401031000|SECRET-QA|FAKE-PRIVATE/i,
  );
  assert.match(html, /Preact/i);
});
for (const engine of [chromium, webkit]) {
  const isWK = engine === webkit;
  const exe = isWK
    ? process.env.WEBKIT_PATH || webkit.executablePath()
    : process.env.CHROMIUM_PATH || "/usr/bin/chromium";
  test(
    engine.name() +
      " · mobile routes, copy privacy, print, keyboard and registry expiry",
    { skip: !existsSync(exe) },
    async (t) => {
      const b = await engine.launch({ executablePath: exe });
      t.after(() => b.close());
      console.log(engine.name(), b.version());
      const p = await b.newPage({
        viewport: { width: 390, height: 844 },
        offline: true,
        hasTouch: true,
      });
      p.setDefaultTimeout(4300);
      const issues = [];
      p.on("pageerror", (err) => issues.push(err.message));
      p.on("request", (req) => {
        if (!req.url().startsWith("file:")) issues.push(req.url());
      });
      const fits = async () =>
        assert.ok(
          await p.evaluate(
            () =>
              document.documentElement.scrollWidth <= innerWidth &&
              Array.from(document.querySelectorAll("dialog[open]")).every(
                (d) => d.scrollWidth <= d.clientWidth + 1,
              ),
          ),
          p.url(),
        );
      const close = async () => {
        await p.locator("dialog .close").click();
        await p.locator("dialog").waitFor({ state: "hidden" });
      };
      await p.goto(entry);
      await p.locator(".viewAll9").click();
      for (const [n, count] of [
        [1, 5],
        [2, 4],
        [3, 3],
        [4, 5],
        [0, 17],
      ]) {
        await p.locator(".filters button").nth(n).click();
        assert.equal(await p.locator("dialog .taskList button").count(), count);
      }
      await close();
      const search = p.locator(".search input");
      for (const [query, name, id] of [
        ["Tanauan II Central", "Canramos", "121945"],
        ["Picas ES", "Pikas", "121927"],
        ["Pikas", "Pikas", "121927"],
        ["191521", "Lapay", "191521"],
        ["Tanauan I Central", "Buntay", "121932"],
      ]) {
        await search.fill(query);
        const hit = p.locator(".quick .match");
        assert.equal(await hit.count(), 1);
        assert.ok((await hit.innerText()).includes(name));
        assert.ok((await hit.innerText()).includes(id));
        await search.press("Enter");
        await p.locator(".school").waitFor();
        assert.equal(await p.locator(".school code").innerText(), id);
        await p.locator(".toggle3").click();
        assert.match(
          await p.locator(".school").innerText(),
          /Tala ng paaralan/,
        );
        await p.evaluate(
          () => (document.documentElement.style.fontSize = "200%"),
        );
        await fits();
        await p.evaluate(() => (document.documentElement.style.fontSize = ""));
        await p.locator(".toggle3").click();
        await close();
      }
      for (const bad of [
        "Tingib Elementary",
        "Tanauan II Central Batangas",
        "121915",
      ]) {
        await search.fill(bad);
        await search.press("Enter");
        assert.equal(await p.locator("dialog[open], .quick .match").count(), 0);
        assert.match(
          await p.locator(".empty").innerText(),
          bad.includes("Batangas")
            ? /Tanauan City, Batangas/
            : /school list is incomplete/,
        );
        assert.equal(
          await p.getByText("Office directory", { exact: true }).count(),
          0,
        );
      }
      await search.fill("");
      await p.locator(".directory").click();
      await p
        .getByRole("button", { name: "Browse 26 school references" })
        .click();
      assert.equal(await p.locator(".places .schoolResult").count(), 26);
      assert.equal(await p.locator("dialog input:focus").count(), 1);
      await p.locator("dialog input").fill("Tingib Elementary");
      assert.equal(await p.locator(".places .match").count(), 0);
      await p.getByRole("button", { name: "Clear", exact: true }).click();
      assert.equal(await p.locator(".places li").count(), 54);
      await close();
      for (const lang of ["en", "fil"]) {
        if (lang === "fil") await p.locator(".language").click();
        for (const q of [
          "MSWDO",
          "DSWD AICS",
          "ayuda sa munisipyo",
          "tulong sa DSWD",
        ]) {
          await search.fill(q);
          await search.press("Enter");
          const panel = p.locator('dialog[data-view="help"][open]');
          await panel.waitFor();
          assert.ok(p.url().endsWith("#/help"));
          const local = await panel.locator(".localAid").innerText();
          assert.match(
            local,
            /Municipal Social Welfare and Development Office/,
          );
          assert.match(
            local,
            lang === "en" ? /Current intake is unconfirmed/ : /Hindi pa tiyak/,
          );
          assert.doesNotMatch(local, /AICS|DSWD|₱|hospital bill|\d{7}/i);
          assert.match(
            await panel.locator("h3").nth(1).innerText(),
            lang === "en"
              ? /National help · DSWD Field Office VIII/
              : /Pambansang tulong · DSWD Field Office VIII/,
          );
          assert.equal(
            await panel.locator(".routeAction a").getAttribute("href"),
            d.sources.needs.url,
          );
          assert.match(await panel.locator("summary").innerText(), /MSWDO/);
          assert.match(
            await panel.locator(".note").innerText(),
            lang === "en"
              ? /does not guarantee.*Do not enter/
              : /hindi garantiya.*Huwag maglagay/,
          );
          assert.equal(
            await panel
              .locator(
                "form, input, textarea, [href^='mailto:'], [href^='tel:']",
              )
              .count(),
            0,
          );
          await fits();
          await close();
        }
      }
      await p.locator(".language").click();
      for (const [q, id] of [
        ["911", "emergency"],
        ["hazardhunterph", "emergency"],
        ["kailan kukunin ang basura", "waste"],
        ["MENRO", "waste"],
        ["walang tubig", "water-help"],
        ["COMELEC", "voter"],
        ["paglipat ng rehistro ng botante", "voter"],
        ["new water connection", "water-help"],
      ]) {
        await search.fill(q);
        await search.press("Enter");
        await p.locator('dialog[data-view="' + id + '"][open]').waitFor();
        await fits();
        await close();
      }
      for (const b of d.profiles) {
        await search.fill("Brgy. " + b.name);
        const item = p.locator(".quick .match").first();
        assert.ok((await item.innerText()).includes(b.code), b.name);
        await search.press("Enter");
        await p.locator(".profile").waitFor();
        assert.ok(p.url().endsWith(villageHash(b.code)));
        await fits();
        await p.locator(".toggle3").click();
        assert.match(
          await p.locator(".profile").innerText(),
          /Populasyon noong 2024/,
        );
        assert.equal(
          await p.locator(".electionOffice").count(),
          b.name === "Buntay" ? 1 : 0,
        );
        assert.match(
          await p.locator(".pickup").innerText(),
          /Hindi pa tiyak ang iskedyul/,
        );
        await p.locator(".census16 summary").click();
        assert.ok(
          (await p.locator(".census16").innerText()).includes("60,212"),
        );
        await p.locator(".toggle3").click();
        await close();
      }
      await search.fill("");
      await p.goto(entry + "?SECRET-QA=1#/barangay/0803748041");
      await p.reload();
      await p.locator(".clinic").waitFor();
      await p.evaluate(() =>
        Object.defineProperty(navigator, "clipboard", {
          value: { writeText: async (text) => (window.copied = text) },
          configurable: true,
        }),
      );
      await p.locator(".share button").first().click();
      assert.equal(
        await p.evaluate(() => window.copied),
        "#/barangay/0803748041",
      );
      await p.emulateMedia({ media: "print" });
      assert.equal(await p.locator("header").isVisible(), false);
      assert.equal(await p.locator(".profile").isVisible(), true);
      await p.emulateMedia({ media: "screen" });
      await close();
      await p
        .getByRole("button", { name: "Suggest an edit", exact: true })
        .click();
      await p.locator("textarea").fill("FAKE-PRIVATE");
      assert.equal(await p.locator(".share").count(), 0);
      await p.emulateMedia({ media: "print" });
      assert.equal(await p.locator("textarea").isVisible(), false);
      await p.emulateMedia({ media: "screen" });
      p.once("dialog", (d) => d.dismiss());
      await p.locator("dialog .close").click();
      assert.equal(await p.locator("textarea").inputValue(), "FAKE-PRIVATE");
      p.once("dialog", (d) => d.accept());
      await close();
      await p.goto(entry);
      for (const lang of ["en", "fil"]) {
        if (lang === "fil") await p.locator(".language").click();
        for (const id of ids) {
          await p.locator(".viewAll9").click();
          await p
            .locator('dialog .taskList [data-task="' + id + '"]')
            .press("Enter");
          await p.locator('dialog[data-view="' + id + '"][open]').waitFor();
          await fits();
          const r = d.cards.find((r) => r.id === id);
          if (r)
            for (const ref of r.refs)
              assert.ok(
                await p
                  .locator("dialog a")
                  .evaluateAll(
                    (nodes, url) => nodes.some((n) => n.href === url),
                    d.sources[ref].url,
                  ),
              );
          if (id === "emergency") {
            assert.equal(
              await p.locator("dialog .emergencyLine a").getAttribute("href"),
              "tel:911",
            );
            assert.equal(
              await p.locator("dialog .planning a").getAttribute("href"),
              d.sources.planning.url,
            );
            assert.match(
              await p.locator("dialog .planning").innerText(),
              lang === "en"
                ? /Planning ahead only/
                : /Para lamang sa paghahanda/,
            );
          }
          if (id === "waste") {
            assert.equal(await p.locator("dialog select option").count(), 55);
            await p.locator("dialog select").selectOption("0803748001");
            assert.match(
              await p.locator(".wasteHelp").innerText(),
              /Barangay Ada/,
            );
          }
          if (id === "health" || id === "senior")
            assert.match(await p.locator("dialog").innerText(), /888-0804/);
          await p.evaluate(
            () => (document.documentElement.style.fontSize = "200%"),
          );
          await fits();
          await p.evaluate(
            () => (document.documentElement.style.fontSize = ""),
          );
          await close();
        }
      }
      await p.clock.install({ time: new Date("2026-12-31T15:59:00Z") });
      await p.goto(entry + "#/health");
      await p.reload();
      await p.locator(".clinic[data-current=true] a.source3").first().waitFor();
      assert.equal(
        await p
          .locator(".clinic a[href^='tel:'],.clinic a[href^='mailto:']")
          .count(),
        0,
      );
      await p.clock.fastForward(62000);
      await p.locator(".clinic [role=status]").waitFor();
      assert.equal(await p.locator(".clinic a[href^='tel:']").count(), 0);
      assert.equal(await p.locator(".clinic a[href^='mailto:']").count(), 0);
      assert.deepEqual(issues, []);
    },
  );
}
