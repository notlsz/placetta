// The only file to change when the shop opens.
export const PAY = {
  link: "https://buy.stripe.com/aFa8wR8T8dcofQLbew0x205",            // Stripe payment link, $19. After payment it returns to claim?paid={CHECKOUT_SESSION_ID}
  price: 19,
  shows: "Faramir", statement: "JIMMY L",   // the name on Stripe's page, and on the card statement
  old: "Who Pays Tonight"   // the product's name on Stripe's page until it is changed there; then ""
};
export const HELP = "support@placetta.com";
export const HOME = "https://iou.placetta.pages.dev/";  // the public address, for the QR code and shares. Empty: use the address the page is on
