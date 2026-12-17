/* ==========================================================================
   cars.js, rental car inventory
   ========================================================================== */

import { seeded, diffDays, clamp } from '../core/util.js';
import { photo } from '../core/img.js';
import { getAirport, getDest } from './geo.js';

export const SUPPLIERS = [
  { key: 'torgo',    name: 'Torgo Rentals',    color: '#1668e3', rating: 8.6 },
  { key: 'apex',     name: 'Apex Car Hire',    color: '#c0392b', rating: 8.1 },
  { key: 'driveaway',name: 'DriveAway',        color: '#11866f', rating: 7.9 },
  { key: 'nimbus',   name: 'Nimbus Mobility',  color: '#6f3ac6', rating: 8.9 },
  { key: 'roadhouse',name: 'Roadhouse Auto',   color: '#e07b00', rating: 7.4 },
  { key: 'meridian', name: 'Meridian Fleet',   color: '#0f4c81', rating: 8.4 },
];

export const CAR_CLASSES = [
  { key: 'economy',     label: 'Economy',      mult: 0.72, seats: 4, bags: 1, doors: 4, models: ['Kia Rio', 'Mitsubishi Mirage', 'Chevrolet Spark'], mpg: 36, kind: 'car' },
  { key: 'compact',     label: 'Compact',      mult: 0.84, seats: 5, bags: 2, doors: 4, models: ['Nissan Versa', 'Hyundai Accent', 'Volkswagen Jetta'], mpg: 34, kind: 'car' },
  { key: 'intermediate',label: 'Intermediate', mult: 1.00, seats: 5, bags: 2, doors: 4, models: ['Toyota Corolla', 'Honda Civic', 'Mazda 3'], mpg: 32, kind: 'car' },
  { key: 'standard',    label: 'Standard',     mult: 1.12, seats: 5, bags: 3, doors: 4, models: ['Volkswagen Passat', 'Hyundai Sonata', 'Kia K5'], mpg: 30, kind: 'car' },
  { key: 'fullsize',    label: 'Full-size',    mult: 1.26, seats: 5, bags: 3, doors: 4, models: ['Toyota Camry', 'Chevrolet Malibu', 'Nissan Altima'], mpg: 29, kind: 'car' },
  { key: 'suv',         label: 'SUV',          mult: 1.55, seats: 5, bags: 4, doors: 5, models: ['Toyota RAV4', 'Ford Escape', 'Jeep Compass'], mpg: 26, kind: 'car' },
  { key: 'fullsuv',     label: 'Full-size SUV',mult: 1.94, seats: 7, bags: 5, doors: 5, models: ['Chevrolet Tahoe', 'Ford Expedition', 'GMC Yukon'], mpg: 19, kind: 'car' },
  { key: 'minivan',     label: 'Minivan',      mult: 1.72, seats: 7, bags: 5, doors: 5, models: ['Chrysler Pacifica', 'Honda Odyssey', 'Kia Carnival'], mpg: 22, kind: 'car' },
  { key: 'convertible', label: 'Convertible',  mult: 2.15, seats: 4, bags: 2, doors: 2, models: ['Ford Mustang Convertible', 'BMW 4 Series', 'Mazda MX-5'], mpg: 25, kind: 'car' },
  { key: 'premium',     label: 'Premium',      mult: 1.85, seats: 5, bags: 3, doors: 4, models: ['Audi A4', 'BMW 3 Series', 'Volvo S60'], mpg: 28, kind: 'car' },
  { key: 'luxury',      label: 'Luxury',       mult: 2.65, seats: 5, bags: 3, doors: 4, models: ['Mercedes-Benz E-Class', 'BMW 5 Series', 'Genesis G80'], mpg: 25, kind: 'car' },
  { key: 'electric',    label: 'Electric',     mult: 1.62, seats: 5, bags: 3, doors: 4, models: ['Tesla Model 3', 'Polestar 2', 'Hyundai Ioniq 5'], mpg: 0, kind: 'car' },
  { key: 'pickup',      label: 'Pickup truck', mult: 1.78, seats: 5, bags: 4, doors: 4, models: ['Ford F-150', 'Toyota Tacoma', 'Ram 1500'], mpg: 20, kind: 'car' },
];

const PICKUP_TYPES = ['In terminal', 'Shuttle to counter', 'Walk to counter', 'Off-airport shuttle'];

export function searchCars({ pickupId, start, end }) {
  const ap = getAirport(pickupId);
  const dest = ap ? getDest(ap.destId) : getDest(pickupId);
  const days = Math.max(1, diffDays(start, end) || 1);
  const base = (dest?.price || 150) * 0.36;
  const out = [];

  CAR_CLASSES.forEach((cls, ci) => {
    const nSuppliers = seeded(`cn|${pickupId}|${cls.key}`).int(1, 3);
    for (let s = 0; s < nSuppliers; s++) {
      const r = seeded(`car|${pickupId}|${start}|${cls.key}|${s}`);
      const supplier = r.pick(SUPPLIERS);
      const model = r.pick(cls.models);
      const lead = clamp(diffDays(new Date().toISOString().slice(0, 10), start), 0, 200);
      let daily = base * cls.mult * r.float(0.86, 1.2);
      if (lead < 3) daily *= 1.3; else if (lead > 45) daily *= 0.92;
      if (days >= 7) daily *= 0.86;
      daily = Math.round(daily);
      const total = Math.round(daily * days * 1.19);      // taxes & fees
      out.push({
        id: `${pickupId}-${cls.key}-${s}`,
        cls: cls.key, clsLabel: cls.label, model,
        supplier, seats: cls.seats, bags: cls.bags, doors: cls.doors, mpg: cls.mpg,
        transmission: r.bool(0.9) ? 'Automatic' : 'Manual',
        ac: true,
        unlimited: r.bool(0.78),
        freeCancel: r.bool(0.82),
        payLater: r.bool(0.6),
        pickupType: r.pick(PICKUP_TYPES),
        rating: Math.round(clamp(supplier.rating + r.float(-0.9, 0.7), 5.5, 9.8) * 10) / 10,
        reviews: r.int(120, 4200),
        daily, total, days,
        image: photo(`car-${cls.key}-${s}`, 'car', 520, 320),
        deal: r.bool(0.3) ? r.int(10, 28) : 0,
      });
    }
  });
  return out.sort((a, b) => a.total - b.total);
}

export const defaultCarFilters = () => ({ classes: [], suppliers: [], transmission: [], features: [], maxPrice: null });

export function applyCarFilters(list, f) {
  const ff = { ...defaultCarFilters(), ...(f || {}) };
  return list.filter((c) => {
    if (ff.classes.length && !ff.classes.includes(c.cls)) return false;
    if (ff.suppliers.length && !ff.suppliers.includes(c.supplier.key)) return false;
    if (ff.transmission.length && !ff.transmission.includes(c.transmission.toLowerCase())) return false;
    if (ff.features.includes('unlimited') && !c.unlimited) return false;
    if (ff.features.includes('freeCancel') && !c.freeCancel) return false;
    if (ff.features.includes('payLater') && !c.payLater) return false;
    if (ff.maxPrice != null && c.total > ff.maxPrice) return false;
    return true;
  });
}

export const CAR_SORTS = [
  { key: 'recommended', label: 'Recommended' },
  { key: 'price', label: 'Price: low to high' },
  { key: 'rating', label: 'Supplier rating' },
  { key: 'size', label: 'Vehicle size' },
];

export function sortCars(list, key) {
  const a = list.slice();
  switch (key) {
    case 'price': return a.sort((x, y) => x.total - y.total);
    case 'rating': return a.sort((x, y) => y.rating - x.rating);
    case 'size': return a.sort((x, y) => y.seats - x.seats || y.bags - x.bags);
    default: return a.sort((x, y) => (x.total / 30 - x.rating) - (y.total / 30 - y.rating));
  }
}
