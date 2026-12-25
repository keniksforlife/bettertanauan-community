import { chromium } from "playwright-core";
import { mkdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import assert from "node:assert/strict";
const entry = new URL("../dist/index.html", import.meta.url).href;
mkdirSync("test-results", { recursive: true });
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
});
try {
  const p = await browser.newPage({
    viewport: { width: 390, height: 844 },
    offline: true,
  });
  await p.clock.setFixedTime(new Date("2026-12-15T05:00:00Z"));
  await p.goto(entry);
  await p.locator(".start9 .stories").waitFor();
  await p.screenshot({ path: "test-results/home.png" });
  for (const [key, hash, needle] of [
    ["profile", "barangay/0803748041", "Hall address"],
    ["health", "health", "Separate office confirmation"],
    ["birth", "birth", "None recorded"],
    ["voter", "voter", "leyte.tanauan@comelec.gov.ph"],
    ["water-help", "water-help", "PrimeWater Leyte Metro"],
    ["help", "help", "MSWDO"],
    ["waste", "waste", "MENRO"],
    ["emergency", "emergency", "Call 911"],
    ["baptism", "local/baptism", "Can. 877"],
    ["salvador", "local/salvador", "0803748044"],
    ["schools", "local/schools", "121933"],
    ["parishes", "local/parishes", "Divine Lord and Savior Parish"],
    ["records", "local/records", "Candahug"],
    ["school", "local/school/306324", "306324"],
    ["fiestas", "local/festivals", "RA 7689"],
    ["san-roque", "barangay/0803748046", "23I00008"],
    ["assumption", "local/assumption", "Asuncion Street"],
    ["simbang-gabi", "local/simbang-gabi", "Misa de Gallo"],
    ["buntay", "barangay/0803748040", "888 Real"],
    ["salvador-village", "barangay/0803748044", "DILG barangay directory"],
    ["canramos", "local/vincent", "2005"],
    ["chapels", "local/chapels", "Sr. San Roque Chapel"],
    ["lay-ahan", "local/chapel/lay-ahan", "Sitio Lay-ahan"],
    ["san-roque-chapel", "local/chapel/046", "Local report"],
    ["tugop", "barangay/0803748053", "Tugop"],
    ["private", "suggest", "Private draft"],
  ]) {
    await p.goto(entry + "#/" + hash);
    await p.reload();
    await p.locator("dialog[open]").waitFor();
    if (key === "private") await p.locator("textarea").fill("FAKE-PRIVATE");
    if (["help", "waste", "emergency"].includes(key))
      await p.screenshot({ path: "test-results/" + key + ".png" });
    if (key === "profile")
      await p.screenshot({ path: "test-results/profile.png" });
    const path = "test-results/" + key + ".pdf";
    await p.pdf({ path, format: "A4" });
    const text = execFileSync("pdftotext", [path, "-"], {
      encoding: "utf8",
    }).replace(/\s+/g, " ");
    console.log(key, text.length, text.slice(-155));
    assert.ok(text.includes(needle), key);
    if (key === "tugop" || key === "canramos")
      assert.doesNotMatch(text, /Sr\. San Roque/);
    if (key === "chapels") assert.doesNotMatch(text, /Tugop/);
    if (key === "canramos") {
      assert.match(text, /4:00 a.m./);
      assert.match(text, /Christmas Eve Mass/);
    }
    if (key === "help")
      assert.match(text, /MSWDO.*DSWD Field Office VIII.*does not guarantee/);
    assert.doesNotMatch(text, /FAKE-PRIVATE|Contribute|Everyday services/);
  }
} finally {
  await browser.close();
}
