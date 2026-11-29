/** Formats an instant for a datetime-local control without changing its local wall time. */
export function toDateTimeLocal(date: Date): string {
  const offsetMilliseconds = date.getTimezoneOffset() * 60_000;
  return new Date(date.getTime() - offsetMilliseconds).toISOString().slice(0, 16);
}
