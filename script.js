(() => {
  "use strict";

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  const prefersReducedMotion = matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  /* ---------- Scroll reveals (first, so a later error cannot leave sections hidden) ---------- */
  const revealIO = new IntersectionObserver(
    (entries, obs) => {
      for (const e of entries) {
        if (e.isIntersecting) {
          e.target.classList.add("appear");
          obs.unobserve(e.target);
        }
      }
    },
    { threshold: 0.15 }
  );
  $$(".fade-in").forEach((el) => revealIO.observe(el));

  /* ---------- Smooth anchor scrolling ---------- */
  $$('a[href^="#"]').forEach((a) => {
    a.addEventListener("click", (e) => {
      const target = document.querySelector(a.getAttribute("href"));
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({
        behavior: prefersReducedMotion ? "auto" : "smooth",
        block: "start",
      });
    });
  });

  /* ---------- Typing effect: rotating class titles ---------- */
  const typingEl = $("#typing-text");
  const phrases = [
    "Junior Developer",
    "IT Support Specialist",
    "CS Student @ Tallinn University",
    "Final-year, graduating 2027",
  ];

  if (typingEl) {
    if (prefersReducedMotion) {
      typingEl.textContent = phrases[0];
    } else {
      let p = 0,
        i = phrases[0].length,
        forward = false;

      // Start with the first phrase fully typed, hold, then cycle.
      const HOLD = 1600;

      function typeTick() {
        const word = phrases[p];
        typingEl.textContent = word.slice(0, i);
        if (forward) {
          i++;
          if (i > word.length) {
            forward = false;
            setTimeout(typeTick, HOLD);
            return;
          }
        } else {
          i--;
          if (i < 0) {
            forward = true;
            p = (p + 1) % phrases.length;
            i = 0;
          }
        }
        setTimeout(typeTick, forward ? 75 : 35);
      }
      setTimeout(typeTick, HOLD);
    }
  }

  /* ---------- XP bar fill on load ---------- */
  const xpFill = $(".xp-fill");
  if (xpFill) {
    requestAnimationFrame(() =>
      requestAnimationFrame(() => xpFill.classList.add("filled"))
    );
  }

  /* ---------- Theme toggle: Night ↔ Parchment ---------- */
  const btn = $("#theme-toggle");
  const prefersLight =
    window.matchMedia &&
    window.matchMedia("(prefers-color-scheme: light)").matches;
  // Some browsers block site storage and throw; the page must still work.
  const store = {
    get(k) {
      try {
        return localStorage.getItem(k);
      } catch {
        return null;
      }
    },
    set(k, v) {
      try {
        localStorage.setItem(k, v);
      } catch {
        /* storage blocked: ignore */
      }
    },
  };
  const saved = store.get("theme");
  const initialParchment = saved ? saved === "parchment" : prefersLight;

  function setTheme(parchment) {
    document.body.classList.toggle("parchment", parchment);
    if (btn) {
      btn.setAttribute("aria-pressed", String(parchment));
      const icon = $(".theme-icon", btn);
      const text = $(".theme-text", btn);
      if (icon) icon.textContent = parchment ? "☀" : "☾";
      if (text) text.textContent = parchment ? "Parchment" : "Night";
    }
    store.set("theme", parchment ? "parchment" : "night");
  }

  setTheme(initialParchment);

  if (btn) {
    btn.addEventListener("click", () => {
      setTheme(!document.body.classList.contains("parchment"));
    });
  }

  /* ---------- Footer year ---------- */
  const yearEl = $("#year");
  if (yearEl) yearEl.textContent = new Date().getFullYear().toString();

  /* ---------- Email de-obfuscation ----------
     Assembled at runtime so the address never appears in the
     raw HTML, defeating basic scrapers/harvesters. */
  const emailLink = $("#email-link");
  const emailText = $("#email-text");
  if (emailLink && emailText) {
    const user = ["daniil", "stoljar"].join(".");
    const domain = ["gmail", "com"].join(".");
    const addr = user + "@" + domain;
    emailLink.setAttribute("href", "mailto:" + addr);
    emailText.textContent = addr;
  }
})();
