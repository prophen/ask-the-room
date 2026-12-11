// datetime-local has no offset. Date chooses the first occurrence in a DST fold.
// Round-trip rejects nonexistent times in a spring-forward gap and invalid dates.
export function parseLocalClosingTime(value: string): number {
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(value);
  if (!match) return NaN;
  const [, year, month, day, hour, minute] = match.map(Number);
  const date = new Date(value);
  if (
    date.getFullYear() !== year ||
    date.getMonth() + 1 !== month ||
    date.getDate() !== day ||
    date.getHours() !== hour ||
    date.getMinutes() !== minute
  )
    return NaN;
  return date.getTime();
}
