import { chapels, chapelTitle, findChapels } from "./chapels.ts";
import { norm, type Translate } from "./guide.ts";
export const districtPdf =
  "https://www.deped.gov.ph/wp-content/uploads/Annex-B_Allocation-List_2026-B1-CB-007A-1.pdf#page=";
const regional = "https://region8.deped.gov.ph/";
const nid =
  "https://nid.deped.gov.ph/public-dashboard/region/Region%20VIII/division/Leyte?page=";
export const types = ["all", "primary", "secondary", "private"] as const;
export type Filter = (typeof types)[number];
export const typeName = (kind: Filter, t: Translate) =>
  ({
    all: t("All", "Lahat"),
    primary: t("Elementary & primary", "Elementarya"),
    secondary: t("Public high schools", "Pampublikong high school"),
    private: t("Private", "Pribado"),
  })[kind];
type School = {
  id: number;
  name: string;
  kind: Exclude<Filter, "all">;
  source: string;
  date: string;
  place?: string;
  alias?: string;
  extra?: string;
};
function elementary(id: number, stem: string, page: number): School {
  return {
    id,
    name:
      stem + (/Primary|Central/.test(stem) ? " School" : " Elementary School"),
    kind: "primary",
    source: nid + page,
    date: "NID • 5 Dec 2026 • p. " + page,
  };
}
function high(id: number, name: string, alias?: string): School {
  return {
    id,
    name,
    alias,
    kind: "secondary",
    source: districtPdf + 175,
    date: "FY 2026 • p. 175",
  };
}
export const schools: School[] = [
  ..."Amanluran|Arado|Bislig|Cabuynan|Calsadahay|Canbalisara|Catmon|Cogon|Limbuhan|Picas|San Roque|San Victor|Sto. Nino|Talolora|Tanauan I Central|Tugop|Calogcog|Camire|Guindag-an|Kiling|Maghulod|Malaguicay|Maribi|Mohon|Salvador|San Isidro|Sta. Elena|Tanauan II Central"
    .split("|")
    .map((name, i) => elementary(121918 + i, name, 20)),
  elementary(191515, "Atipolo", 21),
  elementary(191516, "Pasil", 21),
  elementary(191520, "Ada Primary", 21),
  elementary(191521, "Lapay", 21),
  elementary(191522, "Sacme", 21),
  elementary(191523, "Balud Primary", 22),
  elementary(191524, "Binongto-an", 22),
  elementary(191525, "Cabalagnan", 22),
  elementary(191526, "Cahumayhumayan", 22),
  elementary(191527, "Guingauan", 22),
  elementary(191534, "Sta. Cruz Primary", 22),
  high(306180, "Picas National High School"),
  high(303386, "Kiling National High School"),
  {
    ...high(
      303388,
      "Tanauan School of Craftsmanship & Home Industries",
      "LIT Tanauan",
    ),
    place: "Canramos",
    extra:
      "https://www.deped.gov.ph/wp-content/uploads/Annex-B_Allocation-List-2026-EPA-TVL.pdf#page=8",
  },
  {
    ...high(303437, "Tanauan National High School", "San Roque NHS"),
    place: "Canramos",
  },
  high(313305, "Tanauan School of Arts and Trade"),
  {
    id: 306324,
    name: "San Isidro National High School",
    kind: "secondary",
    place: "Brgy. San Isidro",
    source:
      regional +
      "2023/10/04/october-02-2023-rm-1060-s-2023-establishment-of-san-isidro-national-high-school-brgy-san-isidro-tanauan-leyte/",
    date: "RM 1060 • 2023",
    extra:
      "https://www.deped.gov.ph/wp-content/uploads/Annex-B_List-of-Recipient-Schools.pdf#page=72",
  },
  {
    id: 404703,
    name: "Assumption Academy, Inc.",
    kind: "private",
    place: "San Martin × Asuncion Sts., Brgy. Buntay",
    source:
      regional +
      "2023/08/23/august-22-2023-om-532-s-2023-approved-opening-of-classes-of-assumption-academy-inc-corner-san-martin-asuncion-sts-brgy-buntay-tanauan-leyte-leyte-division-on-august-1-2023-for-school/",
    date: "OM 532 • 2023",
  },
  {
    id: 408567,
    name: "Interdenominational Christian School of Tanauan Leyte, Inc.",
    kind: "private",
    place: "Brgy. Sto. Niño",
    source:
      regional +
      "2024/02/20/february-20-2024-gr-01-s-2024-interdenominational-christian-school-of-tanauan-leyte-inc/",
    date: "GR 01 • 2024",
    extra: regional + "wp-content/uploads/2024/07/RM-s2024-833.pdf",
  },
  {
    id: 451510,
    name: "Sto. Niño de Tanauan Leyte School for Basic Education, Inc.",
    kind: "private",
    place: "17 Real Street (2024–25)",
    source: regional + "wp-content/uploads/2024/08/RM-s2024-883-Corrected.pdf",
    date: "RM 883 • 2024",
  },
];
schools.sort((a, b) => a.name.localeCompare(b.name, "fil"));
export const schoolRoute = (s: School) => "local/school/" + s.id;
const titles: Record<string, [string, string]> = {
  local: ["Local Guide", "Gabay sa bayan"],
  "local/simbang-gabi": ["Holiday Masses and Simbang Gabi archive", "Mga Misa sa kapaskuhan at arkibo ng Simbang Gabi"],
  "local/chapels": ["Chapel directory", "Direktoryo ng mga kapilya"],
  "local/parishes": ["Parishes & Mass", "Parokya at Misa"],
  "local/assumption": [
    "Assumption of Our Lady Parish",
    "Assumption of Our Lady Parish",
  ],
  "local/salvador": [
    "Divine Lord and Savior Parish",
    "Divine Lord and Savior Parish",
  ],
  "local/vincent": ["St. Vincent Ferrer Parish", "St. Vincent Ferrer Parish"],
  "local/baptism": ["Baptismal certificate", "Sertipiko ng binyag"],
  "local/festivals": ["Festivals & fiestas", "Mga pagdiriwang at pista"],
  "local/schools": ["Schools", "Mga paaralan"],
  "local/records": [
    "Who to ask about school records",
    "Saan magtatanong tungkol sa rekord ng paaralan",
  ],
};
export const localIds = [
  ...Object.keys(titles),
  ...chapels.map((c) => c.id),
  ...schools.map(schoolRoute),
];
export function localTitle(id: string, t: Translate) {
  const chapel = chapels.find((c) => c.id === id);
  if (chapel) return chapelTitle(chapel, t);
  return titles[id]
    ? t(...titles[id])
    : schools.find((s) => schoolRoute(s) === id)?.name;
}
const key = (s: string) =>
  norm(s)
    .replace(/\bsto\b/g, "santo")
    .replace(/\bsta\b/g, "santa")
    .replace(/\bpikas\b/g, "picas")
    .replace(/\btanauan 2\b/g, "tanauan ii")
    .replace(/\btanauan 1\b/g, "tanauan i")
    .replace(/\bnhs\b/g, "national high school")
    .replace(/\bhs\b|\bhighschool\b/g, "high school")
    .replace(/\bes\b/g, "elementary school")
    .replace(/\bcs\b/g, "central school")
    .replace(/\belem\b/g, "elementary")
    .replace(/\band\b/g, "")
    .replace(/ +/g, " ")
    .trim();
export function matchSchools(q: string, filter: Filter = "all") {
  const term = key(q)
    .replace(/^(?:deped |school )?(?:id )?(?=\d{6}$)/, "")
    .replace(/ tanauan leyte$/, "");
  const words = term.split(" ");
  return schools.filter((s) => {
    if (filter !== "all" && filter !== s.kind) return false;
    if (!q.trim()) return true;
    if (!term) return false;
    if (/^\d+$/.test(term)) return term === String(s.id);
    const names = key([s.name, s.alias, s.place].join(" ")).split(" ");
    return words.every((w) =>
      names.some((name) => (w.length > 2 ? name.startsWith(w) : name === w)),
    );
  });
}
export function schoolCategory(q: string): Filter {
  const term = norm(q);
  if (
    /^(?:public high schools?|high ?schools?|secondary|sekundarya|hayskul)$/.test(
      term,
    )
  )
    return "secondary";
  if (
    /^(?:primary|elementarya|elementary(?: schools?)?|primary schools?)$/.test(
      term,
    )
  )
    return "primary";
  if (/^(?:private(?: schools?)?|pribado|pribadong paaralan)$/.test(term))
    return "private";
  return "all";
}
export function localSearch(q: string) {
  const word = norm(q);
  if (!word || /\b(batangas|tanauan city|city of tanauan)\b/.test(word))
    return [];
  if (
    /\b(christmas mass|christmas eve|christmas day|christmas concert|misa sa pasko|nobena|novena|gozos)\b/.test(
      word,
    )
  )
    return ["local/simbang-gabi"];
  if (
    /\b(simbang gabi|misa de gallo|misa de aguinaldo|simbanggabi|pasko 2026|events)\b/.test(
      word,
    )
  )
    return ["local/simbang-gabi"];
  if (
    [
      "church of tanauan",
      "church of tanauan leyte",
      "simbahan ng tanauan",
      "simbahan sa buntay",
      "aol",
      "aolp",
      "tanauan church",
      "assumption parish",
    ].includes(word)
  )
    return ["local/assumption"];
  if (
    /\b(binyag|baptism|baptismal|binyagan|baptismo|bautismo|bininyagan|baptized|baptised)\b/.test(
      word,
    )
  )
    return ["local/baptism"];
  const entries = findChapels(word);
  if (entries !== null) return entries;
  if (
    /\b(festival|festivals|paskaa|pasaka|fiesta|pista|piyesta|tanauan day|pagdiriwang)\b/.test(
      word,
    )
  )
    return ["local/festivals"];
  if (
    /\b(divine lord|lord and saviou?r|lord saviou?r|salvador parish|parish of salvador)\b/.test(
      word,
    ) ||
    (/\bsalvador\b/.test(word) &&
      /\b(simbahan|parokya|church|parish|mass|misa|chapel|kapilya)\b/.test(
        word,
      ))
  )
    return ["local/salvador"];
  if (/\b(simbahan|parokya|church|parish|mass|misa)\b/.test(word)) {
    if (/\bcanramos\b/.test(word)) return ["local/vincent"];
    if (/\bbuntay\b/.test(word)) return ["local/assumption"];
  }
  if (word === "salvador") return ["local/salvador", "local/school/121942"];
  if (/\b(vincent|vicente|ferrer)\b/.test(word)) return ["local/vincent"];
  if (
    /\bassumption\b/.test(word) &&
    !/\b(academy|school|paaralan|academ\w*)\b/.test(word)
  )
    return word === "assumption"
      ? ["local/assumption", "local/school/404703"]
      : ["local/assumption"];
  if (
    /\b(mass|masses|misa|simbang gabi|church|churches|simbahan|parishes|parish|parokya)\b/.test(
      word,
    )
  )
    return ["local/parishes"];
  if (["local guide", "gabay sa bayan", "local"].includes(word))
    return ["local"];
  if (
    /^(?:cav\b|school records?|school enrollment|enrollment|enrolment|pagpapatala|deped leyte|sdo leyte|school district|rekord sa paaralan|deped district|who to ask|authentication|magpatala)/.test(
      word,
    )
  )
    return ["local/records"];
  if (
    schoolCategory(q) !== "all" ||
    /^(?:schools?|mga paaralan|paaralan|deped)$/.test(word)
  )
    return ["local/schools"];
  if (word.length < 3 || ["tanauan", "tanauan leyte", "leyte"].includes(word))
    return [];
  const rows = matchSchools(q);
  return rows.length > 3 ? ["local/schools"] : rows.map(schoolRoute);
}
