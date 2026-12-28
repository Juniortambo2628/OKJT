/**
 * Dates, times and money as people in Kenya read them: "5 Jan 2027", "14:05",
 * "KES 15,000". No React, so they are in `@okjt/ui/helpers` as well.
 *
 * Mkreativity (`format.js`), Najenga (`Utils/formatDate.js`) and TenaFi
 * (`lib/dates.js`) each wrote these, and Naoa wrote them page by page. Left to
 * the browser, a date reads 1/5/2027 on a laptop set to American English:
 * May in Kenya, January in America. The words are pinned to British English
 * (`locale` for another language) and the clock to 24 hours. The time zone
 * stays the reader's unless `timeZone` says otherwise.
 */
const LOCALE = 'en-GB';

/** A date without a time: "2027-01-05", or Laravel's date cast, "2027-01-05T00:00:00.000000Z". */
const DATE_ONLY = /^(\d{4}-\d{2}-\d{2})(?:$|T00:00:00\.0+Z$)/;

const parse = (value) => {
  if (value === null || value === undefined || value === '') return null;
  const day = String(value).match(DATE_ONLY);
  const date = day ? new Date(`${day[1]}T00:00:00Z`) : new Date(value);
  return Number.isNaN(date.getTime()) ? null : { date, dateOnly: Boolean(day) };
};

/**
 * "5 Jan 2027". `month: 'long'` gives "5 January 2027", `weekday: 'short'`
 * "Tue, 5 Jan 2027" and `year: false` "5 Jan". `none` is what to print where
 * there is no date, or something that isn't one.
 *
 * A date without a time is that calendar day wherever the reader is: it never
 * slips to the day before. Anything else is a moment, on the reader's day.
 */
export function formatDay(value, { month = 'short', weekday, year = true, none = '', locale = LOCALE, timeZone } = {}) {
  const at = parse(value);
  if (!at) return none;
  return new Intl.DateTimeFormat(locale, {
    day: 'numeric', month, weekday, year: year ? 'numeric' : undefined, timeZone: at.dateOnly ? 'UTC' : timeZone,
  }).format(at.date);
}

/** "14:05", or `none`. For a moment; a date without a time has no time to give, so it is `none` too. */
export function formatTime(value, { none = '', locale = LOCALE, timeZone } = {}) {
  const at = String(value).length === 10 ? null : parse(value);
  if (!at) return none;
  return new Intl.DateTimeFormat(locale, { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone }).format(at.date);
}

/** "5 Jan 2027, 14:05", both in the same time zone. Takes `formatDay`'s options. */
export function formatDayTime(value, options = {}) {
  const at = parse(value);
  if (!at) return options.none ?? '';
  const time = formatTime(value, { ...options, none: '' });
  // From the moment itself: midnight in London is already 3 in the morning in Nairobi.
  return time ? `${formatDay(at.date, options)}, ${time}` : formatDay(value, options);
}

/** "KES 15,000": the currency's code, a space and whole units. `decimals` keeps cents. Junk is 0. */
export function formatMoney(value, { currency = 'KES', decimals = 0 } = {}) {
  const amount = Number(value);
  const digits = new Intl.NumberFormat(LOCALE, { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
  return `${currency} ${digits.format(Number.isFinite(amount) ? amount : 0)}`;
}
