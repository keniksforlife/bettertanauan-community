# Evidence guide

## Check a claim

- Confirm municipality **0803748000**, Leyte, Eastern Visayas. Preserve leading zeros. Join barangays using the ten-digit PSA PSGC and schools using the DepEd ID. Check the province and municipality again for San Roque, San Isidro, Santo Niño and other shared names. Tanauan City is in Batangas.
- Prefer an issuing office’s dated publication. Give the source title, link, page or clause, publication or effective date and review date. Label a historical record, map or local report as such. If a link disappears, retain a precise bibliographic citation only when the underlying record was checked. Recheck active services independently.
- An allocation, bid, course registration or prior distribution cannot establish availability. Use an issuing employer’s active opening with location and deadline for a vacancy. Do not infer office hours from a directory date, chapel custody from affiliation, or a shelter from a polling list.
- Keep all named barangay roster data and contact columns outside this project. Use the [official directory policy](DIRECTORY.md). A short list does not establish vacancies. Withhold disputed records. Do not include incident details or infer a successor.
- Only use contact channels expressly published by the institution for that purpose. Ask residents to confirm requirements with the receiving office. Avoid collecting documents, medical histories or personal contact information.

## Check the data model

The keys of places, council and census match all 54 barangay codes. Each places row stores the 2024 household count and an empty chair slot. Each council row reserves empty slots for secretary, treasurer and SK chair. These blanks convey no status. In the public edition the officer links take residents directly to DILG. All names and optional data inputs stay outside the default build.

Census people are May 1, 2020 counts. Community profiles hold July 1, 2024 population. Households are a separate measure. The municipal totals are 57,455, 60,212 and 16,021 respectively. The 1961 law records selected sitio-to-barrio conversions. It does not date the formation of every modern barangay.

The evidence ledger covers the fields in `ledger()` in scripts/evidence.mjs. It cannot establish web freshness, rights or facts stored in narrative components. Review the source beside each claim and update the two language versions and offline copy.

```sh
node scripts/evidence.mjs compare data/psa-import.json comparison.draft.json
node scripts/evidence.mjs snapshot
npm run evidence
```

For an update, use a newly normalized, public-only file matching the import schema and a new output filename. Exit 2 means the comparison found differences. Investigate each difference before editing approved data. The snapshot command prints an entry for manual review. Append it to data/verification.json only after checking all changes. Do not rewrite prior entries to suppress a mismatch.

## Check dates and safety

Review scheduling in src/Schedule.jsx and highlights together. The December 2026 tables use day 32 for January 1, 2027. Do not extend the season by copying times into another year. Require the actual issuer, place, activity, date, Philippine time, notice link and publication date when known. Separate devotions, concerts and Masses. Ended notices belong in the archive. Check the study and clinic cutoffs separately. For urgent help keep 911 distinct from municipal and national welfare assistance. Link official hazard tools for preparation only. Never claim a route or facility is safe based on an old map.
