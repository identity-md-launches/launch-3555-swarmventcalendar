# Swarmvent Calendar

`src/SwarmventCalendar.sol` is an onchain advent calendar and ERC-721 collection named
**Swarmvent Calendar**, symbol **SWARMVENT**. Its 24 doors open on December 1–24, 2026 UTC.
Elves contribute IMD and words; reaching 0.5 IMD orders the door's artwork from the IdentityMD
Intake v2. Doors 6 and 24 request videos with posters; the other doors request images.

This change is the follow-up of an external audit, made before deployment:

1. **`setDoorMedia` also delivers an `ORDERED` door while `canRetry(day)` is true**: as soon as
   the Intake completes its newest request without a usable callback, or 48 hours after that
   request. It remains available on `DELIVERED` and `FAILED` doors, once per door.
2. **Once a door has been ordered, the owner can skip a paid word from later orders** with
   `skipWord(day, slot)`, even while a request is pending or after delivery. At least one paid
   word must remain in the order body. All paid words stay in the NFTs and SVG.

Nothing is deployed by this repository change. The predecessor contract `FiveWords`, its tests
and its ABI remain in the repository untouched; they are not part of the launch.

## Website

The calendar's site is **swarmvent**, the owner's own static app, hosted from this repository.
This version (site build `2026-12-17`) is live on Ethereum mainnet against the deployed SwarmventCalendar
`0xa6c835F3791BeA91820267155E1291b752128376`, which is named in `web/deployment.json`.
The site runs in the visitor's browser:

- reads current state over `ethereum-rpc.publicnode.com`, `gateway.tenderly.co`, `rpc.mevblocker.io` and
  `ethereum.public.blockpi.network`, through Multicall3 (`0xcA11bde05977b3631167028862bE2a173976CA11`) at one block;
- reads event history over `rpc.mevblocker.io`, `eth.api.pocket.network`, `ethereum.public.blockpi.network` and
  `ethereum-rpc.publicnode.com`;
- reads door data from `api.imd.fun` and artwork through the IPFS gateway `imd-ipfs.xyz`;
- has visitors sign with their own wallets (EIP-6963 browser wallets or a wallet's in-app browser).

There is no backend and no key.

**What this version changes.** The page loads faster, and ordered doors get a job link.

1. **Smaller pictures.** Each door window shows a 256-pixel WebP copy of its delivered picture from the IMD
   gateway (`imd-ipfs.xyz/…?img-width=256&img-format=webp`, about 35 KB instead of a 3–4 MB PNG). The door panel
   shows a 1024-pixel copy. "View full-size artwork" opens the original file.
2. **Shipped history.** The calendar's event history up to block 26,646,553 ships in `assets/history.json`.
   Before using it, the page checks its block hash against the chain and its counts against the contract. A snapshot
   that disagrees makes it read the whole history. Otherwise it reads only the later blocks, in 5,000-block
   ranges, four at a time. A log read that hangs moves on to the next endpoint after 8 seconds.
3. **Job link for ordered and failed doors.** An ordered door links the swarm job making its artwork
   ("Follow the job on IMD Explorer"), and a failed door links its job ("View job on IMD Explorer"), as soon as the
   Intake record on `api.imd.fun` names it. A delivered door keeps its "View job on IMD Explorer" link.

Eight files differ from the previous version, and one is new: `app.mjs`, `artwork-store.mjs`, `chain.mjs`,
`deployment.json` (adds `logRpcUrls`, `logSpan` and `seasonStartBlock`; the contract address is unchanged),
`deployment.mjs`, `index.html` (its CSP adds `eth.api.pocket.network`), `media.mjs`, `panels.mjs`, and the new
`assets/history.json`. A log range is still split only on an explicit block-span or result-limit error, never on
a rate limit or quota error. When every endpoint fails, each one's error is reported.

| Path | What it is |
| --- | --- |
| `web/` | The site as delivered by the owner: 34 files totalling 6,228,687 bytes, `index.html` at the root, no build step. Every file is in the root or in `assets/`. ethers.js ships as `assets/ethers.mjs`. |
| `dist/` | The hosted export: a byte-identical copy of `web/`, every file at the same path. All asset URLs are relative (`./…`), so it works at a gateway subpath or an ENS name. Routes are hash routes (`#door/5`, `#list`, `#my-doors`, `#how`, `#menu`, `#wallet`). |
| `docs/site-files.sha256` | sha256 of every file in `web/` |
| `scripts/export-site.sh` | Rebuilds `dist/` from `web/` and verifies it |
| `scripts/verify-site.mjs` | Checks `web/` against the manifest, `dist/` against `web/`, and the contract address |
| `DESIGN.md` | Tokens, typography, layout and components of the site |
| `docs/validation.md` | What was checked for this delivery, with results and limitations |

### Install, preview, rebuild

Nothing needs installing. The site has no npm dependencies, no package manifest and no lockfile; it is
plain ES modules and CSS with ethers.js already in `assets/`. The checks need only Node 18+.

```sh
# preview the hosted export (any static server works; open http://localhost:8080/)
python3 -m http.server 8080 --directory dist     # or: npx serve dist

# rebuild dist/ from web/ and verify it (the "production build" of this site)
sh scripts/export-site.sh

# verify only
node scripts/verify-site.mjs
```

Open the site over HTTP, not as a `file://` page: browsers refuse ES modules loaded from `file://`.
`?preview=eve|collecting|day1|archive` in the URL switches to the site's local preview scenarios.
These use sample data and no wallet, for example `http://localhost:8080/?preview=archive#door/6`.

When the owner ships new site files, replace `web/` with them, then regenerate the manifest with
`(cd web && find . -type f | sed 's|^\./||' | LC_ALL=C sort | xargs sha256sum) > docs/site-files.sha256`, then run
`sh scripts/export-site.sh`. A newer `assets/history.json` comes with the owner's files like any other file.

### Checks run for this delivery

Run on 2026-12-17 against the committed `dist/`. Details are in `docs/validation.md`.

- **Source fidelity:** `diff -r` finds no difference between `web/` and the pinned commit's `web/`
  folder. It has 34 files, none added, changed or left out, totalling 6,228,687 bytes.
- **Export:** `sh scripts/export-site.sh` exits 0 with
  `OK: 34 files in web/ match docs/site-files.sha256; dist/ is identical; contract 0xa6c835F3791BeA91820267155E1291b752128376 on chain 1`.
- **Syntax:** `node --check` passes on all 11 JavaScript modules, `assets/ethers.mjs` included. The site
  has no TypeScript, so there is no `tsc` step.
- **Contract and snapshot:**
  - The keccak256 of the live mainnet runtime code equals `runtimeCodeHash` in `web/deployment.json`
    (`0x3b1379d5…058d`).
  - Block 26,646,553 on mainnet has the hash recorded in `assets/history.json`
    (`0x1ed59929…4d77`). The snapshot holds 50 contributions and 24 door records.
  - `assets/swarmvent-abi.json` is unchanged since earlier deliveries. `forge` is not installed here, so
    the `forge inspect` comparison was not repeated.
- **Interaction test** (Playwright, Chromium, `dist/` served under the subpath `/ipfs/bafytest/`, live mainnet):
  **142 passed, 0 failed** at 390×844, 320×640 and 1440×900. It covered:
  - the live load (about 1.2–1.3 s to "16 of 24 doors funded"), no load error, the network notice hidden, no
    horizontal overflow, and the heading on the first screen;
  - the snapshot block's hash being read from the chain, and the event history read starting at block 26,646,554,
    in ranges of at most 5,000 blocks, at most four at a time, and only on the four history RPCs;
  - all 16 delivered door windows loading the 256 px WebP (natural width 256);
  - **for each delivered door, 01–16:** the panel shows the 1024 px copy, "View full-size artwork" (door 06:
    "View full-size film") opens the original, and "View job on IMD Explorer" links
    `https://explorer.imd.fun/jobs/<uuid>`;
  - 7 hash routes, arrow-key door navigation, and the deployed address on "How it works";
  - every local file requested was served with status 200.
- **Each history RPC unreachable in turn** (MEV Blocker, Pocket, BlockPI, PublicNode): the calendar loaded each
  time, the history read went to another endpoint, and door 01's job link appeared (7 of 7 checks per run).
- **RPC failure rules** (responses injected in the browser): an HTTP 429 "daily request quota exceeded" or a
  JSON-RPC "rate limit exceeded" on every history RPC never split a range. The load error then named all four
  endpoints with their own errors. A 2,000-block limit did split the 5,000-block ranges, and the page loaded.
  A hanging MEV Blocker log read moved on to Pocket after 8.5 s. A snapshot made to disagree with the
  contract's counts made the page reread the whole history from the deployment block, and it loaded. 9 of 9 passed.
- **Ordered and failed door links:** no door is ordered or failed on chain today. The job resolver in
  `dist/media.mjs` was unit-tested against a mocked `api.imd.fun` Intake record. It returned the job id for an
  ordered and for a failed door. It returned nothing while no job was admitted, for another request's record, and
  for a door without a request. 6 of 6 passed.
- **Design probe** (`taste.mjs` at 320/390/1440): 12 of 16 checks pass, including render, layout, targets,
  contrast, motion and share. The four flagged checks are in the owner's files, which the brief keeps
  unchanged, so they are recorded, not fixed:
  - uppercase "Door list";
  - eyebrows: brand and nav chrome, and the "Contributed words" row above "Add a word";
  - more than six type sizes;
  - monospace prose.
- **Not run:**
  - WebKit/Safari and Firefox;
  - screen readers, native 200% zoom and physical devices;
  - anything after connecting a wallet (connect, sign, pay, mint, refund), since no wallet or funds
    were used;
  - the ordered and failed door panels in a browser against live data, since no door is in either state.

### Decisions made for this delivery

- **The folder is used unchanged.** All 34 files ship byte-identical, at their paths, in both `web/`
  and `dist/`. `dist/` is a copy because the publisher serves `dist/`. Git stores identical files
  once, so the copy adds no size.
- **Share tags come from the owner's `index.html`:** `og:title`, `og:image`, Twitter card tags, a
  description and the `assets/door.svg` favicon. `og:image` and `og:url` are absolute URLs on
  `https://swarmvent.imd.site/`. The image file ships in `dist/assets/swarmvent-share.jpg`.
- **The repository the files were taken from is not named** here or in the site. It is only where
  the files came from, and this repository remains the calendar's official one.

### After launch

- **Owner follow-ups:** these are listed in `docs/validation.md`. None of them blocks a task.
  - Design-probe polish in the owner's files: uppercase labels, the number of type sizes, monospace prose,
    and `.ttf` instead of `.woff2` fonts.
  - The CSP does not allow `media.imd-cdn.xyz`. If the IPFS gateway is down, the `api.imd.fun` fallback
    therefore shows artwork as links instead of inline. Adding that host to `img-src`/`media-src` would fix it.
  - A full history reread (a snapshot that disagrees with the chain) runs the contribution and order histories
    side by side. Each runs four ranges at a time, so up to eight log reads can be in flight together.

## Participation and payments

- `today()` returns the active door, 1–24, or zero outside the season.
- `elf(day, word, amount)` accepts one word per wallet per door, only on that door's day. Words
  are 1–20 lowercase ASCII letters, excluding `pepe`, which is already in the prompts.
- Each elf approves and pays 0.1–0.5 IMD. Payment is clipped to the amount missing to 0.5 IMD;
  a payment below 0.1 IMD is allowed only when it is exactly that remainder. Each payment mints
  one NFT. There can be at most five paid words per door.
- The payment reaching `THRESHOLD` orders the work in the same transaction. The Intake's live
  price must be nonzero and at most 0.5 IMD for this first order. The contract approves exactly
  that price, calls `requestWithFailure`, and requires the allowance to be fully consumed and
  the returned request id to be new. If ordering fails, the payment and mint revert too.
- `take(day)` mints one free NFT per wallet while the door is `DELIVERED`, before the door's day
  ends. It shows the same artwork without the elf's word traits. A delivery after the day still
  delivers the existing NFTs, but does not reopen free minting. While a reopened door is not
  `DELIVERED`, `take` is closed.
- `reclaim(day)` refunds exactly the caller's contribution, once, after the day ends if the door
  raised less than 0.5 IMD and was never ordered. The NFT remains. An ordered door never refunds,
  including when its work fails.

`retry(day)` is permissionless. Its caller pays the entire current `retryPrice()` in IMD, even
if the door has a reserve. It is accepted exactly when `canRetry(day)` is true:

| Door | `canRetry` |
| --- | --- |
| `FAILED` (a failure, a bad result URI, or `reopenDoor`) | true at once |
| `ORDERED`, and the Intake reports the newest request as completed | true at once |
| `ORDERED`, and `RETRY_AFTER` (172,800 seconds, 48 hours) has passed since `requestedAt` | true |
| `ORDERED` otherwise, `COLLECTING`, `DELIVERED` | false |

The second row reads Intake v2's public getter
`requests(bytes32 requestId) returns (address payer, address callbackTarget, bytes4 callbackSelector, bool completed)`
for `doorInfo(day).requestId`, declared in the small interface `IIntakeRequests` in the contract's
file. The Intake sets `completed` before its one callback attempt. So an `ORDERED` door whose
newest request is completed will never get an answer: its result callback ran out of gas, or its
failure was completed without failure arguments. Such a door no longer waits for the timeout.
Only the newest request counts; an earlier request's completion does not make the door
retryable. The clock is checked first, so after 48 hours a retry does not depend on the getter.

Retries work after the day and season. They use the unskipped words in their original order and
the current prompt, keep the original `orderedAt`, and update `requestedAt` and `requestId`. A
delivered door cannot be retried unless the owner reopens it.

IMD enters only through `elf` and `retry`; it leaves only as an Intake payment or an eligible
elf's refund. Excluding unsolicited transfers, the balance invariant is:

```text
calendar IMD balance = sum over never-ordered doors of (raised - reclaimed)
                     + sum over ordered doors of (THRESHOLD - first-order price)
```

Reserves cannot be spent or withdrawn. Callbacks, prompt changes, media settings, word skipping
and reopening move no IMD. There are no fees, owner withdrawals, or refunds of an Intake payment.

## Results, failures and retries

Only the immutable Intake may call `onResult` or `onFailure`; another caller gets `NotIntake`.
The contract records every request id in `doorOfRequest` and keeps those mappings after retries.

`onResult(requestId, resultHash, uri)` accepts a valid result for **any known request** of an
`ORDERED` or `FAILED` door. The first valid result to arrive delivers the door, including an
older request's result after a retry, after the newest request's failure, or after `reopenDoor`.
A subsequent result for that door reverts `NotOutstanding`, as does an unknown request, and a
result for a door that `setDoorMedia` delivered.

`doorInfo(day).requestId` is set to the new request by each order and retry, and to the
**request that delivered** when a result delivers the door, as `DoorDelivered` reports it. After
a retry that can be an earlier request than the newest one. Nothing else changes it: not a
failure, an ignored bad URI, `setDoorMedia` or `reopenDoor`. `resultHash` and `uri` describe the
accepted result; `deliveredAt` records the last delivery, including delivery by media. Existing
failure fields remain historical records.

The URI rule is unchanged: **1–128 bytes, each in `0x21`–`0x7e`, excluding `"` and `\`**. This
excludes spaces, control characters, DEL and non-ASCII bytes. It bounds callback storage costs
and keeps metadata valid JSON; it does not check a URL's scheme or whether a resource resolves.

An invalid URI is handled according to the request and the door's state:

| Request and state | Outcome |
| --- | --- |
| Newest request, `ORDERED` | Records `FAILED`, `failureStatus = 2`, and `failureReason = bytes32("bad result uri")` (ASCII, right-padded with zeros). Emits `DoorFailed` and `BatchMetadataUpdate`, returns successfully, and allows an immediate paid retry. |
| Earlier request, `ORDERED` or `FAILED` | Returns successfully without changing the door or emitting calendar events. |
| Any request, already `FAILED` (also after `reopenDoor`) | Returns successfully without overwriting the existing failure. |
| Unknown request or `DELIVERED` door | Reverts `NotOutstanding`. |

`onFailure(requestId, status, reason, agreed, answered, signature)` remains bound to the newest
request of an `ORDERED` door. It records the status and reason and emits `DoorFailed` and a
metadata update. A failure of an earlier request reverts `NotOutstanding` and leaves the door
unchanged. Counts and signature are unused for this work-action callback.

The Intake attempts each request's callback once under a 200,000 gas allowance. Recording a bad
newest URI as failure avoids losing that attempt to a revert. If the attempt is lost anyway (out
of gas, or a failure the Intake completed without arguments), the Intake's `completed` flag makes
the door retryable at once; if the Intake never completes the request, the 48 hour timeout does.
In either case the owner can also finish the door by setting its media. A fresh retry starts
its own timeout and completion check. The owner can skip a word as soon as the first order is
sent. If someone has already paid for a retry, the skip applies to orders sent after that retry.

### Leaving words out of later orders

A word can cause the plane to refuse a request body. The owner can omit it from later orders:

```solidity
skipWord(uint256 day, uint8 slot)             // onlyOwner
skippedWords(uint256 day) returns (uint8)     // bit slot-1 is set for each skipped word
```

- `ORDERED`, `FAILED` and `DELIVERED` doors accept skips, including while the newest request
  is outstanding. A `COLLECTING` door reverts `NotRetryable(day)`, even after its day ends
  unfilled. Invalid days revert `NoSuchDoor`.
- Slots are numbered 1–5 in payment order. An empty slot, an out-of-range slot, an already
  skipped slot or the last unskipped word reverts `BadSlot(uint8 slot)`.
- Each accepted call permanently sets that slot's bit and emits
  `WordSkipped(uint256 indexed day, uint8 slot)`. It neither orders work nor moves IMD.
- `bodyOf(day)` leaves skipped words out, joining the remaining words in payment order with
  single spaces. A retry sends exactly that body using the current prompt. Bodies with no
  skipped words remain byte-for-byte unchanged.
- `doorInfo`, `tokenURI`, `svgOf`, NFT ownership and payment records keep every paid word.
  Skipping does not change an existing request or prevent its late result from delivering the
  door. The skipped bits persist through retries, delivery and reopening.
- `lockPrompts()` does not lock word skipping. No metadata update is needed because the NFT
  metadata stays unchanged.

### Reopening a delivered door

A result can be valid and still hold no artwork, for example a job that completes with no
files. The door would then be final. The owner can undo that once per door:

```solidity
reopenDoor(uint256 day)                       // onlyOwner
reopened(uint256 day) returns (bool)          // whether the door's one reopening is used
```

- Allowed only while the door is `DELIVERED`, only if `setDoorMedia` has not been used for it,
  and only once per door. An invalid day reverts `NoSuchDoor`; a door in any other status
  reverts `NotDelivered`; a door whose media was set, or that was reopened before, reverts the
  existing `NotRetryable` error.
- The door becomes `FAILED` with `failureStatus = 2` and `failureReason = bytes32("reopened")`
  (ASCII, right-padded). The call emits `DoorFailed(day, door.requestId, 2, "reopened")` and a
  `BatchMetadataUpdate` over all of the door's tokens.
- `canRetry(day)` is true at once and anyone may `retry` it with the unskipped words, at the full
  live price. A result of an earlier request that the Intake still owes may deliver it too.
- The door's `uri`, `resultHash` and `deliveredAt` stay until a new result replaces them.
  Metadata shows the closed-door SVG and `failed` meanwhile, and `take` is closed.
- No IMD moves.

## Metadata and media

`tokenURI(tokenId)` returns base64-encoded JSON generated onchain. While a door is not
`DELIVERED`, `image` is an onchain SVG of the numbered door and its words (`svgOf(day)`). By
default, delivery derives media from the result document's URI: replace a trailing `result.json`,
or append `/`, then add `artifacts/print.png` for image doors or `artifacts/poster.png` and
`artifacts/video.mp4` for video doors. Videos use `image` for the poster and `animation_url` for
the video.

The plane may return `https://api.imd.fun/intake-results/<id>` while pinning is pending, a
worker may produce a different filename, or a door's work may fail for good. The owner can set
the media links with:

```solidity
setDoorMedia(uint256 day, string image, string animation)
```

- Only the current owner can call it, for a `DELIVERED` or `FAILED` door, or an `ORDERED` door
  while `canRetry(day)` is true, once per door. A pending owner must accept ownership first.
  An invalid day reverts `NoSuchDoor`; a `COLLECTING` door or an `ORDERED` door that is not
  retryable reverts `NotDelivered`. An earlier request's completion does not qualify a fresh
  retry, including a retry of a failed or reopened door.
- `image` is the full picture URL: the print for an image door, or the poster for doors 6 and 24.
  It must pass the same URI rule as `onResult`.
- `animation` must be empty on image doors. On doors 6 and 24 it must be a nonempty full video
  URL passing that URI rule. Bad media, the wrong animation shape, and a second setting revert
  the existing `BadUri` error. A rejected call does not consume the setting or change the door.
- On a `DELIVERED` door every field returned by `doorInfo` remains unchanged.
- On a `FAILED` or retryable `ORDERED` door the call **also delivers the door**: the status
  becomes `DELIVERED` and `deliveredAt` the block time; `uri`, `resultHash`, `requestId` and the
  failure fields stay as they are. A later result for any request of that door reverts
  `NotOutstanding`, the door can no longer be retried or reopened, and `take` is open if the
  door's day has not ended. No `DoorDelivered` is emitted.
- `tokenURI` uses these URLs directly, without appending filenames; they are stored separately
  from the result URI.
- The call emits `DoorMediaSet(uint256 indexed day, string image, string animation)` and an
  ERC-4906 `BatchMetadataUpdate` covering all of that door's minted tokens, including free NFTs.
  Free NFTs minted afterwards automatically use the set URLs too.
- A door whose media was set cannot be reopened, so set media is final.
- `lockPrompts()` does not lock media. It remains available after the door's day and the
  season. This operation never pays the Intake or moves IMD.

The status attribute distinguishes a door that is still collecting from one whose day ended:

| Stored status in `doorInfo` | Metadata status |
| --- | --- |
| `STATUS_COLLECTING = 0`, before the day ends | `collecting` |
| `STATUS_COLLECTING = 0`, day ended with less than `THRESHOLD` raised | `closed` |
| `STATUS_ORDERED = 1` | `ordered` |
| `STATUS_FAILED = 2` | `failed` |
| `STATUS_DELIVERED = 3` | `delivered` |

`closed` is computed at read time, starting exactly at the end of the door's day. It adds no
stored status or constant and does not alter `doorInfo`, even after refunds. Passing time alone
emits no event; readers must refresh metadata to see this transition.

## Interface, prompts and trust

The constructor remains
`constructor(address intake_, address imd_, bytes32 action_, address owner_)`.
The Intake, IMD and action are immutable, and zero addresses or action are refused. Ownership
uses OpenZeppelin `Ownable2Step`. The owner can:

- edit each of the three prompt kinds with `setPrompt` until `lockPrompts`;
- set each delivered or retryable door's media once with `setDoorMedia`;
- skip paid words from later order bodies with `skipWord` any time after the first order;
- reopen each delivered door once with `reopenDoor`, while its media is not set;
- hand on ownership in two steps (`transferOwnership`, then `acceptOwnership`).

Renouncing ownership makes any unused owner operations unavailable.

Every existing function signature, event, error, constructor argument, the `Door` struct's field
order, the prompts and every constant remain unchanged, including `RETRY_AFTER = 172800`.
`skipWord(uint256,uint8)` uses the existing `skippedWords(uint256)` mask, `BadSlot(uint8)`
error and `WordSkipped(uint256 indexed day,uint8 slot)` event. `bodyOf(day)` returns the
exact request bytes with skipped words omitted; all default prompts remain unchanged. Tests
compare the original expected bytes for all 24 doors at every word count without skips.

The Intake writer is trusted for the unsigned result hash, URI and failures, and the Intake for
its `completed` flag: a flag set without a callback enables a paid retry and the owner's media
setting.
The owner is trusted to choose correct media URLs, which cannot be changed once set, and to
reopen only a door whose result is unusable: reopening hides the delivered artwork until a new
result or the owner's media delivers the door again, and costs whoever retries the live price.
The owner is also trusted to choose which paid words to omit from later orders; those words
remain publicly recorded. URL validation does not guarantee file availability or content. No
result, failure, media setting, word skipping or reopening authorizes a transfer of funds. The
contract is not upgradeable.

## Launch

`launch.json` is the manifest of this repository's launch: kind `evm_contracts`, one contract,
`SwarmventCalendar`, with these constructor arguments in order:

| Argument | Value |
| --- | --- |
| `intake_` | `0xa43e6F75ee006411F79Ac1C84120606C2330DE82` (Intake v2) |
| `imd_` | `0xD34a99Bc0f67aE1bbd63C660e6d0b0dd03E263B7` (IMD) |
| `action_` | `0x6a6f622e6f70656e406a6f622d31000000000000000000000000000000000000` (`job.open@job-1` as UTF-8, right-padded) |
| `owner_` | `$owner`, the launch's owner |

## Build and tests

Dependencies are already vendored as ordinary files under `lib/`; tests use local IMD and
Intake mocks and need no network. `foundry.toml` remains unchanged: solc 0.8.26, Cancun,
optimizer enabled with 200 runs, and `bytecode_hash = "none"`.

```sh
forge build
FOUNDRY_FUZZ_SEED=0x3ea19b91f03389583fabd7e877d5cf4c216bb0d69eea58ec9572d0f580c27eef forge test
```

`test/SwarmventCalendar.t.sol` covers payments, refunds, retries, callback authentication,
arrival ordering, URI boundaries and fuzzing, media permissions and one-time setting, reopening,
metadata and day boundaries, exact body bytes, wallet gas and balance invariants. Its Intake
mock (`SwarmIntake`) takes Intake v2's layout: `requests(bytes32)` returns exactly
`(payer, callbackTarget, callbackSelector, completed)`, the failure selector is in
`failureSelectorOf`, and `completed` is set before the one callback attempt. The tests of this
change cover:

- `setDoorMedia` delivering an `ORDERED` door after a failure with empty arguments, a result
  callback out of gas, or exactly 48 hours without completion; state, events, metadata,
  unchanged balances, one-time setting and rejection of every late result, retry and reopening;
- media refused on `COLLECTING` doors and before the newest request qualifies, including
  immediately after retries of failed and reopened doors; unchanged URI and animation rules;
- `skipWord` permissions on each door status, invalid and empty slots, repeated skips and the
  last word; the event and bitmask, unchanged paid words, metadata and balances, exact filtered
  bodies sent before and after a skip, prompt locking, silent completions, late results and reopening;
- fuzzing across door kinds, word counts and skip order, and a runtime-size check below 24,576
  bytes.

Callback gas tests explicitly cool calendar storage and call through the mock Intake's 200,000
gas cap. They assert usage below that cap with a 128-byte URI for newest and earlier results in
both ordered and failed states, on a reopened door, invalid-URI failure and no-op paths,
rejected results, and failure callbacks, including results after skipping words and after media
delivers an ordered door. The invariant handler also reopens doors, sets media, skips words,
completes requests without an answer and checks `canRetry` against its own copy of the rule. The
predecessor contract's existing tests also remain part of the full suite.
