// A calendar file with all-day reminders: a week ahead, or at 9 in the morning on the day (same). No email, no account.
export function text(items, now = new Date()) {
  const s = now.toISOString().replace(/[-:]|\.\d+/g, ""), e = x => String(x).replace(/([,;\\])/g, "\\$1").replace(/\n/g, "\\n");
  return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Who Pays Tonight//EN", ...items.flatMap((i, n) => ["BEGIN:VEVENT", `UID:${i.date}-${n}-${s}@whopaystonight`, "DTSTAMP:" + s, "DTSTART;VALUE=DATE:" + i.date.replaceAll("-", ""), "SUMMARY:" + e(i.title), "DESCRIPTION:" + e(i.note || ""), "BEGIN:VALARM", i.same ? "TRIGGER:PT9H" : "TRIGGER:-P7D", "ACTION:DISPLAY", "DESCRIPTION:" + e(i.title), "END:VALARM", "END:VEVENT"]), "END:VCALENDAR", ""].join("\r\n");
}
export function ics(items, name) { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text(items)], { type: "text/calendar" })); a.download = name + ".ics"; document.body.append(a); a.click(); a.remove(); }
