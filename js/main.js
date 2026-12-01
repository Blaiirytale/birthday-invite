(() => {
  const element = (tag, props = {}, ...children) => {
    const node = document.createElement(tag);
    for (const [key, value] of Object.entries(props)) {
      if (key.startsWith("aria-") || key.startsWith("data-")) node.setAttribute(key, value);
      else node[key] = value;
    }
    node.append(...children);
    return node;
  };

  let lang = CONFIG.defaultLang === "zh" ? "zh" : "en";
  try {
    const saved = localStorage.getItem("birthday-language");
    if (saved === "en" || saved === "zh") lang = saved;
  } catch { /* Storage can be disabled. */ }

  const renderers = [];
  const t = (value, replacements = {}) => {
    const pair = typeof value === "string" ? CONFIG.copy[value] : value;
    return (pair?.[lang] ?? pair?.en ?? "").replace(/\{(\w+)\}/g,
      (token, key) => replacements[key] ?? token);
  };
  const dynamic = (render) => {
    renderers.push(render);
    render();
  };
  const label = (tag, key, props, replacements) => {
    const node = element(tag, props);
    dynamic(() => { node.textContent = t(key, typeof replacements === "function" ? replacements() : replacements); });
    return node;
  };
  const heading = (section, key, replacements, tag = "h2") => {
    const title = label(tag, key, { className: "section-title", id: section.id + "-title" }, replacements);
    section.setAttribute("aria-labelledby", title.id);
    return title;
  };
  const name = () => ({ name: t(CONFIG.name) });
  const motion = matchMedia("(prefers-reduced-motion: reduce)");

  const icons = {
    star: '<path d="M50 2 61 35 97 20 74 50 97 77 62 67 50 98 38 67 3 80 26 50 3 22 39 35Z"/>',
    spark: '<path d="M50 2Q54 45 98 50Q54 54 50 98Q46 54 2 50Q46 45 50 2Z"/>',
    heart: '<path d="M50 90C41 80 5 60 5 33C5 8 37 3 50 28C63 3 95 8 95 33C95 60 59 80 50 90Z"/>',
    wiggle: '<path d="M4 66q12-40 31-16t30 0q14-24 31-16" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round"/>',
    camera: '<g fill="none" stroke="currentColor" stroke-width="6" stroke-linejoin="round"><path d="M12 32h19l7-11h24l7 11h19v46H12Z"/><circle cx="50" cy="54" r="13"/><path d="M73 41h7"/></g>',
    music: '<path fill="none" stroke="currentColor" stroke-width="7" stroke-linejoin="round" d="M41 72V27l41-11v45M41 41l41-11"/><ellipse cx="28" cy="73" rx="14" ry="10"/><ellipse cx="69" cy="62" rx="14" ry="10"/>',
    pause: '<path d="M30 23h13v54H30zm27 0h13v54H57z"/>'
  };
  function icon(key, className = "") {
    const wrapper = element("span", { className: "icon " + className, "aria-hidden": "true" });
    wrapper.innerHTML = '<svg viewBox="0 0 100 100" focusable="false">' + icons[key] + '</svg>';
    return wrapper;
  }

  function photoPlaceholder(src, className, iconName) {
    const node = element("div", { className: "photo-empty " + className, role: "img" });
    const file = src.split("/").pop().split(/[?#]/)[0];
    node.append(icon(iconName), label("span", "placeholder", {}, { file }));
    dynamic(() => node.setAttribute("aria-label", t("placeholder", { file })));
    return node;
  }

  function arc(tag, value, bend, className) {
    const title = element(tag, { className: "arc-title " + className });
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 400 94");
    svg.setAttribute("aria-hidden", "true");
    const accessible = element("span", { className: "sr-only" });
    title.append(accessible, svg);
    dynamic(() => {
      const text = t(value);
      accessible.textContent = text;
      const letters = [...text.toLocaleUpperCase(lang === "en" ? "en" : "zh-Hant")];
      const widths = letters.map(letter => (
        /\s/u.test(letter) ? 0.37 : /[\u3000-\uFFFF]/u.test(letter) ? 1.06 :
          /[I1'’!]/u.test(letter) ? 0.4 : /[MW]/u.test(letter) ? 1.04 : 0.84
      ));
      const total = widths.reduce((sum, width) => sum + width, 0);
      const size = Math.min(56, 349 / Math.max(total, 1));
      let cursor = 200 - total * size / 2;
      svg.replaceChildren();
      letters.forEach((letter, index) => {
        const width = widths[index] * size;
        const center = cursor + width / 2;
        cursor += width;
        if (!letter.trim()) return;
        const offset = (center - 200) / 179;
        const y = 51 + bend * (offset ** 2 - 0.42);
        const rotation = bend * offset * 0.73 + [0, -4, 2, -2, 4][index % 5];
        const glyph = document.createElementNS(svg.namespaceURI, "text");
        glyph.setAttribute("x", center);
        glyph.setAttribute("y", y);
        glyph.setAttribute("font-size", size);
        glyph.setAttribute("transform", `rotate(${rotation} ${center} ${y})`);
        glyph.style.setProperty("--letter-delay", `${index * 24}ms`);
        glyph.textContent = letter;
        svg.append(glyph);
      });
    });
    return title;
  }

  const sheetEndpoint = CONFIG.sheetEndpoint.trim();
  const demoMode = !sheetEndpoint;
  const demoKey = "birthday-demo:" + new URL(".", location.href).pathname;

  function demoRequest(payload, query) {
    const key = demoKey + (payload?.type === "rsvp" ? ":rsvps" : ":wishes");
    const entries = JSON.parse(localStorage.getItem(key) ?? "[]");
    if (payload?.type === "rsvp") {
      entries.push({ ...payload, lang, timestamp: new Date().toISOString() });
      localStorage.setItem(key, JSON.stringify(entries));
      return { ok: true };
    }
    if (payload?.type === "wish") {
      const wish = { name: payload.name, message: payload.message, timestamp: new Date().toISOString() };
      entries.push(wish);
      localStorage.setItem(key, JSON.stringify(entries));
      return { ok: true, wish };
    }
    const end = query ? Math.min(entries.length, query.before - 2) : entries.length;
    const start = Math.max(0, end - 100);
    return { ok: true, wishes: entries.slice(start, end).reverse(), nextBefore: start ? start + 2 : null };
  }

  async function request(payload, query) {
    if (demoMode) return demoRequest(payload, query);
    const options = { credentials: "omit", redirect: "follow" };
    const url = new URL(sheetEndpoint, location.href);
    if (payload) Object.assign(options, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=UTF-8" },
      body: JSON.stringify({ ...payload, lang })
    });
    else {
      options.cache = "no-store";
      if (query) {
        for (const [key, value] of Object.entries(query)) url.searchParams.set(key, value);
      }
    }
    const response = await fetch(url, options);
    if (!response.ok) throw new Error("Sheet request failed");
    const data = await response.json();
    if (data.ok !== true) throw new Error("Sheet did not confirm the request");
    return data;
  }

  function status(node) {
    let key;
    dynamic(() => { node.textContent = key ? t(key) : ""; });
    return (next) => {
      key = next;
      node.textContent = key ? t(key) : "";
    };
  }

  const app = { element, t, dynamic, label, heading, icon, name, motion, photoPlaceholder, arc, request, status, demoMode };
  const sections = Object.fromEntries([...document.querySelectorAll("main > section")].map(node => [node.id, node]));
  const wishesPage = sections.wishes.hasAttribute("data-wishes-page");

  const brand = document.querySelector("#brand");
  brand.append(icon("spark"), label("span", CONFIG.name));
  const languages = document.querySelector("#languages");
  const languageButtons = [...languages.querySelectorAll("button")];
  dynamic(() => {
    document.documentElement.lang = lang === "zh" ? "zh-Hant" : "en";
    document.title = wishesPage ? t("wishesTitle", name()) : t(CONFIG.socialTitle);
    document.querySelector('[property="og:title"]').content = document.title;
    document.querySelector('[property="og:image"]').content = new URL(CONFIG.ogPhoto, location.href).href;
    languages.setAttribute("aria-label", t("language"));
    languageButtons.forEach(button => {
      button.textContent = t(button.dataset.lang === "en" ? "english" : "chinese");
      button.setAttribute("aria-pressed", String(button.dataset.lang === lang));
    });
  });
  languages.addEventListener("click", event => {
    const button = event.target.closest("button[data-lang]");
    if (!button || button.dataset.lang === lang) return;
    lang = button.dataset.lang;
    try { localStorage.setItem("birthday-language", lang); } catch { /* Optional persistence. */ }
    renderers.forEach(render => render());
  });

  if (CONFIG.music) {
    const music = document.querySelector(".music");
    const audio = new Audio();
    audio.preload = "none";
    audio.src = CONFIG.music;
    audio.loop = true;
    music.hidden = false;
    const musicStatus = status(document.querySelector("#music-status"));
    const updateMusic = () => {
      music.replaceChildren(icon(audio.paused ? "music" : "pause"));
      music.setAttribute("aria-label", t(audio.paused ? "play" : "pause"));
    };
    dynamic(updateMusic);
    audio.addEventListener("play", updateMusic);
    audio.addEventListener("pause", updateMusic);
    music.addEventListener("click", async () => {
      musicStatus();
      if (audio.paused) {
        try { await audio.play(); } catch { musicStatus("musicError"); }
      } else audio.pause();
    });
  }

  if (sections.opening) {
    BirthdayIntro(app, sections.opening);
    BirthdayDetails(app, sections.details);
    BirthdayDressup(app, sections["dress-up"], sections.ending);
    BirthdayRsvp(app, sections.rsvp);
  }
  BirthdayWishes(app, sections.wishes, wishesPage);

  for (const anchor of document.querySelectorAll('a[href^="#"]')) {
    anchor.addEventListener("click", event => {
      const target = document.querySelector(anchor.hash);
      if (!target) return;
      event.preventDefault();
      if (location.hash !== anchor.hash) history.pushState(null, "", anchor.hash);
      target.tabIndex = -1;
      target.focus({ preventScroll: true });
      target.scrollIntoView({ behavior: motion.matches ? "instant" : "smooth" });
    });
  }
})();
