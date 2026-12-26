import { test } from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { readFile, readdir } from "node:fs/promises";
import { chromium } from "playwright-core";
import { chapels } from "../src/chapels.ts";
import { profileSections, route } from "../src/routes.ts";
const bases = ["/", "/bettertanauan/"];
test("Static hosting at root and repository path, both languages, home and direct routes", async (t) => {
  const html = await readFile("dist/index.html");
  assert.deepEqual((await readdir("dist")).sort(), [
    "about-tanauan",
    "barangays",
    "fil",
    "index.html",
    "services",
    "share.png",
  ]);
  assert.doesNotMatch(
    html.toString(),
    /<base\b|<(script|img|iframe|audio|video)\b[^>]*\bsrc=|<link\b[^>]*href="\//i,
  );
  const server = createServer((req, res) => {
    const url = new URL(req.url, "http://localhost");
    if (!bases.includes(url.pathname)) {
      res.writeHead(404);
      res.end();
      return;
    }
    res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
    res.end(html);
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  t.after(() => server.close());
  const origin = "http://127.0.0.1:" + server.address().port;
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
  });
  t.after(() => browser.close());
  for (const base of bases)
    for (const width of [320, 390, 1366]) {
      const page = await browser.newPage({ viewport: { width, height: 800 } });
      page.setDefaultTimeout(5500);
      const errors = [];
      page.on("pageerror", (e) => errors.push(e.message));
      await page.route("**/*", (r) => {
        const url = new URL(r.request().url());
        if (url.origin !== origin || url.pathname !== base) {
          errors.push(url.href);
          return r.abort();
        }
        return r.continue();
      });
      const start = origin + base;
      const view = async (id) => {
        await page.locator('dialog[open][data-view="' + id + '"]').waitFor();
        assert.equal(page.url(), start + route(id));
      };
      await page.clock.setFixedTime(new Date("2026-12-15T05:00:00Z"));
      const response = await page.goto(start);
      assert.equal(response.status(), 200);
      assert.deepEqual(await response.body(), html);
      assert.equal(
        await page.locator('meta[name="robots"]').getAttribute("content"),
        "noindex,nofollow",
      );
      assert.equal(
        await page.locator(".safetyStrip a").getAttribute("href"),
        "tel:911",
      );
      for (const fil of [false, true]) {
        if (fil) await page.locator(".language").click();
        await page.locator(".localEntry button").press("Enter");
        await view("local");
        await page.locator('dialog [data-local-link="local/chapels"]').click();
        await view("local/chapels");
        const search = page.locator("#chapelQuery");
        await search.fill(
          fil ? "Kapilya ng San Roque" : "Sr. San Roque Chapel",
        );
        await search.press("Enter");
        await view("local/chapel/046");
        assert.match(
          await page.locator("dialog").innerText(),
          fil ? /Lokal na ulat/ : /Local report/,
        );
        await page.locator('dialog [data-local-link="0803748046"]').click();
        await view("0803748046");
        assert.match(await page.locator(".sched13").innerText(), /4:30/);
        assert.match(
          await page.locator(".sched13").innerText(),
          fil ? /San Roque lang ang nakasaad/ : /without specifying a chapel/,
        );
        await page.goBack();
        await view("local/chapel/046");
        await page.locator(".homeLink").click();
        await page.locator("dialog").waitFor({ state: "hidden" });
        assert.equal(page.url(), start);
      }
      for (const id of [
        "local/chapels",
        "local/vincent",
        "local/salvador",
        "local/simbang-gabi",
        "services",
        "help",
        ...Object.keys(profileSections),
        ...(width === 390
          ? chapels.map((c) => c.id)
          : ["local/chapel/046", "0803748053"]),
      ]) {
        await page.goto(start + route(id));
        await page.reload();
        await view(id);
        if (id === "0803748053") {
          assert.equal(await page.locator(".join14").count(), 0);
          assert.doesNotMatch(
            await page.locator("dialog").innerText(),
            /Sr\. San Roque/,
          );
        }
        if (id === "local/assumption") {
          const text = await page.locator("dialog").innerText();
          assert.match(text, /0995 404 9155/);
          assert.match(text, /assumptionofourladyparish@gmail.com/);
        }
        assert.equal(
          await page
            .locator("dialog")
            .evaluate((d) => d.scrollWidth - d.clientWidth),
          0,
          id,
        );
      }
      await page.goto(start + "#/local/chapel/053");
      await page.reload();
      await page.locator('dialog[data-view="missing"][open]').waitFor();
      assert.doesNotMatch(
        await page.locator("dialog").innerText(),
        /Tugop|San Roque/,
      );
      assert.equal(page.url(), start + "#/local/chapel/053");
      assert.deepEqual(errors, []);
      await page.close();
    }
});
