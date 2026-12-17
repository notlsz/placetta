/* ==========================================================================
   photos.test.mjs — a picture of a hotel must be a picture of THAT hotel.

   The failure this guards against is the one a traveller only discovers at
   the door: booking a room because of a photograph that was never of that
   room. So the rule is absolute — supplier photographs win, our artwork is
   only ever a fallback, the two are never mixed, and when we are showing a
   drawing the interface says so.
   ========================================================================== */

import { normaliseStay, roomsOf } from './providers/liteapi.mjs';

let pass = 0, fail = 0;
const g = (n) => console.log(`\n${n}`);
const ok = (n, c) => { if (c) { pass++; console.log(`  ok   ${n}`); } else { fail++; console.log(`  FAIL ${n}`); } };
const eq = (n, a, b) => ok(`${n} (${JSON.stringify(a)} === ${JSON.stringify(b)})`, JSON.stringify(a) === JSON.stringify(b));

g('the supplier photo set survives normalisation');
{
  const row = normaliseStay({
    id: 'lp_1', name: 'Hotel Neri', city: 'Barcelona',
    main_photo: 'https://cdn.example/neri-main.jpg',
    hotelImages: [
      { url: 'https://cdn.example/neri-1.jpg', urlHd: 'https://cdn.example/neri-1-hd.jpg' },
      { url: 'https://cdn.example/neri-2.jpg' },
    ],
    thumbnail: 'https://cdn.example/neri-thumb.jpg',
  }, { amount: 400, currency: 'EUR' }, '2026-10-10', '2026-10-12');

  ok('every distinct image is carried, not just the first', row.photos.length === 4);
  eq('the main photo leads', row.photos[0], 'https://cdn.example/neri-main.jpg');
  ok('HD is preferred over the small variant', row.photos.includes('https://cdn.example/neri-1-hd.jpg'));
  ok('and the small variant is not duplicated alongside it', !row.photos.includes('https://cdn.example/neri-1.jpg'));

  const dupes = normaliseStay({
    id: 'lp_2', name: 'Same Pic', main_photo: 'a.jpg', hotelImages: [{ url: 'a.jpg' }], thumbnail: 'a.jpg',
  }, null, '2026-10-10', '2026-10-11');
  eq('the same URL three times is one photo', dupes.photos, ['a.jpg']);

  const bare = normaliseStay({ id: 'lp_3', name: 'No Pictures' }, null, '2026-10-10', '2026-10-11');
  eq('a property with no images gets an empty list, never a placeholder URL', bare.photos, []);
}

g('room photos are of the room');
{
  const rooms = roomsOf({
    roomTypes: [
      {
        roomTypeName: 'Deluxe Double', maxOccupancy: 2,
        photos: [{ url: 'https://cdn.example/deluxe-1.jpg' }, { urlHd: 'https://cdn.example/deluxe-2-hd.jpg' }],
        rates: [{
          name: 'Deluxe Double, city view', boardName: 'Breakfast included',
          offerId: 'off_1', cancellationPolicies: { refundableTag: 'RFN' },
          retailRate: { total: [{ amount: 420, currency: 'EUR' }] },
        }],
      },
      {
        roomTypeName: 'Interior Single', maxOccupancy: 1, rates: [{
          name: 'Interior Single', offerId: 'off_2',
          cancellationPolicies: { refundableTag: 'NRFN' },
          retailRate: { total: [{ amount: 210, currency: 'EUR' }] },
        }],
      },
    ],
  });

  eq('every bookable room comes back', rooms.length, 2);
  eq('a room with pictures keeps its own', rooms[0].photos.length, 2);
  ok('and they are the room images, not the hotel front', /deluxe/.test(rooms[0].photos[0]));

  eq('a room with no pictures gets none', rooms[1].photos, []);
  ok('rather than borrowing another room’s, which would be a lie', rooms[1].photos.length === 0);

  eq('the rate name is preferred over the room-type name', rooms[0].name, 'Deluxe Double, city view');
  eq('refundability carries', rooms[0].refundable, true);
  eq('and non-refundable is recorded honestly', rooms[1].refundable, false);
  eq('the offer id the booking needs survives', rooms[0].offerId, 'off_1');
  eq('with its price', rooms[0].total, 420);
}

/* The client-side rule, asserted here because it is the whole point: real
   photographs replace artwork, and the two never appear together. */
g('artwork is a fallback, never a blend');
{
  const pick = (photos, artwork) => {
    const real = (photos || []).filter(Boolean);
    return real.length ? real.slice(0, 6) : artwork;
  };
  const art = ['art1', 'art2', 'art3'];

  eq('with photographs, only photographs are shown', pick(['p1', 'p2'], art), ['p1', 'p2']);
  eq('with none, artwork stands in', pick([], art), art);
  eq('and a list of empties counts as none', pick([null, undefined, ''], art), art);

  const mixed = pick(['p1'], art);
  ok('one real photo does not get padded out with drawings', !mixed.some((x) => x.startsWith('art')));
}

g('the label follows the truth');
{
  const note = (hotel) => {
    if (!hotel?.live) return '';
    return (hotel.photos || []).filter(Boolean).length ? '' : 'Illustration, not a photo of this property';
  };
  eq('a live property with photos needs no disclaimer', note({ live: true, photos: ['p'] }), '');
  ok('a live property without them says so plainly',
    /Illustration, not a photo/.test(note({ live: true, photos: [] })));
  eq('the generated catalogue is not labelled, because it is not claiming to be real', note({ live: false }), '');
}

console.log(`\n${pass} passed${fail ? `, ${fail} FAILED` : ''}`);
if (fail) process.exit(1);
