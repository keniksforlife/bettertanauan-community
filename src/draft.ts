export const key = "bettertanauan:0803748000:local-draft:v2";
export const maxBytes = 12288;
export const makeDraft = (entry: string) => ({
  format: "bettertanauan-draft-v2",
  psgc: "0803748000",
  status: "unreviewed-local-only",
  entry,
  proposal: "",
  source: "",
});
export type Draft = ReturnType<typeof makeDraft>;
const clean = (s: string) =>
  s
    .normalize("NFKC")
    .replace(/[\u200b-\u200f\ufeff]/g, "")
    .trim();
const unsafe = (s: string) =>
  /[<>\u0000-\u0009\u000b-\u001f\u202a-\u202e\u2066-\u2069]|@|(?:\d[ ()+.-]*){7,}|(?:password|token|api[_-]?key|authorization)\s*[:=]|(?:tanauancity\.|tanauan\s+city|batangas|0401031)/i.test(
    clean(s)
      .replace(
        /\b(?:19|20)\d{2}-(?:0[1-9]|1[0-2])-(?:0[1-9]|[12]\d|3[01])\b/g,
        "",
      )
      .replace(/\b0803748\d{3}\b/g, ""),
  );
export function validateDraft(d: Draft, targets: string[]) {
  if (
    d.psgc !== "0803748000" ||
    d.format !== "bettertanauan-draft-v2" ||
    d.status !== "unreviewed-local-only" ||
    !targets.includes(d.entry)
  )
    return "format";
  if (
    clean(d.proposal).length < 10 ||
    d.proposal.length > 600 ||
    !/[a-z]/i.test(clean(d.proposal))
  )
    return "proposal";
  if (
    clean(d.source).length < 6 ||
    d.source.length > 240 ||
    !/[a-z]/i.test(clean(d.source))
  )
    return "source";
  const combined = d.source + " " + d.proposal;
  if (unsafe(combined)) return "unsafe";
  if (/:\/\/|www\./i.test(d.proposal)) return "link";
  if (/:\/\/|www\.|^[a-z]+:/i.test(d.source)) {
    try {
      const link = new URL(d.source);
      if (
        link.protocol !== "https:" ||
        link.username ||
        link.password ||
        link.port ||
        /\s/.test(d.source) ||
        !link.hostname.endsWith(".gov.ph") ||
        (link.hash && !/^#page=\d+$/.test(link.hash)) ||
        (link.search && !/^\?page_id=\d+$/.test(link.search))
      )
        return "link";
    } catch {
      return "link";
    }
  }
  return null;
}
export function parseDraft(raw: string, targets: string[]): Draft {
  if (new TextEncoder().encode(raw).length > maxBytes) throw Error("size");
  const obj = JSON.parse(raw),
    base = makeDraft("new");
  if (
    !obj ||
    typeof obj !== "object" ||
    Array.isArray(obj) ||
    Object.keys(obj).sort().join() !== Object.keys(base).sort().join() ||
    Object.keys(base).some((k) => typeof obj[k] !== "string") ||
    validateDraft(obj, targets)
  )
    throw Error("format");
  return obj;
}
