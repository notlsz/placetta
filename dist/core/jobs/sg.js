import { days } from '../job.js';
export default days(`
! Eh, help me go work can?
# Admin executive = admin, administrator, admin assistant, secretary, office worker | Everything filed. In triplicate. Just in case.
pick | Kopi run | Order one kopi O kosong | Order | Kopi C; for the intern / *Kopi O kosong; for the boss / Teh peng; for you | Take the drinks order for the whole meeting.
tick | Claims | Reject the two without receipt | Reject | Taxi, receipt / *"Client lunch" / Stationery, receipt / *"Misc" | Check the claims against the receipts.
pick | Meeting room | Chope the room with aircon | Chope | Room 1; no aircon / Pantry; everyone listening / *Room 3; aircon, tissue packet ready | Book a room for eight on Tuesday at ten.
choose | Minutes | Write what was decided | Save | Decided: "Let's discuss offline" / *To meet again / Lunch | Turn my notes into proper minutes.
stamp | MCs | File five MCs | FILED | Wei Ming / Siti / Kumar / Hui Min / Jason | File the leave and the MCs.
out | Invitation | Get out of the 6 pm team bonding | On ah / Got tuition | Escape room, compulsory; Friday, 6 pm | Say no to anything after six.
write | To all staff | Ask about the fridge, nicely | Send | Hi all, friendly reminder: the thing in the fridge since National Day will be thrown today. If it walks out by itself, also okay. Thanks! | Write a polite reminder to everybody.
# Primary school teacher = teacher, school teacher | Forty went home. The water bottles stayed.
pick | Lost property | Find Jun Wei's water bottle | That one | Water bottle; no name / *Blue bottle; "JUN WEI" / Jackets; 13 of them | Write the lost property list and tell the parents.
tick | Learning journey | Chase Aisyah and Ryan for the form | Chase | Xin Yi / *Aisyah / Dev / *Ryan | Chase the consent forms that haven't come back.
choose | Report book: Ryan | Put "very noisy" nicely | Save | Conduct: Very noisy / *A natural leader / Wah lau | Draft the report book comments from my notes.
stamp | Spelling | Stamp five spelling books | SEEN | Xin Yi / Dev / Ryan / Aisyah / Kai | Type up this week's spelling marks.
pick | Relief | Get a relief teacher for Friday | Book | Mr Tan; at a course / *Ms Lim; free Friday / The principal; "very happy to" | Find a relief teacher for Friday.
out | Invitation | Get out of the meeting after CCA | Can / I'm marking | Staff wellness, compulsory; Friday, 5 pm | Say no to meetings after CCA.
write | To the class parents | Answer the 11 pm message | Send | Hi all, yes, the spelling list is in the diary. Yes, page 12. Yes, still page 12. Good night. | Answer the parents' group chat for me.
# God of Wealth | Everybody huat. My paperwork also.
pick | Prayer desk | Approve the modest one | Approve | 4D first prize; 88,000 requests / *Pay rise; $50, very humble / Landed property; queue number 6,012,344
tick | New Year stock | Order red packets and oranges | Order | *Red packets / A calculator / *Mandarin oranges / Umbrella
choose | Door notice | Come in on the fifth day | Save | Visiting: *Fifth day / Every day, 5 am / By appointment
stamp | Lucky numbers | Stamp five lucky numbers | HUAT | 8 / 18 / 88 / 168 / 888
pick | Complaints | Explain the 4D result | Explain | Rich but no time; feature / *Number upside down; read it wrong / Only got love; other department
out | Invitation | Get out of the lion dance | Steady / I count money | Very loud, very early; First day, 7 am
write | To Mr Tan | Answer his prayer about the lottery | Send | Dear Mr Tan, we received your prayer. We note that you have not bought a ticket. Please help us to help you.
`);
