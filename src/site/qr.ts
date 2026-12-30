import { qrMatrix } from "../qr.ts";

/* The QR code on the picture friends save from the globe (site/world.js): the app's own code maker (src/qr.ts), so the trip's
   link never leaves the page for a third-party service. Asked for only when someone makes the picture. Built by
   `npm run site:check`, never committed. */
(window as unknown as { plQr: (text: string) => boolean[][] }).plQr = qrMatrix;
