import test from "node:test";
import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import { createServer } from "node:http";
import { gzipSync } from "node:zlib";
import { chromium } from "playwright-core";
import { residentManifest } from "../scripts/resident-pages.mjs";
import { villages, ids } from "../src/routes.ts";
const origin = "https://bettertanauan-leyte.pages.dev";
const manifest = new Map(residentManifest.map((p) => [p.path, p]));
test("Bilingual paths and preview/live SEO agree; existing home budget preserved", async () => {
  assert.equal(manifest.size, 2 * (villages.length + ids.length + 2));
  assert.equal(residentManifest.length, manifest.size);
  const sitemap = await readFile("dist-live/sitemap.xml", "utf8");
  const locs = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
  assert.equal(locs.length, manifest.size + 3);
  const files = (
    await readdir("dist-live", { recursive: true, withFileTypes: true })
  )
    .filter((f) => f.isFile())
    .map((f) =>
      (f.parentPath + "/" + f.name)
        .slice("dist-live/".length)
        .replaceAll("\\", "/"),
    )
    .sort();
  assert.deepEqual(
    files,
    (await readFile("docs/production-files.txt", "utf8")).trim().split("\n"),
  );

  assert.equal(new Set(locs).size, locs.length);
  for (const p of manifest.values()) {
    const html = await readFile("dist-live" + p.path + "index.html", "utf8");
    const preview = await readFile("dist" + p.path + "index.html", "utf8");
    assert.match(preview, /noindex,nofollow/);
    assert.doesNotMatch(preview, /rel="canonical"|property="og:url"/);
    assert.match(html, /name="robots" content="index,follow"/);
    assert.ok(html.includes('rel="canonical" href="' + origin + p.path + '"'));
    assert.ok(
      html.includes(
        'hreflang="' +
          manifest.get(p.other).lang +
          '" href="' +
          origin +
          p.other +
          '"',
      ),
    );
    assert.equal(manifest.get(p.other).other, p.path);
    assert.ok(locs.includes(origin + p.path));
    assert.match(html, /property="og:title"/);
    assert.match(html, /property="og:description"/);
    assert.ok(
      html.includes('property="og:image" content="' + origin + '/share.png"'),
    );
    assert.match(html, /<h1>[^<]+<\/h1>/);
    assert.match(html, /tel:911/);
    assert.doesNotMatch(html, /<script|<iframe|<form\b/);
    if (p.record && p.section === "barangays") {
      assert.ok(html.includes(p.record.code));
      assert.ok(html.includes("#/barangay/" + p.record.code));
    }
    if (p.record && p.section === "services")
      assert.ok(html.includes("#/" + p.record.id));
    assert.ok(
      gzipSync(html).length < 12 * 1024,
      "Static page budget " + p.path,
    );
  }
  const home = await readFile("dist-live/index.html");
  assert.ok(gzipSync(home).length <= 100 * 1024);
});
test("All emitted local HTML links resolve under root and subdirectory, with JS disabled", async (t) => {
  for (const p of manifest.values()) {
    const html = await readFile("dist-live" + p.path + "index.html", "utf8");
    for (const m of html.matchAll(/href="([^"]+)"/g)) {
      const href = m[1].replaceAll("&amp;", "&");
      if (/^(https?:|tel:|mailto:|#)/.test(href)) continue;
      for (const prefix of ["/", "/community/"]) {
        const u = new URL(
          href,
          "https://example.invalid" + prefix + p.path.slice(1),
        );
        assert.ok(u.pathname.startsWith(prefix), p.path + " " + href);
        const resolved = "/" + u.pathname.slice(prefix.length);
        assert.ok(
          resolved === "/" || manifest.has(resolved),
          p.path + " " + href + " -> " + resolved,
        );
      }
    }
  }
  const server = createServer(async (req, res) => {
    const url = new URL(req.url, "http://localhost");
    let pathname = url.pathname.replace(/^\/community\//, "/");
    try {
      const html = await readFile(
        "dist-live" + pathname + (pathname.endsWith("/") ? "index.html" : ""),
      );
      res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
      res.end(html);
    } catch {
      res.writeHead(404);
      res.end();
    }
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  t.after(() => server.close());
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
  });
  t.after(() => browser.close());
  for (const width of [320, 390, 1366])
    for (const prefix of ["/", "/community/"]) {
      const p = await browser.newPage({
        javaScriptEnabled: false,
        viewport: { width, height: 780 },
      });
      const base = "http://127.0.0.1:" + server.address().port + prefix;
      for (const url of [
        "barangays/",
        "barangays/san-roque/",
        "services/birth/",
        "fil/barangays/san-roque/",
        "fil/services/birth/",
      ]) {
        const response = await p.goto(base + url);
        assert.equal(response.status(), 200);
        assert.equal(await p.locator("h1").count(), 1);
        assert.equal(
          await p.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
          true,
          url,
        );
        assert.equal(
          await p.locator("html").getAttribute("lang"),
          url.startsWith("fil/") ? "fil" : "en",
        );
      }
      await p.getByRole("link", { name: "English", exact: true }).click();
      assert.equal(p.url(), base + "services/birth/");
      await p.close();
    }
});

test("Static resident templates pass accessibility checks and social image dimensions", async (t) => {
  const image = await readFile("dist-live/share.png");
  assert.equal(image.subarray(0, 8).toString("hex"), "89504e470d0a1a0a");
  assert.equal(image.readUInt32BE(16), 1200);
  assert.equal(image.readUInt32BE(20), 630);
  const { source: axe } = (await import("axe-core")).default;
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
  });
  t.after(() => browser.close());
  for (const path of [
    "barangays/",
    "barangays/san-roque/",
    "services/birth/",
    "fil/barangays/",
    "fil/services/birth/",
  ]) {
    const p = await browser.newPage({
      offline: true,
      viewport: { width: 390, height: 780 },
    });
    await p.goto(
      new URL("../dist-live/" + path + "index.html", import.meta.url).href,
    );
    await p.evaluate(axe);
    const result = await p.evaluate(async () => await globalThis.axe.run());
    assert.deepEqual(
      result.violations.map((v) => ({
        id: v.id,
        nodes: v.nodes.map((n) => n.target),
      })),
      [],
      path,
    );
    await p.close();
  }
});
