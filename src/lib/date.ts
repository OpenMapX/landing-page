const format = new Intl.DateTimeFormat('en-GB', { dateStyle: 'long', timeZone: 'UTC' });

export function dateLabel(date: string) {
  return format.format(new Date(date));
}
