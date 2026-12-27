import { days } from '../job.js';
export default days(`
! Go to work for me, please.
# Government relations officer = government relations, pro | Stamped. Now for the other stamp.
pick | Work permits | Renew the one that ends tomorrow | Renew | Ahmed; ends in March / *Priya; ends tomorrow / Omar; ends "soon" | Watch the permits and tell me which ones run out.
tick | Missing papers | Chase the photo and the lease | Request | Passport copy / *Photo, white background / Contract / *Lease | Make a list of papers each person still owes me.
choose | Photo | Take the one without a smile | Upload | Photo: Smiling / *Serious / On a camel | Check the papers for what will be refused.
stamp | Letters | Stamp five letters | APPROVED | 101 / 102 / 103 / 104 / 105 | Write the standard letters for this week.
pick | Appointments | Take the slot after prayer | Book | 11:50; just before / *12:40; just after / 15:00; system down | Find me an appointment that fits the day.
out | Invitation | Get out of the Thursday 4 pm meeting | God willing / The office closes | "Five minutes"; Thursday, 16:00 | Say no to meetings on Thursday afternoons.
write | To the new colleague | Explain the missing stamp | Send | Welcome! Good news: you have eleven of twelve stamps. The twelfth man is on leave. He sends his regards. | Tell a new colleague what is still missing.
# Office manager = secretary, admin, executive assistant, personal assistant | The coffee is hot. The printer is not.
pick | Coffee corner | Order more dates | Order | Decaf; nobody, ever / *Dates; gone by nine / Cardamom; two kilos left | Order the supplies for the kitchen.
tick | Guests | Print badges for Noura and Khalid | Print | Badge 7, returned / *Noura / Badge 9, lost / *Khalid | Prepare everything for tomorrow's visitors.
choose | Air conditioning | Settle on 23 degrees | Set | Degrees: 18, says Finance / *23 / 27, says Reception | Answer the complaints about the air conditioning.
stamp | Deliveries | Sign for five boxes | RECEIVED | A1 / A2 / A3 / B1 / B2 | Check the deliveries against the orders.
pick | Rooms | Book the room with a working screen | Book | Najd; screen broken / *Hijaz; screen works / Corridor; echoes | Book a room for eight on Tuesday at ten.
out | Invitation | Get out of the meeting about chairs | Gladly / I have a delivery | Chairs, part 3; Wednesday, 16:30 | Turn down every meeting without an agenda.
write | To everybody | Ask who took the good chair | Send | Dear all, the good chair has left the meeting room. It has wheels, but not that many. No questions asked. Thank you | Write a polite reminder to everybody.
# Genie of the lamp | Three wishes, four hundred forms.
pick | Wish desk | Grant the parking spot in Riyadh | Grant | World peace; form missing / *Parking spot; miracle quota / Three more wishes; nice try
tick | Lamp upkeep | Order polish and a bigger cushion | Order | *Polish / Rent / *Bigger cushion / Wi-Fi
choose | Small print | Limit it to one camel | Save | Camels: 40 / *1 / 0, read clause 9
stamp | Used wishes | Stamp five used wishes | USED | Gold / Rain / Falcon / Villa / Abs
pick | Complaints | Take back the million ducks | Take back | Too famous; no refund / *A million ducks; he said bucks / Can fly; scared of heights
out | Invitation | Get out of the lamp rubbing | Your wish is... / I'm in the lamp | Rub, smoke, applause; Midnight, sharp
write | To the last master | Explain why the carpet was towed | Send | Dear master, your carpet has been towed. It was parked on a balcony without a permit. This is not a wish. This is the fine.
`);
