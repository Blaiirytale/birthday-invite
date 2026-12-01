function BirthdayWishes(app, section) {
  const { element, label, heading, status, request } = app;
  const form = element("form", { className: "paper-form wish-form", noValidate: true });
  const name = element("input", { name: "name", type: "text", required: true, maxLength: 80, autocomplete: "name" });
  const message = element("textarea", { name: "message", required: true, rows: 3, maxLength: 200 });
  const submit = label("button", "sendWish", { className: "sticker-button", type: "submit" });
  const feedback = element("p", { className: "form-feedback", role: "status" });
  const update = status(feedback);
  const wall = element("ul", { className: "wish-wall" });
  const wallMessage = element("p", { className: "wall-message", role: "status" });
  const updateWall = status(wallMessage);
  const retry = label("button", "retry", { className: "sticker-button retry", type: "button", hidden: true });
  const colors = ["pink", "lilac", "lime", "yellow"];
  let nextColor = 0;
  let requestInProgress = false;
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

  async function load() {
    requestInProgress = true;
    retry.hidden = true;
    updateWall("loading");
    try {
      const data = await request();
      const incoming = data.wishes.filter(wish => typeof wish?.message === "string" && typeof wish?.name === "string");
      // Keep notes submitted while this GET was pending. Server timestamps reconcile any overlap.
      const confirmed = new Set(local.filter(item => item.wish).map(item => wishKey(item.wish)));
      remote.clear();
      const loaded = incoming.filter(wish => !confirmed.has(wishKey(wish))).map(wish => {
        const note = makeNote(wish);
        remote.set(wishKey(wish), note);
        return note;
      });
      wall.replaceChildren(...local.map(item => item.note), ...loaded);
      updateWall(wall.children.length ? undefined : "empty");
    } catch {
      updateWall("loadError");
      retry.hidden = false;
    } finally {
      requestInProgress = false;
    }
  }

  form.append(
    element("label", { className: "form-field" }, label("span", "name"), name),
    element("label", { className: "form-field" }, label("span", "message"), message),
    submit, feedback
  );
  section.append(heading(section, "wishes"), form, wallMessage, retry, wall);
  retry.addEventListener("click", load);
  if (CONFIG.sheetEndpoint.trim()) load();
  else {
    update("setup");
    updateWall("empty");
  }

  form.addEventListener("submit", async event => {
    event.preventDefault();
    if (submit.disabled) return;
    if (!CONFIG.sheetEndpoint.trim()) { update("setup"); return; }
    const draft = { name: name.value.trim(), message: message.value.trim() };
    if (!draft.name || !draft.message) {
      update("emptyInput");
      (draft.name ? message : name).focus();
      return;
    }
    const item = { note: makeNote(draft, true) };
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
    } catch {
      item.note.remove();
      local.splice(local.indexOf(item), 1);
      if (!wall.children.length && !requestInProgress && retry.hidden) updateWall("empty");
      update("sendError");
    } finally {
      submit.disabled = false;
    }
  });
}
