function BirthdayWishes(app, section, standalone) {
  const { element, label, heading, status, request, name: birthdayName, demoMode } = app;
  const form = element("form", { className: "paper-form wish-form", noValidate: true });
  const name = element("input", { name: "name", type: "text", required: true, maxLength: 80, autocomplete: "name" });
  const message = element("textarea", { name: "message", required: true, rows: 3, maxLength: 200 });
  const submit = label("button", "sendWish", { className: "sticker-button", type: "submit" });
  const feedback = element("p", { className: "form-feedback", role: "status" });
  const update = status(feedback);
  const wall = element("ul", { id: "wish-notes", className: "wish-wall" });
  const wallMessage = element("p", { className: "wall-message", role: "status" });
  const updateWall = status(wallMessage);
  const retry = label("button", "retry", { className: "sticker-button retry", type: "button", hidden: true });
  const older = standalone
    ? label("button", "olderWishes", { className: "sticker-button older-wishes", type: "button", hidden: true })
    : null;
  const viewWish = standalone
    ? label("a", "viewWish", { className: "wish-return", href: "#wish-notes", hidden: true })
    : null;
  const colors = ["pink", "lilac", "lime", "yellow"];
  let nextColor = 0;
  let requestInProgress = false;
  let nextBefore;
  const local = [];
  const remote = new Map();
  const wishKey = ({ timestamp, name, message }) => JSON.stringify([timestamp, name, message]);

  function makeNote(wish, pop = false) {
    const index = nextColor++;
    const note = element("li", { className: "wish-note " + colors[index % colors.length] },
      element("p", { textContent: wish.message }),
      element("p", { className: "wish-author", textContent: wish.name }));
    note.style.setProperty("--tilt", [-3, 2, -1, 3][index % 4] + "deg");
    note.classList.toggle("wish-pop", pop);
    return note;
  }

  async function load(more = false) {
    if (requestInProgress) return;
    requestInProgress = true;
    retry.hidden = true;
    if (more) older.disabled = true;
    else updateWall("loading");
    try {
      const data = await request(null, more ? { before: nextBefore } : null);
      const incoming = data.wishes.filter(wish => typeof wish?.message === "string" && typeof wish?.name === "string");
      // Keep notes submitted while this GET was pending. Server timestamps reconcile any overlap.
      const confirmed = new Set(local.filter(item => item.wish).map(item => wishKey(item.wish)));
      if (!more) remote.clear();
      const loaded = incoming.filter(wish => !confirmed.has(wishKey(wish)) && !remote.has(wishKey(wish))).map(wish => {
        const note = makeNote(wish);
        remote.set(wishKey(wish), note);
        return note;
      });
      if (more) wall.append(...loaded);
      else wall.replaceChildren(...local.map(item => item.note), ...loaded);
      if (older) {
        nextBefore = Number.isSafeInteger(data.nextBefore) && data.nextBefore > 2 ? data.nextBefore : undefined;
        older.hidden = !nextBefore;
      }
      updateWall(wall.children.length ? undefined : "empty");
    } catch {
      updateWall("loadError");
      retry.hidden = more;
    } finally {
      requestInProgress = false;
      if (older) older.disabled = false;
    }
  }

  form.append(
    element("label", { className: "form-field" }, label("span", "name"), name),
    element("label", { className: "form-field" }, label("span", "message"), message)
  );
  const storageNote = label("p", demoMode ? "demoWish" : "publicWish", { className: "form-storage-note" });
  if (!standalone || !demoMode) form.append(storageNote);
  form.append(submit, feedback);
  if (standalone) {
    form.id = "write-a-wish";
    form.append(viewWish);
    const formHeading = label("h2", "writeWish", { id: "write-wish-title", className: "write-wish-title" });
    form.setAttribute("aria-labelledby", formHeading.id);
    form.prepend(formHeading);
    const nav = element("div", { className: "section-actions wishes-nav" },
      label("a", "writeWish", { className: "sticker-button", href: "#write-a-wish" }),
      label("a", "backToInvite", { className: "wish-return", href: "./#wishes" }));
    section.append(heading(section, "wishesTitle", birthdayName, "h1"), nav);
    if (demoMode) section.append(storageNote);
    section.append(wall, wallMessage, retry, older, form);
    older.addEventListener("click", () => load(true));
  } else {
    const link = label("a", "allWishes", { className: "sticker-button all-wishes-link", href: "wishes.html" });
    section.append(heading(section, "wishes"), link, form, wallMessage, retry, wall);
  }
  retry.addEventListener("click", () => load());
  load();

  form.addEventListener("submit", async event => {
    event.preventDefault();
    if (submit.disabled) return;
    const draft = { name: name.value.trim(), message: message.value.trim() };
    if (!draft.name || !draft.message) {
      update("emptyInput");
      (draft.name ? message : name).focus();
      return;
    }
    const item = { note: makeNote(draft, true) };
    if (viewWish) viewWish.hidden = true;
    local.unshift(item);
    wall.prepend(item.note);
    if (!requestInProgress && retry.hidden) updateWall();
    submit.disabled = true;
    update("sending");
    try {
      const result = await request({ type: "wish", ...draft });
      item.wish = result.wish;
      if (item.wish) {
        const key = wishKey(item.wish);
        remote.get(key)?.remove();
        remote.delete(key);
      }
      form.reset();
      update("posted");
      if (viewWish) viewWish.hidden = false;
    } catch {
      item.note.remove();
      local.splice(local.indexOf(item), 1);
      if (!wall.children.length && !requestInProgress && retry.hidden) updateWall("empty");
      update(demoMode ? "demoSaveError" : "sendError");
    } finally {
      submit.disabled = false;
    }
  });
}
