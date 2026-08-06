<p align="center"><img src="docs/images/opening.jpg" width="100%" alt="Lamphouse start page: a strip of film carrying silent-film frames across a blue sky, under the name Lamphouse"></p>

# Lamphouse

A guide to building your own movie server, told in eight reels. It takes you from choosing a small computer to pressing play on your own website.

[![Check](https://github.com/trishsai/lamphouse/actions/workflows/check.yml/badge.svg)](https://github.com/trishsai/lamphouse/actions/workflows/check.yml) [![License: MIT](https://img.shields.io/badge/license-MIT-1f3f73)](LICENSE)

[Live site](https://lamphouse-dun.vercel.app) · [Download Alpha 1](https://github.com/trishsai/lamphouse/releases/tag/alpha-1) · [Design notes](DESIGN.md) · [Changelog](CHANGELOG.md)

## Why it exists

The pieces of a home cinema are well documented, but each one only explains itself. Jellyfin's manual doesn't tell you which computer to buy, and Docker's doesn't tell you how to name a film. Lamphouse puts the whole job in order, in plain language, with a way to check every step before you start the next.

## Status

**Alpha 1.** The guide is complete and usable. Its commands have not yet been followed from start to finish on a real server.

| Part | State |
| --- | --- |
| Guide, film opening, page moves, planners | Working. Checked in Chrome at phone, tablet and desktop sizes |
| `compose.yaml` builder | Working. Not run on a physical server |
| My Cinema starter | Working against Jellyfin's public demo server, version 12.4.0. Not tested with a home server |
| Internet Archive search plugin | Search tested against the live Archive. Needs qBittorrent and Python 3 |
| Safari, Firefox, real phones and TV browsers | Not tested |

## The eight reels

| Reel | What you get |
| --- | --- |
| 1. The box | Which computer to choose, and a planner for drive space |
| 2. The software | A `compose.yaml` that rewrites itself as you tick what you want |
| 3. The films | Legal sources, disc copying, torrent basics and risks, naming |
| 4. Your own channels | Live channels made from your own library |
| 5. Watching away | Private access with Tailscale, public access with Caddy, backups |
| 6. The interface | How to design for a sofa, with a skill file for coding assistants |
| 7. Your own website | A one-file Jellyfin client, and how to put it online |
| 8. Start to finish | The build in ten steps, a port map, security, upkeep and fixes |

<table>
  <tr>
    <td width="50%"><img src="docs/images/reel.jpg" alt="A frame from A Trip to the Moon held in the film gate, labelled Reel 3 of 8"></td>
    <td width="50%"><img src="docs/images/films.jpg" alt="The films page with four cards linking to legal film archives"></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/images/compose.jpg" alt="The compose file builder with Jellyfin, Intel graphics and Tunarr ticked"></td>
    <td width="50%"><img src="docs/images/plan.jpg" alt="The build plan: a table with each step and how to tell it worked"></td>
  </tr>
</table>

<details>
<summary>On a phone</summary>
<br>
<img src="docs/images/phone.jpg" alt="Three phone screens: the film gate, the source cards and the port map">
</details>

## Run it

You need [Node.js](https://nodejs.org) 22 or newer.

```sh
git clone https://github.com/trishsai/lamphouse.git
cd lamphouse
npm install
npm run dev
```

Open http://localhost:4321. The site rebuilds when you save.

| Command | What it does |
| --- | --- |
| `npm run dev` | Builds, serves and watches |
| `npm run build` | Writes the finished site to `dist/` |
| `npm run check` | Reads `dist/` and fails on broken links, missing files and duplicate ids |

On an exFAT drive, use `npm install --no-bin-links`.

### Settings

No keys or accounts are needed. Two optional environment variables exist:

| Variable | Default | Use |
| --- | --- | --- |
| `PORT` | `4321` | Port for `npm run dev` |
| `SITE_URL` | Empty | Full address used for share previews, such as `https://your.domain` |

### Put it online

`dist/` is plain files and works on any static host at the root of a domain. `vercel.json` is included, so `vercel` makes a preview and `vercel --prod` publishes.

## Add your own sources

Edit [`src/my-sources.mjs`](src/my-sources.mjs). Each row is `{ name: '', link: '', note: '' }`. Rows in `films` become the cards on the films page, and rows in `channels` fill the table on the channels page.

This repository comes with legal film archives in that file. The live site is the maintainer's own copy and has different shortcuts there.

## The My Cinema starter

[`static/starter/index.html`](static/starter/index.html) is a complete Jellyfin web client in one file: sign-in, poster rows, arrow-key control, a player and resume. Try it without a server by signing in to `https://demo.jellyfin.org/stable` as `demo`, with an empty password.

Set `SERVER` near the top of its script to your own address. A site on https can only reach a Jellyfin address that is also https. It loads [hls.js](https://github.com/video-dev/hls.js) from a CDN, and keeps the sign-in token in the browser's local storage.

## How it is built

```mermaid
flowchart LR
  P["src/pages<br>text of each reel"] --> B["scripts/build.mjs"]
  L["src/layout.mjs<br>page shell"] --> B
  M["src/my-sources.mjs<br>your links"] --> B
  J["src/js, src/css"] -->|esbuild| B
  S["static<br>stills, brand, starter"] --> B
  B --> D["dist<br>static site"]
  D --> C["scripts/check.mjs"]
```

There is no framework. Every page is real HTML that reads without JavaScript. Scripts then add the film, the moves between pages and the planners.

| Path | Purpose |
| --- | --- |
| `src/pages/` | The text of the eight reels |
| `src/reels.mjs` | Their names, order and stills |
| `src/js/film.js` | The WebGL2 film on the start page |
| `src/js/transit.js` | Moves between pages |
| `src/js/compose.js` | The `compose.yaml` builder |
| `src/css/app.css` | Colours, spacing and easing first, then everything else |
| `static/plugin/` | The Internet Archive search plugin for qBittorrent |
| `static/skill/` | The living-room interface skill |
| `scripts/brand.mjs` | Rewrites the logo files. Needs Python with fonttools and brotli |

## Known limits

- The commands target Debian and Ubuntu. Replace example addresses such as `192.168.1.20` with your own.
- Image tags, menus and prices change. Check the linked official page if something looks different.
- The film opening needs WebGL2. Without it, or with reduced motion turned on, the start page shows still frames.
- The site is in English only.

## Use it legally

Lamphouse hosts no films. Copyright rules, including the rules on copying your own discs, differ by country. The films page explains the risks in more detail, and none of it is legal advice.

## Contribute

Corrections from people who have followed a step on real hardware are the most useful thing you can send. See [CONTRIBUTING.md](CONTRIBUTING.md). Report security problems as described in [SECURITY.md](SECURITY.md).

## Credits and license

Code and text: [MIT](LICENSE) © 2026 Trishanth Ghattamaneni.

Stills are frames from *Metropolis*, *Sherlock Jr.*, *A Trip to the Moon*, *Safety Last!*, *The General*, *The Cabinet of Dr. Caligari*, *Nosferatu* and *The Passion of Joan of Arc*, taken from scans at the Internet Archive. All were released before 1931 and are in the public domain in the United States. Other countries count differently, so check before reusing them.

Fonts are Archivo, Mrs Saint Delafield and Martian Mono, under the SIL Open Font License. Lamphouse is independent and isn't connected to Jellyfin, qBittorrent, Tunarr, Tailscale, Vercel or the other projects it describes.
