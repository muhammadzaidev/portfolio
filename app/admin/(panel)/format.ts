/** A date and time, in the time zone set under Contact details. */
export const formatTime = (time: string, timeZone: string) =>
  new Date(time).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone });
