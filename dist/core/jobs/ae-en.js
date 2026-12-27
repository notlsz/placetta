import { days } from '../job.js';
export default days(`
! Yalla, take my job.
# PRO = government relations, pro officer | Stamped. Now for the other stamp.
pick | Visas | Renew the one that ends tomorrow | Renew | Ahmed; ends in March / *Priya; ends tomorrow / James; ends "soon" | Watch the visas and tell me which ones run out.
tick | Missing papers | Chase the photo and the tenancy contract | Request | Passport copy / *Photo, white background / Offer letter / *Tenancy contract | Make a list of papers each person still owes me.
choose | Photo | Take the one without sunglasses | Upload | Photo: Sunglasses / *White background / On a jet ski | Check the papers for what will be refused.
stamp | Letters | Stamp five letters | APPROVED | 101 / 102 / 103 / 104 / 105 | Write the standard letters for this week.
pick | Medical test | Take the slot before the traffic | Book | 8:30; Sheikh Zayed Road / *6:45; empty road / 17:30; see you tomorrow | Find me an appointment that fits the day.
out | Invitation | Get out of the Friday 11 am meeting | Yalla / The office closes | "Five minutes, boss"; Friday, 11:30 | Say no to meetings on Friday mornings.
write | To the new colleague | Explain the missing stamp | Send | Welcome to Dubai! Good news: you have eleven of twelve stamps. The twelfth man is at lunch. He sends his regards. | Tell a new colleague what is still missing.
# Real estate broker = real estate agent, broker, property consultant, realtor | Sea view confirmed. Bring binoculars.
pick | Viewings | Show the one that is already built | Book | Tower A; ready in 2029 / *Tower B; it exists / Tower C; nice drawing | Plan tomorrow's viewings by area.
tick | Leads | Call back Elena and Rashid | Call | "Just looking" / *Elena / Wrong number / *Rashid | Chase the people who came to a viewing.
choose | Listing | Say "partial sea view" | Save | View: Car park / *Partial sea view / Sea, if you know where | Write the listing from my photos and notes.
stamp | Contracts | Stamp five booking forms | SIGNED | 801 / 1204 / 1810 / 2202 / 3105 | Check the contracts for missing details.
pick | Brunch | Move the client off Saturday brunch | Move | Saturday, 1 pm; brunch / *Tuesday, 5 pm; free / Friday, noon; also brunch | Find a time that suits both sides.
out | Invitation | Get out of the 7 am motivation call | Crushing it / I'm at a viewing | Winners' mindset; Monday, 7 am | Decline calls before nine.
write | To the buyer | Explain what "handover soon" means | Send | Hi Elena, good news: the building now has a floor. Yours is the 31st. We will keep you posted, floor by floor. | Tell a client about a delay.
# Genie of the lamp | Three wishes, four hundred forms.
pick | Wish desk | Grant the parking spot in the Marina | Grant | World peace; form missing / *Parking spot; miracle quota / Three more wishes; nice try
tick | Lamp upkeep | Order polish and a bigger cushion | Order | *Polish / Service charge / *Bigger cushion / Wi-Fi
choose | Small print | Limit it to one camel | Save | Camels: 40 / *1 / 0, read clause 9
stamp | Used wishes | Stamp five used wishes | USED | Gold / Rain / Falcon / Villa / Abs
pick | Complaints | Take back the million ducks | Take back | Too famous; no refund / *A million ducks; he said bucks / Can fly; scared of heights
out | Invitation | Get out of the lamp rubbing | Your wish is... / I'm in the lamp | Rub, smoke, applause; Midnight, sharp
write | To the last master | Explain why the carpet was towed | Send | Dear master, your carpet has been towed. It was parked on a balcony, level 88, no permit. This is not a wish. This is the fine.
`);
