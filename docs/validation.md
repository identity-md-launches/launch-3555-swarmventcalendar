# Validation: swarmvent site, build 2026-12-17

This is the worker's record for this delivery, written on 2026-12-17. It is not an independent certification.

## 1. Scope and assumptions

- **Delivery:** the owner's finished static site replaces `web/`. It has 34 files totalling 6,228,687 bytes,
  with `index.html` at the root. The files come from the pinned source commit and are used unchanged:
  `diff -r` against a fresh fetch of that commit finds no difference. `dist/` is a byte-identical copy,
  and the publisher serves `dist/`.
- **What changed from the previous version:** eight files changed and one was added. All of it is page-load speed
  and one link.
  - `media.mjs` builds the gateway's resized copies (`sized`, `media.mjs:82-89`). Door windows get
    `?img-width=256&img-format=webp`, the door panel gets `?img-width=1024&img-format=webp`
    (`media.mjs:348-349`), and "View full-size artwork" gets the original (`panels.mjs:215-221`, `panels.mjs:700`).
    `artwork-store.mjs` treats a failed resized copy like a failed original, so the original is shown instead.
  - `assets/history.json` (new) is the event history up to block 26,646,553. `app.mjs:364-371` loads it.
    `chain.mjs` checks it: `reviveHistory` (`chain.mjs:917`) validates its shape, and `seedFor` (`chain.mjs:951`)
    compares its block hash with the chain. A count mismatch with the contract drops it and rereads the whole
    history (`chain.mjs:703-717`). Later blocks are read in `logSpan` (5,000) ranges over up to `LOG_LANES` (4) lanes
    (`chain.mjs:288-308`), from the separate `logRpcUrls`, with an 8 s timeout for log reads (`chain.mjs:34-35`, `:123`).
    HTTP 429 and "quota" now count as rate limits, which never split a range (`chain.mjs:94-103`). When every
    endpoint fails, the error lists each one's own answer (`chain.mjs:174-181`).
  - `deployment.json` adds `logRpcUrls`, `logSpan` and `seasonStartBlock`, and `deployment.mjs` validates them. The
    contract address and `runtimeCodeHash` are unchanged.
  - `index.html` changes only its CSP, which adds `https://eth.api.pocket.network`.
  - `panels.mjs:297-298` adds the job link to ordered ("Follow the job on IMD Explorer") and failed ("View job on
    IMD Explorer") doors. `media.mjs:290-300` reads the job from the Intake record of the door's current request,
    and `artwork-store.mjs:35-50` caches it per request.
  - Unchanged: every CSS file, `calendar.mjs`, `facade.mjs`, `navigation.mjs`, `wallets.mjs` and every other asset.
- **No build:** there is no build step and no package manifest. The "production build" is
  `sh scripts/export-site.sh`, which copies `web/` to `dist/` and verifies it.
- **Design authority:** the brief forbids changing any file of the site, so design findings in the owner's
  files are recorded, not fixed. This repository's own files were updated: `README.md`, `DESIGN.md`,
  `docs/site-files.sha256` and this file.
- **States reviewed:** the live mainnet state on 2026-12-17:
  - doors 01–16 delivered with artwork, door 06 a film;
  - door 17 collecting (0.00 / 0.50 IMD);
  - doors 18–24 upcoming.
  No door is ordered or failed today, so the new links for those states were checked with a unit test
  (section 4), not in a browser against live data.
- **Not reviewed:** any wallet-connected state (connect, sign, pay, mint, refund). No wallet or funds were used.

## 2. Coverage (Better Interface, six domains)

The browser checks ran in Playwright 1.66 with Chromium headless shell (build 1248) on 2026-12-17. A Playwright run
is not a screen-reader session, a narrow viewport is not native 200% zoom, and emulation is not a physical
device.

| Domain | Status | Evidence |
| --- | --- | --- |
| Accessibility | Checked | **Source:** a skip link, one `h1`, `main` and `nav` landmarks, and native door buttons with roving tabindex and arrow keys (`#door-keys`, `index.html:69`). **New:** the ordered/failed job link is a named `<a>` that stays `hidden` until it has an `href` (`panels.mjs:297-298`, `panels.mjs:589-600`), so keyboard users never reach a dead link. It opens a new tab with `rel="noopener noreferrer"`. Window thumbnails keep `alt=""` (decorative; each door button has its own `aria-label`). The panel image keeps its descriptive `alt`. **Rendered:** ArrowRight moves focus from door 17 to door 03. The probe's targets check passed (35 controls at 390). **Not performed:** screen reader, forced colors, native zoom. |
| Layout | Checked | No horizontal overflow at 320, 390 or 1440 on the start page, 7 hash routes and all 16 delivered doors' records. At 390 the first screen (probe screenshot `390.png`, inspected) shows the title, the one-line description, the whole house with its 16 picture windows, the season stamp ("16 of 24 doors funded", "Door 17 · 0 IMD · 22h 57m left"), Door list, and door 17's panel down to the "Add a word" heading and the word field. The 256 px thumbnails render at the window size with no layout change, because the CSS sizes the window, not the image. |
| Writing | Checked | The new link labels match the door's state: "Follow the job on IMD Explorer" for work in progress, "View job on IMD Explorer" for a finished or failed job. The probe's slogans, repetition, glyphs and copy-budget checks passed. |
| Typography | Checked, findings recorded | Probe at 390: 8 sizes in repeated use (bar 6), 13 counting one-offs (bar 8). At 1440: 4 sizes in use, 7 with one-offs. Monospace prose and uppercase "Door list" are flagged too. No CSS changed in this version. See findings 1–4. |
| Colors | Checked | The probe's contrast check passed at all three widths for all measured text: 4.5:1, or 3:1 for large text. 32 text boxes over images (door numbers on the illustration and thumbnails) were not measured. |
| UI | Checked | The probe's chrome check passed (no border plus shadow, no nested cards, no gradient text), and so did motion. The new link reuses `.p-text-link` and `.p-record-links` (`panels.css:177-178`). **Performance (the point of this version):** each window image is a 256 px WebP (natural width 256 measured for all 16) instead of a multi-MB PNG, and a normal load made one `eth_getLogs` request instead of a season-long scan. |

## 3. Findings and fixes

All findings are in the owner's files, which the brief says to ship unchanged. None was changed, and each is
left for an owner-approved revision.

| # | Severity | Source | Evidence | Suggested correction |
| --- | --- | --- | --- | --- |
| 1 | Medium | `site.css` and `panels.css`, many literal `font-size` values | Probe type-sizes, 390: 8 sizes in repeated use (bar 6), 13 counting one-offs (7.5px, 10px, 10.5px, 11px, 11.5px, 12px, 12.5px, 13px, 13.5px, 14px, 15px, 27px, 29.5px). 1440: 4 in use, 7 with one-offs | Collapse onto a scale of six size tokens |
| 2 | Low | `site.css:102` (`.list-key` `text-transform: uppercase`) | Probe casing: "Door list" all caps at 390 (`#phone-list`) and 1440 (`#calendar-list`) | Sentence case |
| 3 | Low | `site.css:19` (`--mono` for all text), `.p-souvenir` | Probe type-faces: monospace prose ("Your souvenir will carry your word and t…") | Optional proportional face for body prose; the instrument style is the owner's deliberate choice |
| 4 | Low | `site.css:1-17` | Fonts are served as `.ttf`, about 374 KB for three faces. Now that the pictures are small, the fonts are among the largest files on first load. | Ship `.woff2` |
| 5 | Low (probe) | `panels.mjs:139` (`<dl class="p-facts">` in `detailReadout`) | Probe eyebrows at 390: "Contributed words" sits above the "Add a word" heading. It is a data row separated by a rule, not a label of the heading. The other hits are header chrome ("IMD", nav "Calendar"). | None needed |
| 6 | Low | `index.html:5` (CSP `img-src`/`media-src`) | When `imd-ipfs.xyz` is unreachable, the `api.imd.fun` fallback points artwork at `media.imd-cdn.xyz`, which the CSP refuses, so the door shows "Open artwork" links instead of the inline image | Add `https://media.imd-cdn.xyz` to `img-src` and `media-src` |
| 7 | Info | `index.html:15`, `index.html:23` | `og:image` is an absolute URL on `https://swarmvent.imd.site/` | The file ships at `dist/assets/swarmvent-share.jpg`; the owner may point the tags at the ENS-hosted copy |
| 8 | Info, **new** | `chain.mjs:703-708` (`elfHistory` and `orderHistory` in one `Promise.all`), `chain.mjs:34` | "Four at a time" holds per history read. In a full reread (a snapshot that disagrees), both run side by side, and up to 8 log reads were in flight together (measured). A normal load needs one read and stays at 1. | None needed; the owner may share one lane pool between both reads if public RPCs rate-limit the reread |
| 9 | Info, **new** | `app.mjs:364` | A comment names `scripts/history-snapshot.mjs`, which is not part of the shipped folder. The snapshot can be refreshed only with the owner's tooling. | None for hosting. A stale snapshot only means more blocks to read, never a wrong calendar |

Findings 1–7 stand from earlier deliveries. 8 and 9 are new in this version.

## 4. Verification

| Command or check | Result |
| --- | --- |
| `git fetch --depth 1` of the pinned commit `35d377083294766d808fafbd041cce623741b9b5`, then `diff -r web <fetch>/web` | No difference: 34 files, 6,228,687 bytes. 8 files differ from the previous delivery and 1 is new (section 1). |
| `sh scripts/export-site.sh` | Exit 0: `OK: 34 files in web/ match docs/site-files.sha256; dist/ is identical; contract 0xa6c835F3791BeA91820267155E1291b752128376 on chain 1` |
| `node --check` on the 10 root `.mjs` modules and `assets/ethers.mjs` | All pass. There is no TypeScript, so there is no `tsc`. |
| `grep` for the source repository's URL or owner in `web/`, `dist/`, `README.md`, `DESIGN.md`, `docs/`, `scripts/` | No match |
| `eth_getCode` for the contract on mainnet, keccak256 with the shipped ethers | `0x3b1379d57523adebd4b711ab066166fefd7b97689b2bfa40ab8bfd04718a058d`, equal to `runtimeCodeHash` in `web/deployment.json` |
| `eth_getBlockByNumber(26646553)` on mainnet | Hash `0x1ed59929019246206b72e4921d6cb6f7df58de409f74d80c2798a8a12d224d77`, equal to `head.hash` in `assets/history.json` (50 contributions, 24 door records) |
| ABI | `web/assets/swarmvent-abi.json` is byte-identical to earlier deliveries', which matched `forge inspect` (121 entries). `forge` is not installed on this machine, so the comparison was not repeated. |
| `node .imd/reads/skills/design-critic/scripts/taste.mjs --out test/scratch/taste` (320, 390, 1440) | **12/16 pass.** Passed: render, layout, targets, contrast, tracking, glyphs, slogans, repetition, copy-budget, chrome, motion, share. Flagged: casing, eyebrows, type-sizes, type-faces (findings 1–3 and 5). The 390 screenshot was inspected; its first screen is described under Layout above. |
| Playwright interaction script: `dist/` served under `/ipfs/bafytest/` at 390×844, 320×640 and 1440×900, against live mainnet, then each history RPC unreachable in turn, all log reads failing, and a disagreeing snapshot | **142 passed, 0 failed** |
| Playwright RPC-rule script: injected 429 quota, JSON-RPC rate limit, 2,000-block span limit, and a hanging endpoint | **7 passed, 0 failed** |
| Node unit test of `createArtworkJobResolver` (`dist/media.mjs`) with a mocked Intake record | **6 passed, 0 failed** |

### What the interaction script checked

At each width (390, 320, 1440):

- the title "Swarmvent Calendar"; the live load finishes ("16 of 24 doors funded") in 1.2–1.3 s, with no load error
  and `#network-notice` hidden; the heading is on the first screen; no horizontal overflow;
- the block hash of the snapshot block (26,646,553) is requested from the chain;
- the event history read starts at block 26,646,554, each range is at most 5,000 blocks, at most four log reads are
  in flight, and log reads go only to the four history RPCs (normal loads: one read of about 60–90 blocks);
- all 16 door window images load from `imd-ipfs.xyz/…?img-width=256&img-format=webp`, with natural width 256.

At 390, for each delivered door 01–16:

- the panel image (door 06: the film's poster) is the `?img-width=1024&img-format=webp` copy;
- "View job on IMD Explorer" becomes visible with an `href` of the form `https://explorer.imd.fun/jobs/<uuid>`;
- "View full-size artwork" (door 06: "View full-size film") opens the dialog with the original file (no resize query;
  door 06 plays `artifacts/video.mp4`);
- no overflow.

Also at 390: the routes `#list`, `#my-doors`, `#how`, `#menu`, `#wallet`, `#door/24` and `#calendar` render without
overflow or a load error. At 1440: ArrowRight moves focus from door 17 to door 03, and "How it works" shows the
deployed address. Every local file requested (25 paths) was served with status 200.

Then at 390:

| Run | Result |
| --- | --- |
| `rpc.mevblocker.io` unreachable | Loaded (1.9 s); the history read went to `eth.api.pocket.network`; door 01 job link shown. 7/7 |
| `eth.api.pocket.network` unreachable | Loaded (1.6 s); history from `rpc.mevblocker.io`. 7/7 |
| `ethereum.public.blockpi.network` unreachable | Loaded (1.4 s); history from `rpc.mevblocker.io`. 7/7 |
| `ethereum-rpc.publicnode.com` unreachable | Loaded (1.2 s); current state from `gateway.tenderly.co` (one 429 there, handled), history from `rpc.mevblocker.io`. 7/7 |
| Every `eth_getLogs` refused | Load error: "Every Ethereum RPC failed. rpc.mevblocker.io: Failed to fetch; eth.api.pocket.network: Failed to fetch; ethereum.public.blockpi.network: Failed to fetch; ethereum-rpc.publicnode.com: Failed to fetch" |
| Snapshot made to disagree (one contribution removed) | Loaded in 7.9–9.9 s after rereading the whole history from the deployment block 26,531,275: 52–53 log reads of at most 5,000 blocks over all four history RPCs, up to 8 in flight (finding 8) |

### RPC-rule script

| Injected response | Result |
| --- | --- |
| HTTP 429 `daily request quota exceeded` from every history RPC | The one range was asked once per endpoint (4 requests, same range), never split. The load error named all four endpoints with "HTTP 429: daily request quota exceeded" |
| JSON-RPC error `rate limit exceeded, too many requests` (HTTP 200) from every history RPC | Never split (4 requests, same range) |
| JSON-RPC error `query exceeds max block range 2000` for any range over 2,000 blocks, full reread forced | Ranges started at 5,000 blocks and were split to ≤ 2,000 (223 served ranges); the calendar loaded in 14.3 s |
| `rpc.mevblocker.io` never answers `eth_getLogs` | The read moved to `eth.api.pocket.network` 8.5 s later (the 8 s log timeout, not the 12 s call timeout); the calendar loaded |

The first version of the hang check measured total load time, and it failed twice. In one run the page loaded in
2.5 s with no log read sent to MEV Blocker; the read went straight to Pocket, and the cause was not determined. In the
other, the page took 23 s because the live current-state reads were slow before the log read started. The check was
changed to measure the gap between the hung request and the next endpoint's request. That gap was 8.5–8.6 s in all
three runs where MEV Blocker received the read.

### Ordered and failed doors

No door is ordered or failed on chain today, so these panels could not be rendered against live data. The new
resolver path (`media.mjs:290-300`) was run in Node against a mocked `https://api.imd.fun/intake/1/<tx>`:

| Door | Intake record | Result |
| --- | --- | --- |
| Ordered (`funded`) | Names a job for this request | The job id |
| Failed, ordering tx from `getOrderingTx()` | Names a job for this request | The job id |
| Ordered | Entry without an admitted job | No link |
| Ordered | Entry for another request | No link |
| Ordered, no request id | (not fetched) | No link |
| Collecting | (not fetched) | No link |

The panel markup that shows the link with "Follow the job on IMD Explorer" or "View job on IMD Explorer" is
`panels.mjs:297-298`. It uses the same `showJob` code that the delivered doors' links exercised in the browser.

### Probe and browser setup note

This machine lacked some shared libraries for Playwright's Chromium (`libatk`, `libgbm`, `libasound` and others). They
were taken from Ubuntu packages (`apt-get download`) into a temporary directory used only for the test, outside the
repository. No site file was involved. The browser reached the public RPCs, `api.imd.fun` and `imd-ipfs.xyz` over the network with no test relay.

## 5. Completion

**Complete for the stated scope.** The folder ships unchanged in `web/` and `dist/`, every file at its path. It loads
over HTTP at a subpath. Door windows load 256 px copies, door panels 1024 px copies, and the full-size view the
original. The shipped history is checked against the chain before use, and only later blocks are read.
Delivered doors link their swarm jobs.

Remaining limitations:

- no WebKit or Firefox run;
- no screen reader, native zoom or physical device;
- no wallet-connected flow (connect, sign, pay, mint, refund);
- the ordered and failed door links were unit-tested, not rendered against live data, because no door is in those
  states;
- the ABI comparison with `forge inspect` was not repeated (no `forge` here); the ABI file is unchanged;
- the site depends on public RPCs, `api.imd.fun` and `imd-ipfs.xyz` (including its resizing), whose policies may change;
- the design-probe findings stay in the owner's files, as listed above.
