import test from "node:test";
import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import { createServer } from "node:http";
import { chromium } from "playwright-core";
import { gzipSync } from "node:zlib";
import { villages, ids, route } from "../src/routes.ts";
import { schools } from "../src/local.ts";
import { chapels } from "../src/chapels.ts";
import council from "../data/council.json" with { type: "json" };
import places from "../data/places.json" with { type: "json" };
import census from "../data/census.json" with { type: "json" };
const browserFor = async (t) => {
  const b = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
  });
  t.after(() => b.close());
  return b;
};
const home = new URL("../dist-live/index.html", import.meta.url).href;
test("All locality keys match, household and census counts, public directory scope", () => {
  assert.deepEqual(
    [villages.length, schools.length, chapels.length, ids.length],
    [54, 48, 21, 17],
  );
  const keys = villages.map((v) => v.code).sort();
  for (const data of [council, places, census.people])
    assert.deepEqual(Object.keys(data).sort(), keys);
  const sum = (fn) => keys.reduce((total, k) => total + fn(k), 0);
  assert.equal(
    sum((k) => census.people[k]),
    57455,
  );
  assert.equal(
    sum((k) => places[k][0]),
    16021,
  );
  assert.equal(
    villages.reduce((s, v) => s + v.population, 0),
    60212,
  );
  for (const k of keys) {
    assert.deepEqual(council[k], ["", "", ""]);
    assert.deepEqual(places[k], [places[k][0], ""]);
  }
});
test("Production SEO and assets, preview isolation and static sample", async (t) => {
  for (const path of ["", "about-tanauan/", "about-tanauan/fil/"]) {
    const file = path + "index.html";
    const html = await readFile("dist-live/" + file, "utf8");
    assert.ok(
      html.includes(
        'rel="canonical" href="https://bettertanauan-leyte.pages.dev/' +
          path +
          '"',
      ),
    );
    assert.match(html, /name="description"/);
    assert.doesNotMatch(html, /noindex|sourceMappingURL|\.chatgpt\.site/);
    assert.match(await readFile("dist/" + file, "utf8"), /noindex,nofollow/);
    if (!path) assert.ok(gzipSync(html).length <= 102400, "Production budget");
  }
  const b = await browserFor(t);
  for (const lang of ["index", "fil"]) {
    const p = await b.newPage({ offline: true });
    await p.goto(
      new URL("../dist-sample/" + lang + ".html", import.meta.url).href,
    );
    assert.doesNotMatch(
      await p.content(),
      /Tanauan|pages\.dev|091\d|PSGC|Leyte/,
    );
    await p.locator("input").fill("North");
    assert.equal(await p.locator("article:visible").count(), 1);
    await p.close();
  }
});
test("PHT clock, archive, Christmas Day, New Year and expiry, admissions and clinic", async (t) => {
  const b = await browserFor(t);
  for (const fil of [false, true]) {
    const url = home + (fil ? "?lang=fil" : "");
    for (const [when, expected, slots, study] of [
      ["2026-12-16T03:04", /3:30 a.m. PHT/, null, true],
      ["2026-12-25T08:58", /9:00 a.m. PHT/, 7, true],
      ["2026-12-25T09:01", /10:00 a.m. PHT/, 6, true],
      ["2026-12-25T10:00", /Calsadahay/, 5, true],
      ["2027-01-01T08:55", /Salvador/, 1, true],
      ["2027-01-05T16:59", null, 0, true],
      ["2027-01-05T17:00", null, 0, false],
    ]) {
      const p = await b.newPage({
        timezoneId: "America/Los_Angeles",
        viewport: { width: 320, height: 720 },
        offline: true,
      });
      p.setDefaultTimeout(3500);
      await p.clock.setFixedTime(new Date(when + ":00+08:00"));
      await p.goto(url);
      const lead = p.locator(".lead17");
      if (expected) assert.match(await lead.innerText(), expected);
      else assert.equal(await lead.count(), 0);
      assert.equal(
        await p.locator("[data-story=study]").count(),
        Number(study),
      );
      await p.goto(url + route("local/simbang-gabi"));
      await p.locator("dialog[open]").waitFor();
      if (slots !== null) {
        assert.equal(await p.locator(".upcoming").count(), slots);
        assert.equal(await p.locator(".archive[open]").count(), 0);
        assert.equal(await p.locator(".series13:visible").count(), 0);
        const summary = p.locator(".archive summary").first();
        await summary.focus();
        await summary.press("Enter");
        assert.match(await p.locator(".archive").innerText(), /4:30 a.m./);
      }
      await p.goto(url + route("0803748041"));
      await p.locator(".clinic").waitFor();
      assert.equal(
        (await p.locator(".clinic").innerText()).includes("0912"),
        when.startsWith("2026"),
      );
      await p.close();
    }
  }
});
test("HTTP root and subdirectory, no-JS town pages, languages, photos, keyboard, search and directory loading", async (t) => {
  const server = createServer(async (req, res) => {
    try {
      let pathname = new URL(req.url, "http://localhost").pathname.replace(
        /^\/bettertanauan\//,
        "/",
      );
      if (pathname.endsWith("/")) pathname += "index.html";
      const type = pathname.endsWith(".html")
        ? "text/html; charset=utf-8"
        : pathname.endsWith(".js")
          ? "text/javascript"
          : "image/webp";
      const file = await readFile("dist-live" + pathname);
      res.setHeader("Content-Type", type);
      res.end(file);
    } catch {
      res.writeHead(404);
      res.end();
    }
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  t.after(() => server.close());
  const b = await browserFor(t);
  for (const width of [320, 390, 1366])
    for (const prefix of ["/", "/bettertanauan/"]) {
      const url = "http://127.0.0.1:" + server.address().port + prefix;
      for (const fil of [true, false]) {
        const p = await b.newPage({
          javaScriptEnabled: false,
          viewport: { width, height: 780 },
        });
        const failed = [];
        p.on("response", (r) => {
          if (r.status() >= 400) failed.push(r.url());
        });
        p.setDefaultTimeout(3500);
        await p.goto(url + "about-tanauan/" + (fil ? "fil/" : ""));
        const text = await p.locator("body").innerText();
        for (const needle of [
          "60,212",
          "16,021",
          "68.83",
          "78.41",
          "Lightningscale",
          "CC0",
          "1704",
          "Leyte",
        ])
          assert.ok(text.includes(needle), needle);
        await p.locator("img").last().scrollIntoViewIfNeeded();
        await p.waitForFunction(
          () =>
            Array.from(document.images).every(
              (i) => i.naturalWidth && i.alt && i.width && i.height,
            ),
          null,
          { timeout: 3500 },
        );
        assert.deepEqual(
          await p.evaluate(() =>
            [...document.querySelectorAll('a[href^="#"]')]
              .filter((a) => !document.getElementById(a.hash.slice(1)))
              .map((a) => a.hash),
          ),
          [],
        );
        assert.ok(
          await p.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
        );
        await p.locator("a.switch").focus();
        await p.keyboard.press("Enter");
        await p.locator("html[lang=" + (fil ? "en" : "fil") + "]").waitFor();
        assert.deepEqual(failed, []);
        await p.close();
      }
      const page = await b.newPage({ viewport: { width, height: 750 } });
      page.setDefaultTimeout(5000);
      await page.goto(url);
      await page.locator(".town18").focus();
      await page.keyboard.press("Enter");
      await page.locator("#facts").waitFor();
      await page.goto(url + "?lang=fil");
      const search = page.locator(".hero input");
      await search.fill("alkalde");
      await search.press("Enter");
      await page.waitForURL("**/about-tanauan/fil/#officials");
      await page.goto(url + route("0803748046/officials"));
      await page.locator(".officials17 a").first().focus();
      assert.equal(
        await page.locator(".officials17 a:focus").getAttribute("href"),
        "https://dilg.gov.ph/barangay-officials-directory/index",
      );
      assert.equal(
        await page.locator(".officials17 dd,script[src]").count(),
        0,
      );
      await page.close();
    }
});
