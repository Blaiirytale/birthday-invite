function BirthdayTiara(id) {
  const tiara = document.createElement("span");
  tiara.className = "tiara-art";
  tiara.setAttribute("aria-hidden", "true");
  tiara.innerHTML = `<svg viewBox="0 0 210 107" focusable="false">
    <defs>
      <linearGradient id="${id}-chrome" x1="0" y1="0" x2=".28" y2="1" gradientUnits="objectBoundingBox">
        <stop stop-color="#e7e3f3"/><stop offset=".23" stop-color="#fff"/>
        <stop offset=".43" stop-color="#a0a9d0"/><stop offset=".55" stop-color="#f9ffff"/>
        <stop offset=".69" stop-color="#6877ae"/><stop offset=".83" stop-color="#fdf5ff"/>
        <stop offset="1" stop-color="#aeb8da"/>
      </linearGradient>
      <linearGradient id="${id}-gem" x1="0" y1="0" x2=".8" y2="1" gradientUnits="objectBoundingBox">
        <stop stop-color="#fff0fa"/><stop offset=".44" stop-color="#ff82ce"/><stop offset="1" stop-color="#e14da5"/>
      </linearGradient>
    </defs>
    <g fill="none" stroke-linecap="round" stroke-linejoin="round">
      <path d="M22 87 10 48Q32 65 46 48Q56 33 49 20Q71 29 79 56Q90 26 105 10Q120 26 131 56Q140 29 161 20Q154 34 164 48Q178 65 200 48L188 87Q104 112 22 87Z" fill="url(#${id}-chrome)" stroke="#2335a0" stroke-width="3"/>
      <path d="M23 80Q105 101 188 80M34 73Q52 78 65 73Q79 68 65 54M176 73Q158 78 145 73Q131 68 145 54" stroke="#455698" stroke-width="2.6"/>
      <path d="M23 84Q105 106 188 84M21 62 27 75M189 63 183 74" stroke="#fff" stroke-width="2.7"/>
      <path d="M105 75C99 70 78 58 82 44C85 34 100 33 105 46C111 33 125 34 128 44C132 58 111 71 105 75Z" fill="url(#${id}-gem)" stroke="#2335a0" stroke-width="2.8"/>
      <path d="M88 46Q91 41 97 45M108 63 120 53" stroke="#fff" stroke-width="2"/>
    </g>
    <g fill="#ffe5f8" stroke="#2335a0" stroke-width="1.5">
      <circle cx="10" cy="48" r="4.5"/><circle cx="49" cy="20" r="5"/><circle cx="105" cy="10" r="5.5"/><circle cx="161" cy="20" r="5"/><circle cx="200" cy="48" r="4.5"/>
    </g>
  </svg>`;
  if (CONFIG.tiaraPhoto) {
    const photo = new Image();
    photo.alt = "";
    photo.draggable = false;
    photo.addEventListener("load", () => tiara.replaceChildren(photo));
    photo.src = CONFIG.tiaraPhoto;
  }
  return tiara;
}

function BirthdayStickers(app, count, className) {
  const layer = app.element("div", { className, "aria-hidden": "true" });
  const shapes = ["star", "heart", "spark"];
  const colors = ["var(--lime)", "var(--yellow)", "var(--lilac)", "var(--hot)", "var(--ink)"];
  for (let i = 0; i < count; i++) {
    const sticker = app.icon(shapes[i % shapes.length], "paper-bit");
    sticker.style.setProperty("--x", `${4 + (i * 31) % 92}%`);
    sticker.style.setProperty("--travel-x", `${(i % 2 ? 1 : -1) * (28 + (i * 23) % 130)}px`);
    sticker.style.setProperty("--travel-y", `${(i * 41) % 210 - 113}px`);
    sticker.style.setProperty("--spin", `${(i * 137) % 420 - 210}deg`);
    sticker.style.setProperty("--delay", `${i * 27}ms`);
    sticker.style.setProperty("--sticker-color", colors[i % colors.length]);
    layer.append(sticker);
  }
  return layer;
}

function BirthdayIntro(app, section) {
  const { element, t, dynamic, label, icon, name, arc, photoPlaceholder } = app;
  const title = arc("h1", CONFIG.headline, 42, "opening-headline");
  title.id = "invite-title";
  section.setAttribute("aria-labelledby", title.id);
  const age = element("div", { className: "age", textContent: CONFIG.age, "aria-hidden": "true" });
  const photo = element("div", { className: "photo-paper" });
  const placeholder = photoPlaceholder(CONFIG.babyPhoto, "baby-placeholder", "camera");
  photo.append(placeholder);
  BirthdayPhoto(CONFIG.babyPhoto, CONFIG.babyPhotoStyle, placeholder, (node) => {
    dynamic(() => {
      const text = t("photo", name());
      if (node instanceof HTMLImageElement) node.alt = text;
      else node.setAttribute("aria-label", text);
    });
  });

  const crownCopy = label("span", "crown", { className: "crown-hint" });
  const crown = element("button", { className: "crown-button", type: "button" }, BirthdayTiara("opening"), crownCopy);
  const stage = element("div", { className: "opening-art" }, age,
    icon("spark", "hero-spark hero-spark-left"), icon("star", "hero-star"),
    icon("heart", "hero-heart"), icon("spark", "hero-spark hero-spark-right"), icon("wiggle", "hero-wiggle"),
    photo, crown);
  const confetti = BirthdayStickers(app, 22, "crown-confetti");
  stage.append(confetti);
  const subline = arc("p", CONFIG.subline, -33, "opening-subline");
  const next = label("a", "letsParty", { href: "#details", className: "sticker-button party-next", hidden: true });
  const cue = label("a", "scroll", { href: "#details", className: "scroll-cue" });
  const footer = element("div", { className: "opening-actions" }, cue, next);
  section.append(title, stage, subline, footer);

  crown.addEventListener("click", () => {
    if (section.classList.contains("crowned")) return;
    section.classList.add("crowned", "crown-celebration");
    crown.tabIndex = -1;
    crown.setAttribute("aria-disabled", "true");
    cue.hidden = true;
    next.hidden = false;
    next.focus({ preventScroll: true });
    setTimeout(() => section.classList.remove("crown-celebration"), 1550);
  });
}
