/* ==========================================================================
   rooms.js, who is travelling: rooms in an address, and as words. Apart from
   components.js so the live build can have them without the sample hotels.
   ========================================================================== */

import { qs } from '../core/util.js';
import { t as tr } from '../core/i18n.js';

/** "3 travelers", in the page's language where it has the words. */
export const count = (n, one) => tr(`{n} ${n === 1 ? one : `${one}s`}`).replace('{n}', n);

export const encRooms = (rooms) =>
  rooms.map((r) => `${r.adults}${r.children.length ? ':' + r.children.join('.') : ''}`).join('_');

export const decRooms = (s) =>
  String(s || '2').split('_').map((p) => {
    const [a, c] = p.split(':');
    return { adults: Math.max(1, parseInt(a, 10) || 2), children: c ? c.split('.').map(Number).filter((n) => !isNaN(n)) : [] };
  });

export const totalGuests = (rooms) => rooms.reduce((s, r) => s + r.adults + r.children.length, 0);

export function guestsLabel(rooms) {
  const g = totalGuests(rooms);
  return `${count(g, 'traveler')}${tr(', ')}${count(rooms.length, 'room')}`;
}

/** Query string for a stay search. */
export const stayQS = (s) => qs({
  dest: s.destId, q: s.dest, checkin: s.checkin, checkout: s.checkout, rooms: encRooms(s.rooms),
});

export const stayLink = (hotelId, s) => `#/hotel/${hotelId}${stayQS(s)}`;

