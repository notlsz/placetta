import { currencyOf, places, written } from './money.js';
/**
 * Meg Plus: her brain included, for people who do not want to hear the word key. Everything else about her stays free.
 * The rules are the ones we would like to be treated by ourselves. The first jobs cost nothing and nobody asks for a card.
 * If you do not use her for a month, she stops charging you, by herself.
 */
export const FREE_JOBS = 10, WITHDRAW_DAYS = 14;
/**
 * What a month and a year cost, in the smallest unit, the way prices look where you live. Tax is in it wherever that is the custom.
 * Where people earn less the price is lower, and the third number is the share of a full day's tokens that comes with it.
 */
export const PRICES = {
  GBP: [1499, 14900], EUR: [1699, 16900], JPY: [1980, 19800], HKD: [13800, 138000], USD: [1699, 16900], CAD: [2199, 21900], AUD: [2499, 24900], SGD: [2190, 21900], CHF: [1690, 16900], NOK: [18900, 189000], SEK: [18900, 189000], DKK: [12900, 129000], ILS: [5990, 59900], KRW: [24900, 249000], TWD: [54900, 549000], CNY: [11800, 118000],
  PLN: [6999, 69900], CZK: [41900, 419000], HUF: [699000, 6990000], RON: [8499, 84900], SAR: [5900, 59000], AED: [5900, 59000], MXN: [29900, 299000], BRL: [8990, 89900], ZAR: [27900, 279000], COP: [5490000, 54900000, .8], MYR: [5990, 59900, .8], TRY: [49900, 499000, .7], THB: [39900, 399000, .7], PHP: [59900, 599000, .6], VND: [249000, 2490000, .6], IDR: [14900000, 149000000, .6], INR: [79900, 799000, .6], BDT: [79000, 790000, .4], RUB: [99000, 990000, .7],
};
/** Where the plan is not for sale, because neither the payment service nor the models behind it work there. Meg herself is free there like everywhere. */
export const SOLD = region => region !== 'RU';
/** Pesos lose their worth too quickly in Argentina, so everybody there, the shops included, quotes such things in dollars. */
const APART = { AR: ['USD', 999, 9990, .6] };
export const TAXED = new Set('GBP EUR JPY PLN SEK DKK CZK HUF RON KRW MXN BRL AUD SGD CHF NOK ILS SAR AED ZAR COP MYR TRY THB PHP VND IDR INR BDT TWD'.split(' '));
export function planOf(region, over = {}) { const own = !over[currencyOf(region)] && APART[region], c = own ? own[0] : currencyOf(region), p = own ? own.slice(1) : over[c] ?? PRICES[c], currency = p ? c : 'USD', [month, year, share = 1] = p ?? PRICES.USD; return { currency, month, year, share, taxed: TAXED.has(currency) }; }
/** £14.99 stays £14.99, and £149.00 becomes £149. */
export const priceText = (minor, currency, lang) => written(minor, currency, lang, minor % 10 ** places(currency) ? places(currency) : 0);
