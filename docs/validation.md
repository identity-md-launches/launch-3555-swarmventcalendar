# Validation: swarmvent site, build 2026-12-07

This is the worker's record for this delivery, written on 2026-12-07. It is not an independent certification.

## 1. Scope and assumptions

- **Delivery:** the owner's finished static site replaces `web/`. It has 33 files totalling 6,206,991 bytes,
  with `index.html` at the root. The files come from the pinned source commit and are used unchanged:
  `diff -r` against a fresh fetch of that commit finds no difference. `dist/` is a byte-identical copy,
  and the publisher serves `dist/`.
- **What changed from the previous version:** seven files, all in the door details.
  - `panels.mjs` and `panels.css` list a door's words as "Contributed words" before an order and as
    "Words used" after one. A delivered door's record gets a "View job on IMD Explorer" link.
  - `media.mjs` (`createArtworkJobResolver`) and `artwork-store.mjs` (`jobFor`) find the job id. They read
    the delivery's result manifest on IPFS first, and the Intake record on `api.imd.fun` otherwise.
  - `chain.mjs` keeps each order's word mask, so "Words used" is exactly what the order sent.
  - `calendar.mjs` gives the preview scenarios the same field, and `app.mjs` wires the resolver in.
  - Unchanged: `index.html` (with its CSP), `deployment.json`, every CSS file except `panels.css`, and
    everything in `assets/`. The contract address and the RPC list are therefore unchanged too.
- **No build:** there is no build step and no package manifest. The "production build" is
  `sh scripts/export-site.sh`, which copies `web/` to `dist/` and verifies it.
- **Design authority:** the brief forbids changing any file of the site, so design findings in the owner's
  files are recorded, not fixed. This repository's own files were updated: `README.md`, `DESIGN.md`,
  `docs/site-files.sha256` and this file.
- **States reviewed:** the live mainnet state on 2026-12-07:
  - doors 01–06 delivered with artwork, door 06 a film;
  - door 07 collecting (0.20 / 0.50 IMD, words "vibecoding, onchain");
  - doors 08–24 upcoming.
- **Not reviewed:** any wallet-connected state (connect, sign, pay, mint, refund). No wallet or funds were used.

## 2. Coverage (Better Interface, six domains)

The browser checks ran in Playwright 1.x with Chromium (headless shell 159) on 2026-12-07. A Playwright run
is not a screen-reader session, a narrow viewport is not native 200% zoom, and emulation is not a physical
device.

| Domain | Status | Evidence |
| --- | --- | --- |
| Accessibility | Checked | **Source:** a skip link (`index.html:35`), one `h1`, `main` and `nav` landmarks, and native door buttons with roving tabindex and arrow keys (`#door-keys`, `index.html:69`). **New:** the word rows are a real `<dl>` with `dt`/`dd` pairs (`panels.mjs:108-118`). The Explorer link is a named `<a>` ("View job on IMD Explorer") that stays `hidden` until it has an `href`, so keyboard users never reach a dead link. It opens a new tab with `rel="noopener noreferrer"`. **Rendered:** ArrowRight moves focus from door 17 to door 03. "Check for wallets" with no wallet writes "No wallet found…". The probe's targets check passed (35 controls at 390). The new link is 44px tall (`.p-text-link`, `panels.css:177`). **Not performed:** screen reader, forced colors, native zoom. The dialog focus and reduced-motion checks were not repeated; they come from earlier deliveries, and the code for them is unchanged. |
| Layout | Checked | No horizontal overflow at 320, 390 or 1440 on the start page, 7 hash routes, the six delivered doors' records and the collecting door. At 390 the first screen (probe screenshot `390.png`, inspected) shows the title, the one-line description, the whole house, the season stamp ("6 of 24 doors funded", "Door 07 · 0.2 IMD · 03h 40m left"), Door list, and door 07's panel down to the "Add a word" heading and the word field. **New:** long word lists wrap in the right-aligned `dd`, and the label keeps its width (`panels.css:223-224`). Door 02's four words ("frolic, money, warrenbuffett, pegasus") rendered without overflow at 320. |
| Writing | Checked | The new labels say what they hold: "Contributed words", "Words used", "View job on IMD Explorer". Upcoming doors say "None yet" rather than leaving the row empty. Actions stay verb-first. The probe's slogans, repetition, glyphs and copy-budget checks passed. |
| Typography | Checked, findings recorded | Probe at 390: 8 sizes in repeated use (bar 6), 14 counting one-offs (bar 8). At 1440: 4 sizes in use, 8 with one-offs. Monospace prose and uppercase "Door list" are flagged too. The new rows reuse the existing `.p-facts` size (.8rem), so they add no new size. See findings 1–4. |
| Colors | Checked | The probe's contrast check passed at all three widths for all measured text: 4.5:1, or 3:1 for large text. 16 text boxes over images (door numbers on the illustration) were not measured. The new rows use the existing `--p-muted` label and `--p-text` value tokens. |
| UI | Checked | The probe's chrome check passed (no border plus shadow, no nested cards, no gradient text), and so did motion (no `transition: all`, nothing left running under reduced motion). The Explorer link reuses `.p-text-link`, and `.p-record-links` only stacks it under the OpenSea link. |

## 3. Findings and fixes

All findings are in the owner's files, which the brief says to ship unchanged. None was changed, and each is
left for an owner-approved revision.

| # | Severity | Source | Evidence | Suggested correction |
| --- | --- | --- | --- | --- |
| 1 | Medium | `site.css` and `panels.css`, many literal `font-size` values | Probe type-sizes, 390: 8 sizes in repeated use (bar 6), 14 counting one-offs (3.5px, 7.5px, 10px, 10.5px, 11px, 11.5px, 12px, 12.5px, 13px, 13.5px, 14px, 15px, 27px, 29.5px). 1440: 4 in use, 8 with one-offs | Collapse onto a scale of six size tokens |
| 2 | Low | `site.css:102` (`.list-key` `text-transform: uppercase`) | Probe casing: "Door list" all caps at 390 (`#phone-list`) and 1440 (`#calendar-list`) | Sentence case |
| 3 | Low | `site.css:19` (`--mono` for all text), `.p-souvenir` | Probe type-faces: monospace prose ("Your souvenir will carry your word and t…"). It also counts Gloock and weight 700, which are the door numerals. | Optional proportional face for body prose; the instrument style is the owner's deliberate choice |
| 4 | Low | `site.css:1-17` | Fonts are served as `.ttf`, about 374 KB for three faces | Ship `.woff2` |
| 5 | Low (probe), **new** | `panels.mjs:139` (`<dl class="p-facts">${wordFacts(door)}</dl>` in `detailReadout`) | Probe eyebrows at 390: "Contributed words" sits above the "Add a word" heading. It is a data row of the readout, separated by a rule, not a label of the heading. The other eyebrow hits are header chrome ("IMD", nav "Calendar") and door-face words ("vibecoding onchain" above "07"), as in earlier deliveries. | None needed. If the owner wants the probe clean, more space or a rule between the readout and the form would separate them visually. |
| 6 | Low, **new** | `index.html:5` (CSP `img-src`/`media-src`) | When `imd-ipfs.xyz` is unreachable, the `api.imd.fun` job result points the artwork at `media.imd-cdn.xyz`, which the CSP refuses ("violates the following Content Security Policy directive"). The door then shows its "Open artwork" links instead of the inline image. The job link and the words still render. The page only falls back to that host when the IPFS gateway fails. | Add `https://media.imd-cdn.xyz` to `img-src` and `media-src` if the owner wants that fallback to show inline |
| 7 | Info | `index.html:15`, `index.html:23` | `og:image` is an absolute URL on `https://swarmvent.imd.site/`, so it resolves only where the site is served at that host | The file ships at `dist/assets/swarmvent-share.jpg`; the owner may point the tags at the ENS-hosted copy |

Findings 1–4 and 7 stand from the previous delivery. 5 and 6 are new in this version.

## 4. Verification

| Command or check | Result |
| --- | --- |
| `git fetch --depth 1` of the pinned commit `94eb20e1d3e68ce818756af1a4783cb8bcc983fb`, then `diff -r web <fetch>/web` | No difference: 33 files, 6,206,991 bytes. 7 files differ from the previous delivery (listed in section 1). |
| `sh scripts/export-site.sh` | Exit 0: `OK: 33 files in web/ match docs/site-files.sha256; dist/ is identical; contract 0xa6c835F3791BeA91820267155E1291b752128376 on chain 1` |
| `node --check` on the 10 root `.mjs` modules and `assets/ethers.mjs` | All pass. There is no TypeScript, so there is no `tsc`. |
| `grep` for the source repository's URL or owner in `web/`, `dist/`, `README.md`, `DESIGN.md`, `docs/`, `scripts/` | No match |
| `eth_getCode` for the contract on mainnet, keccak256 with the shipped ethers | `0x3b1379d57523adebd4b711ab066166fefd7b97689b2bfa40ab8bfd04718a058d`, equal to `runtimeCodeHash` in `web/deployment.json` |
| ABI | `web/assets/swarmvent-abi.json` is byte-identical to the previous delivery's, which was identical to `forge inspect` (121 entries). `forge` is not installed on this machine, so the comparison was not repeated. |
| `node .imd/reads/skills/design-critic/scripts/taste.mjs --out test/scratch/taste` (320, 390, 1440) | **12/16 pass.** Passed: render, layout, targets, contrast, tracking, glyphs, slogans, repetition, copy-budget, chrome, motion, share. Flagged: casing, eyebrows, type-sizes, type-faces (findings 1–3 and 5). The 390 screenshot was inspected; its first screen is described under Layout above. |
| Playwright interaction script: `dist/` served under `/ipfs/bafytest/` at 390×844, 320×640 and 1440×900, against live mainnet | **132 passed, 0 failed** |
| The same script at 390 with each host unreachable in turn: PublicNode, Tenderly, MEV Blocker, BlockPI, then `imd-ipfs.xyz` | **16 passed, 0 failed** in each of the five runs. Every run read the chain ("6 of 24 doors funded") with no load error and the network notice hidden. Each found door 03's Explorer job link. |

### Probe network note

The probe's first run, before a network relay was in place, measured the start-up error page: "The calendar
could not load. Failed to fetch". It scored 16/16 on that error page. The cause was this machine's sandbox,
not the site: headless Chromium did not send the egress proxy's credentials on CORS preflights (HTTP 407). The
proxy credentials were then supplied by a local relay that exists only for the test, and the 12/16 result
above is the live page. No site file was involved.

### What the interaction script checked

At each width:

- the title "Swarmvent Calendar";
- the live chain read finishes ("6 of 24 doors funded", about 3–4 s);
- 24 door buttons, no load error, and `#network-notice` hidden;
- the heading is on the first screen, with no horizontal overflow;
- clicking door 05 routes to `#door/5` and shows "Door 05";
- **for each delivered door, 01–06:** the record lists "Words used". A visible "View job on IMD Explorer" link
  appears with an `href` of the form `https://explorer.imd.fun/jobs/<uuid>`, opens in a new tab with
  `noopener`, and the record has no overflow;
- **door 07 (collecting):** "Contributed words = vibecoding, onchain";
- **door 15 (upcoming):** "Contributed words" reads "None yet";
- the routes `#list`, `#my-doors`, `#how`, `#menu`, `#wallet`, `#door/24` and `#calendar` render without
  overflow or a load error;
- every local file was served with status 200.

At 1440 it also checked:

- "How it works" shows the deployed address;
- "Check for wallets" with no wallet shows "No wallet found…";
- ArrowRight moves focus from door 17 to door 03.

Job ids and words shown on 2026-12-07:

| Door | Words used | Explorer job |
| --- | --- | --- |
| 01 | dudeism, santaclaude, begin, money | `8128468f-61fd-4fab-9d13-4ab2f2c6e7e8` |
| 02 | frolic, money, warrenbuffett, pegasus | `98bda5ee-efc5-4381-8880-fcf96d80eb1b` |
| 03 | cheeseburger, postquantum, downbad | `d2373f71-5787-4679-a8bd-8cf0ac26c486` |
| 04 | party, satoshiera, surfcoderepeat | `c02516e6-1759-4c87-b1e3-d577749738f6` |
| 05 | savingethereum | `a6ea5d6c-5191-449b-b917-b1814a7522af` |
| 06 | bullish, bordercollie | `c86eba5c-1eff-4700-b1f8-08eff03d24f3` |

External responses:

| Run | Responses | Console errors |
| --- | --- | --- |
| Normal (each width) | PublicNode: 200 ×43 and 403 ×1 (its archive refusal of event history, once per session). Tenderly: 200 ×5 (history). `imd-ipfs.xyz`: 200 (artwork and result manifests). `api.imd.fun` was not needed: every job id came from the IPFS manifest. | Only the browser's own "Failed to load resource: 403" for PublicNode's refusal, which the site handles |
| PublicNode unreachable | Tenderly: 200 ×45 and one 429. MEV Blocker: 200 ×3. The page loaded normally, and the rate limit did not stop the load. | Connection refused ×2, 429 ×1 |
| Tenderly unreachable | PublicNode 200 ×43 and 403 ×1. MEV Blocker 200 ×27, BlockPI 200 ×7. | 403 ×1, connection refused ×7 |
| MEV Blocker unreachable | Same as normal: PublicNode and Tenderly served everything | 403 ×1 |
| BlockPI unreachable | Same as normal | 403 ×1 |
| `imd-ipfs.xyz` unreachable | `api.imd.fun`: 200 ×28. The Intake record gave the same job ids, so the Explorer link took its fallback path. | 403 ×1, connection refused to IPFS, and CSP refusals of `media.imd-cdn.xyz` images (finding 6) |

## 5. Completion

**Complete for the stated scope.** The folder ships unchanged in `web/` and `dist/`, every file at its path.
It loads over HTTP at a subpath. Every delivered door lists the words its artwork was made from and links its
swarm job on the IMD Explorer.

Remaining limitations:

- no WebKit or Firefox run;
- no screen reader, native zoom or physical device;
- no wallet-connected flow (connect, sign, pay, mint, refund);
- the "Order words" and "Paid words" variants (owner-set media, skipped words) did not occur on chain, so they
  were not rendered. No door has either state today, and the code path was reviewed in source only
  (`panels.mjs:108-118`);
- the ABI comparison with `forge inspect` was not repeated (no `forge` here); the ABI file is unchanged;
- the site depends on public RPCs, `api.imd.fun` and `imd-ipfs.xyz`, whose policies may change;
- the design-probe findings stay in the owner's files, as listed above.
