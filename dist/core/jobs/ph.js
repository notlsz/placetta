import { days } from '../job.js';
export default days(`
! Meg, ikaw na.
# Call center agent = call center, bpo, customer service, csr | Thank you for calling. Please don't call again.
pick | Queue | Take the caller who is calm | Answer | Line 1; shouting / Line 2; "Is this a robot?" / *Line 3; calm, for now | Sort the callbacks by how urgent they really are.
tick | Call notes | Delete "ang kulit" and "hay naku" | Delete | *Ang kulit / Order 2041 / *Hay naku / Refund due | Clean up my call notes before they're filed.
choose | Night lunch | Order lunch at 2 am | Order | Lunch: Fried chicken / *Lugaw with egg / Coffee, again | Order my food for the graveyard shift.
stamp | Tickets | Close five tickets | CLOSED | 2041 / 2042 / 2043 / 2044 / 2045 | Close the tickets that have been solved.
pick | Shift swap | Swap with Joy for Friday | Swap | Mark; fiesta / *Joy; can do / Paolo; other fiesta | Find somebody to swap a shift with me.
out | Invitation | Get out of the 6 am team building | Game! / Matutulog na po | Zumba after shift; Saturday, 6 am | Say no to anything right after my shift.
write | To Mr. Miller | Answer his ninth email | Send | Hi Mr. Miller, thank you for your ninth email. Your toaster was unplugged. We are very happy for you both. | Answer a customer who has written many times.
# Virtual assistant = va, freelancer, admin assistant | Six bosses, four time zones, one kape.
pick | Calendar | Find the hour when all are awake | Book | 9 am; 3 are asleep / *10 pm; all awake / 3 am; only you | Find a time that works in four time zones.
tick | Inbox | Archive the two newsletters | Archive | *Growth weekly / Invoice from Ana / *10 hacks for 6 am / Client reply | Clear my client's inbox down to what needs an answer.
choose | Status | Say "on it" in client English | Send | Status: Wait lang / *On it / Bukas | Write my client a short update.
stamp | Invoices | Mark five invoices as paid | PAID | 101 / 102 / 103 / 104 / 105 | Match the payments with the invoices.
pick | Travel | Book the flight that lands before the talk | Book | 6:10; lands 11:40 / *7:30; lands 9:05 / 9:00; "should be fine" | Plan a trip for my client with real times.
out | Invitation | Get out of the "quick" Sunday call | Sure! / Family day po | Five minutes, max; Sunday, 8 pm | Decline calls on Sundays for me.
write | To the client | Ask for the password, again | Send | Hi! Quick one: the file is still locked. Yes, I tried your birthday. Yes, also your dog's. | Remind a client of something for the third time.
# Santa Claus | Christmas since September. So tired po.
pick | Sleigh parking | Park all eight outside EDSA | Park | EDSA; arrive on the 27th / *Tagaytay; cool, room for 8 / Boracay; reindeer refuse to leave
tick | Naughty list | Take Miguel and Bea off the list | Forgive | *Miguel / Kuya Boy / *Bea / The rooster
pick | Returns | Take back the karaoke machine | Take back | Mug from Tita; her ninth / *Karaoke machine; neighbors begging / Face towel; keep, always useful
stamp | Exchange gift | Stamp five exchange gifts | OK NA | Tita / Tito / Ninang / Lolo / Kuya
choose | By the window | Ask for less spaghetti next year | Save | Snack: Spaghetti / *Bibingka / More spaghetti
out | Invitation | Get out of the elves' videoke | Ho ho ho / Tulog na po | Bring a dish and a song; December 31, 8 pm
write | To Miguel, 7 | Explain the missing pony | Send | Dear Miguel, there was no chimney, so we tried the window grills. The pony did not fit. Enjoy the medyas. Santa
`);
