import data from "../data/community.json" with { type: "json" };
import { norm, type Translate } from "./guide.ts";
export const directories = {
  vincent: {
    name: "St. Vincent Ferrer Parish",
    place: "Canramos",
    url: "https://archdioceseofpalo.org/st-vincent-ferrer-parish-canramos-tanauan/",
  },
  salvador: {
    name: "Divine Lord and Savior Parish",
    place: "Salvador",
    url: "https://archdioceseofpalo.org/divine-lord-and-savior-quasi-parish-san-salvador-tanauan/",
  },
};
export type Parish = keyof typeof directories;
export const vicariate =
  "https://archdioceseofpalo.org/wp-content/uploads/2023/03/letter-walk-for-life_parishes.pdf#page=2";
const records: Record<Parish, [string, string][]> = {
  vincent: [
    ["002", "Assumption of Our Lady"],
    ["003", "Sr. San Isidro"],
    ["023", "Cogon Chapel"],
    ["028", "Nuestra Señora de Salvacion"],
    ["035", "Mother of Perpetual Help"],
    ["037", "Sacred Heart of Jesus"],
    ["lay-ahan", "Assumption of Our Lady"],
  ],
  salvador: [
    ["006", "Holy Family"],
    ["007", "St. Jude"],
    ["009", "St. Rose of Lima"],
    ["010", "St. Anthony of Padua"],
    ["016", "Our Mother of Perpetual Help"],
    ["018", "St. Roch"],
    ["021", "St. Isidore the Farmer"],
    ["025", "Our Lady of Salvacion"],
    ["026", "Our Mother of Perpetual Help"],
    ["033", "St. Isidore the Farmer"],
    ["038", "Our Lady of Salvacion"],
    ["052", "St. Isidore the Farmer"],
    ["054", "St. Anthony of Padua"],
  ],
};
export const localChapel = {
  key: "046",
  code: "0803748046",
  place: data.profiles.find((b) => b.code === "0803748046")!.name,
  title: "Sr. San Roque Chapel",
  parish: null,
  localParish: "assumption",
  id: "local/chapel/046",
} as const;
export const chapels = [
  localChapel,
  ...(Object.keys(records) as Parish[]).flatMap((parish) =>
    records[parish].map(([key, title]) => {
      const code = key === "lay-ahan" ? null : "0803748" + key;
      const place = code
        ? data.profiles.find((b) => b.code === code)!.name
        : "Sitio Lay-ahan";
      return { key, code, place, title, parish, id: "local/chapel/" + key };
    }),
  ),
].sort((a, b) => a.place.localeCompare(b.place, "fil"));
export type Chapel = (typeof chapels)[number];
export const chapelTitle = (c: Chapel, t: Translate) =>
  c.key === "023"
    ? t("Cogon Chapel", "Kapilya ng Cogon")
    : c.place + " · " + c.title;
const clean = (q: string) =>
  norm(q)
    .replace(/\b(guingauan)\b/g, "guingawan")
    .replace(/lay ?ahan/g, "layahan")
    .replace(/\b(santo|saint|san|sr)\b/g, "st")
    .replace(
      /\b(kapilya|mga|sa|ng|ni|in|of|the|chapel|chapels|chapel directory|brgy|barangay|tanauan|leyte|sitio|directory)\b/g,
      " ",
    )
    .replace(/ +/g, " ")
    .trim();
export function chapelMatches(q: string, side: string = "") {
  if (/\b(batangas|tanauan city|city of tanauan)\b/.test(norm(q))) return [];
  const terms = clean(q).split(" ");
  return chapels.filter((c) => {
    if (side && (c.parish ?? c.localParish) !== side) return false;
    const words = clean(
      [
        c.title,
        c.place,
        c.code,
        c.parish ? directories[c.parish].place : "Buntay",
        c.parish ? directories[c.parish].name : "Assumption of Our Lady Parish",
      ].join(" "),
    ).split(" ");
    return terms.every((k) => words.some((w) => w.startsWith(k)));
  });
}
export function findChapels(q: string) {
  const term = norm(q);
  if (
    !/\b(kapilya|chapel|chapels|lay ?ahan|sr san roque|sacred heart|perpetual help|st roch|st jude|st anthony|st isidore|st rose of lima|saint jude|saint anthony|saint isidore|holy family|salvacion)\b/.test(
      term,
    )
  )
    return null;
  const list = chapelMatches(term);
  if (!clean(term) || list.length > 4) return ["local/chapels"];
  return list.map((c) => c.id);
}
