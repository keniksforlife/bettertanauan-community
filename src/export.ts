import type data from "../data/guide.json";
export function reviewed(g: typeof data) {
  return {
    psgc: g.psgc,
    jurisdiction: g.jurisdiction,
    checked: g.checked,
    records: g.records.filter(
      (r) => r.status === "published" && r.volunteerReview !== null,
    ),
  };
}
