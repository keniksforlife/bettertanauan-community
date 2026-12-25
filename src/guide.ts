import type data from "../data/guide.json";
export type Translate = (en: string, fil: string) => string;
export type RecordRow = (typeof data.records)[number];
export const norm = (s: string) =>
  s
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
export function search(q: string, guide: typeof data) {
  const trimmed = q.trim(),
    terms = norm(q)
      .replace(/\bsto\b/g, "santo")
      .replace(/\bsta\b/g, "santa")
      .split(" ")
      .filter(Boolean),
    words = terms.filter(
      (w) =>
        ![
          "ng",
          "na",
          "sa",
          "ko",
          "ang",
          "mga",
          "para",
          "how",
          "to",
          "a",
          "the",
          "of",
          "for",
          "an",
        ].includes(w),
    );
  const placesOnly = /^(brgy|bgy|barangays?)\b/i.test(trimmed);
  const applies = (s: string, parts = words) => {
    const hay = norm(s);
    return parts.every(
      (w) =>
        hay.includes(w) ||
        (w.length >= 4 && hay.replaceAll(" ", "").includes(w)),
    );
  };
  if (!words.length && trimmed) return { offices: [], places: [] };
  const offices = placesOnly
    ? []
    : guide.records.filter((r) =>
        applies([r.title, r.topic.en, r.topic.fil, r.keywords].join(" ")),
      );
  if (
    words.some((w) =>
      [
        "birth",
        "kapanganakan",
        "sertipiko",
        "certificate",
        "kopya",
        "copy",
      ].includes(w),
    )
  )
    offices.sort((a, b) => Number(b.id === "birth") - Number(a.id === "birth"));
  const placeWords = words.filter(
    (w) => !["barangays", "barangay", "brgy", "bgy", "psgc"].includes(w),
  );
  const places = guide.barangays.filter((b) =>
    applies(b.name + " " + b.code, placeWords),
  );
  return { offices, places };
}
export function download(name: string, obj: unknown) {
  const url = URL.createObjectURL(
    new Blob([JSON.stringify(obj, null, 2)], { type: "application/json" }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}
export function formatDate(iso: string, fil: boolean) {
  return new Intl.DateTimeFormat(fil ? "fil-PH" : "en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(iso + "T00:00:00Z"));
}
