# DESIGN.md

Design rules for this project. Read this before building or changing any UI.

Three surfaces live here: the **portfolio** in `site/` (the homepage, the Hire me page at
`/work-with-me/`, notes and 404), the **shop demo** in `shop-demo/`, and **demo sites for
invented businesses** in `demos/` (sales samples for cold-email leads). They share the rules
below and keep separate palettes.

---

## The look (final design, 11 Dec 2026)

The portfolio and the Hire me page use **"Draft A"**, picked by the owner on 11 Dec 2026 from
two drafts on the design canvas (https://claude.ai/artifact/13oCqZ12VFSjcH2zbMKSBN): a calm,
airy page in the spirit of gabrielbeaugonin.com, plus one playful object in the spirit of
grafik.co.nz's playground. The owner called it his final design. It replaced the cream,
serif and terracotta look.
<!-- 2026-12-11: "OUUUUU I LOVE THE DESIGN ON A" / "No, i think this will be my final design" -->

- **Ground and ink:** off-white `#f6f6f6` page, white `#ffffff` cards, ink `#1a1a1a`. Dark:
  `#141416` page, `#1d1d20` cards, ink `#ededed`. Values and contrast are under Color.
- **Type:** Inter for text, Inter Tight (weight 500) for headings. Headlines are short and
  split in two tones: the first half in ink, the second in `--faint` grey ("I study electrical
  engineering *and build websites for fun.*", "Small websites, *built by hand.*").
- **Buttons are pills** (`border-radius: 999px`): solid ink for the main action, white with a
  hairline border for the second. "Hire me" in the header is a small dark pill.
- **Corners:** 8px for small things, 16px for screenshots, 20px for cards, 28px for the hero
  circuit and the About picture.
- **The hero object is a working circuit** (9 V battery, switch, resistor, red LED). See
  "The circuit" below. It is the one playful thing on the page; nothing else competes with it.
- **Tab icon and link preview match the look.** The favicon is the LED from the circuit: a
  red diode pointing down, with its bar and wires, on a black rounded square (pointing down so
  it never reads as a play button). `assets/social-card.png` (1200 x 630) is the hero: the
  two-tone headline beside the circuit card. Redo both if the hero changes.

Rules marked *(skill)* come from the installed design skills at the owner's request. Rules
marked *(inferred)* are my explanation of a correction the owner made without giving a
reason: confirm or replace them.

---

## Layout

- **Every block on a page hangs off one rail.** A section constrains itself with
  `max-width: calc(var(--page) + 2 * var(--gutter)); margin-inline: auto; padding-inline:
  var(--gutter)`. Children inherit that edge. Never give a child `margin-inline: auto` or
  `margin-inline: 0` to position it: that produces two or three competing left edges.
  Why: with edges disagreeing, the page reads as unfinished but nothing looks broken enough
  to name. *(inferred, confirmed by the owner as "still don't like it but I can't tell why")*
  <!-- 2026-11-23: "this part is rather unsightly" then "i kinda still dont like it but i cant TELL why" -->
- **Prose caps at `--measure` (34rem).** Structural blocks (rows, steps, grids, splits) use
  the full rail width. A 1,000px line of text is not a layout, and a 544px table row is not
  a table.
- **Sections are separated by a single hairline** (`border-top: 1px solid var(--line)`), not
  by shadows or background bands. White cards are only for things you can use or click: the
  circuit, the Notes entry, the three price columns on Hire me. The screenshots sit in a
  three-column grid with no card around them.

## Typography

- **Inter and Inter Tight from Google Fonts, with the system sans as fallback.** One
  `<link>` in `site/src/components/Fonts.astro`, included in every page's head before the
  stylesheet. `--display` is the heading stack, `--sans` the text stack. If Google Fonts is
  blocked the page still reads fine in the system font. Demo sites keep their own type.
  Supersedes "system font stacks only" (owner picked Draft A, 11 Dec 2026).
- **Item titles clamp to two lines** (`-webkit-line-clamp: 2`). Why: a four-line title pushes
  the price and the action out of view on a phone.
  <!-- 2026-11-23: "Clamp" -->
- **Prices use `font-variant-numeric: tabular-nums`** so figures line up column to column.
- **Prices on the Hire me page use the heading face** (`--display`, now Inter Tight; it was
  the serif until the 11 Dec redesign). Do not suggest other price fonts.
  Why: the owner looked at alternatives and settled it.
  <!-- 2026-11-30: "i mean serif is honestly fine" -->
- Body 17px, line-height 1.6, headings 1.05 to 1.1. The homepage h1 tops out at 3.5rem,
  section headings at 2.6rem.
- **No monospace or all-caps labels** on the portfolio or Hire me page. Small labels (dates,
  step numbers, "Email", "Current") are the sans at about 13px in `--muted`.

## Color

- **One accent per page, locked.** No second accent for a status badge, a hover, or a
  section. Everything else is the neutral ramp. Exceptions, each with one job: the circuit's
  LED red (`--led`) and its status words (`--ok` green, `--accent` for "Too hot", `--danger`
  for "Burnt out"), and the green "Taking small jobs" dot on Hire me (`--open`).
- **Tokens only.** Every colour is a `--token` in `:root`. On the portfolio and Hire me page,
  the dark values go in `@media (prefers-color-scheme: dark)`. Demo sites are light only (see
  Demo sites). No hex in a component rule.
- **Contrast is measured, not eyeballed.** Body text ≥ 4.5:1, large text ≥ 3:1, in both
  modes. Record the numbers when you change a palette.
- Palettes in use: portfolio and Hire me, burnt orange (`--accent: #b8400c`, dark
  `#ff8a4c`) on off-white; shop demo brick on cool paper with olive ink.
- **Light and dark on the portfolio and Hire me page** (11 Dec 2026, replaced "Cocoa"):
  light `--paper #f6f6f6`, `--paper-2 #ffffff`, `--ink #1a1a1a`, `--ink-soft #4a4a4a`,
  `--muted #6b6b6b`, `--faint #8a8a8a`, `--line #e2e2e2`; dark `--paper #141416`, `--paper-2
  #1d1d20`, `--ink #ededed`, `--ink-soft #c4c4c9`, `--muted #9a9aa0`, `--faint #7c7c83`,
  `--line #2c2c31`. Contrast on light paper: ink 16.1, ink-soft 8.2, muted 4.9, accent 5.1;
  on dark paper: ink 15.7, ink-soft 10.6, muted 6.6, accent 7.9. `--faint` is for large text
  only (3.2:1 light, 4.4:1 dark). Measured 11 Dec 2026. Text on an accent background uses `var(--paper)`.
- **The first theme follows the device's setting; the sun/moon button overrides it** and
  the choice is saved (`localStorage` key `theme`, shared by both pages).
  Why: the owner wanted visitors not to have to pick, but able to change it.
  <!-- 2026-12-11: "system preference so they dont have to pick, and if they wanna change they can sort of deal" -->

## Copy

- **The owner's specified copy ships verbatim.** "New Arrivals!" keeps its exclamation mark;
  items stay "Item A", "Item B", "Item C". Do not polish, re-case, or "improve" words the
  owner chose. Why: their words are the brief, and a silent rewrite is a bug they have to
  find. Exception (8 Dec 2026): copy that describes the site itself is kept true when the site
  changes (AGENTS.md).
  <!-- 2026-11-23: "instead of stock names just put 'item A B C' and a section wheres its 'New Arrivals!'" -->
- **No em dashes (U+2014) anywhere**, including headings, captions and alt text. Use a colon,
  comma, full stop or parentheses. *(skill)*
- **Empty state message: "Nothing in stock right now."** Shown only when a list has no items.
  <!-- 2026-11-23: "Nothing in stock right now" -->
- Button labels are verb + object: "See new arrivals", not "New arrivals".
- **Anything that represents the main site reads as a portfolio**: the main page, link
  previews, the social card, page titles and descriptions. Sales or hiring wording ("work
  with me", prices, calls to book) belongs only on `/work-with-me/`. The one exception is
  the "Hire me" nav link that leads there.
  Why: it is the owner's portfolio first; the Hire me page is one part of it.
  <!-- 2026-11-30: "its still my portfolio not a "PLEASE LET ME WORK WITH YOU" card, it should reflect that" -->

## Interaction

- **Hover styles live inside `@media (hover: hover) and (pointer: fine)`.** Anything else
  leaves hover stuck after a tap on a phone.
- **Every button and button-like link shrinks on press: `transform: scale(0.97)` on
  `:active`, `140ms var(--ease-out)`. No exceptions.** Plus `touch-action: manipulation`, and
  touch targets at least 44px tall under `(pointer: coarse)`.
  Why: the owner asked for it twice (30 Nov and 2 Dec); a press must show it landed.
  <!-- 2026-12-02: "press feedback" -->
- **The portfolio and the Hire me page always have the same header controls**: the sun/moon
  theme button (both read and write the same saved `theme` choice) and the same phone menu
  (one row, scrolls sideways). A control added to one page is added to the other in the
  same change.
  Why: the two pages should feel like one site, the owner's.
  <!-- 2026-11-30: "how come the second page doesnt have a designated bright/dark mode button" / "fix it to match"; why confirmed 2026-12-01 -->
- **The shop demo ships no JavaScript.** Its dark theme is the system preference; there is
  nothing to toggle and nothing to break.

## Motion

Values in use: `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)`, 140ms for press and hover,
200ms for small reveals. Everything here still obeys `prefers-reduced-motion` (fades stay,
movement goes) unless a rule says otherwise.

- **Steppers slide in the direction of travel, never cross-fade.** Next enters from the
  right, Back from the left, and the leaving step exits the opposite way, with `transform`.
  Under `prefers-reduced-motion` the step change is a short opacity fade instead.
  Why *(inferred)*: the direction tells you where you are in the sequence; a fade hides it.
  <!-- 2026-12-02: "dont fade between steps in a stepper, i want directional sliders" -->
- **Anything that opens or closes animates to its real height (`height: auto`), 200ms
  `var(--ease-out)`. It never jumps.** For `<details>`: `interpolate-size: allow-keywords` on
  `:root` and a transition on `::details-content`. Browsers without support just open
  instantly, which is fine.
  Why *(inferred)*: a jump shoves the text below under the reader's eye.
  <!-- 2026-12-02: "smooth height: auto" -->
- **Move things with `transform` and `opacity` only. Never animate `left`, `top`, `right`,
  `bottom`, `margin`, `width` or `height`.** The one exception is the open/close height above.
  `check-before-upload.js` enforces this.
  Why *(inferred)*: phones animate `transform` on the GPU; layout properties stutter.
  <!-- 2026-12-02: "transform, not left" -->
- **The light/dark theme button switches instantly, with no transition.**
  Why *(inferred)*: it is pressed often, and a fade only makes you wait.
  Supersedes the 250ms view-transition cross-fade added on 30 Nov 2026.
  <!-- 2026-12-02: "instant theme switch" -->
- **Tooltips: the first one waits before showing; once one is open, moving to a neighbour
  shows it at once with no animation.** Native `title=` tooltips cannot do this, so any
  tooltip that matters is hand-built.
  Why *(inferred)*: once you are reading tooltips, waiting each time is friction.
  <!-- 2026-12-02: "tooltip skip delay" -->
- **Anything dragged or flicked (sliders, swipe rows, sheets) settles with a spring that
  starts at the finger's release velocity, never a fixed-duration ease.** Critically damped
  (no bounce) by default; a slight bounce only after a flick. Hand-written or
  GSAP (InertiaPlugin, Draggable), whichever is smaller.
  Why *(inferred)*: a gap between finger speed and animation speed is what feels fake.
  <!-- 2026-12-02: "velocity springs" -->
- **Dragging past the first or last item resists progressively and springs back; never a
  hard stop.** Use `overshoot * d * 0.55 / (d + 0.55 * |overshoot|)` (d = the dragged
  element's size).
  Why *(inferred)*: a hard stop feels frozen; resistance says "that's the end".
  <!-- 2026-12-02: "rubber banding" -->

## The circuit (homepage hero)

- **Real physics, not decoration.** 9 V battery, a red LED that drops 2 V, so
  `I = (9 - 2) / R`. The resistor slider runs 100 to 2,200 ohms in steps of 10, starting at
  470 ohms (14.9 mA). Brightness is `I / 20 mA`, capped at 100%.
- **Status words:** "Dim" (under 40% brightness), "Happy", "Too hot" (over 20 mA), "Burnt out"
  (over 40 mA: the LED goes dark and gets a cross), "Off" (switch open).
- **It works without JavaScript as a picture:** the page ships the 470 ohm values, and the
  slider and switch only appear when the script runs (`.js .circuit-controls`).
- The drawing is one inline SVG in `index.astro`; `script.js` block 7 sets `--level` (0 to 1)
  on the figure and CSS turns that into the LED's opacity. Only `opacity` animates (140ms).
- Any copy about the circuit stays true to the numbers above.

## Process

- **Never ship the first version.** Render the page and look at it before saying it is done.
  `chrome --headless --screenshot` is enough, at desktop width and inside a ~320px frame for
  phone width.
- **Test with worst-case data**, not demo data: long names, unbreakable stock codes, CJK and
  emoji, four-digit prices, a count of one, and an empty list. `shop-demo/worst-case.html`
  is the harness (dev only, `noindex`).
- **Cards are not the default.** Group with hairlines and space unless elevation carries
  real hierarchy. The portfolio's white cards are listed under Layout; the three price cards
  on Hire me are the one identical row, kept because the prices must line up side by side.
- **One section-number device per page at most**, and only when the order carries meaning.

## Demo sites

- **Demo sites for invented businesses always have real visuals: free Unsplash photos
  hotlinked from `images.unsplash.com`, or inline SVG illustrations. Never a page of only
  text and cards.** Every photo carries a visible "Photo: Unsplash" credit linking to its
  Unsplash page. Never use `plus.unsplash.com` (Unsplash+ is paid).
  Why *(inferred)*: a demo only sells the owner's work if it looks like a finished business site.
  <!-- 2026-12-02: "so, that is what u have produced?" about a text-and-cards aircon demo -->
- **Demo sites never use the stock landing-page kit: no "Sound familiar?" problem grid, no
  ★★★★★ rows, no slogan headline, no dot-separated taglines or facts bars, no tick-mark
  "Why us" lists.** Each demo leads with one real object from that business's world (Cedarline:
  a marked worksheet), has a named person behind it, uses plain specific copy (what, where, for
  whom, when), and takes its colours from the trade's own materials, never cream with
  terracotta or orange. Two demos never share the same section order.
  `check-before-upload.js` stops on ★, " · " and "Sound familiar" in `demos/`.
  Why *(inferred)*: a demo that looks generated undercuts "Small websites, built by hand" on
  the Hire me page and reads as cheap to a lead.
  <!-- 2026-12-08: "i fear it still looks really AI"; after the Cedarline pass: "yea, it does" -->
- **Demo sites are light only:** `color-scheme: light`, no dark theme.
  Why *(inferred)*: real small-business sites are almost always light, and it halves the work.
  <!-- 2026-12-08: "no i want it to be a light mode?" (Cedarline); all demos per "write all" -->
- **Demo reviews or messages may scroll as a slow marquee:** about 80s a loop, paused on hover,
  on hold and by a visible Pause button; with reduced motion or no JS, a row you swipe. The
  content is specific to the business (Cedarline: WhatsApp-style parent chats), never star cards.
  Why: Jeremy liked the moving list. *(inferred)* The motion was fine; star cards were the tell.
  <!-- 2026-12-08: "i liked the moving review list just now, would that be possible to be added back?" -->

## Shipped decisions, do not re-litigate

- The shop demo has **no checkout**. Ordering is by message, with payment by PayNow or a
  payment link, because a hand-rolled checkout is the one part of a shop that cannot be
  made safe by a prototype.
- The shop demo stays **out of the portfolio deploy**: the site build (`site/dist`) holds only the
  portfolio, the Hire me page, the CV PDF and the demos copied in from `demos/`.
- The shop's photographs are **placeholders** and are labelled as such in the page copy.
