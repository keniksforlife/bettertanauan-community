# Search visibility and resident pages

The interactive home remains deliberately lightweight and preserves its existing hash routes. Build-time resident pages expose public, source-backed summaries as normal links, usable without JavaScript. There are two languages for all 54 barangays, 17 service summaries and two directories. The richer interactive guide remains linked; these summaries do not claim to replicate every specialty detail.

- Preview: generated pages are `noindex,nofollow`, with no production canonical. Noindex is not authentication.
- Production: canonical URLs and reciprocal language alternatives point to real static pages; the generated sitemap covers the home, town profile and resident pages. Open Graph text is derived from page titles and descriptions. The shared 1200 × 630 graphic is editable as `town/share.svg` and published as `town/share.png`; regenerate the PNG after changing the artwork.
- Page URLs must remain stable across releases. A renamed barangay or service slug requires an explicit redirect and regression test; do not break previous shared URLs. Interactive routes remain available.
- All content is taken from the validated public datasets. Do not index private directory material, application data, speculative locations or unverified office hours. The generator deliberately omits unverified rosters, and time-sensitive details are reserved for the current interactive guide and official sources.
- Every static page includes a public correction link to the GitHub issue form. Submitting an issue is voluntary, requires GitHub access and is public. Nothing is transmitted automatically. Existing local drafts remain private to the device.
- Before production, verify the sitemap and canonical host in the exact deployment, test old links and real 404s, check mobile accessibility and measure LCP, INP and CLS. The 100 KiB home compression limit remains mandatory.
- After deployment and with owner approval, verify the canonical property in Google Search Console, submit the sitemap, inspect representative URLs in each language, and monitor indexing/crawl errors. Indexability does not guarantee indexing.

Future work: enrich thin barangay profiles only with dated public sources, add page-specific share artwork where useful, community-reviewed Waray aliases, more useful resident task checklists, accessible local maps, and an explicit data freshness review queue. Preserve the independent community guide disclaimer. Forks should configure their own canonical origin, location data and public issue destination before publishing.
