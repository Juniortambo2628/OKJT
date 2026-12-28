import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import * as helpers from '../dist/helpers.js'

const { formatDay, formatTime, formatDayTime, formatMoney } = helpers
const NAIROBI = { timeZone: 'Africa/Nairobi' }

// Lifted from Mkreativity, Najenga and TenaFi.

test('a day reads the same whatever the browser is set to', () => {
  assert.equal(formatDay('2027-01-05'), '5 Jan 2027')
  assert.equal(formatDay('2027-01-05', { month: 'long' }), '5 January 2027')
  assert.equal(formatDay('2027-01-05', { year: false }), '5 Jan')
  assert.match(formatDay('2027-01-05', { weekday: 'long', month: 'long' }), /^Tuesday,? 5 January 2027$/)
  assert.equal(formatDay('2027-01-05', { locale: 'fr', month: 'long' }), '5 janvier 2027')
})

test('a date without a time never slips to the day before or after', () => {
  // The reader's time zone is the process's, so each is its own process.
  const code = "import('./dist/helpers.js').then((h) => console.log([h.formatDay('2027-01-05'), h.formatDay('2027-01-05T00:00:00.000000Z')].join()))"
  for (const TZ of ['Africa/Nairobi', 'America/Los_Angeles', 'Pacific/Auckland']) {
    const out = execFileSync(process.execPath, ['-e', code], { cwd: new URL('..', import.meta.url), env: { ...process.env, TZ } })
    assert.equal(out.toString().trim(), '5 Jan 2027,5 Jan 2027', TZ)
  }
})

test('a moment is on the reader’s day, on a 24-hour clock', () => {
  assert.equal(formatDay('2027-01-05T22:30:00Z', NAIROBI), '6 Jan 2027')
  assert.equal(formatTime('2027-01-05T22:30:00Z', NAIROBI), '01:30')
  assert.equal(formatTime('2027-01-05T21:00:00Z', NAIROBI), '00:00')
  assert.equal(formatDayTime('2027-01-05T11:05:00Z', NAIROBI), '5 Jan 2027, 14:05')
  assert.equal(formatDayTime(new Date('2027-01-05T11:05:00Z'), { ...NAIROBI, month: 'long' }), '5 January 2027, 14:05')
})

test('the day and the time agree at midnight UTC', () => {
  assert.equal(formatDayTime('2027-01-05T00:00:00.000000Z', { timeZone: 'America/Los_Angeles' }), '4 Jan 2027, 16:00')
  assert.equal(formatDayTime('2027-01-05T00:00:00.000000Z', NAIROBI), '5 Jan 2027, 03:00')
})

test('a date without a time shows no made-up time', () => {
  assert.equal(formatTime('2027-01-05', { none: '—' }), '—')
  assert.equal(formatDayTime('2027-01-05'), '5 Jan 2027')
  assert.equal(formatDayTime('2027-01-05', { none: '—' }), '5 Jan 2027')
})

test('no date, or something that isn’t one, prints what you ask for', () => {
  for (const value of [null, undefined, '', 'not a date']) {
    assert.equal(formatDay(value), '')
    assert.equal(formatTime(value, { none: '—' }), '—')
    assert.equal(formatDayTime(value, { none: 'Never' }), 'Never')
    assert.equal(formatDay(value, { none: null }), null)
  }
})

test('money is the code, a space and whole units', () => {
  assert.equal(formatMoney(15000), 'KES 15,000')
  assert.equal(formatMoney('1250.5', { decimals: 2 }), 'KES 1,250.50')
  assert.equal(formatMoney(20, { currency: 'USD' }), 'USD 20')
  assert.equal(formatMoney(undefined), 'KES 0')
})
