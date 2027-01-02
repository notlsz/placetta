/* ==========================================================================
   words.js, every word of the live build, in English and Chinese. One table,
   the same keys in each (server/live.test.mjs holds that).
   ========================================================================== */

import { ZH, BAR as BAR_ZH } from './words-zh.js';
import { HANT, BAR as BAR_HANT } from './words-hant.js';

const n = (k, one, many) => `${k} ${k === 1 ? one : many || `${one}s`}`;

export const WORDS = {
  en: {
    title: 'The one place you go to go places',
    back: 'Back to Placetta', trips: 'Your bookings',
    way: 'From landing to opening', steps: [['Visa', 'See what you need, and apply', '/visas'], ['Flight', 'Pick your dates', '#/flights'], ['Room', 'Near the store or the inspection', '#/hotels'], ['Licenses', 'Every permit your store needs', '/plan']],
    stays: (p) => `Hotels in ${p}`, homes: (p) => `Homes in ${p}`, things: (p) => `Things to do in ${p}`, cars: (p) => `Cars in ${p}`,
    flights: (a, b) => `${a} to ${b}`, trains: (a, b) => `Trains from ${a} to ${b}`, transfers: (a, b) => `A ride from ${a} to ${b}`, cruises: 'Cruises', packages: (a, b) => `${a} to ${b}, flight and hotel`,
    nights: (k) => n(k, 'night'), travelers: (k) => n(k, 'traveler'), rooms: (k) => n(k, 'room'), oneway: 'One way',
    on: 'Book it on', also: 'Or book it on', flightOn: 'Your flight', stayOn: 'Your hotel',
    filled: { all: 'Your place, dates and guests are filled in.', dates: 'Your place and dates are filled in.', place: 'Your place is filled in. Pick the dates there.', none: 'Opens its search.' },
    open: (s) => `Open ${s}`, outside: 'You book and pay on their site.',
    finding: 'Asking hotels for their prices', found: (k) => n(k, 'hotel'), none: 'No hotel here has a room for these nights.', noneHint: 'Try other dates, or a town nearby.',
    sort: 'Sort', byPrice: 'Lowest price', byRating: 'Best rated', freeOnly: 'Free cancellation',
    free: (d) => `Free to cancel until ${d}`, norefund: 'No refund', total: (k) => `total for ${n(k, 'night')}`, nightly: (p) => `${p} a night`, taxes: 'Taxes included', desk: (p) => `Plus ${p} paid at the hotel`,
    rating: (r) => `${r} out of 10`, stars: (k) => `${n(k, 'star')}`, see: 'See rooms', photo: 'No photo from the hotel',
    rooms_: 'Rooms', about: 'About', has: 'It has', checkin: 'Check in', checkout: 'Check out', choose: 'Book', gone: 'This hotel has no room left for these nights.', sleeps: (k) => `Sleeps ${k}`,
    who: 'Who is staying', whoHint: 'As on the passport or ID shown at the desk.', first: 'First name', last: 'Last name', email: 'Email', emailHint: 'Your confirmation goes here.', room: (k) => `Room ${k}, main guest`, same: 'Same as the first room',
    pay: 'Continue to payment', holding: 'Holding your room', payTitle: 'Payment', merchant: 'Nuitee, the hotel supplier, charges your card. We never see it.', changed: (a, b) => `The price is now ${a}. It was ${b}.`, accept: (a) => `Accept ${a}`,
    confirming: 'Booking your room', confirmingHint: 'This can take a minute. Keep this page open.', booked: 'You\u2019re booked', bookedHint: (e) => `Keep this code. You need it, and ${e}, to see or cancel the booking.`, code: 'Booking code', hotelCode: 'Hotel\u2019s number', paid: 'Paid', print: 'Print', copy: 'Copy the code', copied: 'Copied',
    unpaid: 'The payment didn\u2019t go through', unpaidHint: 'Nothing is booked and nothing was taken.', failed: 'The room wasn\u2019t booked', failedHint: 'If your card shows a charge, it is released in one to two business days.', again: 'Try again', another: 'Choose another room',
    find: 'Find a booking', findHint: 'The code and the email it was booked with.', findGo: 'Find it', noTrips: 'Nothing booked in this browser yet.', state: { held: 'Not paid', booking: 'Being booked', booked: 'Booked', failed: 'Not booked', cancelled: 'Cancelled' },
    cancel: 'Cancel this booking', cancelFree: (d) => `Free until ${d}. After that the hotel keeps what its rate says.`, cancelNo: 'This rate isn\u2019t refunded: cancelling gives nothing back.', cancelSure: 'Cancel it', cancelKeep: 'Keep it', cancelled: 'Cancelled', back_: (m) => `${m} goes back to the card.`,
    test: 'Test mode. These prices come from the supplier\u2019s test system and no booking here is real.',
    err: { offline: 'You seem to be offline. Try again in a moment.', busy: 'Too many searches from here. Try again in a few minutes.', silent: 'The hotel system didn\u2019t answer. Try again.', gone: 'That price is gone. Search again for the current one.', none: 'No booking with that code and email.', off: 'Hotels can\u2019t be booked here yet.', bad: 'Check the dates and names and try again.', down: 'Something went wrong on our side. Try again.', supplier: 'The hotel system refused. Try another room.', state: 'There is nothing booked to cancel.', script: 'The payment form didn\u2019t load. Check your connection and try again.' },
    desk_: 'Ask us to book it', deskHint: 'We find it, write back with the price, and book it once you say yes. Nothing is charged before that.', deskSay: 'What you need', deskGo: 'Send it', deskDone: 'We have it', deskDoneHint: (e) => `We write to ${e} with what it costs.`,
    fly: {
      finding: 'Asking the airlines for their prices', found: (k) => n(k, 'flight'), none: 'No airline sells this trip on these days.', noneHint: 'Try other dates, or an airport nearby.', quick: 'Shortest', nonstop: 'Nonstop', stops: (k) => n(k, 'stop'), wait: (at, t) => (t ? `${t} in ${at}` : at), time: (m) => (m < 60 ? `${m}m` : m % 60 ? `${Math.floor(m / 60)}h ${m % 60}m` : `${m / 60}h`), later: (k) => `+${n(k, 'day')}`,
      bags: (c, b) => (b ? `${c ? 'Carry-on and ' : ''}${n(b, 'checked bag')}${c ? '' : ', no carry-on'}` : c ? 'Carry-on, no checked bag' : 'No bag included'), unsaid: '', change: { no: 'no changes', fee: (p) => `change for ${p}`, free: 'free to change' }, refund: { no: 'no refund', fee: (p) => `refund less ${p}`, free: 'full refund' },
      whole: 'total', all: (k) => `total for ${k}`, choose: 'Choose', feeNote: (p) => `Prices include our fee, ${p} a traveler.`, fare: (k) => (k > 1 ? `Fare for ${k}, taxes included` : 'Fare, taxes included'), fee: 'Our fee', total: 'Total',
      who: 'Who is flying', whoHint: 'As on the passport or ID they travel with.', adult: (k) => `Traveler ${k}`, child: (k) => `Traveler ${k}, child`, born: 'Date of birth', sex: 'Sex on the passport or ID', f: 'Female', m: 'Male', reach: 'How the airline reaches you', phone: 'Phone, with country code', kept: 'Airlines ask for these. We erase the birthdays and the phone number as soon as you have your ticket.',
      need: { first: 'Write the first name.', last: 'Write the last name.', born: 'Choose the date of birth.', sex: 'Choose what the passport or ID says.', email: 'Write an email for the ticket.', phone: 'Write a phone number with its country code, like +1 408 555 0139.' }, latin: 'Write the name in the letters of the passport, like Mei Lin.', check: 'Check the names, birthdays and phone number.', sold: 'That price is gone. Go back and choose again.', holding: 'Holding your seats', another: 'Choose another flight',
      confirming: 'Ticketing your flight', booked: 'You\u2019re flying', failed: 'The airline didn\u2019t confirm these seats', failedHint: 'Your card wasn\u2019t charged. If your bank shows a hold, it goes away by itself.', ref: 'Airline reference',
      give: 'Give the ticket back', giveCash: (p) => `The airline gives back ${p}. It goes to the card you paid with. Our fee isn\u2019t returned.`, giveNone: 'This fare gives nothing back.', giveCredit: (p) => `The airline gives ${p} as credit for another flight, not money.`, giveSure: 'Give it back', less: (p) => `The airline now gives back ${p}. Look again before you decide.`, credit: (p) => `The airline keeps ${p} for you as credit.`,
    },
    retry: 'Try again', footer: (hotels, flights) => [hotels && 'Hotels booked here are sold by Nuitee.', flights && 'Flights booked here are sold by Placetta and flown by the airline on the ticket.'].filter(Boolean).join(' '), seller: (s) => `California Seller of Travel ${s}`, terms: 'Terms', privacy: 'Privacy', type: (q) => `Search for \u201c${q}\u201d`, typeSub: 'As you typed it', popular: 'Popular places', airports: 'Airports',
  },
  zh: ZH,
  hant: HANT,
};

/** The reader's language: what they chose on Placetta, else their browser's. */
export function langOf(nav = typeof navigator === 'undefined' ? '' : navigator.language, chosen = '') {
  const s = String(chosen || nav || 'en').toLowerCase();
  if (!s.startsWith('zh')) return 'en';
  return /hant|tw|hk|mo/.test(s) ? 'hant' : 'zh';
}
/** The search bar's words, for core/i18n.js; English is what they are asked for in. */
export const barWords = (l) => ({ zh: BAR_ZH, hant: BAR_HANT }[l] || null);
let now = 'en';
export const setLang = (l) => { now = WORDS[l] ? l : 'en'; };
export const lang = () => now;
export const w = () => WORDS[now];
