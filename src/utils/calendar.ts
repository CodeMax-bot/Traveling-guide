import { Spot } from "../types";

export function formatIcsDate(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getUTCFullYear()}${pad(date.getUTCMonth() + 1)}${pad(
    date.getUTCDate()
  )}T${pad(date.getUTCHours())}${pad(date.getUTCMinutes())}${pad(
    date.getUTCSeconds()
  )}Z`;
}

export function generateIcsString(tripTitle: string, spots: Spot[]): string {
  let ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//iOS Travel Route Planner//NONSGML v1.0//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
  ];

  spots.forEach((spot, idx) => {
    if (!spot.scheduledTime) return;

    const startTime = new Date(spot.scheduledTime);
    const endTime = new Date(startTime.getTime() + spot.durationMinutes * 60 * 1000);

    const uid = `spot-${spot.id}-${idx}@iostravelrouteplanner.com`;
    const dtStamp = formatIcsDate(new Date());
    const dtStart = formatIcsDate(startTime);
    const dtEnd = formatIcsDate(endTime);

    const description = [
      spot.description || "旅行景點",
      spot.notes ? `【我的備忘】: ${spot.notes}` : "",
      spot.customTip ? `【路線安排提示】: ${spot.customTip}` : "",
      spot.travelTimeToNextMinutes && spot.travelModeToNext
        ? `【交通提醒】: 完畢後前往下一景點(${spot.travelModeToNext})，大約需要 ${spot.travelTimeToNextMinutes} 分鐘`
        : "",
    ]
      .filter(Boolean)
      .join("\\n");

    ics = ics.concat([
      "BEGIN:VEVENT",
      `UID:${uid}`,
      `DTSTAMP:${dtStamp}`,
      `DTSTART:${dtStart}`,
      `DTEND:${dtEnd}`,
      `SUMMARY:${spot.order ? `[#${spot.order}] ` : ""}${spot.name}`,
      `DESCRIPTION:${description}`,
      `LOCATION:${spot.lat},${spot.lng}`,
      "STATUS:CONFIRMED",
      "SEQUENCE:0",
      "BEGIN:VALARM",
      "TRIGGER:-PT15M", // Alarm 15 minutes before
      "ACTION:DISPLAY",
      `DESCRIPTION:15 分鐘後準備前往下一景點: ${spot.name}`,
      "END:VALARM",
      "END:VEVENT",
    ]);
  });

  ics.push("END:VCALENDAR");
  return ics.join("\r\n");
}

export function downloadIcsFile(tripTitle: string, spots: Spot[]) {
  const content = generateIcsString(tripTitle, spots);
  const blob = new Blob([content], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  const fileName = `${tripTitle.replace(/\s+/g, "_")}_行程.ics`;
  link.setAttribute("download", fileName);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function getGoogleCalendarUrl(spot: Spot): string {
  if (!spot.scheduledTime) return "#";
  const start = new Date(spot.scheduledTime);
  const end = new Date(start.getTime() + spot.durationMinutes * 60 * 1000);

  const formatGoogleDate = (date: Date) => {
    return date.toISOString().replace(/-|:|\.\d\d\d/g, "");
  };

  const dates = `${formatGoogleDate(start)}/${formatGoogleDate(end)}`;
  const title = encodeURIComponent(spot.name);
  const descParts = [
    spot.description || "",
    spot.notes ? `備忘: ${spot.notes}` : "",
    spot.customTip ? `行程提示: ${spot.customTip}` : "",
  ].filter(Boolean);
  const details = encodeURIComponent(descParts.join("\n"));
  const location = encodeURIComponent(`${spot.lat},${spot.lng}`);

  return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${dates}&details=${details}&location=${location}`;
}
