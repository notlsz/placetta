import { days } from '../job.js';
export default days(`
! Eish, take my job.
# Call centre agent = call center agent, customer service | Your call was important to somebody.
pick | Queue | Take the caller who is calm | Answer | Line 1; shouting / Line 2; also shouting / *Line 3; calm, for now | Sort the callbacks by how urgent they really are.
tick | Call notes | Delete "very rude" and "aikona" | Delete | *Very rude / Order 2041 / *Aikona / Refund due | Clean up my call notes before they're filed.
choose | Script | Say "delay", not "lost" | Save | Your parcel has: Been lost / *A slight delay / A new family | Write a kind answer to a customer with a late parcel.
stamp | Tickets | Close five tickets | CLOSED | 2041 / 2042 / 2043 / 2044 / 2045 | Close the tickets that have been solved.
pick | Shift swap | Swap with Thandi for Saturday | Swap | Pieter; rugby / *Thandi; can do / Sipho; also rugby | Find somebody to swap a shift with me.
out | Invitation | Get out of the motivational talk | So inspired / I'm on a call | Smile while you dial; Friday, 16:00 | Say no to meetings in my lunch break.
write | To Mr van Wyk | Answer his ninth complaint | Send | Dear Mr van Wyk, thank you for your ninth email. We found your braai grid. It was in Boksburg. It is on its way home. | Answer a customer who has written many times.
# Grade 4 teacher = teacher, school teacher, educator | Forty went home. Thirty-nine in their own jersey.
pick | Lost property | Find Lerato's right shoe | That one | Left shoe; no name / *Right shoe; "LERATO" / School jersey; 13 of them | Write the lost property list and tell the parents.
tick | School outing | Chase Liam and Naledi for their forms | Chase | Zanele / *Liam / Anika / *Naledi | Chase the outing forms that haven't come back.
choose | Report: Kabelo | Put "very loud" nicely | Save | Behaviour: Very loud / *A natural leader / Yoh | Draft the term reports from my notes.
stamp | Homework | Stamp five homework books | SEEN | Thabo / Emma / Aisha / Kabelo / Mia | Type up this week's marks.
pick | Stationery | Order more glue sticks | Order | Glitter; never again / *Glue sticks; all lost their lids / Chalk; your own money | Order classroom supplies and keep the slips.
out | Invitation | Get out of the Friday meeting | Lekker / I'm marking | Staff wellness, compulsory; Friday, 14:30 | Say no to meetings after school on Fridays.
write | To Kabelo's gogo | Explain where the hamster is | Send | Hello Gogo! Small thing: the class hamster is in Kabelo's bag. He says it wanted to see your house. Monday is fine. | Write to a parent about something that happened today.
# Father Christmas | Thirty-four degrees in a red coat.
choose | Uniform | Swap the red coat for shorts | Change | Outfit: Red coat, fur trim / *Red shorts / Red, from the sun
tick | Naughty list | Take Thabo and Mia off the list | Forgive | *Thabo / Oom Piet / *Mia / The baboon
pick | Sleigh parking | Find eight reindeer a car guard | Park | Beach front; full since 6 am / *Shop parking; guard on duty / Kruger; read the signs
stamp | Late letters | Stamp the last five letters | BEEN | Ava / Sipho / Anika / Leo / Gogo
pick | Returns | Take back the vuvuzela | Take back | Scented candle; her fourth / *Vuvuzela; the parents are begging / Socks; it's summer, hey
out | Invitation | Get out of the elves' braai | Ho ho ho / I'm asleep | Bring and braai; 31 December, 18:00
write | To Thabo, 7 | Explain the missing pony | Send | Dear Thabo, there was no chimney, so we tried the burglar bars. The pony did not fit. Please enjoy the socks. F. C.
`);
