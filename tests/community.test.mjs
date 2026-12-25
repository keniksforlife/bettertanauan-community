import { test } from "node:test";
import assert from "node:assert/strict";
import { chromium } from "playwright-core";
import { readFile } from "node:fs/promises";
import { checkCommunity } from "../scripts/validate.mjs";
import {
  windowStatus,
  registrationStatus,
  ids,
  readRoute,
  villageHash,
  profileSearch,
  referrals,
} from "../src/routes.ts";
import c from "../data/community.json" with { type: "json" };
import g from "../data/guide.json" with { type: "json" };
const entry = new URL("../dist/index.html", import.meta.url).href;
const axe = await readFile("node_modules/axe-core/axe.min.js", "utf8");
const scan = async (p) => {
  if (!(await p.evaluate(() => !!window.axe))) await p.evaluate(axe);
  assert.deepEqual(
    await p.evaluate(async () =>
      (
        await window.axe.run({
          runOnly: {
            type: "tag",
            values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"],
          },
        })
      ).violations.map((v) => [v.id, v.nodes[0].target]),
    ),
    [],
  );
};
test("PSA and COMELEC joins, DepEd IDs, jurisdiction and reference mutations", () => {
  checkCommunity(c);
  assert.equal(profileSearch("Municipal Trial Court")[0].name, "Buntay");
  assert.equal(profileSearch("Havana St.")[0].name, "San Miguel");
  assert.equal(profileSearch("Picas Elementary School")[0].name, "Pikas");
  assert.equal(c.profiles.filter((b) => b.category === "Urban").length, 1);
  assert.equal(c.profiles.flatMap((b) => b.venues).length, 55);
  assert.equal(new Set(c.profiles.map((b) => b.code)).size, 54);
  assert.equal(c.schools.length, 26);
  for (const b of c.profiles) {
    assert.equal(readRoute(villageHash(b.code)), b.code);
    assert.ok(profileSearch("Brgy. " + b.name).some((v) => v.code === b.code));
  }
  for (const s of c.schools) assert.equal(profileSearch(s.id)[0].code, s.code);
  assert.equal(readRoute("#/barangay/0401031000"), "missing");
  for (const patch of [
    (d) => (d.profiles[0].code = "0401031000"),
    (d) => (d.profiles[0].name = "Tanauan"),
    (d) => d.profiles[0].population++,
    (d) => (d.profiles[0].venues[0].name = "TOLOSA"),
    (d) => d.profiles[0].venues[0].page++,
    (d) => (d.profiles[0].coordinates = [0, 0]),
    (d) => (d.schools[1].code = d.schools[0].code),
    (d) => (d.sources.court.url = "https://archive.tanauancity.gov.ph/"),
    (d) => (d.cards[0].provider = "Tanauan City"),
    (d) => (d.cards[0].refs[0] = "power"),
    (d) => (d.window.ends = "2028-01-05T17:00:00+08:00"),
    (d) => (d.sources.jobs.checked = "2026-11-22"),
  ]) {
    const copy = structuredClone(c);
    patch(copy);
    assert.throws(() => checkCommunity(copy));
  }
  for (const [q, id] of [
    ["brownout", "power"],
    ["tulong sa krisis", "help"],
    ["naghahanap ng trabaho", "work"],
    ["EVSU", "study"],
    ["negosyo", "business"],
    ["register a birth", "register"],
  ])
    assert.ok(
      referrals(q).some((r) => r.id === id),
      q,
    );
});
test("EVSU boundaries use Manila time", () => {
  assert.equal(windowStatus(Date.parse("2026-11-16T05:59:59Z")), "upcoming");
  assert.equal(windowStatus(Date.parse("2026-11-16T06:00:00Z")), "scheduled");
  assert.equal(windowStatus(Date.parse("2027-01-05T08:59:59Z")), "scheduled");
  assert.equal(windowStatus(Date.parse("2027-01-05T09:00:00Z")), "ended");
});
async function visit(t, width = 390) {
  const b = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
  });
  t.after(() => b.close());
  const p = await b.newPage({
    viewport: { width, height: 844 },
    offline: true,
    timezoneId: "America/Los_Angeles",
  });
  p.setDefaultTimeout(4500);
  const errors = [];
  p.on("request", (r) => {
    if (!r.url().startsWith("file:")) errors.push(r.url());
  });
  p.on("pageerror", (e) => errors.push(e.message));
  t.after(() => assert.deepEqual(errors, []));
  return p;
}
const fits = async (p) =>
  assert.ok(
    await p.evaluate(
      () =>
        document.documentElement.scrollWidth <= innerWidth &&
        [...document.querySelectorAll("dialog[open]")].every(
          (d) => d.scrollWidth <= d.clientWidth,
        ),
    ),
    p.url(),
  );
test("54 offline addressable profiles, record pages, corrections and browser back", async (t) => {
  const p = await visit(t);
  for (const b of c.profiles) {
    const url = entry + villageHash(b.code);
    await p.goto(url);
    await p.reload();
    await p.locator("dialog[open] .profile").waitFor();
    assert.equal(await p.locator("#panelTitle").innerText(), b.name);
    const body = await p.locator(".profile").innerText();
    const pickup = p.locator(".pickup");
    assert.equal(await pickup.count(), 1);
    assert.ok((await pickup.innerText()).includes(b.name));
    assert.match(await pickup.innerText(), /Schedule unverified/);
    assert.equal(
      await pickup.locator("a").getAttribute("href"),
      c.sources.packet.url,
    );
    for (const x of [
      b.code,
      b.population.toLocaleString("en-PH"),
      b.category,
      "2024 POPCEN",
      "2025",
      "Historical COMELEC",
      "unverified",
    ])
      assert.ok(body.includes(x), b.name + x);
    assert.equal(await p.locator(".venue").count(), b.venues.length);
    for (const [i, v] of b.venues.entries()) {
      const el = p.locator(".venue").nth(i);
      assert.equal(await el.locator("b").innerText(), v.name);
      assert.equal(
        await el.locator("a").getAttribute("href"),
        c.sources.venues.url + "#page=" + v.page,
      );
    }
    const school = c.schools.find((s) => s.code === b.code);
    assert.equal(await p.locator(".school").count(), school ? 1 : 0);
    if (school) {
      assert.equal(await p.locator(".school h3").innerText(), school.name);
      assert.equal(await p.locator(".school code").innerText(), school.id);
      assert.match(body, /Contacts and hours unverified/);
      assert.deepEqual(
        await p.locator(".school a").evaluateAll((as) => as.map((a) => a.href)),
        [
          c.sources[school.ref].url,
          c.sources.venues.url + "#page=" + b.venues[0].page,
        ],
      );
    }
    if (b.name === "Buntay") {
      assert.match(body, /Municipal Trial Court/);
      await scan(p);
    }
    if (b.name === "San Miguel") assert.match(body, /Havana St/);
    if (b.name === "Pago") await scan(p);
    await fits(p);
    await p.locator(".editProfile button.inline").click();
    assert.equal(await p.locator("select").inputValue(), b.code);
    assert.match(await p.locator("dialog").innerText(), /No submission/);
    await p.goBack();
    await p.locator(".profile").waitFor();
    assert.equal(p.url(), url);
  }
  await p.keyboard.press("Escape");
  await p.locator("dialog").waitFor({ state: "hidden" });
  await p.locator(".directory").click();
  await p.locator("dialog input").fill("121920");
  await p.locator(".places button").click();
  await p.locator(".profile").waitFor();
  await p.goBack();
  assert.equal(await p.locator("dialog input").inputValue(), "121920");
  await p.goForward();
  await p.locator(".profile").waitFor();
  assert.match(p.url(), /0803748011$/);
  await p.goto(entry + "#/barangay/0401031000");
  await p.getByText("Page not found").waitFor();
  assert.equal(await p.locator(".profile").count(), 0);
});
test("seventeen routes, publisher links, mobile text scale and live deadline transition", async (t) => {
  const p = await visit(t, 320);
  await p.clock.install({ time: new Date("2027-01-05T08:50:00Z") });
  await p.goto(entry);
  for (const lang of ["en", "fil"]) {
    if (lang === "fil") await p.locator(".language").click();
    for (const id of ids) {
      await p.locator(".viewAll9").click();
      await p.locator('dialog .taskList [data-task="' + id + '"]').click();
      await p.locator("dialog[open]").waitFor();
      assert.ok(p.url().endsWith("#/" + id));
      const r = c.cards.find((x) => x.id === id);
      if (r) {
        assert.equal(
          await p.locator(".routeAction a").getAttribute("href"),
          c.sources[r.refs[0]].url,
        );
        assert.ok(
          (await p.locator("dialog").innerText()).includes(r.summary[lang]),
        );
      } else
        assert.equal(
          await p.locator("dialog ol li").count(),
          g.records.find((r) => r.id === id).steps.length,
        );
      await fits(p);
      if (lang === "en") await scan(p);
      if (id === "study" && lang === "en") {
        assert.equal(
          await p.locator("[data-window]").getAttribute("data-window"),
          "scheduled",
        );
        await p.clock.fastForward(601000);
        await p.locator('[data-window="ended"]').waitFor();
        assert.equal(
          await p.locator(".routeAction a").getAttribute("href"),
          c.sources.evsu.url,
        );
      }
      await p.keyboard.press("Escape");
      await p.locator("dialog").waitFor({ state: "hidden" });
    }
  }
  await p.goto(entry + "#/barangay/0803748040");
  await p.locator(".profile").waitFor();
  for (const width of [320, 390, 768, 1366]) {
    await p.setViewportSize({ width, height: 844 });
    await p.evaluate(() => (document.documentElement.style.fontSize = "200%"));
    await fits(p);
  }
  await p.locator(".toggle3").click();
  await fits(p);
});

test("26 dated school references are unambiguous and restricted to the reviewed Leyte rows", () => {
  const byQuery = (q) => profileSearch(q).map((b) => b.name);
  for (const [q, place] of [
    ["Tanauan II Central", "Canramos"],
    ["Tanauan 2 CS", "Canramos"],
    ["Tanauan I Central", "Buntay"],
    ["Picas", "Pikas"],
    ["Pikas ES", "Pikas"],
    ["Brgy. Picas", "Pikas"],
    ["Picas Elementary", "Pikas"],
    ["Paaralan sa Limbuhan Daku", "Limbuhan Daku"],
    ["Limbuhan ES", "Limbuhan Daku"],
    ["Sto Niño ES", "Santo Niño Pob."],
    ["Sta Elena Elem. School", "Santa Elena"],
    ["DepEd ID 121945", "Canramos"],
    ["San Roque Elem. School", "San Roque"],
    ["Guindagan ES", "Guindag-an"],
  ])
    assert.deepEqual(byQuery(q), [place], q);
  for (const bad of [
    "Tingib Elementary",
    "Tingib Elementary School",
    "121915",
    "121932 Tingib",
    "Mohon Elementary School Tabontabon",
    "Picas ES Tanauan City",
    "Tanauan II Central Batangas",
    "Tanauan Central School",
    "Tanauan II Central Tolosa",
    "0401031000",
    "121932 Batangas",
    "Tanauan III Central",
  ])
    assert.deepEqual(byQuery(bad), [], bad);
  for (const s of c.schools) {
    const place = c.profiles.find((b) => b.code === s.code);
    for (const q of [
      s.name,
      s.id,
      s.name.replace(/ School$/, ""),
      s.name.replace("Elementary School", "ES"),
      place.venues[0].name,
      "Paaralan sa " + place.name,
    ])
      assert.deepEqual(byQuery(q), [place.name], q);
  }
  assert.equal(byQuery("mga paaralan").length, 26);
  for (const change of [
    (d) => (d.schools[0].id = d.schools[1].id),
    (d) =>
      (d.schools.find((s) => s.id === "121932").name =
        "Tingib Elementary School"),
    (d) => (d.schools.find((s) => s.id === "121945").code = "0803748040"),
    (d) => (d.schools.find((s) => s.id === "191521").ref = "nid20"),
    (d) => (d.sources.nid21.url = "https://tanauancity.gov.ph/"),
    (d) => (d.schools[0].hours = "09:00"),
  ]) {
    const d = structuredClone(c);
    change(d);
    assert.throws(() => checkCommunity(d));
  }
});

test("Filing dates use Manila time and preserve scope and exclusions", () => {
  for (const [when, state] of [
    ["2026-11-09T15:59:59Z", "upcoming"],
    ["2026-11-09T16:00:00Z", "published"],
    ["2026-12-23T15:59:59Z", "published"],
    ["2026-12-23T16:00:00Z", "excluded"],
    ["2027-07-30T15:59:59Z", "published"],
    ["2027-07-30T16:00:00Z", "ended"],
  ])
    assert.equal(registrationStatus(Date.parse(when)), state);
  for (const day of [
    "2026-12-24",
    "2026-12-25",
    "2026-12-30",
    "2026-12-31",
    "2027-01-01",
    "2027-03-25",
    "2027-03-26",
    "2027-03-27",
  ])
    assert.equal(
      registrationStatus(Date.parse(day + "T04:00:00Z")),
      "excluded",
    );
  assert.equal(
    c.profiles.find((p) => p.code === c.election.code).name,
    "Buntay",
  );
  for (const change of [
    (d) => (d.election.code = "0803748041"),
    (d) => (d.election.localSchedule = "weekdays"),
    (d) => d.election.excluded.pop(),
    (d) => (d.election.email = "test@example.com"),
    (d) => (d.sources.pia.published = "2026-11-03"),
    (d) => (d.sources.lmwd.url = "https://tanauancity.gov.ph/"),
    (d) => (d.cards.find((r) => r.id === "water-help").fees = "100"),
  ]) {
    const d = structuredClone(c);
    change(d);
    assert.throws(() => checkCommunity(d));
  }
  for (const [id, terms] of [
    [
      "voter",
      [
        "COMELEC",
        "transfer voter registration",
        "magparehistro bilang botante",
        "OEO",
        "paglipat ng rehistro ng botante",
        "saan ang comelec",
        "lipat rehistro",
      ],
    ],
    [
      "water-help",
      [
        "walang tubig",
        "may tagas",
        "leaking pipe",
        "water outage",
        "water leak",
        "new connection",
        "magpakabit ng tubig",
        "PrimeWater",
      ],
    ],
  ])
    for (const q of terms)
      assert.deepEqual(
        referrals(q).map((c) => c.id),
        [id],
        q,
      );
  for (const q of [
    "Tanauan City Batangas COMELEC",
    "walang tubig batangas",
    "0401031000",
    "Tanauan Leyte",
  ])
    assert.deepEqual(referrals(q), []);
});

test("Buntay office, water handoff, draft scope and the end of the national filing period", async (t) => {
  const p = await visit(t, 390);
  await p.clock.install({ time: new Date("2027-07-30T15:59:50Z") });
  await p.goto(entry + "#/barangay/0803748040");
  await p.locator(".electionOffice").waitFor();
  assert.equal(
    await p.locator(".electionOffice a").first().getAttribute("href"),
    "mailto:leyte.tanauan@comelec.gov.ph",
  );
  await p
    .getByRole("button", { name: "Voter registration and transfers" })
    .click();
  await p.locator('[data-registration="published"]').waitFor();
  await p.clock.fastForward(15000);
  await p.locator('[data-registration="ended"]').waitFor();
  const body = await p.locator("dialog").innerText();
  assert.match(body, /This period has ended/);
  assert.doesNotMatch(body, /Monday|Tuesday|Friday|8:00|5:00/);
  assert.equal(
    await p.locator("dialog input, dialog textarea, dialog form").count(),
    0,
  );
  await p
    .getByRole("dialog")
    .getByRole("button", { name: "Suggest an edit", exact: true })
    .click();
  assert.equal(await p.locator("select").inputValue(), "voter");
  await p.goto(entry + "#/water-help");
  await p.reload();
  await p.locator('dialog[data-view="water-help"]').waitFor();
  assert.match(
    await p.locator("dialog").innerText(),
    /Neither establishes your provider/,
  );
  assert.equal(
    await p
      .locator(
        'dialog input,dialog textarea,dialog form,dialog a[href^="tel:"]',
      )
      .count(),
    0,
  );
  await p.getByRole("button", { name: "Check your water provider" }).click();
  await p.locator('dialog[data-view="water"]').waitFor();
  await p
    .getByRole("button", { name: "Leak, outage or new connection?" })
    .click();
  await p.locator('dialog[data-view="water-help"]').waitFor();
  await p
    .getByRole("dialog")
    .getByRole("button", { name: "Suggest an edit", exact: true })
    .click();
  assert.equal(await p.locator("select").inputValue(), "water-help");
});

test("Source bounds, precise waste and emergency aliases, and no guessed schedule", () => {
  for (const [id, terms] of [
    [
      "emergency",
      [
        "emergency",
        "911",
        "call 911",
        "tumawag sa 911",
        "emerhensiya",
        "hazardhunterph",
        "hazard map",
        "paghahanda",
        "baha",
        "lindol",
      ],
    ],
    [
      "waste",
      [
        "MENRO",
        "garbage pickup",
        "basura",
        "garbage collection",
        "kailan kukunin ang basura",
        "saan itatapon ang basura",
        "waste collection",
        "koleksiyon ng basura",
      ],
    ],
  ])
    for (const q of terms)
      assert.deepEqual(
        referrals(q).map((r) => r.id),
        [id],
        q,
      );
  assert.equal(referrals("medical assistance")[0].id, "help");
  for (const bad of [
    "911 Batangas",
    "Tanauan City MENRO",
    "garbage schedule Batangas",
  ])
    assert.deepEqual(referrals(bad), []);
  for (const mutate of [
    (d) => (d.sources.national911.url = "tel:911"),
    (d) => (d.sources.planning.url += "?lat=0"),
    (d) => (d.sources.packet.url = "https://tanauancity.gov.ph/"),
    (d) =>
      (d.cards.find((r) => r.id === "waste").summary.en =
        "Collect every Monday"),
    (d) => (d.cards.find((r) => r.id === "waste").note.en = "2024-18"),
    (d) => (d.cards.find((r) => r.id === "emergency").phone = "invented"),
    (d) => (d.cards.find((r) => r.id === "emergency").note.fil = "09120000000"),
    (d) => (d.profiles[0].wasteDays = ["Monday"]),
  ]) {
    const x = structuredClone(c);
    mutate(x);
    assert.throws(() => checkCommunity(x));
  }
});
test("Waste prompt stays local for every profile and emergency link is inspected without dialing", async (t) => {
  const p = await visit(t, 320);
  await p.goto(entry);
  const call = p.locator(".safetyStrip a");
  assert.equal(await call.getAttribute("href"), "tel:911");
  assert.ok((await call.boundingBox()).height >= 44);
  await p.goto(entry + "#/emergency");
  await p.reload();
  const panel = p.locator("dialog[open]");
  await panel.waitFor();
  assert.equal(await panel.locator('a[href^="tel:"]').count(), 1);
  assert.equal(
    await panel.locator('a[href^="tel:"]').getAttribute("href"),
    "tel:911",
  );
  assert.equal(await panel.locator("iframe,input,form").count(), 0);
  const planning = panel.locator(".planning a");
  assert.equal(
    await planning.getAttribute("href"),
    "https://hazardhunter.georisk.gov.ph/map",
  );
  assert.equal(await planning.getAttribute("rel"), "noreferrer");
  assert.match(await panel.innerText(), /cannot dispatch help/);
  assert.match(await panel.innerText(), /Do not use it for live warnings/);
  assert.equal(await p.locator('a[href^="tel:"]:focus').count(), 0);
  await p.goto(entry + "#/waste");
  await p.reload();
  const picker = p.locator(".areaPicker select");
  await picker.waitFor();
  assert.equal(await picker.locator("option").count(), 55);
  for (const b of c.profiles) {
    await picker.selectOption(b.code);
    const text = await p.locator(".wasteHelp [role=status]").innerText();
    assert.ok(text.includes(b.name));
    assert.match(text, /No message is sent/);
    assert.ok(p.url().endsWith("#/waste"));
  }
  await p.goto(entry + "#/barangay/0803748037");
  await p.reload();
  await p.locator(".pickup button").click();
  assert.equal(await picker.inputValue(), "0803748037");
  await p.locator(".toggle3").click();
  assert.match(await panel.innerText(), /Walang ipinapadalang mensahe/);
  await p.goBack();
  await p.locator(".profile").waitFor();
  assert.match(await p.locator(".pickup").innerText(), /Pago/);
  assert.equal(await panel.locator("a[href^='tel:']").count(), 0);
  assert.equal(await p.evaluate(() => localStorage.length), 0);
});

test("municipal and national assistance have separate evidence and safe search scope", async () => {
  for (const q of [
    "Municipal Social Welfare and Development Office",
    "MSWDO",
    "municipal crisis assistance",
    "tulong mula sa munisipyo",
    "DSWD",
    "DSWD AICS",
    "ayuda sa munisipyo",
    "tulong sa DSWD",
  ]) {
    assert.deepEqual(
      referrals(q).map((x) => x.id),
      ["help"],
      q,
    );
  }
  assert.deepEqual(
    referrals("MSWDO PWD ID").map((x) => x.id),
    ["pwd"],
  );
  for (const q of ["MSWDO Batangas", "DSWD Tanauan City"])
    assert.equal(referrals(q).length, 0);
  const copy = structuredClone(c);
  copy.sources.mswdo.url = "https://tanauancity.gov.ph/";
  assert.throws(() => checkCommunity(copy));
  assert.deepEqual(c.cards.find((x) => x.id === "help").refs, [
    "needs",
    "mswdo",
    "aidReview",
  ]);
  const html = await readFile("dist/index.html", "utf8");
  assert.doesNotMatch(
    html,
    /NBOO|Provision of Barangay Data|DILG-2026-1st-Edition|norte.region9.dilg/,
  );
});
