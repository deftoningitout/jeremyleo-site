# jeremyleo.netlify.app

My personal website and portfolio. I'm Jeremy Leo, an electrical engineering student at ITE
in Singapore who builds websites on the side.

Live at **https://jeremyleo.netlify.app**

## What's here

| Folder | What it is |
|---|---|
| `site/` | The website, built with [Astro](https://astro.build). Pages are in `site/src/pages/`, styles, script and images in `site/public/`. |
| `demos/` | Two concept sites for invented businesses, each one self-contained HTML file: Cedarline Tuition and Northbreeze Aircon. They are published at `/demos/<name>/`. |
| `DESIGN.md` | The design rules the site follows (layout, colour, motion), each with its reason. |
| `GUIDE.md` | A beginner's tour of how the code works (written for the earlier three-file version). |
| `check-before-upload.js` | A check that stops a phone number, a WhatsApp link or a layout animation from going live. |

## Building it

The site is built into plain HTML: `cd site`, `npm install`, then `npx astro build`. The output is
in `site/dist/`.

## Notes

The demo businesses, people and reviews are invented, and say so on every page.
