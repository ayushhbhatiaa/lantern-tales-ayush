# AGENTS.md

## Architecture
Static single-page site. Everything lives in `index.html` (inline CSS and JS). There is no framework, build step, package.json or backend. `netlify.toml` publishes the repo root with no build command.

## Key pieces in index.html
- `story()` returns the 12 page texts, using the child's name (`kid`) and pronoun (`pro`).
- `S` is the per-page scene table: sky gradient colours, child x, fox x (0 = none), lantern `[x,y,lit]` or 0, owl flag.
- `draw(canvas, pageIndex, title?)` paints a scene and text box onto an 800×1000 canvas. The cover reuses page 10's scene with a title.
- The PDF button renders every page to an offscreen canvas and adds it to a jsPDF document (CDN script, `window.jspdf`).

## Conventions
- Keep it a single file with no build step, and no new dependencies unless they come from a CDN.
- The user supplied this HTML and asked for its behaviour to be kept exactly, so don't change it unless asked.
- Privacy promise: nothing is uploaded, so don't add analytics or a backend that would receive the child's details.
