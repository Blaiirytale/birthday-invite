function BirthdayDressup(app, section, ending) {
  const { element, t, dynamic, label, heading, icon, name, arc, photoPlaceholder } = app;
  let current = 0;
  const outfits = CONFIG.outfits;
  const figures = [];

  function buildDoll() {
    const layers = element("div", { className: "doll-layers" });
    const body = element("img", { className: "doll-body", src: CONFIG.dollBody, alt: "", draggable: false });
    const head = element("img", { alt: "", draggable: false, hidden: true });
    const fallback = photoPlaceholder(CONFIG.headPhoto, "head-placeholder", "heart");
    const headSlot = element("div", { className: "doll-head" }, fallback, head);
    Object.assign(headSlot.style, CONFIG.dollHeadPosition);
    dynamic(() => { head.alt = t("head", name()); });
    head.addEventListener("load", () => {
      fallback.hidden = true;
      head.hidden = false;
    });
    head.src = CONFIG.headPhoto;
    const rustle = element("div", { className: "doll-rustle" }, body, layers, headSlot);
    const doll = element("div", { className: "paper-doll" }, rustle);
    figures.push({ doll, rustle, layers, worn: null });
    return doll;
  }

  for (const outfit of outfits) {
    const preload = new Image();
    preload.src = outfit.img;
  }
  const previous = element("button", { type: "button", className: "outfit-arrow previous", textContent: "<" });
  const next = element("button", { type: "button", className: "outfit-arrow next", textContent: ">" });
  const stage = element("div", { className: "outfit-stage" }, buildDoll(), previous, next);
  const outfitName = element("p", { className: "outfit-name" });
  const dots = element("div", { className: "outfit-dots", "aria-hidden": "true" },
    ...outfits.map(() => element("span")));
  const position = element("span", { className: "outfit-position", "aria-hidden": "true" });
  const live = element("span", { className: "sr-only", role: "status" });
  const endingTitle = arc("h2", "ending", 39, "ending-title");
  endingTitle.id = "ending-title";
  ending.setAttribute("aria-labelledby", endingTitle.id);
  const endingStage = element("div", { className: "ending-art" },
    BirthdayStickers(app, 15, "ending-confetti"), icon("spark", "ending-spark"), buildDoll());
  section.append(heading(section, "dressUp", name), stage,
    element("div", { className: "outfit-caption" }, outfitName, dots, position, live));
  ending.append(endingTitle, endingStage,
    label("a", "top", { href: "#top", className: "sticker-button" }));
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(([entry]) => {
      endingStage.classList.toggle("stickers-falling", entry.isIntersecting);
    });
    observer.observe(endingStage);
  } else endingStage.classList.add("stickers-falling");

  function renderStatus() {
    const outfit = t(outfits[current].label);
    outfitName.textContent = outfit;
    position.textContent = `${current + 1}/${outfits.length}`;
    [...dots.children].forEach((dot, index) => dot.classList.toggle("selected", index === current));
    live.textContent = t("outfitStatus", { outfit, index: current + 1, total: outfits.length });
    previous.setAttribute("aria-label", t("previous"));
    next.setAttribute("aria-label", t("next"));
  }

  function renderOutfits(direction) {
    figures.forEach(({ doll, rustle, layers, worn }, index) => {
      const animate = Boolean(direction) && index === 0;
      const fresh = element("div", { className: "outfit-layer" },
        element("img", { className: "outfit-image", src: outfits[current].img, alt: "", draggable: false }),
        element("img", { className: "fold-tabs", src: CONFIG.dollTabs, alt: "", draggable: false }));
      if (animate) {
        layers.querySelector(".outfit-leave")?.remove();
        doll.style.setProperty("--direction", direction);
        fresh.classList.add("outfit-enter");
        if (!app.motion.matches) {
          rustle.getAnimations().forEach(animation => animation.cancel());
          rustle.animate([
            { rotate: "0deg" }, { rotate: "1.7deg" }, { rotate: "-1.3deg" },
            { rotate: ".65deg" }, { rotate: "0deg" }
          ], { duration: 480, easing: "ease-out" });
        }
        if (worn) {
          worn.classList.remove("outfit-enter");
          worn.classList.add("outfit-leave");
          setTimeout(() => worn.remove(), 760);
        }
      } else worn?.remove();
      layers.append(fresh);
      figures[index].worn = fresh;
    });
  }

  function switchOutfit(direction) {
    current = (current + direction + outfits.length) % outfits.length;
    renderOutfits(direction);
    renderStatus();
  }

  previous.addEventListener("click", () => switchOutfit(-1));
  next.addEventListener("click", () => switchOutfit(1));
  previous.hidden = next.hidden = outfits.length < 2;
  let touch;
  stage.addEventListener("pointerdown", event => {
    if (event.pointerType === "mouse" || !event.isPrimary || event.target.closest("button")) return;
    touch = { id: event.pointerId, x: event.clientX, y: event.clientY };
  });
  stage.addEventListener("pointerup", event => {
    if (touch?.id !== event.pointerId) return;
    const x = event.clientX - touch.x;
    const y = event.clientY - touch.y;
    touch = null;
    if (outfits.length > 1 && Math.abs(x) > 34 && Math.abs(x) > Math.abs(y) * 1.25) {
      switchOutfit(x < 0 ? 1 : -1);
    }
  });
  stage.addEventListener("pointercancel", () => { touch = null; });
  renderOutfits(0);
  dynamic(renderStatus);
}
