import { placeOf, type Door } from "./link";

/** The sample shop, on the website's phone and its picture of the sign: the tea house of the product's other samples, and a
 *  number from the range kept for examples, which rings nowhere. */
const at = "88 N First St, San Jose, CA 95113";
export const demoDoor: Door = {
  store: "Moonleaf Tea", address: at, boss: [{ name: "Mei", phone: "4085550142" }], place: placeOf(at), sells: ["food"],
  spots: { permit: 0, manager: 0, handler: 1, report: 1, temps: 2, pest: 1, extinguisher: 2, hood: 1, firepermit: 0, occupancy: 0, business: 0, posters: 3, comp: 3, payroll: 4, co: 3, bpermit: 4, injury: 3, chemicals: 1 },
};
