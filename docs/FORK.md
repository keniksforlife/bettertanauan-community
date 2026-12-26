# Adapt the guide for another LGU

## Try a fictional town first

Use a fork for contributions. For an independent project, use **Use this template** if the owner has enabled template mode. Otherwise download an approved source release and extract it in an empty directory. Keep attribution and start with a new remote owned by your team. Never copy credentials, deployment history or production settings.

Run `npm run build:sample`, then `python3 -m http.server 4174 --bind 127.0.0.1 --directory dist-sample`. Open <http://127.0.0.1:4174/>. Try “North” and “aklatan” in the corresponding languages. Edit examples/sample-town/town.json and rebuild. This small bilingual demo uses only the fictional file. It demonstrates escaping, search and fallback content. It cannot populate the full Tanauan application automatically.

## Port the full application

1. Keep publishing disabled. Remove the proposed production workflow example, replace CODEOWNERS and set your own review process. Remove the live hostname and project from scripts/live.mjs, tests and documentation. Use noindex in staging.
2. Replace the municipality code, names, barangay join tables, census, schools, sources, services and emergency references with verified local records. Update the schemas, validators, aliases, evidence ledger and fixture expectations. An empty field is safer than a plausible number copied from another town.
3. Review every place-specific component in the README, static fallback and both town pages. Remove unsupported services, schedules and contacts. Replace photos with licensed local assets and update captions, credits, dimensions and the build allowlist. Replace the social artwork, source-backed resident pages and public GitHub correction link, and regenerate the exact production file manifest with review. Redesign the data joins if the new records differ.
4. Search the whole tree and generated output for Tanauan, Leyte, 0803748, original emails, numbers, parish names, domain and school IDs. Investigate every match. Cross-town disclosures or attribution may be legitimate. Do not publish inherited resident instructions.
5. Replace baseline tests with equivalent checks for the new locality, dates and source totals. Ask a second local reviewer to verify accuracy in both languages. Establish your own clean build, approval rules, hosting project and rollback drill. The project’s deployment settings do not travel with the source files.
