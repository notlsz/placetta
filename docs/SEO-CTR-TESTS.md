# Click-through tests on placetta.com

One line per test: start date, pages, change, metric before, metric after (about 2 weeks later), keep or revert.
Search Console baseline, last 28 days to Dec 19 2026 (founder's screenshot): 598 impressions, 4 clicks, 0.7% CTR, average position 35.

| Started | Pages | Change | Before | After | Keep? |
|---|---|---|---|---|---|
| 2026-12-19 | English city guides (business in a city, about 2,600 pages) | Title "Licenses and permits to open a restaurant in Los Angeles" became "Los Angeles restaurant permits: 13 filings, $890 fixed fees"; the page heading is unchanged | Pull from Search Console, page filter /guides/, 28 days before Dec 19 | Check from Jan 2 2027 | |
| 2026-12-23 | English city hubs (171 pages, /guides/{city}/) | Title "Opening a business in Los Angeles: licenses and permits" became "Los Angeles business license and permits: 9 to 18 filings"; the page heading is unchanged. The page also grew from a median 133 words to its costs, what every kind of business files, renewals and questions, so a move is the title and the page together | Pull from Search Console, page filter /guides/{city}/, 28 days before Dec 23 | Check from Jan 6 2027 | |
| 2026-12-23 | English state hubs (the 48 with an LLC fee on file, /guides/states/{state}) | Title "Opening a business in Texas: state licenses, permits and registrations" became "Texas business licenses, LLC fee and sales tax: 22 state filings"; the page heading is unchanged. The page also gained up to four questions (LLC fee, sales tax, the state's own license, the yearly report) | Pull from Search Console, page filter /guides/states/, 28 days before Dec 23 | Check from Jan 6 2027 | |
