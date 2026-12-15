# The Long Way Home portal

A static web portal for Roscoe Sincero's novel *The Long Way Home*. It has an audiobook player with a synced transcript and launches the browser games.

Open `index.html` in a browser, or serve the folder:

```
python -m http.server 8000   # then visit http://localhost:8000
```

There's no build step to run the portal, and it works straight from disk.

## What's in it

- **Listen**: an audiobook player with chapter markers, a transcript that follows along (click any line to jump to it), transcript search, playback speed, a sleep timer, and a download link for the `.m4b` file. It saves your position in the browser. Keys: Space or K plays and pauses, J goes back 15 s, L goes forward 30 s.
- **Play**: a card for each game. Cards are in story order or recently played order. Games open in a new tab, and the audiobook pauses when one opens.
- **Story map**: all 37 sections of the novel. Each one links to its narration or its game, if it has either.

## Layout

| Path | Purpose |
|---|---|
| `index.html` | Page markup |
| `portal/portal.css`, `portal/portal.js` | Styling and behaviour |
| `portal/catalog.js` | Book contents and the list of games. Edit this file to add a game (put its folder in `games/`) |
| `portal/audiobooks.js` | Generated audiobook data (cues and chapters) |
| `portal/img`, `portal/fonts` | Web-sized artwork and fonts, copied from the game folders |
| `tools/build_portal.py` | Regenerates `audiobooks.js`, the images and the fonts |
| `games/` | One folder per game, each self-contained with its own `index.html` |
| `audioBooks/` | Narration: `.mp3` (played), `.m4b` (download) and `.vtt` (captions) |

## Adding an audiobook part

Put `The_Long_Way_Home_02_<Title>.mp3`, plus a `.vtt` with the same name (and an optional `.m4b`), in `audioBooks/`. Then run:

```
python tools/build_portal.py
```

Chapter markers come from the caption lines that start with `Prologue.`, `Chapter <Number>.` or `Epilogue.`. A part picker appears automatically when there's more than one part, and the story map links the new chapters to their narration.
