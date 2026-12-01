function BirthdayRsvp(app, section) {
  const { element, label, heading, icon, status, request, demoMode } = app;
  const form = element("form", { className: "paper-form", noValidate: true });
  const field = (key, control) => element("label", { className: "form-field" },
    label("span", key), control);
  const name = element("input", { name: "name", type: "text", required: true, maxLength: 80, autocomplete: "name" });
  const notes = element("textarea", { name: "notes", rows: 2, maxLength: 300 });
  const song = element("input", { name: "song", type: "text", maxLength: 120 });
  const guests = element("select", { name: "guests" });
  for (let n = 1; n <= CONFIG.rsvpMaxGuests; n++) guests.append(element("option", { value: n, textContent: n }));
  const guestsField = field("guests", guests);
  const yes = element("input", { type: "radio", name: "attending", value: "yes", checked: true });
  const no = element("input", { type: "radio", name: "attending", value: "no" });
  const choice = (key, radio) => element("label", { className: "attendance-option" }, radio, label("span", key));
  const choices = element("fieldset", { className: "attendance" }, label("legend", "coming"),
    element("div", { className: "attendance-options" }, choice("yes", yes), choice("no", no)));
  choices.addEventListener("change", () => { guestsField.hidden = guests.disabled = no.checked; });
  const submit = label("button", "sendRsvp", { className: "sticker-button", type: "submit" });
  const feedback = element("p", { className: "form-feedback", role: "status" });
  const update = status(feedback);
  const success = element("div", { className: "rsvp-sparkles", hidden: true, "aria-hidden": "true" },
    icon("spark"), BirthdayTiara("rsvp"), icon("star"));
  form.append(field("name", name), choices, guestsField, field("notes", notes), field("song", song));
  if (demoMode) form.append(label("p", "demoRsvp", { className: "form-storage-note" }));
  form.append(element("div", { className: "form-actions" }, submit, success), feedback);
  section.append(heading(section, "rsvp"), form);

  form.addEventListener("submit", async event => {
    event.preventDefault();
    if (submit.disabled) return;
    success.hidden = true;
    if (!name.value.trim()) {
      update("emptyInput");
      name.focus();
      return;
    }
    const isComing = yes.checked;
    submit.disabled = true;
    update("sending");
    try {
      await request({
        type: "rsvp", name: name.value.trim(), attending: isComing ? "yes" : "no",
        guests: isComing ? Number(guests.value) : 0, notes: notes.value.trim(), song: song.value.trim()
      });
      form.reset();
      guestsField.hidden = guests.disabled = false;
      success.hidden = !isComing;
      update(demoMode ? "demoRsvpSaved" : isComing ? "seeYou" : "declined");
    } catch {
      update(demoMode ? "demoSaveError" : "sendError");
    } finally {
      submit.disabled = false;
    }
  });
}
