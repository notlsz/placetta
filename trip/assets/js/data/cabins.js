/* cabins.js, the classes of a flight (data/flights.js draws its sample fares from the multipliers) */

export const CABINS = [
  { key: 'economy',  label: 'Economy',         mult: 1,    icon: 'user',
    desc: 'Standard seat, one carry-on' },
  { key: 'premium',  label: 'Premium economy', mult: 1.62, icon: 'star',
    desc: 'Extra legroom, priority boarding' },
  { key: 'business', label: 'Business',        mult: 3.1,  icon: 'suitcase',
    desc: 'Lie-flat seat, lounge access' },
  { key: 'first',    label: 'First',           mult: 4.6,  icon: 'crown',
    desc: 'Private suite, chef service' },
];

export const cabinLabel = (k) => (CABINS.find((c) => c.key === k) || CABINS[0]).label;
