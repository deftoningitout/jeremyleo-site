/* ==========================================================================
   Jeremy Leo — script.js
   Seven small pieces of JavaScript. Each one is independent, so you can
   delete any block without breaking the others.
   ========================================================================== */

/* 0. Reveal watchdog ------------------------------------------------------
   Content must never stay invisible because a script failed or an observer
   never fired. Anything still hidden but sitting in the viewport after two
   seconds is shown. Runs first, so a later error cannot block it. */

(function initRevealWatchdog() {
  window.setTimeout(function () {
    document.querySelectorAll('[data-reveal]:not(.is-visible)').forEach(function (el) {
      const box = el.getBoundingClientRect();
      const onScreen = box.top < window.innerHeight && box.bottom > 0;
      if (onScreen) el.classList.add('is-visible');
    });
  }, 2000);
})();

/* 1. Theme toggle ---------------------------------------------------------
   The <head> script already set the theme before paint. Here we only
   handle clicks and keep the button's label in sync. */

(function initTheme() {
  const root = document.documentElement;
  const button = document.querySelector('#theme-toggle');
  if (!button) return;

  function syncLabel() {
    const isDark = root.dataset.theme === 'dark';
    button.setAttribute('aria-label', isDark ? 'Switch to light theme' : 'Switch to dark theme');
    button.setAttribute('title', isDark ? 'Switch to light theme' : 'Switch to dark theme');
  }

  function flip() {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    root.dataset.theme = next;
    try {
      localStorage.setItem('theme', next);
    } catch (error) {
      /* Storage can be unavailable; the theme still works for this visit. */
    }
    syncLabel();
  }

  button.addEventListener('click', () => {
    // Instant switch (DESIGN.md > Motion): pause every transition for one
    // style pass, so buttons and links don't fade into the new colours.
    root.classList.add('theme-switching');
    flip();
    void root.offsetHeight; // apply the new colours now, with transitions off
    root.classList.remove('theme-switching');
  });

  syncLabel();
})();

/* 2. Reading-progress bar ------------------------------------------------
   Fills a 2px line at the top of the page as you scroll. */

(function initProgress() {
  const bar = document.querySelector('#progress-bar');
  if (!bar) return;

  // Where CSS scroll-driven animations exist, styles.css draws the bar.
  if (window.CSS && CSS.supports('animation-timeline: scroll()')) return;

  let ticking = false;

  function update() {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = scrollable > 0 ? window.scrollY / scrollable : 0;
    bar.style.transform = 'scaleX(' + Math.min(Math.max(ratio, 0), 1) + ')';
    ticking = false;
  }

  window.addEventListener('scroll', () => {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(update);
    }
  }, { passive: true });

  window.addEventListener('resize', update);
  update();
})();

/* 3. Hairline under the sticky header ------------------------------------
   The border only appears once the page has moved. */

(function initStuckHeader() {
  const header = document.querySelector('.site-header');
  if (!header) return;

  const observer = new IntersectionObserver(
    ([entry]) => header.classList.toggle('is-stuck', !entry.isIntersecting),
    { threshold: 0 }
  );

  // A 1px sentinel pinned to the top of the document tells us when we've
  // scrolled past it. It is taken out of flow so it can't shift the layout.
  const sentinel = document.createElement('div');
  sentinel.setAttribute('aria-hidden', 'true');
  sentinel.style.cssText = 'position:absolute;top:0;left:0;width:1px;height:1px;';
  document.body.prepend(sentinel);
  observer.observe(sentinel);
})();

/* 4. Fade-up on scroll ---------------------------------------------------
   Any element with data-reveal starts invisible (see styles.css) and gets
   .is-visible the first time it enters the viewport. */

(function initReveal() {
  const items = document.querySelectorAll('[data-reveal]');
  if (!items.length) return;

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion || !('IntersectionObserver' in window)) {
    items.forEach((item) => item.classList.add('is-visible'));
    return;
  }

  // Anything already on screen at load is shown straight away; the observer
  // only handles what is below the fold. Without this, above-the-fold content
  // waits for the watchdog.
  items.forEach((item) => {
    const box = item.getBoundingClientRect();
    if (box.top < window.innerHeight && box.bottom > 0) {
      item.classList.add('is-visible');
    }
  });

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });

  items.forEach((item) => observer.observe(item));
})();

/* 5. Highlight the nav link for the section you're reading --------------- */

(function initScrollSpy() {
  const links = [...document.querySelectorAll('.site-nav a[href^="#"]')];
  if (!links.length) return;

  const sections = links
    .map((link) => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);
  if (!sections.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      links.forEach((link) => {
        link.classList.toggle('is-active', link.getAttribute('href') === '#' + entry.target.id);
      });
    });
  }, { rootMargin: '-45% 0px -50% 0px' });

  sections.forEach((section) => observer.observe(section));
})();

/* 6. Current year in the footer ----------------------------------------- */

(function initYear() {
  const slot = document.querySelector('#year');
  if (slot) slot.textContent = new Date().getFullYear();
})();

/* 7. The circuit in the hero ----------------------------------------------
   Ohm's law, live: a 9 V battery, a switch, a resistor and a red LED that
   drops about 2 V, so I = (9 - 2) / R. Drag the resistor or flip the switch
   and the LED, the drawing and the readouts follow. Without this script the
   page shows the 470 ohm values written in the HTML. */

(function initCircuit() {
  const figure = document.querySelector('.circuit');
  if (!figure) return;

  const slider = figure.querySelector('#ohms');
  const toggle = figure.querySelector('.circuit-switch');
  const blade = figure.querySelector('.c-switch');
  const cross = figure.querySelector('.c-burnt');
  const part = (name) => figure.querySelector('.c-' + name);
  let on = true;

  const ohms = (r) => (r >= 1000 ? (r / 1000).toFixed(2).replace(/0$/, '') + ' kΩ' : r + ' Ω');

  function render() {
    const r = Number(slider.value);
    const mA = on ? ((9 - 2) / r) * 1000 : 0;
    const burnt = mA > 40; // well past a red LED's ~20 mA limit
    const level = burnt ? 0 : Math.min(mA / 20, 1);

    let status = ['Off', 'is-off'];
    if (burnt) status = ['Burnt out', 'is-burnt'];
    else if (mA > 20) status = ['Too hot', 'is-hot'];
    else if (on) status = [level > 0.4 ? 'Happy' : 'Dim', 'is-ok'];

    figure.style.setProperty('--level', level.toFixed(2));
    blade.setAttribute('x2', on ? '196' : '188');
    blade.setAttribute('y2', on ? '30' : '4');
    cross.toggleAttribute('hidden', !burnt);
    part('r').textContent = ohms(r);
    part('r-text').textContent = ohms(r);
    part('sw').textContent = on ? 'closed' : 'open';
    part('ma').textContent = on ? mA.toFixed(1) + ' mA' : '0 mA';
    part('pct').textContent = Math.round(level * 100) + '%';
    const label = part('status');
    label.textContent = status[0];
    label.className = 'c-status ' + status[1];
    toggle.textContent = on ? 'Switch off' : 'Switch on';
    toggle.setAttribute('aria-pressed', String(on));
  }

  slider.addEventListener('input', render);
  toggle.addEventListener('click', () => {
    on = !on;
    render();
  });
  render();
})();
