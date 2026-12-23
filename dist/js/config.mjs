// The only file to change when the shop opens.
export const PAY = {
  link: "",            // Stripe payment link, $19. After payment it returns to claim?paid={CHECKOUT_SESSION_ID}
  price: 19, friend: 9,
  code: "GATE"         // Stripe promotion code that takes $10 off for people who were sent a link
};
export const HELP = "support@placetta.com";
export const HOME = "https://whopaystonight.placetta.pages.dev/";  // the public address, for the QR code and shares. Empty: use the address the page is on
