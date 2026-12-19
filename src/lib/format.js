const DHAKA_OFFSET_MS = 6 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

export const formatBDT = (value) =>
  `৳${Number(value || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;

export const formatKg = (value) =>
  `${Number(value || 0).toLocaleString("en-IN")} kg`;

export const formatDate = (value) =>
  value
    ? new Date(value).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "Asia/Dhaka",
      })
    : "";

export const formatDateTime = (value) =>
  value
    ? new Date(value).toLocaleString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        timeZone: "Asia/Dhaka",
      })
    : "";

// Bangladesh time
const dhakaDay = (value) =>
  Math.floor((new Date(value).getTime() + DHAKA_OFFSET_MS) / DAY_MS);

export const daysUntil = (value) => dhakaDay(value) - dhakaDay(Date.now());

export const harvestCountdown = (value) => {
  const days = daysUntil(value);
  if (days > 1) return `${days} days to harvest`;
  if (days === 1) return "Harvest tomorrow";
  if (days === 0) return "Harvest today";
  return "Harvested";
};

export const initials = (name = "") =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("") || "U";

export const safeNext = (value) =>
  typeof value === "string" && value.startsWith("/") && !value.startsWith("//")
    ? value
    : null;
