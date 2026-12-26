# Contributing

Start with one resident question. A correction can be as small as one expired deadline, a mistranslated instruction or a missing search term.

1. Check the [evidence guide](docs/PLAYBOOK.md). For a public issue, share the route, expected answer and a public reference. Leave out applications, IDs, phone screenshots, personal messages and contact lists.
2. Fork the repository. In your fork, create a topic branch from the latest upstream main. Use a short name such as `fix/school-search`. Keep independent changes in separate pull requests.
3. Edit the source and add a failing example or regression test. Use plain English and natural Filipino. Keep the answer on the page. Distinguish what to bring from what residents should ask an office to confirm. Preserve the emergency route and the independent-guide disclaimer.
4. Run the commands in the [README](README.md). Test deep links, browser Back, keyboard focus, 320-pixel width, both languages and no matches. For a time-sensitive change include checks just before and at expiry in Philippine time. Never call a number, submit a form or send real documents as part of a test.
5. Push only your topic branch to your fork. Open a pull request to main unless a maintainer has announced a batch targeting develop. Complete the template. Include the source URL, issuing body, page or section, dates, locality, uncertainty, rights and test results. Use fictional examples for screenshots.
6. A maintainer reviews the source and the proposed output. Keep discussion respectful and resolve requested changes on the same branch. New commits require fresh review. Passing CI does not authorize a merge. During the sole-maintainer period, Kent explicitly reviews every proposed release, including his own changes, before merging through the protected PR. Independent review is reinstated before another writer is added. Fork builds receive no production credentials and cannot deploy.

Keep the [barangay role slots](docs/DIRECTORY.md) empty. Never attach a roster, screenshots of directory results or a completed review ledger to a pull request.

By contributing original code, prose or examples you agree to the CC0 dedication in LICENSE to the extent you hold those rights. Identify outside material separately and preserve its terms. Contribute facts with sources and your own wording. Never paste a third party’s article, poster or photo without the right to redistribute it. Keep files small and avoid new runtime services or dependencies unless the need and trade-offs are documented.
