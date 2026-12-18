# GridPeeker

I got tired of opening DevTools and hovering over ten different divs just to figure out which one is CSS Grid and which one is Flexbox. So I made a small bookmarklet that draws a canvas overlay right on top of the page.

Built this for Hack Club Hacklet.

## What it does

- Draws red dahed borders around CSS Grid containers (and try to show how many columns they have)
- Draws green solid borders around Flexbox stuff, plus whether it's row, columnn, or wrapping
- Shows child boxes and gap sizes if you want to see them
- Gives you a little floating panel in the corner so you can toggle things,lower the opacity, minimize it, or flip it to the left side when it's blocking a navbar

## Shortcuts

No need to click the checkboxes every time:
- G = toggle grid
- F = toggle flex
- L = toggle labels
- K = toggle child boxes
- R = refresh (handy if the page loads new stuff)
- M = minimize/expand the floating panel
- H = hide/show the floating panel (nice for screenshots)
- 0 = reset overlay opacity to 100%
- Esc = close everything

## How to try it

Go to https://ansh-codes-dev.github.io/gridpeeker/ and drag the **GridPeeker** button to your bookmarks bar. If dragging doesn't work in your browser, there's a Copy code button right next to it so you can make a bookmark manually.

## Running locally

If you want to edit `src/main.js` and rebuild the bookmarklet:

```bash
chmod +x build.sh
./build.sh
python3 -m http.server 8000
```

Then open `http://localhost:8000`. The build script just strips comments/whitespace and writes the `javascript:` URL into `dist/bookmarklet.txt`.
