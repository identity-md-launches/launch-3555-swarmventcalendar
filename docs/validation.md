# Validation: swarmvent site, build 2026-12-02

Worker's record for this delivery, written on 2026-12-02. It is not an independent certification.

## 1. Scope and assumptions

- **Delivery:** the owner's finished static site replaces `web/`. It is 33 files totalling 6,202,146 bytes,
  with `index.html` at the root, taken from the pinned source commit and used unchanged (`diff -r` against
  the downloaded tree finds no difference). `dist/` is a byte-identical copy, and the publisher serves `dist/`.
- **What changed from the previous version:** three files. `chain.mjs` has new RPC failover logic,
  `deployment.json` adds `https://gateway.tenderly.co/public/mainnet` and `https://rpc.mevblocker.io/fast`
  to `rpcUrls`, and `index.html` has a CSP that allows those two hosts. The other 30 files are byte-identical,
  and the contract address is unchanged.
- **No build:** there is no build step and no package manifest. The "production build" is
  `sh scripts/export-site.sh`, which copies `web/` to `dist/` and verifies it.
- **Design authority:** the brief forbids changing any file of the site. Design-review findings in
  the owner's files are therefore recorded, not fixed. This repository's own files were updated:
  `README.md`, `DESIGN.md`, `docs/site-files.sha256` and this file.
- **States reviewed:** the live mainnet state on 2026-12-02. Door 01 was delivered with artwork, door 02
  was collecting (0.20 / 0.50 IMD), and later doors were upcoming.
- **Not reviewed:** any wallet-connected state (connect, sign, pay, mint, refund). No wallet or funds were used.

## 2. Coverage (Better Interface, six domains)

The browser checks below ran in Playwright with Chromium on 2026-12-02. Rows marked "previous delivery" rely on checks from 2026-12-01 of files that are byte-identical in this version (all CSS, `app.mjs`, `facade.mjs`, `panels.mjs`, `navigation.mjs`; `index.html` differs only in its CSP line). A Playwright run is not a screen-reader
session, a narrow viewport is not native 200% zoom, and emulation is not a physical device.

| Domain | Status | Evidence |
| --- | --- | --- |
| Accessibility | Checked | **Source:** a skip link (`index.html:35`), one `h1`, `main` and `nav` landmarks, and native buttons for the 24 doors with a roving tabindex and arrow keys (`#door-keys`, `index.html:69`, describes them). Also `:focus-visible` rings (`site.css:40`, `site.css:131`, `panels.css:25`), a `role="status"` network notice (`index.html:87`), and a reduced-motion block (`site.css:274`). **Rendered (previous delivery, same files):** Enter on a door opens the modal dialog with focus inside, and Escape closes it and returns focus to `#door-1`. 0 running animations under `reducedMotion: reduce`. **Rendered (this delivery):** "Check for wallets" with no wallet writes "No wallet found…"; ArrowRight moves focus from door 17 to door 03; the probe's targets check passed. **Not performed:** screen reader, forced colors, native zoom. |
| Layout | Checked | No horizontal overflow at 320, 390 or 1440 on the start page and 9 hash routes. At 390 the title, the whole house, the season stamp, the Door list button and the open door's panel start all fit on the first screen (probe screenshot `test/scratch/taste/shots/390.png`, inspected). At 844×390 and 1024×400 the live countdown does not overlap the Door list button (measured in the previous delivery; the CSS is unchanged). |
| Writing | Checked | Verb-first actions ("Add a word", "Connect wallet", "Check for wallets", "Retry artwork", "Try again"). The counter now says "doors funded" for what it counts. The probe's slogans, repetition, glyphs and copy-budget checks passed. Low: the nav item "Menu" and the button "Door list" are nouns, which is acceptable for navigation. |
| Typography | Checked, findings recorded | Probe: 8 sizes in repeated use at 390 (bar 6), 14 counting one-offs (bar 8). Live data now fills more of the panel (door 02 collecting), so more sizes render than in the previous run. One family, three weights. Monospace prose. Uppercase "Door list". Fonts ship as `.ttf`. See findings 1–4. |
| Colors | Checked | The probe's contrast check passed at all three widths: measured text against its resolved solid background, 4.5:1, or 3:1 for large text. Text over the illustration (door numbers) was not measured. One dark color scheme, set with tokens in `site.css:19-30` and `panels.css:2-9`. |
| UI | Checked | The probe's chrome check passed (no border plus shadow, no nested cards, no gradient text), and so did motion (no `transition: all`). Square corners, inset bevels, and one dialog shadow are applied consistently. The film uses native controls with `preload="none"`. |

## 3. Findings and fixes

All findings are in the owner's files, which the brief says to ship unchanged. None was changed, and
each is left for an owner-approved revision.

| # | Severity | Source | Evidence | Suggested correction |
| --- | --- | --- | --- | --- |
| 1 | Medium | `site.css` and `panels.css`, many literal `font-size` values | Probe type-sizes: 8 sizes in repeated use at 390 (bar 6), 14 counting one-offs (3.5px, 7.5px, 10px, 10.5px, 11px, 11.5px, 12px, 12.5px, 13px, 13.5px, 14px, 15px, 27px, 29.5px); 1440: 4 in use, 8 with one-offs | Collapse onto a scale of six size tokens |
| 2 | Low | `site.css:102` (`.list-key` `text-transform: uppercase`) | Probe casing: "Door list" all caps at 390 (`#phone-list`) and 1440 (`#calendar-list`) | Sentence case |
| 3 | Low | `site.css:19` (`--mono` for all text), `panels.css:152` (`.p-souvenir`) | Probe type-faces: monospace prose ("Your souvenir will carry your word and t…") | Optional proportional face for body prose. This is the owner's deliberate instrument style. |
| 4 | Low | `site.css:1-17` | Fonts served as `.ttf` (`format("truetype")`), about 374 KB for three faces | Ship `.woff2` |
| 5 | Low (probe) | `index.html:36-46` header | Probe eyebrows: brand "IMD" (390) and nav "Calendar" (1440) read as kickers above the `h1`; at 1440 the funded door 02's words ("frolic money") read as a kicker above its number. These are header chrome and door-face text, not labels attached to headings. | None needed; recorded for completeness |
| 6 | Info | `index.html:15`, `index.html:23` | `og:image` is absolute on `https://swarmvent.imd.site/`. It resolves only where this version is served at that host. | The file ships at `dist/assets/swarmvent-share.jpg`; owner may point the tags at the ENS-hosted copy. |

None of these findings is new in this version. The design files are byte-identical to the previous
delivery, so the same items stand, and no new finding comes from the three changed files.

The defect this version addresses was confirmed and is fixed (see section 4). The old `chain.mjs`
sent every read to the endpoint that last succeeded, starting with PublicNode, and gave up when the
whole list failed. PublicNode refuses `eth_getLogs` from the deployment block with HTTP 403 ("Archive
requests require a personal token"), and the only fallback, BlockPI, could also fail, so the page
showed "Ethereum RPC returned HTTP 403". The new `chain.mjs` (`chain.mjs:79-163`) does these things:

- it tags archive refusals and leaves that endpoint out of later history reads;
- it keeps separate preferred endpoints for calls and for logs;
- it splits a log range only on a real size limit, never on a rate limit;
- `deployment.json` adds Tenderly and MEV Blocker as history sources.

## 4. Verification

| Command or check | Result |
| --- | --- |
| Download the pinned commit's tarball from GitHub, then `diff -r web <download>/web` | no difference: 33 files, 6,202,146 bytes |
| `sh scripts/export-site.sh` | exit 0: `OK: 33 files in web/ match docs/site-files.sha256; dist/ is identical; contract 0xa6c835F3791BeA91820267155E1291b752128376 on chain 1` |
| `node --check` on the 10 root `.mjs` modules and `assets/ethers.mjs` | all pass; there is no TypeScript, so no `tsc` |
| `forge inspect src/SwarmventCalendar.sol:SwarmventCalendar abi --json` compared with `web/assets/swarmvent-abi.json` | identical, 121 entries |
| `eth_getCode` for the contract on mainnet, keccak256 with the shipped ethers | `0x3b1379d57523adebd4b711ab066166fefd7b97689b2bfa40ab8bfd04718a058d`, equal to `runtimeCodeHash` in `web/deployment.json` |
| `curl` `eth_getLogs` for the contract, blocks 26531531–26533888 (the calendar's first days), against each of the four public RPCs | PublicNode: HTTP 403 "Archive requests require a personal token". Tenderly, MEV Blocker and BlockPI: HTTP 200 with the contract's logs |
| `node .imd/reads/skills/design-critic/scripts/taste.mjs --out test/scratch/taste` (320, 390, 1440) | 12/16 pass. Passed: render, layout, targets, contrast, tracking, glyphs, slogans, repetition, copy-budget, chrome, motion, share. Flagged: casing, eyebrows, type-sizes, type-faces (findings 1–3 and 5). The 390 screenshot was inspected. The first screen shows the title, the one-line description, the whole house with all 24 doors, the season stamp ("1 of 24 doors funded", "Door 02 · 0.2 IMD · 05h 47m left"), the Door list button, and the start of door 02's "Add a word" panel. |
| Playwright interaction script: `dist/` served under `/ipfs/bafytest/`, at 390×844, 320×640 and 1440×900, against live mainnet | **67 passed, 0 failed** |
| Playwright failover script at 390: Tenderly blocked, then Tenderly and MEV Blocker blocked | Both loads finish with "1 of 24 doors funded". In the first, MEV Blocker answered 7 history reads and BlockPI 2. In the second, BlockPI answered all 13. PublicNode was tried once per session (403) and then skipped |

The interaction script covered these checks at each width:

- the title;
- the live chain read finishes ("1 of 24 doors funded");
- 24 door buttons;
- no "HTTP 403" text on the page, and `#network-notice` stays hidden;
- no horizontal overflow; the heading on the first screen;
- clicking door 05 routes to `#door/5` and shows "Door 05";
- the routes `#list`, `#my-doors`, `#how`, `#menu`, `#wallet`, `#door/1`, `#door/2`, `#door/24` and `#calendar`
  render without overflow;
- no failed local requests;
- no console errors other than the browser's own "Failed to load resource: 403" for PublicNode's refusal,
  which is logged at most once per session.

At 1440 it also checked:

- "How it works" shows the deployed address;
- door 02 shows "0.20 / 0.50 IMD" collecting;
- "Check for wallets" with no wallet shows "No wallet found…";
- ArrowRight moves focus from door 17 to door 03.

External responses seen across the three runs:

- PublicNode: `eth_chainId`, `eth_getBlockByNumber`, `eth_getCode` and `eth_call` all 200; `eth_getLogs` 403 ×3, once per session;
- Tenderly: `eth_getLogs` 200 ×6;
- `imd-ipfs.xyz`: 200 ×3, door 01's delivered artwork.

`api.imd.fun` was not requested in these runs.

## 5. Completion

**Complete for the stated scope.** The folder ships unchanged in `web/` and `dist/`, every file at its path.
It loads over HTTP at a subpath, and it reads the calendar's event history even though PublicNode refuses it.

Remaining limitations:

- no WebKit or Firefox run;
- no screen reader, native zoom or physical device;
- no wallet-connected flow (connect, sign, pay, mint, refund);
- the keyboard dialog focus, reduced-motion and short-landscape checks were not repeated. They come
  from the previous delivery, whose files for those behaviours are byte-identical;
- the site depends on public RPCs that may change their policies. If all three history-capable
  endpoints refuse at once, the page shows its network notice;
- the design-probe typography findings stay in the owner's files, as listed above.
