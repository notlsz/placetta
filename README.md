# Who Pays Tonight

The finished files of a small site, on a side branch that shares nothing with the rest of this repository. Don't merge it.

Airline rules are in `dist/js/owed.mjs` and its letters in `dist/js/letters.mjs`. Card rules are in `dist/js/cards.mjs` and that claim in `dist/js/packet.mjs`, and nothing a visitor types is sent anywhere.

Icons: Fluent Emoji by Microsoft (MIT). Typeface: Overpass by Delve Fonts (SIL OFL 1.1). PDF: pdf-lib and fontkit (MIT). QR: qrcode-generator (MIT). Boarding pass reader: zxing-wasm (MIT) and zxing-cpp (Apache 2.0). Airports: OurAirports (public domain). Weather: Iowa Environmental Mesonet.

Flights in `dist/rec/`: US Bureau of Transportation Statistics, Marketing Carrier On-Time Performance (public domain), every domestic flight filed as an hour late or worse, cancelled or diverted. `source/bts/` turns the monthly downloads into these files.

The source is in `source/`: copy `dist/rec` to `source/site/rec`, `npm install`, then `node pack.mjs <site address> <Stripe payment link>` makes these files again in `side/`. Tests: `node --test test/*.test.mjs`, then `mkdir -p tmp && node test/make-sample.mjs && node test/e2e.mjs --packed --offline && node test/fly.mjs --packed` for whole purchases in a real browser.
