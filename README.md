# Lantern Tales

A mobile-first personalised children's storybook. Visitors enter a child's first name, pronoun and skin tone, and get *The Lantern in the Mango Tree*, a 12-page illustrated picture book drawn on `<canvas>`. They can page through it and download it as a PDF.

## Technology

- One static `index.html`: plain HTML, CSS and JavaScript, with no framework, build step or backend.
- All illustrations are drawn in the browser with the Canvas 2D API.
- PDF export uses [jsPDF](https://github.com/parallax/jsPDF) 2.5.1, loaded from cdnjs.
- Hosted on Netlify. `netlify.toml` publishes the repository root.

The child's details stay in the browser and are never uploaded.

## Run locally

Open `index.html` in a browser, or serve the folder with any static server, for example `npx serve .`.
