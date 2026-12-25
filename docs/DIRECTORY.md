# Barangay officials and source review

## What residents see

Each barangay page tells residents how to look up Region VIII → Leyte → Tanauan → the named barangay in the [DILG directory](https://dilg.gov.ph/barangay-officials-directory/index). A second link opens the [Region VIII spreadsheet](https://bis.dilg.gov.ph/bops/default/master?psgc=08). Both open only when chosen. The site does not create a barangay-specific URL, call a directory API or fetch a workbook behind the scenes.

The public edition keeps these instructions available offline. Looking up names requires a connection or a visit to the barangay hall. Residents should confirm who may sign a particular document before travelling. The dated municipal officials in the town profile come from the DBM directory and signed municipal minutes. They are separate from the barangay directory.

## Public defaults

Keep the layout of the existing JSON records. Each key is a ten-digit barangay PSGC within Tanauan, Leyte. In data/places.json the value is the 2024 household count and an empty chair field. In data/council.json the three empty positions reserve the secretary, treasurer and SK chair slots. The absence of names implies nothing about who holds office. All 54 keys must remain present.

The build rejects filled public slots. Tests inspect both language views, generated files and browser requests. The isolated example in examples/sample-town uses invented characters and no legal identifiers. Never substitute sample records for real places. Keep names, source workbooks, contact columns and approval documents out of Git, issues, screenshots, browser fixtures, public logs and CI.

## Optional separate review

Use this only after an independent reviewer has checked the source, precise locality, names, role, effective date, intended audience and permission for private processing. Verify conflicting entries separately and omit disputed or incomplete records. A public website or a successful download does not settle redistribution rights. Public release of any named dataset requires another explicit decision. The ledger records a decision. It cannot grant rights or authenticate a reviewer.

1. Keep both input files outside the checkout on an access-controlled device. The normal build, CI and deployment workflow ignore these inputs. Do not pass names or credentials on the command line.
2. Validate the payload against [directory.schema.json](../data/directory.schema.json). The municipality is the string 0803748000. The records object uses a subset of the known 54 PSGC keys. Each record contains only a chair field and a council array. Order the array as secretary, treasurer, SK chair and up to seven listed council members. Use an empty string for an unconfirmed role, omit missing council rows and omit an entirely unconfirmed barangay. No other columns are accepted. Human review is essential because a validator cannot establish identity or jurisdiction.
3. Create an external append-only JSON array matching [directory.ledger.schema.json](../data/directory.ledger.schema.json). Each entry identifies an approved DILG URL, date checked and date reviewed (YYYY-MM-DD), the exact approval value approved-for-private-review, an opaque permissionRef pointing to separately retained evidence and the lowercase SHA-256 of the payload file bytes in payloadSHA256. Use null for the first previousSHA256. Otherwise use SHA-256 of the preceding parsed entry serialized by JavaScript JSON.stringify in its existing key order, UTF-8, without a trailing newline. Do not include contact information or the evidence itself. Preserve earlier ledger entries separately for audit.
4. From a clean checkout, run the following local command with absolute paths. It rejects input paths inside the checkout, an unrecognized key, extra fields, invalid dates, a broken chain or a mismatched file hash.

```sh
npm run directory:review -- "$PRIVATE_PAYLOAD" "$PRIVATE_LEDGER"
```

This explicit command renders approved roles only in **dist-reviewed**. The review date displayed is the date the directory was checked. Each profile still links to DILG. The output contains sensitive material even if it is marked noindex. Do not host, commit, archive in a PR or include it in a public ZIP. Restrict access and dispose of the private review files according to the applicable permission. Use a separate clean checkout for the standard build. Never publish the checkout itself.

5. Run `npm run lint`, `npm test` and `npm run test:print` from that clean checkout. Verify the six public preview files and ten production files contain no roster script or named barangay entries. Inspect the deployment allowlist and compare the resulting ZIP to the approved manifest.
