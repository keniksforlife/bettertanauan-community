import { test } from "node:test";
import assert from "node:assert/strict";
import { chromium } from "playwright-core";
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { gzipSync } from "node:zlib";
const entry = new URL("../dist/index.html", import.meta.url);
const axe = await readFile("node_modules/axe-core/axe.min.js", "utf8");
async function scan(p) {
  const errors = await p.evaluate(async () =>
    (
      await window.axe.run({
        runOnly: {
          type: "tag",
          values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"],
        },
      })
    ).violations.map((v) => [
      v.id,
      v.nodes.map((n) => [n.target, n.failureSummary]),
    ]),
  );
  assert.deepEqual(errors, []);
}
async function download(p, button) {
  const [d] = await Promise.all([p.waitForEvent("download"), button.click()]);
  return JSON.parse(await readFile(await d.path(), "utf8"));
}
test("offline UI, downloads, keyboard, translations and accessibility", async (t) => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
  });
  t.after(() => browser.close());
  console.log("Chromium", browser.version());
  for (const width of [1366, 390, 320, 768]) {
    const p = await browser.newPage({
      viewport: { width, height: 820 },
      offline: true,
      hasTouch: width < 600,
    });
    p.setDefaultTimeout(3500);
    const unwanted = [];
    p.on("pageerror", (e) => unwanted.push(e.message));
    p.on("request", (r) => {
      if (!r.url().startsWith("file:")) unwanted.push(r.url());
    });
    await p.goto(entry.href);
    await p.locator("h1").waitFor();
    const checkTerms = async () => {
      for (const [term, match] of [
        [
          "Magbayad ng tubig",
          (await p.locator("html").getAttribute("lang")) === "fil"
            ? "tagapagbigay"
            : "water provider",
        ],
        ["sertipiko ng kapanganakan", "Civil Registrar"],
        ["naghahanap ng trabaho", "Employment Service Office"],
      ]) {
        await search.fill(term);
        assert.ok(
          (await offices.allInnerTexts()).some((v) => v.includes(match)),
          term,
        );
      }
      await search.fill("");
    };
    const focus = async (selector) => {
      await p.waitForFunction(
        (s) => document.activeElement?.matches(s),
        selector,
        { timeout: 1500 },
      );
    };
    const header = async () => {
      await fits();
      assert.ok(
        await p.locator("header button").evaluateAll(
          (bs) =>
            bs.length >= 1 &&
            bs
              .filter((b) => b.getClientRects().length)
              .every((b) => {
                const r = b.getBoundingClientRect();
                return (
                  r.left >= 0 &&
                  r.right <= innerWidth + 1 &&
                  r.bottom <=
                    document.querySelector("header").getBoundingClientRect()
                      .bottom +
                      1 &&
                  b.scrollWidth <= b.clientWidth + 2 &&
                  b.scrollHeight <= b.clientHeight + 2
                );
              }),
        ),
      );
    };

    assert.equal(await p.title(), "BetterTanauan | Tanauan, Leyte");
    const fits = async () =>
      assert.equal(
        await p.evaluate(
          () =>
            document.documentElement.scrollWidth <= innerWidth &&
            [...document.querySelectorAll("dialog[open]")].every(
              (d) => d.scrollWidth <= d.clientWidth,
            ),
        ),
        true,
      );
    const button = (name) =>
      p.getByRole("button", { name, exact: true }).first();
    const text = () => p.locator("dialog").innerText();
    const close = async () => {
      await p.keyboard.press("Escape");
      await p.locator("dialog").waitFor({ state: "hidden" });
    };
    const search = p.getByRole("searchbox").first();
    const offices = p.locator(".office");
    await fits();
    await p.evaluate(axe);
    await scan(p);
    await p.keyboard.press("Tab");
    assert.equal(await p.locator(":focus").innerText(), "Skip to guide");
    await checkTerms();
    await search.fill("naghahanap ng trabaho");
    await search.press("Enter");
    assert.match(await text(), /PhilJobNet/);
    await close();
    await focus('input[type="search"]');
    await search.fill("TuBiG");
    await search.press("Enter");
    await focus("#matches");
    assert.equal(await p.locator(".quick [data-task='water-help']").count(), 1);
    assert.equal(await p.locator("dialog[open]").count(), 0);
    assert.equal(await offices.count(), 1);
    await button("Clear search").click();
    assert.equal(await offices.count(), 0);
    await button("Office directory").click();
    assert.equal(await p.locator("dialog .office").count(), 5);
    await close();
    await search.fill("unknown district");
    assert.equal(await offices.count(), 0);
    await button("Reset search").click();
    assert.equal(await offices.count(), 0);
    await button("Office directory").click();
    assert.equal(await p.locator("dialog .office").count(), 5);
    await close();
    await search.fill("PESO");
    await offices.first().press("Enter");
    assert.match(await text(), /Historical only/);
    assert.match(await text(), /unconfirmed/);
    await fits();
    await close();
    await button("Clear search").click();
    await search.fill("civil registry");
    await offices.first().click();
    assert.match(await text(), /could not confirm local civil registry steps/);
    assert.equal(await p.locator("dialog ol").count(), 0);
    await close();
    await button("Clear search").click();
    await p.locator(".viewAll9").click();
    await p.locator('.catalog [data-task="birth"]').click();
    assert.match(await text(), /own existing birth record/);
    assert.match(await text(), /053.*888-2770/);
    assert.match(
      await text(),
      /Booking is free. Confirm the current copy fee with PSA/,
    );
    assert.doesNotMatch(await text(), /₱|155 per copy/);
    assert.match(await text(), /Even National ID holders/);
    assert.equal(
      await p.locator("dialog a.action").getAttribute("href"),
      "https://appointment.psa.gov.ph/",
    );
    assert.equal(await p.locator("dialog ol li").count(), 4);
    await fits();
    await scan(p);
    await close();
    await p.locator(".viewAll9").click();
    await p.locator('.catalog [data-task="water"]').click();
    assert.match(
      await text(),
      /current provider and local payment channels are unconfirmed/,
    );
    assert.equal(await p.locator("ol li").count(), 2);
    await scan(p);
    await fits();
    await p.locator("dialog .inline:not(.back)").click();
    assert.equal(await p.locator("select").inputValue(), "water");
    await scan(p);
    await fits();
    const editor = p.locator("textarea");
    const source = p.getByLabel("Public source", { exact: true });
    const preview = button("Preview draft");
    await preview.click();
    assert.match(await text(), /10 to 600/);
    await editor.fill("Sample public change");
    await preview.click();
    assert.match(await text(), /Add a source/);
    await source.fill("LMWD Citizen’s Charter, item 2");
    await editor.fill("Sample <b>water</b> source");
    await preview.click();
    assert.match(await text(), /Remove private/);
    await editor.fill("Check local water bill wording");
    await preview.click();
    assert.match(await text(), /not sent/);
    await scan(p);
    const draft = await download(p, button("Export draft"));
    assert.equal(draft.entry, "water");
    assert.equal(draft.status, "unreviewed-local-only");
    await button("Save in browser").click();
    assert.match(await text(), /Saved in this browser/);
    await close();
    await p.reload();
    await p.evaluate(axe);
    await button("Suggest an edit").click();
    assert.equal(await p.locator("select").inputValue(), "new");
    assert.equal(await editor.inputValue(), "");
    await button("Resume saved draft").click();
    assert.equal(await editor.inputValue(), draft.proposal);
    assert.equal(await source.inputValue(), draft.source);
    await button("Delete saved draft").click();
    await button("Cancel").click();
    assert.equal(await editor.inputValue(), draft.proposal);
    await button("Delete saved draft").click();
    await button("Confirm").click();
    assert.equal(await editor.inputValue(), "");
    await p.locator("input[type=file]").setInputFiles({
      name: "old.json",
      mimeType: "application/json",
      buffer: Buffer.from('{"psgc":"0401031000"}'),
    });
    await p.getByText(/Unable to open/).waitFor();
    assert.equal(await editor.inputValue(), "");
    await p.locator("input[type=file]").setInputFiles({
      name: "export.json",
      mimeType: "application/json",
      buffer: Buffer.from(JSON.stringify(draft)),
    });
    await p.getByText(/Draft restored/).waitFor();
    assert.equal(await editor.inputValue(), draft.proposal);
    await preview.click();
    await button("Save in browser").click();
    assert.match(await text(), /Saved in this browser/);
    await close();
    await button("Suggest an edit").click();
    await editor.fill("Sample new office");
    await source.fill("Public document 2025");
    await preview.click();
    await focus("#draft-title");
    await button("Keep editing").click();
    await focus("textarea");
    assert.equal(await editor.inputValue(), "Sample new office");
    await preview.click();
    await button("Save in browser").click();
    await button("Confirm").click();
    const fresh = await download(p, button("Export draft"));
    assert.equal(fresh.entry, "new");
    await button("Delete saved draft").click();
    await button("Confirm").click();
    await close();
    await button("Sources & review").click();
    await scan(p);
    const payload = await download(p, button("Export reviewed records (0)"));
    assert.deepEqual(payload.records, []);
    await close();
    for (const [term, target] of [
      ["Barangay Ada", "Ada"],
      ["Sto. Niño", "Santo Niño"],
      ["Binongtoan", "Binongto-an"],
      ["0803748001", "Ada"],
    ]) {
      await search.fill(term);
      assert.match(
        await p.locator(".quick .match").first().innerText(),
        new RegExp(target),
      );
      assert.equal(await p.locator(".empty").count(), 0);
    }
    await search.fill("🚰");
    assert.equal(await offices.count(), 0);
    await button("Reset search").click();
    await search.fill(" brgy. nino ");
    await p.locator(".quick .match").click();
    assert.match(await text(), /Santo Niño/);
    await p.locator("dialog .inline:not(.back)").click();
    assert.match(await p.locator("select").inputValue(), /^0803748/);
    await close();
    await button("Clear search").click();
    await p.locator(".directory").click();
    const area = p.locator("dialog input[type=search]");
    await area.fill("brgy san roque");
    assert.equal(await p.locator(".places li").count(), 1);
    await button("Clear").click();
    await focus("dialog input");
    assert.equal(await p.locator(".places li").count(), 54);
    await scan(p);
    await area.fill("0803748001");
    await p.locator(".places .match").click();
    assert.match(await text(), /Ada/);
    await button("Back").click();
    assert.equal(await area.inputValue(), "0803748001");
    await close();
    assert.equal(await p.locator(".directory:focus").count(), 1);
    await p.locator(".viewAll9").click();
    assert.equal(await p.locator("dialog .match").count(), 17);
    await p.locator("dialog .match").first().click();
    await button("Back").click();
    await close();
    await p.evaluate(() => {
      document.documentElement.style.fontSize = "200%";
    });
    await header();
    await button("Suggest an edit").click();
    await fits();
    await close();
    await p.evaluate(() => {
      document.documentElement.style.fontSize = "";
    });
    await button("Filipino").click();
    assert.equal(await p.locator("html").getAttribute("lang"), "fil");
    await fits();
    await scan(p);
    await p.evaluate(() => {
      document.documentElement.style.fontSize = "200%";
    });
    await checkTerms();
    await header();
    await p.locator(".viewAll9").click();
    await p.locator('.catalog [data-task="birth"]').click();
    assert.match(await text(), /Tiyakin muna sa PSA ang kasalukuyang bayad/);
    assert.doesNotMatch(await text(), /₱|155 bawat/);
    await fits();
    await scan(p);
    await close();
    assert.deepEqual(unwanted, []);
    assert.equal(
      await p.evaluate(() => localStorage.length + sessionStorage.length),
      0,
    );
    console.log("passed", width);
    await p.close();
  }
  const noJS = await browser.newPage({
    javaScriptEnabled: false,
    offline: true,
  });
  await noJS.goto(entry.href);
  assert.equal(
    await noJS.locator('a[href^="tel:"]').getAttribute("href"),
    "tel:911",
  );
  assert.match(await noJS.locator("body").innerText(), /MENRO/);
  assert.match(
    await noJS.locator("body").innerText(),
    /Tanauan MSWDO.*Hindi pa tiyak.*DSWD VIII/s,
  );
  assert.doesNotMatch(
    await noJS.locator("body").innerText(),
    /NBOO|Provision of Barangay Data/,
  );
  assert.equal(await noJS.locator(".offline ul a:visible").count(), 17);
  assert.equal(await noJS.locator(".offline ol li").count(), 54);
  assert.equal(await noJS.locator(".offline .schoolNote").count(), 26);
  for (const width of [320, 390]) {
    await noJS.setViewportSize({ width, height: 800 });
    assert.ok(
      await noJS.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
  }
  assert.doesNotMatch(await noJS.locator("body").innerText(), /SOURCES.md/);
  await noJS.close();
  const blocked = await browser.newPage({
    viewport: { width: 375, height: 812 },
  });
  await blocked.addInitScript(() => {
    Object.defineProperty(window, "localStorage", {
      get() {
        throw Error("Storage denied");
      },
    });
  });
  await blocked.goto(entry.href);
  await blocked
    .getByRole("button", { name: "Suggest an edit", exact: true })
    .click();
  await blocked.locator("textarea").fill("Example public change");
  await blocked
    .getByLabel("Public source", { exact: true })
    .fill("Public notice 2024");
  await blocked.getByRole("button", { name: "Preview draft" }).click();
  await blocked.getByRole("button", { name: "Save in browser" }).click();
  await blocked.getByRole("button", { name: "Confirm", exact: true }).click();
  assert.match(
    await blocked.locator("dialog").innerText(),
    /storage unavailable/,
  );
  assert.equal(
    (
      await download(
        blocked,
        blocked.getByRole("button", { name: "Export draft" }),
      )
    ).entry,
    "new",
  );
  await blocked.close();
  const bytes = gzipSync(await readFile(entry));
  const server = createServer((req, res) => {
    res.writeHead(200, {
      "Content-Type": "text/html; charset=utf-8",
      "Content-Encoding": "gzip",
      "Content-Length": bytes.length,
    });
    res.end(bytes);
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  t.after(() => server.close());
  const p = await browser.newPage({ viewport: { width: 390, height: 820 } });
  const cdp = await p.context().newCDPSession(p);
  await cdp.send("Network.enable");
  await cdp.send("Network.emulateNetworkConditions", {
    offline: false,
    latency: 400,
    downloadThroughput: 50000,
    uploadThroughput: 20000,
  });
  const start = performance.now();
  await p.goto("http://127.0.0.1:" + server.address().port + "/");
  await p.locator(".stories button").first().waitFor();
  console.log(
    "400 kbps 400 ms latency, first visible quick task",
    Math.round(performance.now() - start),
    "ms",
  );
  await p.goto(
    "http://127.0.0.1:" +
      server.address().port +
      "/?private=QA#/barangay/0803748041",
  );
  await p.reload();
  await p.locator(".clinic").waitFor();
  await p.evaluate(() =>
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText: async (s) => (window.copied = s) },
      configurable: true,
    }),
  );
  await p.locator(".share button").first().click();
  assert.equal(
    await p.evaluate(() => window.copied),
    "http://127.0.0.1:" + server.address().port + "/#/barangay/0803748041",
  );
});
