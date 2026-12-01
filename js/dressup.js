function BirthdayDressup(app, section, ending) {
  const { element, t, dynamic, label, heading, icon, name, arc, photoPlaceholder } = app;
  const looks = CONFIG.looks;
  let current = 0;
  let finishedTurn;

  function portrait(look, inEnding = false) {
    const image = element("img", { className: "look-cutout", alt: "", draggable: false, hidden: true });
    const placeholder = photoPlaceholder(look.photo, "look-placeholder", "camera");
    const slot = element("div", { className: "look-portrait sticker-slap" }, placeholder, image);
    if (inEnding) slot.classList.add("ending-portrait");
    dynamic(() => { image.alt = t("lookPhoto", { ...name(), title: t(look.title) }); });
    image.addEventListener("load", () => {
      image.hidden = false;
      placeholder.hidden = true;
    });
    image.src = look.photo;
    return slot;
  }

  function item(look, source, index) {
    const image = element("img", { className: "look-cutout", alt: "", draggable: false });
    const number = element("span", { className: "look-item-number", textContent: String(index + 1), "aria-hidden": "true" });
    const sticker = element("li", { className: "look-item sticker-slap", hidden: true }, image, number);
    sticker.style.setProperty("--slap-delay", (470 + index * 85) + "ms");
    sticker.style.setProperty("--sticker-turn", [-7, 6, -4][index % 3] + "deg");
    dynamic(() => {
      image.alt = look.itemNames?.[index] ? t(look.itemNames[index]) : t("lookItem", { index: index + 1 });
    });
    image.addEventListener("load", () => { sticker.hidden = false; });
    image.src = source;
    return sticker;
  }

  function page(look) {
    const holes = element("div", { className: "look-holes", "aria-hidden": "true" },
      element("span"), element("span"), element("span"));
    const clock = typeof look.time === "string"
      ? element("p", { textContent: look.time, className: "look-time" })
      : label("p", look.time, { className: "look-time" });
    const items = element("ol", { className: "look-items" });
    (look.items ?? []).forEach((source, index) => {
      if (source) items.append(item(look, source, index));
    });
    return element("div", { className: "look-page" },
      element("span", { className: "look-frame", "aria-hidden": "true" }), holes,
      icon("star", "look-star look-star-top"), icon("spark", "look-star look-star-bottom"),
      label("h3", look.title, { className: "look-tape sticker-slap" }), clock, items, portrait(look));
  }

  const pages = looks.map(page);
  const pageStack = element("div", { id: "look-pages", className: "look-pages" }, ...pages);
  const tabs = looks.map((look, index) => {
    const tab = label("button", look.title, { type: "button", "aria-controls": pageStack.id });
    tab.addEventListener("click", () => turnTo(index));
    return tab;
  });
  const tabRail = element("div", { className: "look-tabs", role: "group" }, ...tabs);
  const arrow = (direction, className, text) => {
    const button = element("button", {
      className: "look-arrow " + className, type: "button", "aria-controls": pageStack.id, hidden: looks.length < 2
    }, element("span", { textContent: text, "aria-hidden": "true" }));
    dynamic(() => { button.setAttribute("aria-label", t(className)); });
    button.addEventListener("click", () => step(direction));
    return button;
  };
  const stage = element("div", { className: "lookbook-stage" }, pageStack, tabRail,
    arrow(-1, "previous", "<"), arrow(1, "next", ">"));

  const dots = looks.map(() => element("span"));
  const position = element("span", { className: "look-position", "aria-hidden": "true" });
  const live = element("span", { className: "sr-only", role: "status" });
  const note = element("span");
  section.append(heading(section, "dressUp", name), stage,
    element("p", { className: "look-note" }, icon("star"), note),
    element("div", { className: "look-caption" },
      element("div", { className: "look-dots", "aria-hidden": "true" }, ...dots), position, live));

  const endingTitle = arc("h2", "ending", 39, "ending-title");
  endingTitle.id = "ending-title";
  ending.setAttribute("aria-labelledby", endingTitle.id);
  const endingPortraits = looks.map(look => portrait(look, true));
  const endingGift = CONFIG.endingGift;
  const presents = Array.from({ length: 6 }, () => element("span", {
    className: "ending-present"
  }, element("span")));
  const giftPile = element("div", { className: "ending-gifts", "aria-hidden": "true" }, ...presents);
  const giftFallback = element("span", {
    className: "ending-present ending-present-center", "aria-hidden": "true"
  }, element("span"));
  const endingStage = element("div", { className: "ending-art" },
    BirthdayStickers(app, 21, "ending-confetti"), icon("spark", "ending-spark"),
    icon("star", "ending-star"), giftPile, ...endingPortraits, giftFallback);
  if (endingGift?.box) {
    const box = element("img", { className: "ending-box", alt: "", draggable: false });
    box.addEventListener("load", () => {
      const front = box.cloneNode();
      front.classList.add("ending-box-front");
      if (endingGift.frontEdge) front.style.clipPath = endingGift.frontEdge;
      giftFallback.replaceWith(box, front);
    }, { once: true });
    box.src = endingGift.box;
  }
  if (endingGift?.lid) {
    const lid = element("img", { className: "ending-lid", alt: "", draggable: false });
    lid.addEventListener("load", () => endingStage.append(lid), { once: true });
    lid.src = endingGift.lid;
  }
  ending.append(endingTitle, endingStage,
    label("a", "top", { href: "#top", className: "sticker-button" }));
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(([entry]) => {
      endingStage.classList.toggle("stickers-falling", entry.isIntersecting);
    });
    observer.observe(endingStage);
  } else endingStage.classList.add("stickers-falling");

  function renderCopy() {
    if (!looks.length) return;
    const title = t(looks[current].title);
    tabRail.setAttribute("aria-label", t("chooseLook"));
    note.textContent = t(looks[current].note);
    live.textContent = t("lookStatus", { title, index: current + 1, total: looks.length });
  }

  function renderSelection(outgoing = -1) {
    pages.forEach((sheet, index) => {
      sheet.classList.remove("look-leaving", "look-entering");
      sheet.hidden = index !== current && index !== outgoing;
      sheet.setAttribute("aria-hidden", String(index !== current));
      tabs[index].setAttribute("aria-pressed", String(index === current));
      dots[index].classList.toggle("selected", index === current);
      endingPortraits[index].hidden = index !== current;
    });
    position.textContent = `${current + 1}/${looks.length}`;
    renderCopy();
    if (outgoing >= 0) {
      pages[outgoing].classList.add("look-leaving");
      pages[current].classList.add("look-entering");
      finishedTurn = setTimeout(() => renderSelection(), app.motion.matches ? 170 : 1070);
    }
  }

  function turnTo(index) {
    if (index === current) return;
    clearTimeout(finishedTurn);
    const outgoing = current;
    current = index;
    renderSelection(outgoing);
  }

  function step(direction) {
    if (looks.length < 2) return;
    turnTo((current + direction + looks.length) % looks.length);
  }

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
    if (Math.abs(x) > 34 && Math.abs(x) > Math.abs(y) * 1.25) step(x < 0 ? 1 : -1);
  });
  stage.addEventListener("pointercancel", () => { touch = null; });

  section.hidden = !looks.length;
  if (looks.length) renderSelection();
  dynamic(renderCopy);
}
