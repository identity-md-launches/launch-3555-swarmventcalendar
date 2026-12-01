# Validation: swarmvent site, build 2026-12-01

Worker's record for this delivery, written on 2026-12-01. It is not an independent certification.

## 1. Scope and assumptions

- **Delivery:** the owner's finished static site replaces `web/`. It is 33 files totalling 6,200,375 bytes,
  with `index.html` at the root. Each file was taken from the pinned source commit and is used unchanged.
  `dist/` is a byte-identical copy of it, and the publisher serves `dist/`.
- **No build:** there is no build step and no package manifest. The "production build" is
  `sh scripts/export-site.sh`, which copies `web/` to `dist/` and verifies it.
- **Design authority:** the brief forbids changing any file of the site. Design-review findings in
  the owner's files are therefore recorded, not fixed. This repository's own files were updated:
  `README.md`, `DESIGN.md`, `docs/site-files.sha256` and this file (`docs/validation.md`, also left at `artifacts/validation.md`).
- **States reviewed:** the live mainnet state on 2026-12-01. Door 01 was collecting at 0 IMD, and the
  other doors were upcoming. The `?preview=archive` scenario was used for a delivered film door.
- **Not reviewed:** any wallet-connected state (connect, sign, pay, mint, refund). No wallet or funds were used.

## 2. Coverage (Better Interface, six domains)

The browser checks below ran in Playwright 1.64 with Chromium. A Playwright run is not a screen-reader
session, a narrow viewport is not native 200% zoom, and emulation is not a physical device.

| Domain | Status | Evidence |
| --- | --- | --- |
| Accessibility | Checked | **Source:** a skip link (`index.html:35`), one `h1`, `main` and `nav` landmarks, and native buttons for the 24 doors with a roving tabindex and arrow keys (`#door-keys`, `index.html:69`, describes them). Also `:focus-visible` rings (`site.css:40`, `site.css:131`, `panels.css:25`), a `role="status"` network notice (`index.html:87`), and a reduced-motion block (`site.css:274`). **Rendered:** Enter on a door opens the modal dialog with focus inside, and Escape closes it and returns focus to `#door-1`. "Check for wallets" with no wallet keeps focus and fills the status region. 0 running animations under `reducedMotion: reduce`. The probe's targets check passed. **Not performed:** screen reader, forced colors, native zoom. |
| Layout | Checked | No horizontal overflow at 320, 390 or 1440 on any of the 8 hash routes. At 390 the title, the whole house, the season stamp, the Door list button and the open door's panel start all fit on the first screen (probe screenshot `test/scratch/taste/shots/390.png`, inspected). At 844×390 and 1024×400 the live countdown no longer overlaps the Door list button (measured boxes). |
| Writing | Checked | Verb-first actions ("Add a word", "Connect wallet", "Check for wallets", "Retry artwork", "Try again"). The counter now says "doors funded" for what it counts. The probe's slogans, repetition, glyphs and copy-budget checks passed. Low: the nav item "Menu" and the button "Door list" are nouns, which is acceptable for navigation. |
| Typography | Checked, findings recorded | Probe: 7 sizes in repeated use at 390 (bar 6), 12 counting one-offs (bar 8). One family, three weights. Monospace prose. Uppercase "Door list". Fonts ship as `.ttf`. See findings 1–4. |
| Colors | Checked | The probe's contrast check passed at all three widths: measured text against its resolved solid background, 4.5:1, or 3:1 for large text. Text over the illustration (door numbers) was not measured. One dark color scheme, set with tokens in `site.css:19-30` and `panels.css:2-9`. |
| UI | Checked | The probe's chrome check passed (no border plus shadow, no nested cards, no gradient text), and so did motion (no `transition: all`). Square corners, inset bevels, and one dialog shadow are applied consistently. The film uses native controls with `preload="none"`. |

## 3. Findings and fixes

All findings are in the owner's files, which the brief says to ship unchanged. None was changed, and
each is left for an owner-approved revision.

| # | Severity | Source | Evidence | Suggested correction |
| --- | --- | --- | --- | --- |
| 1 | Medium | `site.css` and `panels.css`, many literal `font-size` values | Probe type-sizes: 7 sizes in repeated use at 390 (bar 6), 12 counting one-offs (10px, 10.5px, 11px, 11.5px, 12px, 12.5px, 13px, 13.5px, 14px, 15px, 27px, 29.5px) | Collapse onto a scale of six size tokens |
| 2 | Low | `site.css:102` (`.list-key` `text-transform: uppercase`) | Probe casing: "Door list" all caps at 390 (`#phone-list`) and 1440 (`#calendar-list`) | Sentence case |
| 3 | Low | `site.css:19` (`--mono` for all text), `panels.css:152` (`.p-souvenir`) | Probe type-faces: monospace prose ("Your souvenir will carry your word and t…") | Optional proportional face for body prose. This is the owner's deliberate instrument style. |
| 4 | Low | `site.css:1-17` | Fonts served as `.ttf` (`format("truetype")`), about 374 KB for three faces | Ship `.woff2` |
| 5 | Low (probe) | `index.html:36-46` header | Probe eyebrows: brand "IMD" (390) and nav "Calendar" (1440) read as kickers above the `h1`. These are header chrome, not labels attached to the heading. | None needed; recorded for completeness |
| 6 | Info | `index.html:15`, `index.html:23` | `og:image` is absolute on `https://swarmvent.imd.site/`. On 2026-12-01 that host returned 200 for `/` and 404 for `/assets/swarmvent-share.jpg`, because the old version was still served there. | Resolves when this version is served at that host. The file ships at `dist/assets/swarmvent-share.jpg`. |

Each of the five issues reported against the previous version was rechecked and is fixed in this one:

- the short-landscape overlap (`calendar-desktop.css:27`, `calendar.css:65`);
- the 320-wide overflow (scrollWidth 320);
- "Check for wallets" focus and message (`panels.mjs:623-631`);
- "Try again" is now a reload `<button>` (`app.mjs:452-453`);
- the "funded" wording (`facade.mjs:94`).

The previous delivery's main defect was that `vendor/` was not served. That cannot recur, because
every file is now in the root or in `assets/`, and the interaction test confirms that every requested
local file was served with status 200.

## 4. Verification

| Command or check | Result |
| --- | --- |
| Compare the Git blob IDs of all 33 files with the source tree at the pinned commit (GitHub trees API) | identical: same 33 paths, same blob IDs, same total size |
| `sh scripts/export-site.sh` | exit 0: `OK: 33 files in web/ match docs/site-files.sha256; dist/ is identical; contract 0xa6c835F3791BeA91820267155E1291b752128376 on chain 1` |
| `node --check` on the 10 root `.mjs` modules and `assets/ethers.mjs` | all pass; there is no TypeScript, so no `tsc` |
| `forge inspect src/SwarmventCalendar.sol:SwarmventCalendar abi --json` compared with `web/assets/swarmvent-abi.json` | identical, 121 entries |
| `eth_getCode` for the contract on mainnet, then `cast keccak` | `0x3b1379d57523adebd4b711ab066166fefd7b97689b2bfa40ab8bfd04718a058d`, equal to `runtimeCodeHash` in `web/deployment.json` |
| `node .imd/reads/skills/design-critic/scripts/taste.mjs --out test/scratch/taste` (320, 390, 1440) | 12/16 pass. Passed: render, layout, targets, contrast, tracking, glyphs, slogans, repetition, copy-budget, chrome, motion, share. Flagged: casing, eyebrows, type-sizes, type-faces (findings 1–3 and 5). |
| Playwright interaction script: `dist/` served under `/ipfs/bafytest/`, at 390×844, 320×640 and 1440×900 | **56 passed, 0 failed** |
| Playwright keyboard, wallet-discovery and reduced-motion script at 1440 and 390 | Focus moves into the dialog and back to `#door-1`. "No wallet found…" status shown. 0 animations. |
| Playwright short-landscape check at 844×390 and 1024×400 | countdown and Door list do not overlap; no horizontal scroll |

The interaction script covered these checks at each width:

- 24 doors render;
- the live chain read finishes ("0 of 24 doors funded");
- title; no overflow; the heading on the first screen;
- clicking a door opens its panel (`#door/5`, "Door 05");
- Door list opens `#list`;
- the routes `#list`, `#my-doors`, `#how`, `#menu`, `#wallet`, `#door/1`, `#door/24` and `#calendar` render;
- no console errors; no failed local requests.

At 1440 it also checked:

- "How it works" shows the deployed address;
- ArrowRight moves focus from door 17 to door 03;
- `?preview=archive#door/6` shows the film element (`assets/sample-film.mp4`, `preload="none"`).

The only external host the page contacted in these runs was `ethereum-rpc.publicnode.com`.

## 5. Completion

**Complete for the stated scope.** The folder ships unchanged in `web/` and `dist/`, every file at its path,
and it loads and works over HTTP at a subpath.

Remaining limitations:

- no WebKit or Firefox run;
- no screen reader, native zoom or physical device;
- no wallet-connected flow (connect, sign, pay, mint, refund);
- `api.imd.fun` and `imd-ipfs.xyz` were not contacted, because no door had delivered artwork on 2026-12-01;
- the design-probe typography findings stay in the owner's files, as listed above.
