# Design notes

Lamphouse is named after the part of a projector that holds the light. The site has one idea: you travel along a strip of film, and each frame opens into a chapter.

## Principles

1. **One loud thing.** The film carries the spectacle. Reading pages stay quiet.
2. **Black-and-white pictures, coloured light.** Stills are greyscale. Blue and the lens flare come from the light behind them.
3. **Every step has a check.** Instructions end in something you can see.
4. **Plain words.** Terms are explained where they first matter.

## Tokens

They live at the top of `src/css/app.css`.

| Role | Value |
| --- | --- |
| Ground | `#060a14` |
| Text | `#eef3fa` |
| Quiet text | `#a3b0c4` |
| Accent, used sparingly | `#ffb45e` |
| Easing | `cubic-bezier(.23, 1, .32, 1)` |

| Type | Use |
| --- | --- |
| Archivo | Headings and text |
| Mrs Saint Delafield | The script line on the start page |
| Martian Mono | Commands, file names and addresses |

## Motion

Scrolling moves the film, so the reader sets the pace. Page moves carry the chosen frame into the next page. Reduced motion replaces both with still frames.

## Accessibility

Pages have a skip link, one main heading, visible focus and named controls. The reel is also a plain list of links, and tables become labelled rows on narrow screens. No formal audit or screen reader test has been done.
