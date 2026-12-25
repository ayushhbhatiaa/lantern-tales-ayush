# AGENTS.md

## Architecture
Static single-page site with no framework, build step, package.json or backend. `netlify.toml` publishes the repo root and sets security headers.
- `index.html`: the whole app (inline CSS, JS, stories and SVG illustrations). jsPDF and Google Fonts come from CDNs.
- `sw.js`: offline cache, network-first for same-origin files. Bump `V` when changing the list of core files.
- `manifest.webmanifest`, `icon-192.png`, `icon-512.png`: installable app metadata.
- `lantern-tales-netlify.zip`: the archive the user uploaded; its contents are unpacked in the repo root. Netlify does not unpack zips, so edit the root files.

## Conventions
- Keep the app in `index.html` with no build step, and no new dependencies unless they come from a CDN.
- The user supplied this HTML and asked for its behaviour to be kept exactly, so don't change it unless asked.
- Privacy promise: nothing is uploaded, so don't add analytics or a backend that would receive the child's details.
