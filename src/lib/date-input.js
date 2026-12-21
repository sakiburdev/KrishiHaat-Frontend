const DAY_MS = 24 * 60 * 60 * 1000;

// "2027-06-10" from a stored date, in Bangladesh time (the format a date input needs)
export const toDateInput = (value) =>
  new Date(value).toLocaleDateString("en-CA", { timeZone: "Asia/Dhaka" });

// Tomorrow in Bangladesh time: the earliest harvest date a new batch may have
export const tomorrowInput = () => toDateInput(Date.now() + DAY_MS);
