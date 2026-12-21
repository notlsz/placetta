# When Placetta reaches the owner

Odelia does everything she can herself. The owner is reached personally (an email or a text) only for what nobody else
can do, a clock running on them, or the result they're paying for. Everything else is in the app's timeline (Updates)
and in any team chat they linked. A new kind of Update reaches the owner until it's listed here as quiet: missing an ask
is worse than one extra line.

The code: `supabase/functions/monitor/quiet.ts` (what's quiet), `monitor/stage.ts` (`pushed`: what's sent the moment
it happens), the morning email `digest` in `monitor/index.ts`, and Odelia's rule on questions in `src/live.ts`.

## Reaches the owner (19 kinds before, 8 after)

| Trigger | Channel | Why only the owner |
|---|---|---|
| A step on the agency's own page (a CAPTCHA, a code, an ID check, the agency's fee), after the Placetta team when it's a CAPTCHA | At once: text or email, one tap opens the filing; the page waits with everything else filled | Only a person may answer a human check; only the business pays its fee |
| A form that needs an ink signature, an owner-only form, or a filing no channel can send | At once: the packet in Documents and one button ("I've sent it") | The signature and owner-only submissions are the business's by law |
| The agency asks for something only the owner can give (a signature, an ID, a paper not on file), or a fee | At once, with the question itself in the text or email ("Action needed: ... The Health Department asks for \"the notarized affidavit\". Can you send it to Odelia?"), so it is answered from the message without opening the app (monitor/stage.ts reads the question carry_run saves before the move; 2026-12-16) | The agency's clock is running on the business. An ask Odelia can answer from Documents and the record (every stored file, src/storedDocs.ts) isn't announced as theirs: she drafts the reply with the files on it and they get the one card, or it goes as their agent (supabase/functions/_shared/asks.ts, carry_run.ts). That card's tap sends it with no mailbox of theirs connected when the filing went in under their agent authorization: from Odelia's address, held for the undo window with Undo on the filing, only back to the agency's own address that wrote about it (supabase/functions/file/reply.ts, src/agentReply.ts). Once asked, the owner only has to send the paper (upload it, text a photo, email it, or have the landlord reply): within half an hour Odelia picks the ask back up with nobody saying "I sent it" (carry_run.ts pickUpAsk, monitor/carry.ts carryPickups; 2026-12-17). Before asking, she looks in the Google Drive or Dropbox an owner connected: a paper of a kind she knows (a floor plan, the lease, the insurance certificate) whose own name answers the ask is brought into Documents, the owner sees "Found in your Google Drive", and the reply is drafted for their one tap with it, so they are asked only for what wasn't there (carry_run.ts fromDrive, integrations drive_find and drive_take; 2026-12-17) |
| The agency returns it (denied) | At once | The appeal deadline starts |
| Approval of a filing, or one standing authorization (Autopilot) | In the app; the morning email lists what's waiting, only what no email has told them yet (a run's own email counts as the first, and so does its text once it went and named the card, src/notice.ts textedRows; reminders on days 3, 10 and 24 follow from it, src/notice.ts); or said aloud ("approve", "批准"): Odelia reads it back and approves what could go with one tap (src/voiceApprove.ts), and "undo", "撤销" or a "stop" right after takes it back before it goes, or one by its name ("undo the seller's permit", "撤销销售许可证"; two that fit are asked about, src/voiceUndo.ts); by text the same words from their own verified number take it back within the window, an owner's only ("undo", "撤销", "undo the seller's permit"; _shared/text_undo.ts, src/textUndo.ts) | Nothing is filed without the owner's say |
| A deadline or renewal within 7 days, an overdue item, a lapsed permit, an inspection result | Morning email; a text or call when urgent. A renewal Odelia started says nothing when it starts; when it ends it says by when to approve it and why it's theirs, or that it's filed (src/renewalNews.ts). Photos for a booked inspection are checked against the inspector's list without being asked, wherever they were sent: the app, Documents or a text (monitor, carry_run.ts withStoredPhotos; 2026-12-17) | A fine, a closure or a missed opening |
| Approved by the agency, a license in hand | Morning email, after what needs them | The result they pay for |
| The yearly plan's renewal notice | Email, 15 to 45 days before | Required by law (Cal. Bus. & Prof. Code § 17602) |

## Now quiet: in the timeline only (were sent by email or text)

| Trigger | Was | Now |
|---|---|---|
| Placetta starts filing | Instant email or text | Timeline and team chat |
| Submitted to the agency | Instant email or text | Timeline and team chat |
| Approved by the agency | Instant email or text | Morning email |
| Mailed by certified mail | Morning email | Timeline |
| The agency's page changed | Morning email | Timeline (Odelia reads it; an ask becomes its own Update) |
| Monday's week ahead | Morning email | Timeline |
| The week's list of what Odelia did | Morning email | Timeline |
| A payment or refund went through | Morning email | Timeline |
| A deadline, renewal or permit more than 7 days out | Morning email | Timeline (Odelia starts renewals 60 to 90 days out herself) |
| The city's posting for the record | Morning email | Timeline |
| A call Odelia made, an interpreted conversation | Morning email | Timeline |
| An employee's own credential not yet late (California's food handler card and RBS, Texas's food handler certificate, Illinois's food handler training, Washington's food worker card, Oregon's food handler card, Maricopa County's food handler training, Utah's food handler permit (its 14-day training first), Albuquerque's food handler card, Florida's food manager certification for those whose job title says they manage), counted from their hire date | An upload ask per person, in the morning notice | Odelia reminds the employee herself from 10 days before it's due (drafted for approval, or Hands-off); the owner hears only one that's late, or a person she can't reach (src/staffClock.ts). With Square or Toast connected the list fills itself, one row per person with the email the point of sale keeps, and with QuickBooks connected each row also takes the person's hire date from QuickBooks' Employee (HiredDate), matched by email or by a full name only one employee has, so the owner types only the hire dates QuickBooks lacks (src/staffRoster.ts withHireDates; QuickBooks alone fills the food handler list too); a list the business needs and nobody added (RBS where a store serves alcohol, food handler cards) starts itself when the team is read. Once a week, with nobody asking, the server reads the team again (monitor team.ts, agent-run "team", integrations team_read: only a Square or Toast an owner connected) and puts each new hire on the lists the business keeps, outside Ask me first and Plan first and off any list a Never rule covers; the owner sees one line in the timeline (Update "team:", quiet) |
| Everything above, for owners who asked for texts only | Every one by text | Only what reaches the owner |

## Asking questions

Odelia asks only for an approval or signature, an agency fee, a step on the agency's page, the owner's own agency login,
or a real business decision. Before asking she looks in the workspace, memory, documents, connected apps, the registry and
the agency's own page; each answer is saved (remember) so it's never asked twice; a store's phone and hours come from the connected Square, Clover, Shopify, Toast or Google Business Profile the moment it connects and fill every empty line that asks for them, so they are never asked (src/connectorFacts.ts placeFills, src/placesOnConnect.ts), and a store its Google Business Profile lists with Live music gets its city's entertainment permit as a step the same moment (src/plan/showsStep.ts), and a form line that names another place than its store is settled on that form in one tap, not asked in the chat (src/connectorFacts.ts awayLines), and an address remembered as a fact ("our address is ...") goes on the store and its open forms by itself when it is the same place written more fully, and waits on one move card when it is another place (2026-12-21, src/storeContact.ts addressFact), and a value that disagrees with the record is no longer asked in the chat: it waits under that line on the store's page ("Square says ...", Use this and Keep), one tap that reaches the store and every open form line (2026-12-20, src/storeContact.ts contactAnswer), and the same for the street address an app spells differently in the same town, whose Use this corrects the store and its open forms' premises lines and names any filed license that needs an amendment, never changing it (2026-12-20, addressAnswer); a new phone or hours said in the chat goes through update_store the same way (2026-12-19, contactSet), and said with a new store, in add_store's own call, so the forms made for it take them from Stores (2026-12-20), and a location a connected app has that is no store yet waits on Stores with It's open, Opening soon and Not a store, one tap and nothing typed, never asked in the chat (2026-12-21, item 89), and a copied store's seats are one optional box on the form that already takes its address, size and opening date, only where a permit or a form counts them (2026-12-21, src/replicate.ts asksSeats), with the app's own phone and hours, so the store holds them from its first moment, From Square on its page (2026-12-20, item 83), and remembered as a business fact ("remember our phone is ...") they reach a one-store business's store and its open forms in that same call (2026-12-20, factToStore), with several stores the one its label or store_id names, asked about only when nothing says which, and never a number that is somebody else's, the landlord's or a contractor's (2026-12-21, factStore); all of it comes in one question at the
end of her work. Retries and reroutes are never announced.

## Agency CAPTCHAs

Placetta never solves or gets around a CAPTCHA, and never calls a solving service. When an agency's site shows one, the
Placetta team gets it first (worker/filer `staffFirst`); otherwise the owner gets one text or email, one tap opens the
filing, "Open the step" opens the waiting page, and Odelia carries on by herself the moment the page moves on (the session
stays open, so it's one CAPTCHA per filing). Where the agency's own guide shows a CAPTCHA (`Dest.captcha`) and the agency
also takes the form by email, fax or mail, Placetta sends it that way instead (`pick` in `file/logic.ts`).
