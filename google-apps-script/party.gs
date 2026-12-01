const TABS = {
  RSVP: ["timestamp", "name", "attending", "guests", "notes", "song", "lang"],
  Wishes: ["timestamp", "name", "message"]
};

// Run once from the editor while this script is bound to the host's spreadsheet.
function setupParty() {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  if (!book) throw new Error("Open Apps Script from your party spreadsheet.");
  PropertiesService.getScriptProperties().setProperty("PARTY_SHEET_ID", book.getId());
  Object.keys(TABS).forEach(name => {
    const tab = book.getSheetByName(name) || book.insertSheet(name);
    if (tab.getLastRow() === 0) tab.appendRow(TABS[name]);
  });
}

function doPost(e) {
  try {
    const body = e && e.postData && e.postData.contents;
    if (!body || body.length > 8000) return json({ ok: false });
    const data = JSON.parse(body);
    const name = trim(data.name, 80);
    if (!name) return json({ ok: false });
    const timestamp = new Date();
    if (data.type === "rsvp") {
      const attending = data.attending;
      if (attending !== "yes" && attending !== "no") return json({ ok: false });
      const guests = attending === "yes" ? Number(data.guests) : 0;
      if (attending === "yes" && (!Number.isInteger(guests) || guests < 1 || guests > 100)) {
        return json({ ok: false });
      }
      append("RSVP", [timestamp, literal(name), attending, guests,
        literal(trim(data.notes, 300)), literal(trim(data.song, 120)), data.lang === "zh" ? "zh" : "en"]);
      return json({ ok: true });
    }
    if (data.type === "wish") {
      const message = trim(data.message, 200);
      if (!message) return json({ ok: false });
      append("Wishes", [timestamp, literal(name), literal(message)]);
      return json({ ok: true, wish: { timestamp: timestamp.toISOString(), name, message } });
    }
    return json({ ok: false });
  } catch (error) {
    console.error(error);
    return json({ ok: false });
  }
}

function doGet(e) {
  try {
    const tab = sheet("Wishes");
    const before = Number(e && e.parameter && e.parameter.before);
    const last = Math.min(tab.getLastRow(), Number.isSafeInteger(before) && before >= 2 ? before - 1 : Infinity);
    const count = Math.max(0, Math.min(100, last - 1));
    const wishes = count ? tab.getRange(last - count + 1, 1, count, 3).getValues().reverse()
      .filter(row => row[1] && row[2])
      .map(([timestamp, name, message]) => ({
        timestamp: timestamp instanceof Date ? timestamp.toISOString() : String(timestamp),
        name: String(name),
        message: String(message)
      })) : [];
    const nextBefore = last - count + 1;
    return json({ ok: true, wishes, nextBefore: nextBefore > 2 ? nextBefore : null });
  } catch (error) {
    console.error(error);
    return json({ ok: false });
  }
}

function sheet(name) {
  const id = PropertiesService.getScriptProperties().getProperty("PARTY_SHEET_ID");
  if (!id) throw new Error("Run setupParty before deploying.");
  return SpreadsheetApp.openById(id).getSheetByName(name);
}

function append(tabName, row) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    sheet(tabName).appendRow(row);
    SpreadsheetApp.flush();
  } finally {
    lock.releaseLock();
  }
}

function trim(value, length) {
  if (typeof value !== "string") return "";
  return Array.from(value.trim()).slice(0, length).join("").trim();
}

function literal(value) {
  // Preserve guest input as plain text, including input beginning with a formula marker.
  return value ? "'" + value : "";
}

function json(value) {
  return ContentService.createTextOutput(JSON.stringify(value)).setMimeType(ContentService.MimeType.JSON);
}
