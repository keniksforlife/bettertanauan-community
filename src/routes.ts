import { localIds } from "./local.ts";
import data from "../data/guide.json" with { type: "json" };
import community from "../data/community.json" with { type: "json" };
import { norm, search } from "./guide.ts";
export const villages = [...community.profiles].sort((a, b) =>
  a.name.localeCompare(b.name, "fil"),
);
export const ids = [
  "birth",
  "register",
  "help",
  "work",
  "water",
  "power",
  "study",
  "business",
  "health",
  "senior",
  "pwd",
  "national",
  "post",
  "voter",
  "water-help",
  "waste",
  "emergency",
];
export const villageHash = (code: string) => "#/barangay/" + code;
const neighborhood = [
  "overview",
  "services",
  "officials",
  "projects",
  "schools",
  "history",
  "sources",
];
export const profileSections = {
  "0803748040": neighborhood,
  "0803748041": neighborhood,
  "0803748044": neighborhood,
  "0803748046": [
    "overview",
    "services",
    "officials",
    "projects",
    "places",
    "history",
    "sources",
  ],
  "local/assumption": [
    "visit",
    "mass",
    "records",
    "history",
    "fiesta",
    "sources",
  ],
};
export function profileParts(id: string) {
  for (const [base, sections] of Object.entries(profileSections)) {
    if (
      id.startsWith(base + "/") &&
      sections.includes(id.slice(base.length + 1))
    )
      return [base, id.slice(base.length + 1)];
  }
  return [id, ""];
}
export function route(id: string) {
  const base = profileParts(id)[0];

  if (!id) return "";
  if (villages.some((b) => b.code === base)) return villageHash(id);
  return "#/" + id;
}
export function readRoute(hash: string) {
  if (!hash || hash === "#main") return "";
  const id = hash.slice(2);
  const subpage = id.replace(/^barangay\//, "");
  if (profileParts(subpage)[1] && hash === route(subpage)) return subpage;
  if (hash.startsWith("#/barangay/"))
    return (
      villages.find((b) => villageHash(b.code) === hash)?.code ?? "missing"
    );
  if (
    hash === "#/" + id &&
    [
      ...ids,
      ...localIds,
      ...data.records.map((r) => r.id),
      "barangays",
      "services",
      "offices",
      ...["identity", "care", "work", "bills"].map((k) => "services/" + k),
      "sources",
      "suggest",
      "history",
    ].includes(id)
  )
    return id;
  return "missing";
}
// Manila has a fixed UTC+08 offset. This is a published calendar,
// never a prediction of today's opening hours or of a local venue.
export function registrationStatus(now: number) {
  const day = new Date(now + 8 * 60 * 60 * 1000).toISOString().slice(0, 10);
  const calendar = community.election;
  if (day < calendar.starts) return "upcoming";
  if (day > calendar.through) return "ended";
  return calendar.excluded.includes(day) ? "excluded" : "published";
}
export function windowStatus(now: number) {
  if (now < Date.parse(community.window.starts)) return "upcoming";
  if (now >= Date.parse(community.window.ends)) return "ended";
  return "scheduled";
}
export function referrals(query: string) {
  const aliases: Record<string, string> = {
    "barangay health worker": "health",
    "barangay health center": "health",
    "health centre": "health",
    "saan ang health center": "health",
    "saan ang rhu": "health",
    doktor: "health",
    "senior id": "senior",
    "senior citizen id": "senior",
    "id ng senior": "senior",
    "id para sa pwd": "pwd",
    "paano kumuha ng pwd id": "pwd",
    "municipal health office": "health",
    philid: "national",
    "kopya ng national id": "national",
    "transfer voter registration": "voter",
    "transfer of voter registration": "voter",
    "voters registration": "voter",
    "register to vote": "voter",
    "magparehistro bilang botante": "voter",
    "saan magpaparehistro bilang botante": "voter",
    "paglipat ng rehistro ng botante": "voter",
    "ilipat ang aking rehistro bilang botante": "voter",
    "comelec tanauan leyte": "voter",
    "no water": "water-help",
    "leaking pipe": "water-help",
    "may tagas": "water-help",
    "may tagas na tubo": "water-help",
    "walang tubig sa amin": "water-help",
    "saan irereport ang tagas": "water-help",
    "trash collection": "waste",
    "when is garbage pickup": "waste",
    "garbage collection schedule": "waste",
    "kailan ang hakot ng basura": "waste",
    "kailan kukunin ang basura": "waste",
    "saan ilalagay ang basura": "waste",
    "saan itatapon ang basura": "waste",
    "koleksyon ng basura": "waste",
    "iskedyul ng pagkuha ng basura": "waste",
    emergency: "emergency",
    emergencies: "emergency",
    emerhensiya: "emergency",
    "emergency help": "emergency",
    "emergency number": "emergency",
    "emergency 911": "emergency",
    "medical emergency": "emergency",
    "saan tatawag sa emerhensiya": "emergency",
    "call 911": "emergency",
    "tumawag sa 911": "emergency",
    "emergency hotline": "emergency",
    "hazard hunter ph": "emergency",
    "hazard map": "emergency",
    hazardhunter: "emergency",
    "water interruption": "water-help",
    "apply for water connection": "water-help",
    "voter s registration": "voter",
    "comelec buntay": "voter",
    "comelec tanauan": "voter",
    "magparehistro sa comelec": "voter",
    "saan ang comelec": "voter",
    "lipat rehistro": "voter",
    "may tagas ang tubo": "water-help",
    "walang tubig": "water-help",
    "mahina ang tubig": "water-help",
    "magpakabit ng tubig": "water-help",
    "paano magpakabit ng tubig": "water-help",
    "report a water leak": "water-help",
    "new water connection": "water-help",
    "prime water": "water-help",
    "post office": "post",
    "tanggapan ng koreo": "post",
    "may brownout": "power",
    "walang kuryente": "power",
    "walang ilaw": "power",
    mswdo: "help",
    "hospital bill": "help",
    "hospital bills": "help",
    "hospital bill assistance": "help",
    "bayarin sa ospital": "help",
    "bayad sa ospital": "help",
    "tulong sa ospital": "help",
    ayuda: "help",
    "tanauan mswdo": "help",
    "municipal social welfare and development office": "help",
    "tulong mula sa munisipyo": "help",
    "ayuda sa munisipyo": "help",
    "municipal crisis assistance": "help",
    "local crisis assistance": "help",
    "tulong sa mswdo": "help",
    "tulong sa dswd": "help",
    "dswd aics": "help",
    "dswd region 8": "help",
    "national crisis assistance": "help",
    "medical assistance": "help",
    "tulong medikal": "help",
    "hanap trabaho": "work",
    "trabaho sa leyte": "work",
    "find a job": "work",
    "business permit": "business",
    "permit sa negosyo": "business",
    "birth registration": "register",
    "rehistro ng bagong silang": "register",
    kolehiya: "study",
    "apply sa evsu": "study",
  };
  if (["tanauan leyte", "tanauan city", "leyte"].includes(norm(query)))
    return [];
  const exact = aliases[norm(query)];
  if (exact) return community.cards.filter((r) => r.id === exact);
  const words = norm(query)
    .split(" ")
    .filter(
      (x) =>
        x &&
        ![
          "sa",
          "ng",
          "na",
          "mga",
          "ang",
          "ko",
          "how",
          "to",
          "a",
          "the",
          "of",
          "for",
        ].includes(x),
    );
  if (!words.length) return [];
  return community.cards.filter((r) => {
    const hay = norm(
      [r.provider, r.keywords, r.topic.en, r.topic.fil].join(" "),
    );
    return words.every((x) => hay.includes(x));
  });
}

// The reviewed inventory is deliberately smaller than the venue list.
// Match a whole school name or a documented alias. Fuzzy substrings
// can conflate I with II, or a different town with Tanauan, Leyte.
function schoolKey(value: string) {
  return norm(value)
    .replace(
      /^(?:brgy|barangay|bgy|school id|deped id|deped|id|paaralan sa|paaralang elementaryang (?:sa|ng)) +/,
      "",
    )
    .replace(/ +tanauan(?: leyte)?$/, "")
    .replace(/\bsta\b/g, "santa")
    .replace(/\bsto\b/g, "santo")
    .replace(/\bpob(?:lacion)?\b/g, "")
    .replace(/\bpicas\b/g, "pikas")
    .replace(/\btanauan (?:2|ii)\b/g, "tanauan ii")
    .replace(/\btanauan 1\b/g, "tanauan i")
    .replace(/\bcs$/, "central")
    .replace(/\b(?:es|elem|elementarya|elementary)$/, "elementary")
    .replace(/ school$/, "")
    .replace(/\belem$/, "elementary")
    .replaceAll(" ", "");
}

export const schoolByCode = new Map(community.schools.map((s) => [s.code, s]));
const schoolAliases = new Map<string, string>();
for (const s of community.schools) {
  const stem = s.name.replace(/ (Elementary )?School$/, "");
  const barrio = villages.find((b) => b.code === s.code)!.name;
  for (const alias of [
    s.id,
    s.name,
    stem,
    stem.replace(/ Central$/, ""),
    barrio,
  ]) {
    const key = schoolKey(alias);
    if (schoolAliases.has(key) && schoolAliases.get(key) !== s.code)
      throw Error("School alias needs disambiguation");
    schoolAliases.set(key, s.code);
  }
}
function schoolMatches(term: string) {
  if (
    [
      "school",
      "schools",
      "paaralan",
      "mga paaralan",
      "elementary",
      "elementary school",
      "deped",
    ].includes(term)
  )
    return villages.filter((b) => schoolByCode.has(b.code));
  const code = schoolAliases.get(schoolKey(term));
  return code ? villages.filter((b) => b.code === code) : [];
}

export function profileSearch(q: string) {
  if (outsideLeyte(q)) return [];
  const officials = norm(q)
    .replace(
      /^(?:kapitan ng|mga opisyal ng|kagawad ng|punong barangay ng) /,
      "",
    )
    .replace(/ (?:officials|captain|kapitan|kagawad)$/, "");
  if (officials !== norm(q))
    return villages.filter(
      (b) => norm(b.name).replace(/ pob$/, "") === officials,
    );
  const place = norm(q).match(
    /^(?:(?:mga opisyal ng|kapitan ng|barangay hall|brgy|barangay|mga proyekto sa|serbisyo sa) )?(buntay|canramos|salvador)(?: officials| kapitan| captain| barangay hall| projects| services| barangay officials| mga proyekto| serbisyo)$/,
  );
  if (place) return villages.filter((b) => norm(b.name) === place[1]);
  if (
    /^(mga opisyal ng|kapitan ng|barangay hall|mga proyekto sa|serbisyo sa) (buntay|canramos|salvador)$/.test(
      norm(q),
    )
  )
    return villages.filter((b) => norm(q).endsWith(norm(b.name)));
  if (/^(?:brgy |barangay )?guingauan$/.test(norm(q)))
    return villages.filter((b) => b.code === "0803748025");
  if (
    /^(?:(?:mga opisyal ng|kapitan ng|barangay hall|brgy|barangay) )?san roque(?: leyte| officials| kapitan| captain| barangay hall| projects| services| barangay officials| mga proyekto| serbisyo)?$/.test(
      norm(q),
    )
  )
    return villages.filter((b) => b.code === "0803748046");

  if (
    !outsideLeyte(q) &&
    /^(?:(?:brgy|barangay|bgy) )?san roque(?: pob| poblacion)?(?: tanauan(?: leyte)?)?$/.test(
      norm(q),
    )
  )
    return villages.filter((b) => b.code === "0803748046");
  const bare = norm(q)
    .replace(/^(barangay|brgy|bgy|brg|psgc) +/, "")
    .replace(/^(sto|sta) /, (_, x) => (x === "sto" ? "santo " : "santa "))
    .replace(/ +tanauan( leyte)?$/, "")
    .replace(/ +poblacion$/, " pob")
    .replaceAll(" ", "");
  const exact = villages.filter(
    (b) => norm(b.name).replaceAll(" ", "") === bare || b.code === bare,
  );
  if (exact.length) return exact;
  const bySchool = schoolMatches(norm(q));
  if (bySchool.length) return bySchool;
  const direct = search(q, data).places;
  const term = norm(q);
  if (direct.length || !term) return direct;
  if (["municipal trial court", "mtc", "korte"].includes(term))
    return villages.filter((b) => b.name === "Buntay");
  if (["evsu tanauan", "evsu tanauan campus", "havana st"].includes(term))
    return villages.filter((b) => b.name === "San Miguel");
  return villages.filter((b) => b.venues.some((v) => norm(v.name) === term));
}

export const outsideLeyte = (term: string) =>
  /\b(batangas|tanauan city|city of tanauan)\b/.test(norm(term));

export function servicesMatching(term: string) {
  if (!term.trim()) return ids;
  if (outsideLeyte(term)) return [];
  const matches = new Set([
    ...referrals(term).map((item) => item.id),
    ...search(term, data).offices.map((item) => item.id),
  ]);
  return ids.filter((id) => matches.has(id));
}
