function BirthdayDetails(app, section) {
  const { element, t, dynamic, label, heading } = app;
  const { dateTimeISO, timeZone, durationMinutes, location, theme, dressCode, rsvpBy, mapLink } = CONFIG.party;
  const start = new Date(dateTimeISO);
  const details = element("dl", { className: "detail-list" });
  const date = element("time", { dateTime: dateTimeISO });
  dynamic(() => {
    date.textContent = new Intl.DateTimeFormat(document.documentElement.lang, {
      year: "numeric", month: "long", day: "numeric", weekday: "short",
      hour: "numeric", minute: "2-digit", timeZone, timeZoneName: "short"
    }).format(start);
  });
  [
    ["where", label("span", location)],
    ["when", date],
    ["theme", label("span", theme)],
    ["dressCode", label("span", dressCode)],
    ["rsvpBy", label("span", rsvpBy)]
  ].forEach(([key, value], index) => {
    const strip = element("div", { className: "detail-strip" }, label("dt", key), element("dd", {}, value));
    strip.style.setProperty("--delay", index * 72 + "ms");
    details.append(strip);
  });

  const keys = ["days", "hours", "minutes", "seconds"];
  const digits = keys.map(() => element("span", { className: "count-number" }));
  const timer = element("div", { className: "countdown", role: "timer" },
    ...keys.map((key, index) => element("div", { className: "count-sticker" },
      digits[index], label("span", key, { className: "count-unit" }))));
  dynamic(() => timer.setAttribute("aria-label", t("countdown")));
  const celebration = label("p", "partyTime", { className: "party-time", hidden: true });
  const divisions = [86400, 3600, 60, 1];
  function tick() {
    const remaining = Math.max(0, Math.ceil((start.getTime() - Date.now()) / 1000));
    digits.forEach((digit, index) => {
      const value = Math.floor(remaining / divisions[index]);
      digit.textContent = String(index ? value % (index === 1 ? 24 : 60) : value).padStart(2, "0");
    });
    celebration.hidden = remaining > 0;
    if (remaining > 0) setTimeout(tick, 1000);
  }

  const buttons = element("div", { className: "section-actions" });
  if (mapLink) buttons.append(label("a", "map", {
    className: "sticker-button", href: mapLink, target: "_blank", rel: "noopener noreferrer"
  }));
  const calendar = label("button", "calendar", { className: "sticker-button", type: "button" });
  calendar.addEventListener("click", () => {
    const escape = (value) => value.replace(/[\\;,]/g, "\\$&").replace(/\r?\n/g, "\\n");
    const utc = (date) => date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
    const utf8 = new TextEncoder();
    const fold = (line) => {
      let output = "";
      let length = 0;
      for (const char of line) {
        const bytes = utf8.encode(char).length;
        if (length + bytes > 75) {
          output += "\r\n ";
          length = 1;
        }
        output += char;
        length += bytes;
      }
      return output;
    };
    const lines = [
      "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Birthday Invite//EN", "CALSCALE:GREGORIAN",
      "BEGIN:VEVENT", `UID:${utc(start)}@${window.location.host || "birthday-invite.local"}-${encodeURIComponent(window.location.pathname)}`,
      "DTSTAMP:" + utc(new Date()), "DTSTART:" + utc(start),
      "DTEND:" + utc(new Date(start.getTime() + durationMinutes * 60000)),
      "SUMMARY:" + escape(t(CONFIG.socialTitle)), "LOCATION:" + escape(t(location)),
      "DESCRIPTION:" + escape([t(theme), t(dressCode)].join("\n")), "END:VEVENT", "END:VCALENDAR"
    ];
    const url = URL.createObjectURL(new Blob([lines.map(fold).join("\r\n") + "\r\n"],
      { type: "text/calendar;charset=utf-8" }));
    const download = element("a", { href: url, download: t("calendarFile") });
    document.body.append(download);
    download.click();
    download.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  });
  buttons.append(calendar);
  section.append(heading(section, "details"), details, timer, celebration, buttons);
  tick();

  if ("IntersectionObserver" in window && !app.motion.matches) {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      details.classList.add("strips-arrived");
      observer.disconnect();
    }, { threshold: 0.2 });
    observer.observe(details);
  }
}
