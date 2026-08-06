---
name: lamphouse-tv-ui
description: Design and build a living-room interface for a personal media server (Jellyfin, Plex, Emby, M3U/IPTV). Use when building or restyling a TV, tablet or web client for films, shows or live channels, or when an existing one looks like a spreadsheet of channels.
---

# Living-room interface

You are designing something people use from a sofa, three metres away, with five buttons, in the dark, tired.
Every rule here follows from that.

## Before writing code

1. Ask for, or find: the server type, the screens it must run on, and what people do most (resume, browse, or live).
2. Write one sentence describing the mood of this library, using its own films. Take colour and type from that sentence, not from Netflix.
3. Choose one memorable idea (a lit marquee, a video shop shelf, a programme booklet). Keep everything else quiet.

## The home screen, in this order

1. **Resume.** What someone was halfway through. If it exists, it holds focus on launch.
2. **On now**, if there are live channels. Show the film and how long is left, not the channel name.
3. **One recommendation**, large, with a reason ("Because you finished Nosferatu").
4. At most four rows below, named the way a person speaks: "Under 90 minutes", "Black and white".

Never open on an alphabetical grid, a list of channels, or a settings screen.

## Focus is the design

- Exactly one thing is focused at all times. It must be obvious from three metres with the sound off.
- Show focus with two signals: size (1.06 to 1.12) and an outline or light. Never colour alone.
- Move focus on key down. No delay, no debounce. The animation catches up; the state never waits.
- Focus stays put while the row slides under it, once it reaches the second column.
- Each row remembers its position. Down then up returns to the same poster.
- At an edge, do nothing visible or nudge 6px. Never wrap to the other side.
- Back always goes up one level and restores focus. Back on Home does nothing destructive.

## Sizes at 1920 by 1080

| Thing | Size |
| --- | --- |
| Safe margin | 96px sides, 54px top and bottom |
| Smallest text | 24px |
| Body | 28 to 32px, up to 60 characters a line |
| Title of the focused film | 72 to 120px |
| Poster | 220 by 330px or larger, 5 to 7 on screen |
| Gap between posters | 24px |
| Target on touch screens | 48px or more |

## Pictures

- Backdrop art fills the screen; put text on its quiet side. Check contrast over the brightest frame, 4.5:1 at least.
- Crossfade backdrops only after focus rests for 300ms, or fast browsing flickers.
- Request the size you show (`fillWidth=440`), keep the space reserved, and use the server's blurhash as the placeholder.
- No artwork? Set the title in the display typeface on a flat colour taken from the library palette. Never show a broken icon.

## Live channels

- The guide is a timeline: time across, channels down, a line at now. Start at the current half hour.
- Lead with the programme. The channel name and logo are secondary.
- Changing channel shows the title card at once, while the stream loads behind it. Never show a bare spinner.
- Hide codec names, resolutions, country prefixes and "FHD/HEVC/BACKUP" from titles. Merge duplicates into one channel.

## Playing

- Controls fade after 3 seconds. Any key brings them back; the first press only reveals, it does not act.
- Left and right skip 10 seconds. Holding speeds up. Show a thumbnail while seeking.
- Resume 5 seconds before where they stopped.
- Subtitles: at least 4.5% of the screen height, white with a dark edge, never on a solid black slab.

## Motion

- Focus move 120 to 180ms, ease-out. Screen change 300 to 450ms.
- Opening a film should grow its poster into the detail screen, and closing should reverse it.
- Animate only transform and opacity. TV processors are slow. Test on the cheapest device you support.
- Honour `prefers-reduced-motion` with a plain crossfade.

## Say it plainly

- "Continue from 42 min", not "Resume playback". "Can't reach your server. Check it's switched on", not "Error 503".
- Empty library: say where to put the first film, with the real folder path.

## Check before you say it's done

- [ ] Can you reach everything with arrows, OK and Back only?
- [ ] From three metres, can you tell what is focused in under a second?
- [ ] Does holding Right for five seconds stay smooth, with 1,000 films?
- [ ] Do a 60-letter title, a missing poster and a missing year all look intended?
- [ ] Does it work with the network pulled out?
- [ ] Would anyone mistake it for a streaming service that already exists? If so, go back to step 2.
