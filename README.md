# Who Pays Tonight

The finished files of a small site, on a side branch that shares nothing with the rest of this repository. Don't merge it.

Card rules are in `dist/js/cards.mjs`, the claim is made in `dist/js/packet.mjs`, and nothing a visitor types is sent anywhere.

Icons: Fluent Emoji by Microsoft (MIT). Typeface: Overpass by Delve Fonts (SIL OFL 1.1). PDF: pdf-lib and fontkit (MIT). QR: qrcode-generator (MIT). Airports: OurAirports (public domain). Weather: Iowa Environmental Mesonet.

The source is in `source/`: `npm install`, then `node pack.mjs <site address> <Stripe payment link>` makes these files again in `side/`. Tests: `node --test test/*.test.mjs`, then `mkdir -p tmp && node test/make-sample.mjs && node test/e2e.mjs --packed --offline` for a whole purchase in a real browser.
