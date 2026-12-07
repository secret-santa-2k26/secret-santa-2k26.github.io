# 🎅 Secret Santa 2026 — Pet House

A Christmas landing page with a gift to unwrap, and inside it **Pet House**: a desktop break buddy (cat or dog) for Mac and Windows.

**Live page:** https://secret-santa-2k26.github.io

## Sharing it
Add the person's name to the link and the page greets them by name:

```
https://secret-santa-2k26.github.io/?name=Riya
```

## What's in here
| Path | What it is |
|---|---|
| `index.html`, `assets/` | The landing page (served by GitHub Pages) |
| `app/` | The Pet House desktop app (Electron) |
| `release/` | The "how to open" notes that go inside each zip |
| `.github/workflows/release.yml` | Builds the Mac + Windows zips |

All artwork is original SVG and all sound is generated in code (the carol is the traditional, public-domain *We Wish You a Merry Christmas*; Santa's voice uses the visitor's built-in speech engine). The font is Fredoka (SIL Open Font License).

## Making a new release
Any push to `main` that changes `app/`, `release/` or the workflow makes GitHub Actions build `PetHouse-mac.zip` and `PetHouse-windows.zip` and publish them as a new Release. You can also run it by hand: **Actions → Build Pet House → Run workflow**. The gift box always downloads the **latest** release.

## Running the app locally
```
cd app && npm install && npm start
```
Pick **1 min (try it)** for both timers to see a full round quickly.
