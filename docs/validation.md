# Validation: swarmvent site, build 2026-12-18

This is the worker's record for this delivery, written on 2026-12-18. It is not an independent certification.

## 1. Scope and assumptions

- **Delivery:** the owner's finished static site replaces `web/`. It has 34 files totalling 6,237,788 bytes,
  with `index.html` at the root. The files come from the pinned source commit and are used unchanged:
  `diff -r` against a fresh fetch of that commit finds no difference. `dist/` is a byte-identical copy,
  and the publisher serves `dist/`.
- **What changed from the previous version:** three files changed and none was added or removed. The change makes
  connecting a wallet fast.
  - `chain.mjs`
    - **Wallet NFTs without event history.** `getAccountNFTs` (`chain.mjs:662`) reads `ownerOf` for every token id
      from 1 to `totalSupply`, batched through Multicall3 at the snapshot's block. The count must equal the wallet's
      `balanceOf`. `totalSupply` is now read on every load, not only when a wallet is connected (`chain.mjs:697`).
    - **Free mints from one shared history.** `takeHistory` (`chain.mjs:416`) holds every `Taken` event. The contract
      fixes how many there are: `totalSupply` minus the contributed words. It reads logs only when the count is short.
      A wallet's free mints are a filter over that history, checked against `hasTaken` for each day
      (`accountMints`, `chain.mjs:754`). Before this version, the page scanned the wallet's `Transfer` and `Taken`
      logs from the deployment block when it connected.
    - **History file version 2** (`HISTORY_VERSION`, `chain.mjs:37`). It adds `takes`.
    - **One page-wide pool of four log reads.** `rpc.slot` (`chain.mjs:191`) caps log reads at `LOG_LANES` (4) across
      the elf, order and free-mint histories together. Before, each history had its own four lanes.
    - **Rate limits and size limits are told apart more strictly** (`chain.mjs:96-98`). "daily", "request limit" and
      "limit reached/exceeded" count as rate limits. A size limit must name what it limits. If even a one-block
      range is refused as "too large" by more than one endpoint, the page reports every endpoint's error instead
      (`chain.mjs:341`).
  - `assets/history.json` is version 2, up to block 26,659,255. It holds 54 contributions, 73 free mints and
    24 door records.
  - `panels.mjs:595` checks an ordered door's job link again every 15 s, up to 40 times. Before, it retried once.
  - Unchanged: every CSS file, `index.html`, `deployment.json`, `app.mjs`, `media.mjs`, `artwork-store.mjs`,
    `calendar.mjs`, `facade.mjs`, `navigation.mjs`, `wallets.mjs`, the ABI, door art and every other asset.
- **No build:** there is no build step and no package manifest. The "production build" is
  `sh scripts/export-site.sh`, which copies `web/` to `dist/` and verifies it.
- **Design authority:** the brief forbids changing any file of the site. Design findings in the owner's files are
  therefore recorded, not fixed. This repository's own files were updated: `README.md`, `DESIGN.md`,
  `docs/site-files.sha256` and this file.
- **States reviewed:** the live mainnet state on 2026-12-18:
  - 17 of 24 doors funded;
  - door 18 collecting (0.30 / 0.50 IMD, three words);
  - doors 19–24 upcoming.
- **Wallet:** connecting was tested with a mock EIP-6963 wallet. It answers only `eth_requestAccounts`,
  `eth_accounts` and `eth_chainId`, for two public addresses that hold calendar NFTs (14 and 33). No transaction was
  signed or sent, and no funds were used.

## 2. Coverage (Better Interface, six domains)

The browser checks ran on 2026-12-18 in Playwright 1.66.1 with Chromium headless shell 161 (build 1260). A Playwright
run is not a screen-reader session. A narrow viewport is not native 200% zoom, and emulation is not a physical device.

| Domain | Status | Evidence |
| --- | --- | --- |
| Accessibility | Checked (markup unchanged) | **Source:** `index.html` and the CSS are unchanged. The page keeps its skip link, one `h1`, `main` and `nav` landmarks, and native door buttons with roving tabindex and arrow keys. The submit button remains a native `<button>`. While a wallet request runs, it is `disabled` (`panels.mjs:456`, `:470`). This version shortens that state after connecting from about half a minute to under a second (measured, section 4). **Rendered:** the probe's targets check passed. **Not performed:** screen reader, forced colors, native zoom. |
| Layout | Checked | No horizontal overflow at 320, 390 or 1440 on the start page. At 390 there was none on 6 hash routes either. At 390 the first screen (probe screenshot `390.png`, inspected) shows the header with Connect, the title, the one-line description and the whole house with its windows. It also shows the season stamp ("17 of 24 doors funded", "Door 18 · 0.3 IMD · 04h 27m left"), Door list, and door 18's panel down to the "Add a word" heading and the word field. |
| Writing | Checked | The only new copy is in error messages: "The RPC returned inconsistent NFT ownership. Retry or change RPC." and "The RPC returned incomplete free mint history. Retry or change RPC." Both say what failed and what to do. The probe's slogans, repetition, glyphs and copy-budget checks passed. |
| Typography | Checked, findings recorded | Probe at 390: 8 sizes in repeated use (bar 6), 14 counting one-offs (bar 8). At 1440: 4 in use, 8 with one-offs. The probe also flags monospace prose and the uppercase "Door list". No CSS changed. The extra one-off compared with the last delivery comes from live content, not from a style change. See findings 1–4. |
| Colors | Checked | The probe's contrast check passed at all three widths for all measured text: 4.5:1, or 3:1 for large text. Text over images (door numbers on the illustration) was not measured. |
| UI | Checked | The probe's chrome and motion checks passed. **Responsiveness, the point of this version:** after Connect, the button read "Approve 0.10 IMD" and was enabled 684 ms later (686 ms in an earlier run). The page sent no `eth_getLogs` in between. A wallet already in today's door showed "Your word is in" 607 ms after Connect. |

## 3. Findings and fixes

All findings are in the owner's files, which the brief says to ship unchanged. None was changed. Each is left for an
owner-approved revision.

| # | Severity | Source | Evidence | Suggested correction |
| --- | --- | --- | --- | --- |
| 1 | Medium | `site.css` and `panels.css`, many literal `font-size` values | Probe type-sizes at 390: 8 sizes in repeated use (bar 6), 14 with one-offs (3.5px, 7.5px, 10px, 10.5px, 11px, 11.5px, 12px, 12.5px, 13px, 13.5px, 14px, 15px, 27px, 29.5px). At 1440: 4 in use, 8 with one-offs | Collapse onto a scale of six size tokens |
| 2 | Low | `site.css:102` (`.list-key` `text-transform: uppercase`) | Probe casing: "Door list" in all caps at 390 (`#phone-list`) and 1440 (`#calendar-list`) | Sentence case |
| 3 | Low | `site.css:19` (`--mono` for all text), `.p-souvenir` | Probe type-faces: monospace prose ("Your souvenir will carry your word and t…") | Optionally a proportional face for body prose. The instrument style is the owner's deliberate choice |
| 4 | Low | `site.css:1-17` | Fonts ship as `.ttf`, about 374 KB for three faces | Ship `.woff2` |
| 5 | Low (probe) | `panels.mjs:139` (`<dl class="p-facts">`), header chrome | Probe eyebrows: "Contributed words" sits above "Add a word", and the words sit above "18" in the window. The other hits are header chrome ("IMD", nav "Calendar"). These are data rows and brand, not labels for headings | None needed |
| 6 | Low | `index.html:5` (CSP `img-src`/`media-src`) | When `imd-ipfs.xyz` is down, the `api.imd.fun` fallback points artwork at `media.imd-cdn.xyz`, which the CSP refuses. The door then shows links instead of the image | Add `https://media.imd-cdn.xyz` to `img-src` and `media-src` |
| 7 | Info | `index.html:15`, `index.html:23` | `og:image` is an absolute URL on `https://swarmvent.imd.site/` | The file ships at `dist/assets/swarmvent-share.jpg`. The owner may point the tags at the ENS-hosted copy |
| 8 | Info, **resolved by the owner** | `chain.mjs:191` | Last delivery: a full reread ran up to 8 log reads at once. Now the cap is one pool of four for the page. Measured inside the page: at most 4 of 106 reads at once (section 4) | — |
| 9 | Info | `app.mjs:364` | A comment names `scripts/history-snapshot.mjs`, which is not in the shipped folder | None for hosting. A stale snapshot only means more blocks to read |
| 10 | Info, **new** | `chain.mjs:662` | Connecting multicalls `ownerOf` for every token (127 at the snapshot, at most 24 × (5 + free mints) over the season). This is one batched read at one block, not event history. It grows with the free mints | None needed at this collection size |

## 4. Verification

| Command or check | Result |
| --- | --- |
| `git fetch --depth 1` of the pinned commit `dfe129ebaeca792dbd45d6f88c4e8b13a2054ae9`, then `diff -r web <fetch>/web` | No difference: 34 files, 6,237,788 bytes. 3 files differ from the previous delivery (section 1) |
| `sh scripts/export-site.sh` | Exit 0: `OK: 34 files in web/ match docs/site-files.sha256; dist/ is identical; contract 0xa6c835F3791BeA91820267155E1291b752128376 on chain 1` |
| `node --check` on the 10 root `.mjs` modules and `assets/ethers.mjs` | All pass. There is no TypeScript, so there is no `tsc` |
| `grep` for the source repository's URL or owner in `web/`, `README.md`, `DESIGN.md`, `docs/`, `scripts/` | No match |
| `eth_getCode` for the contract on mainnet, keccak256 with the shipped ethers | `0x3b1379d57523adebd4b711ab066166fefd7b97689b2bfa40ab8bfd04718a058d`, equal to `runtimeCodeHash` in `web/deployment.json` |
| `eth_getBlockByNumber(26659255)` on mainnet | Hash `0x26eb6361666a28f9415e29ece75f573d8fb2fd914b836df1c8770e9fa6c14a8a` and timestamp equal to `head` in `assets/history.json` |
| `totalSupply()` at block 26,659,255 | 127 = 54 contributions + 73 free mints in `assets/history.json`. The 127 token ids are distinct and cover 1–127 |
| ABI | `web/assets/swarmvent-abi.json` is byte-identical to earlier deliveries', which matched `forge inspect`. `forge` is not installed on this machine, so the comparison was not repeated |
| `node .imd/reads/skills/design-critic/scripts/taste.mjs --out test/scratch/taste` (320, 390, 1440) | **12/16 pass.** Passed: render, layout, targets, contrast, tracking, glyphs, slogans, repetition, copy-budget, chrome, motion, share. Flagged: casing, eyebrows, type-sizes, type-faces (findings 1–3 and 5). The 390 screenshot was inspected; its first screen is described under Layout above |
| Playwright interaction script: `dist/` served under `/ipfs/bafytest/`, live mainnet, a mock EIP-6963 wallet, each history RPC unreachable in turn, injected RPC errors, a disagreeing snapshot | **61 passed, 0 failed** (final run) |

### What the interaction script checked

Log reads were recorded at the network (Playwright routing) and, for concurrency, inside the page. A `fetch` wrapper
counted each `eth_getLogs` from its start until the page's own `json()` resolved or the request was aborted.

**Live, 390×844:**

- the calendar loaded in 1.2 s ("17 of 24 doors funded"), with no load error and the network notice hidden;
- no horizontal overflow, and the heading on the first screen;
- the snapshot block's hash was requested (`eth_getBlockByNumber` on PublicNode);
- the only log read started at block 26,659,256 and went to a history RPC. No range exceeded 5,000 blocks, and no
  free-mint (`Taken`) log was read below the snapshot.

**Connect a wallet holding 14 NFTs on door 18.** The word "scratchword" was typed, then Connect was clicked on the
Wallet page:

- the page returned to door 18 with the button "Approve 0.10 IMD" enabled **684 ms** after the click;
- **0 log reads** were made after the click, none filtered by the wallet;
- the header shows `0xe5…4F2A`;
- "My doors" lists 14 tokens, equal to the chain's `balanceOf`;
- the wallet was asked only for accounts and the chain id.

Then the routes `#list`, `#how`, `#menu`, `#wallet`, `#door/5` and `#calendar` rendered, and "How it works" shows the
deployed address. Every local file requested (28) was served with status 200, and there were no console errors.

**Connect a wallet holding 33 NFTs (16 free mints), already in door 18:** "Your word is in" appeared 607 ms after
Connect. No log read was made, and "My doors" lists 33 tokens, equal to `balanceOf`.

**320×640 and 1440×900:** both loaded in 1.3–1.4 s with no overflow and the heading on the first screen. At most one
log read ran at once.

| Run | Result |
| --- | --- |
| `rpc.mevblocker.io` unreachable | Loaded (1.4 s), history from `eth.api.pocket.network`, door 01 job link shown. 3/3 |
| `eth.api.pocket.network` unreachable | Loaded (1.3 s), history from `rpc.mevblocker.io`, door 01 job link shown. 3/3 |
| `ethereum.public.blockpi.network` unreachable | Loaded (1.3 s), history from `rpc.mevblocker.io`, door 01 job link shown. 3/3 |
| `ethereum-rpc.publicnode.com` unreachable (current state and history) | Loaded (1.4 s), history from `rpc.mevblocker.io`, door 01 job link shown. 3/3 |
| A different quota or rate-limit answer on each history RPC: HTTP 429 `daily request quota exceeded` (MEV Blocker), JSON-RPC `daily request limit exceeded` (Pocket), `rate limit exceeded, too many requests` (BlockPI), `request limit reached` (PublicNode) | 4 reads, all of the same range from 26,659,256, so **never split**. Load error: "Every Ethereum RPC failed. rpc.mevblocker.io: Ethereum RPC returned HTTP 429: daily request quota exceeded; eth.api.pocket.network: daily request limit exceeded; ethereum.public.blockpi.network: rate limit exceeded, too many requests; ethereum-rpc.publicnode.com: request limit reached". 4/4 |
| `block range is too large, max 25 blocks` for any range over 25 blocks | Ranges were split until they fit: 22 reads, 9 served, none over 25 blocks. Loaded in 12.2 s. 3/3 |
| `rpc.mevblocker.io` never answers `eth_getLogs` | The read moved to `eth.api.pocket.network` 8.16 s later. Loaded in 9.3 s. 2/2 |
| Snapshot made to disagree (one free mint removed from `takes`) | The whole history was reread from the deployment block 26,531,275, covering elves, orders and free mints (106 log reads). Loaded in 52.9 s. **At most 4 log reads ran at once inside the page.** 3/3 |

Notes on the measurements:

- **The full reread is slow (53–70 s over three runs).** Its 5,000-block ranges hit the public RPCs' rate limits and
  8 s timeouts. That load is the fallback for a bad snapshot, not the normal path, which needed one log read.
- **Network-level concurrency was higher than in-page concurrency.** Counted at the network, the reread reached 15–16
  reads in flight. Requests that the page had aborted at its 8 s timeout stayed open in Playwright's route handler, so
  they were still counted. Counted in the page, the reread peaked at 4. One earlier in-page count showed 5 because it
  ended each read when a cloned body finished, after the page had already freed its slot. Ending the count on the
  page's own `json()` fixed that.

### Probe and browser setup note

Playwright 1.66.1 was installed in a temporary directory outside the repository, and its Chromium was downloaded to
the user's Playwright cache. This machine lacks some shared libraries and has no fontconfig setup. The test used
Ubuntu-package libraries and DejaVu fonts already unpacked in a temporary directory outside the repository, plus a
scratch `fonts.conf`. No site file was involved. The browser reached the public RPCs, `api.imd.fun` and `imd-ipfs.xyz`
directly, with no relay.

## 5. Completion

**Complete for the stated scope.** The folder ships unchanged in `web/` and `dist/`, every file at its path, and loads
over HTTP at a subpath. Connecting a wallet reads no event history, and the contribution button was ready in under a
second. The version 2 snapshot (to block 26,659,255) matches the chain and the contract. At most four log reads ran at
once, rate limits never split a range, and every history RPC was shown to be replaceable.

Remaining limitations:

- no WebKit or Firefox run;
- no screen reader, native zoom or physical device;
- no transaction was signed or sent (approve, pay, mint, refund, retry). Connecting used a mock EIP-6963 wallet, not a
  real wallet extension or in-app browser;
- no door is ordered or failed on chain today, so the 15 s re-check of the job link (`panels.mjs:595`) was not seen
  against live data;
- the ABI comparison with `forge inspect` was not repeated (no `forge` here). The ABI file is unchanged;
- the site depends on public RPCs, `api.imd.fun` and `imd-ipfs.xyz`, whose policies may change;
- the design-probe findings stay in the owner's files, as listed above.
