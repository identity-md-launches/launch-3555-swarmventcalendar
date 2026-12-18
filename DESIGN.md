# Swarmvent Calendar website: design system

This documents the site as it ships in `web/` (and its byte-identical export `dist/`), site build
`2026-12-18`: 34 files totalling 6,237,788 bytes, all in the root or in `assets/`. The site is the
owner's finished static app, hosted unchanged; nothing here was redesigned. All values below are taken
from the source files named beside them. A later page should reuse these tokens and components rather
than add new ones.

## Overview

A single-page dapp for the 24-door SwarmventCalendar on Ethereum mainnet. The audience is IMD holders who
want to see today's door, add a word and pay 0.1–0.5 IMD, or take a free mint of a delivered artwork.

The visual character is a **lit Advent house inside an instrument cabinet**: a black page, light grey
"metal" plates with bevelled inset edges (the nameplate and panel faces), and dark green "phosphor
screens" for live data. All interface text is one monospace family (IBM Plex Mono, served as `Plex`);
the only serif is Gloock, on the 24 door numbers painted over the house illustration. The illustration
(`assets/advent-house.webp`) is the product: the 24 doors are positioned buttons laid over it.

Composition rules that hold everywhere:

- The house and its doors come first; details open beside it (desktop dialog) or below it (phone panel).
- Data is read from the chain and stated plainly ("0 of 24 doors funded", "Door 01 · 0 IMD · 23h 01m left",
  "Door 01 starts collecting in 00h 31m").
- Hard edges and bevels instead of radii; no gradients behind text; no decorative motion.

## Colors

Tokens are CSS custom properties in hex. Two parallel sets exist; the panel set mirrors the site set so
panels also render inside the `<dialog>`.

| Role | Site token (`web/site.css:19-30`) | Panel token (`web/panels.css:2-9`) | Value |
| --- | --- | --- | --- |
| Page background | `html, body` (`site.css:34-35`) | | `#000` |
| Primary text on black | `--white` | | `#f9f9f7` |
| Metal plate surface | `--metal` | `--p-paper` | `#d6d6d2` |
| Steel (panel frame, buttons on metal) | `--steel` | `--p-metal` | `#b8b8b3` |
| Ink on metal | `--ink` | `--p-ink` | `#141414` |
| Bevel shadow edge | `--rail` | | `#636560` |
| Screen (dark data surface) | `--screen` | `--p-glass` | `#080d0a` |
| Phosphor (headings, live values, links on screen) | `--phosphor` | `--p-green` | `#b0edba` |
| Muted text on screen | `--quiet` | `--p-muted` | `#adc3b0` / `#afc4b1` |
| Rules and progress track on screen | `--trace` | `--p-rule` | `#34573b` |
| Body text on screen | | `--p-text` | `#e5e9df` |
| Status light, "upcoming" dot | `--amber` | | `#efc16c` |

Literal values used for single roles:

- **Primary action fill** `#9ce4a7` with text `#0a1a0e`, hover `#c0efc8` (`.p-command`, `panels.css:156-161`).
- **Secondary action** border `#77bd82`, text `#c5f2cb`, fill `#0b190f`, hover `#17321d` (`.terminal-key`, `site.css:197-202`).
- **Date stamp on metal** `#712c26` (cranberry, `site.css:97`).
- **Error text** `#ffb7a0`; **success feedback** `#b9eebc` (`panels.css:168-169`).
- **Focus ring** `#f2c574` site-wide (`site.css:40`), `#ffe197` on doors (`site.css:131`), `#f5cc7d` in panels (`panels.css:25`), ink on the light dialog face (`panels.css:278`).
- **Dialog backdrop** `rgb(0 0 0 / 64%)` (`panels.css:266`).

`color-scheme: dark` is set on `:root`. There is no light theme.

Measured on 2026-12-18: the taste probe found all measured text at 4.5:1 or better (3:1 for large text) at 320, 390 and
1440 wide (see `docs/validation.md`). Pairs over the illustration itself were not measured.

## Typography

Families (`web/site.css:1-19`), all served locally from `web/assets/`:

| Family | File | Weights | Used for |
| --- | --- | --- | --- |
| `Plex` (IBM Plex Mono) | `plex-regular.ttf`, `plex-semibold.ttf` | 400; 600–800 maps to semibold | Everything: headings, body, controls, numbers. Token `--mono: Plex, "Courier New", monospace` |
| `Gloock` | `gloock.ttf` | 400 | Door numbers on the house only (`.door-number`, `site.css:128`) |

Licenses: `assets/plex-license.txt`, `assets/gloock-license.txt`. The faces are `.ttf` (`format("truetype")`,
`site.css:1-17`), not `.woff2`. `font-display: swap`; Plex regular and
Gloock are preloaded in `index.html`. Chromium reported `Plex 400` and `Plex 600 800` loaded on the
rendered page.

Roles and sizes as implemented:

| Role | Selector | Size / line height / tracking |
| --- | --- | --- |
| Page title | `.introduction h1` (`site.css:91-92`) | `clamp(31px, 3.05vw, 43px)` / 1.09 / −.037em; phones `clamp(21px, 7.58vw, 34px)`, in `calendar.css` `clamp(25px, 7.5vw, 36px)` |
| Panel title (on metal face) | `.p-face h1` (`panels.css:52-58`) | `clamp(1.85rem, 4vw, 2.4rem)` / 1.15 / −.036em; in the dialog `clamp(25px, 2.3vw, 35px)` |
| Section heading on screen | `.p-prose h2` (`panels.css:179`), `.p-outcome h2` / `.p-contribution h2` (`panels.css:128-131`) | 1.15rem; 1.7rem / 1.25 / −.035em, weight 600 |
| Body on screen | `.p-outcome p`, `.p-prose p` | inherits ~1rem, line height ~1.5 |
| Small data and labels | `.p-statusrow time`, `.p-timing`, `.p-list-place`, `.p-facts div` (`panels.css:222`) | .72–.8rem |
| Navigation and stamps | `.site-header` (`site.css:50`), `.season-stamp b`, `.list-key` | .64–.82rem, uppercase, +.03 to +.065em |
| Door numbers | `.door-number` | `max(9.6px, 3.37cqw)`, scales with the house's container width |
| Amounts | `.p-amount`, `.p-raised strong` | 1.36rem / .89rem, weight 600 |

Hierarchy comes from size and the 600 weight; display sizes run with negative tracking, small caps-like
labels (nav, stamps, buttons) with positive tracking and `text-transform: uppercase`. Times use
`font-variant-numeric: tabular-nums` (`panels.css:125`, `panels.css:219`). Long values (addresses, amounts, words) use
`overflow-wrap: anywhere`.

## Page metadata

`index.html` carries the title "Swarmvent Calendar", a description, `theme-color: #000000`, the
`assets/door.svg` favicon, Open Graph and Twitter card tags. `og:image` is `assets/swarmvent-share.jpg`
(1200×630), referenced by its absolute URL on `https://swarmvent.imd.site/` (`index.html:15`, `index.html:23`).
A Content-Security-Policy meta tag (`index.html:5`) allows connections only to the page itself, the five RPC hosts
(`ethereum-rpc.publicnode.com`, `gateway.tenderly.co`, `rpc.mevblocker.io`,
`ethereum.public.blockpi.network`, `eth.api.pocket.network`), `api.imd.fun` and `imd-ipfs.xyz`. A new page that fetches elsewhere must extend it.

## Layout

- **Gutter** `--gutter: clamp(16px, 2.6563vw, 52px)`, `12px` at ≤720px (`site.css:30`, `site.css:221`).
- **Page frame**: header (brand left, nav and Connect right), `main.station` holding the nameplate and
  `.calendar-layout`, then a one-line footer (`index.html`).
- **Desktop** (`calendar-desktop.css`, loaded for `(min-width: 1000px), (min-width: 721px) and (pointer: fine)`):
  the house fills the viewport height (`--scene-height: max(220px, calc(100svh - nav - nameplate - 46px))`);
  door details open in the modal `#door-popup` (`width: min(29rem, calc(100% - 32px))`, wider for a
  delivered record). Nav shows Calendar, My doors, How it works, Connect.
- **Phone and tablet** (≤720px, `site.css:220-266`, `calendar.css:81-92`): the header shrinks to 48–56px
  and keeps My doors, Menu and Connect; the nameplate shows the title and a shorter line ("Add a word to
  the IMD swarm's Advent art."); the season stamp and Door list button sit under the house
  (`.phone-register`); the selected door's panel renders inline below the house (`#inline-panel`).
- **≤370px / ≤340px**: header gap and type shrink further (`site.css:268`, `panels.css:323`).
- **Short landscape** (`max-height: 520–560px`): nameplate and scene compress (`calendar.css:75`, `calendar-desktop.css:31`).
- **Compact nameplate** (`@container (max-width: 650px)`, `calendar-desktop.css:19-27`): the season stamp is a
  wrapping flex row (`flex-wrap: wrap; gap: 1px 8px`) and the live countdown may wrap
  (`.season-stamp .live-today { white-space: normal }`, `calendar.css:65`), so it never runs under the
  Door list button. Checked in Chromium at 844×390 and 1024×400.
- Panels: `.panel-station` `width: min(46rem, calc(100% - 30px))`, door panels `max-width: 37rem`.

Observed on 2026-12-18 in Chromium: no horizontal scroll at 320, 390 and 1440 on the start page, and at 390 on
every hash route (on 2026-12-17 also on each delivered door's record; no CSS changed since). At 390 the first screen holds the title, the whole house, the season stamp with the Door
list button, and the start of today's door panel: its raised amount, countdown, "Contributed words" and the
"Add a word" heading.

## Elevation & Depth

Depth is drawn, not floated: metal plates use one-pixel inset bevels
(`box-shadow: inset 1px 1px #f1f1e9, inset -1px -1px var(--rail)`, `site.css:76`) and screens use inset
rules (`inset 0 0 0 1px #70736a, inset 0 0 0 3px #182b1c`, `site.css:170`). The only drop shadow is
the dialog's `0 14px 44px rgb(0 0 0 / 50%)` (`panels.css:271`) over a 64% black backdrop. The probe found
no element with both a border and a shadow, no cards inside cards and no gradient text.

## Shapes

Square corners throughout (`border-radius: 0` on doors, commands and inputs). Circles only for small
indicators: status lights (`#status-light`, `.p-state::before`) and the plate rivets (`site.css:85`).
Borders are 1–2px solid; panel frames use `2px solid #191b19`.

## Components

| Component | Source | Use and states |
| --- | --- | --- |
| Header and nav | `index.html` `.site-header`, `site.css:48-70` | Brand left, hash links right. `#wallet-nav` reads "Connect", and switches to the short address with `.is-connected` (no uppercase). |
| Advent door | `facade.mjs:13-77`, `site.css:119-131`, `calendar.css` | `button.advent-door#door-N` over the illustration, `aria-pressed` for the selected door, `aria-controls` to the popup or inline panel. Roving focus: one door in the tab order, arrow keys move (`#door-keys` describes this). States: closed, today, ajar (delivered, shows the `.door-art` thumbnail: the IMD gateway's 256 px WebP copy of the delivered picture, `?img-width=256&img-format=webp`, set in `media.mjs:82-89`, `media.mjs:348`), refund ribbon. If that copy fails to load, the window falls back to the original file. |
| Door list key | `.list-key` (`site.css:99-110`) | Opens `#list`. Metal button with a list glyph. |
| Panel station | `panels.mjs`, `panels.css` | Every view (door, list, my doors, wallet, menu, how): metal face (`.p-face`, title plus one line, back link or close button) over a screen (`.p-screen`). Inline on phones, inside `#door-popup` on desktop. |
| Primary command | `.p-command` (`panels.css:156-161`) | Full-width green action with a trailing arrow: "Check for wallets", pay and mint actions. Min height 49px. |
| Secondary key | `.terminal-key` (`site.css:197-202`) | Outlined dark-green link button, min height 44px ("View Door 01"). |
| Status row and progress | `.p-statusrow`, `.p-state`, `.p-progress` | Dot plus state word (Upcoming, Collecting, Delivered…), date, raised/target in IMD, five-segment bar. |
| Contribution button | `.p-contribution button[type="submit"]` (`panels.mjs:143-169`, `:456`, `:470`) | The form's one command walks the visitor through "Connect wallet", "Switch to …", "Approve ⟨amount⟩ IMD" (step 1 of 2) and "Add word · ⟨amount⟩ IMD" (step 2 of 2), with the step and a help line above it. It is `disabled` while a wallet request or refresh runs. Connecting reads no event history (NFTs by `ownerOf` through Multicall3), so the button is ready in under a second after Connect (684 ms measured). |
| Word and amount entry | `input[name="word"]`, `input[name="slider"]`, `.p-number-field` (`panels.css:142-150`) | Labelled fields with help text, min height 43–46px; errors in `.p-error`, results in `.p-feedback`. |
| Door facts | `<dl class="p-facts">` (`panels.css:221-224`); word rows from `wordFacts` (`panels.mjs:108-118`) | Label/value rows under a rule. The muted label (`dt`) keeps up to 46% of the width (`flex-shrink: 0`). The value (`dd`) is right-aligned and wraps anywhere. Word rows: before an order, "Contributed words" ("None yet" while upcoming or collecting). After an order, "Words used" lists the words the artwork was made from, or "Order words" when the owner set the media. "Paid words" is added when the owner skipped words. The rows appear in an open door's readout and in a delivered door's record, beside Date and Raised. |
| Artwork job link | `panels.mjs:297-298` (ordered and failed doors), `panels.mjs:320-322` (delivered), `panels.mjs:589-600`; `.p-record-links` (`panels.css:178`) | One `.p-text-link` (44px tall, new tab, `rel="noopener noreferrer"`) in the door's outcome, labelled by state: **ordered** ("Swarm at work") "Follow the job on IMD Explorer"; **failed** "View job on IMD Explorer"; **delivered** "View job on IMD Explorer", stacked under "View on OpenSea", which shows only after the door's day. The link starts `hidden` and appears once the job id is known, so keyboard users never reach a dead link. A delivered door's id comes from the result manifest on IPFS, or else from the Intake record on `api.imd.fun`; an ordered or failed door's id comes from the Intake record of its current request (`media.mjs:286-300`, cached per request in `artwork-store.mjs:37-46`). The link points to `https://explorer.imd.fun/jobs/<job id>`. If no id is found, the open panel asks again every 15 s, up to 40 times (10 minutes), and otherwise shows no link (`panels.mjs:595-603`). |
| Delivered artwork | `panels.mjs:215-221` (`mediaContent`), `panels.mjs:225-268` (the door record), `media.mjs` (`displayArtwork`, `deliveryFileLinks`) | `<figure class="p-artwork">` with an image or a `<video controls muted preload="none">` with a poster. The panel shows the gateway's 1024 px WebP copy (`?img-width=1024&img-format=webp`); "View full-size artwork" (or "View full-size film") opens a dialog with the original file. When media can't be shown inline, the panel lists "Open artwork/poster/film on ⟨host⟩" links (`.p-text-link`, new tab) and a free "Retry artwork" command. A "Loading the delivered artwork…" status shows while it loads. |
| Startup error | `app.mjs`, `.load-error` (`site.css:211-212`) | Message on a screen surface with an underlined "Try again" `<button>` that reloads the page. |
| Network notice | `#network-notice` (`index.html`, `calendar.css:54`) | `role="status"` banner with a "Retry connection" button when the public RPCs fail. It stays hidden when an endpoint only refuses event history (PublicNode's archive 403), because the other RPCs serve it (`chain.mjs:92-186`). Event history (words, orders and free mints) is read from the four history RPCs only after the block of the shipped snapshot `assets/history.json` (version 2, block 26,659,255), in 5,000-block ranges, at most four log reads at once for the whole page (`chain.mjs:191`); when every endpoint fails, the load error lists each endpoint's own error. |
| Footer | `.site-footer` (`site.css:204-210`) | Risk line, "Calendar details" link, live UTC clock. |

Wallet discovery: with no wallet, "Check for wallets" keeps focus and writes "No wallet found…" to the
panel's `[data-feedback]` status (observed in Chromium).

Focus: every control shows a 2px amber outline (`:focus-visible`); the dialog takes focus on open and
returns it to the opening door on Escape (observed in Chromium). Animations stop under
`prefers-reduced-motion: reduce` (`site.css:274`).

## Do's and Don'ts

- Do start a new view as a `.panel-station` with a metal `.p-face` and a `.p-screen`, reached by a hash
  route registered in `navigation.mjs` (`views`); there is no server to rewrite paths.
- Do use `.p-command` for the one action a panel exists for and `.p-text-link` or `.terminal-key` for
  everything else.
- Do take colors from the custom properties above; status meaning comes from the state word, the dot only
  repeats it.
- Do keep Gloock for door numbers only; all other text stays in `--mono`.
- Don't add rounded cards, gradients or drop shadows outside the dialog.
- Don't hard-code a contract address: `web/deployment.json` is the single source and must match the
  deployed SwarmventCalendar.

Recipe for one more page: add the view name to `views` in `navigation.mjs`, render it in `panels.mjs`
with the existing face/screen markup, add a nav or menu link to `#name`, and then run
`sh scripts/export-site.sh` to refresh `dist/`. Changing `web/` also means updating
`docs/site-files.sha256`, since the site currently ships the owner's files as delivered.
