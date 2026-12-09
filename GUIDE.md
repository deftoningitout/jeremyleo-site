# How this website works

> **8 Dec 2026:** the files this guide tours now live in `site/`: the pages in `site/src/pages/`
> (as `.astro` files, same HTML inside), `styles.css` and `script.js` in `site/public/`.

A guided tour of every idea used in this site, in the order you'll meet them.
Read a section, then change something in the files and refresh the browser. That
loop — read, poke, refresh — is how everyone learns this.

You only need a browser and a text editor. To see the code in the browser
itself: right-click anything on the page → **Inspect**.

---

## 0. The mental model: one page, three languages

A web page is a text file that the browser turns into a picture.

```
index.html   →  structure   "what things are"   (headings, links, images)
styles.css   →  presentation "what they look like" (colour, size, spacing)
script.js    →  behaviour    "what happens"      (clicks, scrolling, state)
```

The browser reads the HTML first and builds a tree of elements (the **DOM**).
Then it reads the CSS and works out what each element should look like. Then it
runs the JavaScript, which is allowed to reach into that tree and change it. Your
HTML links the other two files at the top and bottom of the page:

```html
<link rel="stylesheet" href="styles.css">   <!-- in <head>  -->
<script src="script.js"></script>           <!-- end of <body> -->
```

The script goes at the end so the HTML above it already exists when the script
starts looking for it.

---

## 1. HTML — structure with meaning

An element is a tag, some content, and a closing tag:

```html
<p>Hello.</p>
<!-- opening tag: <p>   content: Hello.   closing tag: </p> -->
```

Some elements carry **attributes**, which are settings written inside the
opening tag:

```html
<a href="#work">See the work</a>
<!--  ^^ name   ^^^^^^^^^ value -->
```

### The tags this site uses, and why

| Tag | Meaning | Where it appears here |
| --- | --- | --- |
| `<header>`, `<main>`, `<footer>` | The three big page regions | Page skeleton |
| `<section>` | A themed group of content, with a heading | Work, About, Notes, Contact |
| `<h1>`…`<h3>` | Heading levels — **in order, never skipped** | One `<h1>` per page |
| `<p>` | A paragraph of text | Almost everywhere |
| `<a href>` | A link. `href="#work"` jumps within the page; `href="notes/x.html"` loads another page | Nav and buttons |
| `<ul>` / `<ol>` / `<li>` | Lists, bullets or numbered | Project tags, the notes list |
| `<article>` | A self-contained piece of content | Each project card, the blog post |
| `<button>` | Something that *does* a thing (vs. a link, which *goes* somewhere) | Theme toggle, copy email |
| `<time datetime="2026-11-14">` | A date a machine can read | Article header |
| `<dl>` / `<dt>` / `<dd>` | A description list: term + definition | The "Now / Toolbox / Reading" facts |

Why care about the difference between `<div>` and `<section>`, or `<a>` and
`<button>`? Because screen readers, search engines, and keyboard users rely on
it. A `<button>` gets keyboard activation for free; a `<div>` with a click
handler does not. **Picking the right tag is the cheapest accessibility work
there is.**

### Two habits worth stealing

1. **Indent nesting.** Every level in, two more spaces. You can then *see*
   whether tags are balanced.
2. **Close what you open, immediately.** Type `<p></p>` then fill the middle.

---

## 2. CSS — rules that describe appearance

A CSS rule is a **selector** and a block of **declarations**:

```css
.lede {                 /* selector: every element with class="lede" */
  max-width: 38rem;     /* property: value;                        */
  color: var(--ink-soft);
}
```

### Selectors you'll see in `styles.css`

| Selector | Matches |
| --- | --- |
| `p` | every `<p>` |
| `.card` | every element with `class="card"` |
| `#theme-toggle` | the one element with `id="theme-toggle"` |
| `.card:hover` | a card while the mouse is over it |
| `.site-nav a` | every `<a>` inside `.site-nav` |
| `[data-theme="dark"]` | the `<html>` element when it has that attribute |
| `h1, h2, h3` | any of the three (a comma means "or") |

Rule of thumb: use classes for styling, ids for JavaScript hooks, and element
selectors for broad defaults.

### Custom properties (variables)

At the top of `styles.css`:

```css
:root {
  --paper: #f6f1e8;
  --ink: #171310;
  --accent: #b8482b;
}
```

`--paper` is a variable. `var(--paper)` reads it. The dark theme redefines the
same names inside `[data-theme="dark"]`, and because every rule says
`var(--ink)` instead of hard-coding a colour, **one attribute flip repaints the
entire site**. That's the whole trick behind the theme toggle.

### The box model

Every element is a box with four layers, inside out:

```
margin   ← space outside the border, pushes neighbours away
border   ← the visible edge
padding  ← space inside the border, pushes content in
content  ← the text or image
```

`* { box-sizing: border-box; }` near the top makes `width` include padding and
border, which is almost always what you want when reasoning about layout.

### Flexbox vs grid — which one?

- **Flexbox** lays things out in **one direction** (a row *or* a column) and
  distributes leftover space. Used here for the header, button rows, tag lists,
  and the footer.
- **Grid** lays things out in **rows and columns at once**. Used here for the
  project cards, the About section, and the facts list.

The site's project grid is unusually short:

```css
.work-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(15rem, 1fr));
  gap: 1px;                 /* the 1px gap IS the hairline between cards */
  background: var(--line);  /* ...because this shows through the gap      */
}
```

`auto-fit` + `minmax(15rem, 1fr)` means "as many columns as fit, each at least
15rem wide, sharing the space equally." No media query needed — it reflows on
its own. The cards sit on top with an opaque background, so the grid's own
background shows only in the 1px gaps, drawing the lines.

### Sizing that adapts: `clamp()`

```css
font-size: clamp(2.5rem, 7.2vw, 4.9rem);
/*         minimum   preferred  maximum  */
```

The heading is `7.2%` of the viewport width, but never smaller than `2.5rem`
and never larger than `4.9rem`. One line replaces three media queries.

### Media queries

```css
@media (max-width: 620px) {
  .brand-name { display: none; }
}
```

"If the viewport is 620px wide or less, apply these rules." There are only three
breakpoints in this site (760px, 620px, and the print sheet), because the grid
and the `clamp()` sizes do most of the adapting.

### The cascade, in one paragraph

When two rules set the same property, the more **specific** selector wins
(`#id` beats `.class` beats `tag`); if they're equally specific, the one written
**later** wins. That's why `styles.css` is ordered tokens → base → layout →
components: later rules are allowed to override earlier ones on purpose.

---

## 3. JavaScript — behaviour

JavaScript finds elements, listens for events, and changes things.

```js
const button = document.querySelector('#theme-toggle');  // find it
button.addEventListener('click', () => {                 // listen
  document.documentElement.dataset.theme = 'dark';       // change
});
```

- `document.querySelector('.card')` returns the **first** match; `querySelectorAll`
  returns all of them (a NodeList you can loop over with `forEach`).
- `element.classList.add('is-visible')` adds a class — and CSS does the rest.
  **Prefer toggling classes over writing styles in JS.** It keeps appearance in
  CSS where it belongs.
- `element.dataset.theme` reads/writes the `data-theme` attribute.

### The patterns used in `script.js`

Each feature is wrapped in its own function that runs immediately:

```js
(function initTheme() {
  /* ... */
})();
```

This is an **IIFE** (immediately-invoked function expression). Its only job here
is to keep variables private — nothing inside leaks out to collide with another
block. Notice every block starts with `if (!element) return;`, so if you delete a
piece of HTML the script doesn't explode.

**`localStorage`** remembers the theme between visits:

```js
localStorage.setItem('theme', 'dark');   // save
localStorage.getItem('theme');           // read (null if never saved)
```

It's wrapped in `try/catch` because some browsers throw when storage is blocked
(private mode, strict settings) — and a broken theme toggle shouldn't take the
page down.

**`IntersectionObserver`** is how the fade-up and the nav highlight work. Instead
of listening to every scroll event and measuring positions (slow, janky), you
tell the browser "tell me when this element enters the viewport":

```js
const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) entry.target.classList.add('is-visible');
  });
}, { threshold: 0.15 });

observer.observe(document.querySelector('.card'));
```

The `threshold: 0.15` means "fire when 15% of the element is visible." The
observer also `unobserve`s each element after it appears, so it only animates
once.

**`async` / `await`** wait for something slow without freezing the page. This site used
to have a "copy email" button; it's gone now that there's no address to copy, but it's
still the clearest example of the pattern:

```js
try {
  await navigator.clipboard.writeText(text);   // pause here until done
  status.textContent = 'Copied';
} catch (error) {
  status.textContent = 'Couldn’t copy';   // permission denied
}
```

You'll meet it again as soon as you add a button that talks to the browser.

**`requestAnimationFrame`** in the progress bar batches scroll updates to once
per frame. Scroll events can fire hundreds of times a second; doing layout maths
on every one is how pages get janky.

---

## 4. The six effects, and where to find them

| Effect | CSS | JS |
| --- | --- | --- |
| Dark/light theme, remembered | `:root` + `[data-theme="dark"]` tokens | block 1, plus the inline `<script>` in `<head>` |
| Reading progress bar | `#progress-bar` | block 2 |
| Header hairline on scroll | `.site-header.is-stuck` | block 3 |
| Fade-up on scroll | `[data-reveal]` / `.is-visible` | block 4 |
| Nav highlights current section | `.site-nav a.is-active` | block 5 |
| Year in the footer | — | block 6 |

The inline script in `<head>` is worth understanding: it runs **before the page
paints**, so the correct theme is applied before you can see it. If it ran at the
bottom, you'd get a white flash on every dark-mode page load.

---

## 5. Exercises, easiest first

Do them in order. Each one teaches a different idea, and none can break the site
beyond `Ctrl+Z`.

1. **Change a colour.** In `styles.css`, set `--accent` to `#2f6b4f`. Refresh.
   Then change it in the dark block too.
2. **Change the accent everywhere at once.** Notice you only edited two lines.
   That's what tokens are for.
3. **Rewrite the hero.** In `index.html`, replace the `<h1>` and `.lede` with your
   own sentence. Keep the `<em>` around two words — that's the italic accent.
4. **Add a project card.** Copy one `<article class="card">…</article>` block and
   change the number, title, text, and tags. Watch the grid reflow.
5. **Break the grid on purpose.** Change `minmax(15rem, 1fr)` to
   `minmax(24rem, 1fr)` and narrow the window. Understand what you see, then undo.
6. **Add a link.** Make a card title into a link (`<a href="…">`) and add
   `text-decoration: none` styling. Then ask: is a link the right element, or
   should this be a button?
7. **Write a note.** Duplicate `notes/why-i-rebuilt-my-site.html`, rename it,
   replace the text, and point one of the two "Draft" notes at it. This is how
   the whole site grows.
8. **Add a fifth fact** to the `<dl class="facts">`. Copy a `<div><dt>…</dt><dd>…</dd></div>`.
9. **Adjust the reveal.** In `script.js` block 4, change `threshold: 0.15` to
   `0.9` — now elements must be 90% visible. Try `0` too.
10. **Go deeper:** add a `prefers-color-scheme` fallback in CSS so the site is
    correct even with JavaScript disabled. (Hint: copy the `[data-theme="dark"]`
    block into `@media (prefers-color-scheme: dark)`, and remember the inline
    script already covers the JS-on case.)

---

## 6. When something looks wrong

| Symptom | Usual cause |
| --- | --- |
| Styles not applying at all | Wrong `href` in `<link>`, or the file isn't saved |
| One rule ignored | Another, more specific rule is winning — check the DevTools *Styles* panel |
| Layout collapses | A missing closing `</div>`; elements nested wrongly |
| Script does nothing | A typo in a selector, or `querySelector` runs before the element exists |
| Works locally, broken when published | Case-sensitive filenames (`Styles.css` ≠ `styles.css`) and missing `notes/` folder |

**DevTools is the answer to almost everything.** Right-click → Inspect. Hover an
element to see its box model. Untick a declaration to switch it off live. Edit
text in the *Elements* panel and watch the page change. Nothing you do there is
saved — it's a sandbox, so experiment freely.

---

## 7. Where to go next

- **MDN Web Docs** — <https://developer.mozilla.org> — the reference. Search
  "MDN flexbox" for any property and get a clear page with examples.
- **web.dev/learn** — <https://web.dev/learn> — structured courses on HTML, CSS,
  accessibility, and performance.
- **CSS-Tricks: A Complete Guide to Flexbox / Grid** — the two best diagrams on
  the internet for layout.
- **Your own browser** — open a site you admire, press `Ctrl+U` to view source,
  and read it. This is how most of us learned.

The best next step is not another tutorial: it's publishing this site, then
changing one thing on it every week.
