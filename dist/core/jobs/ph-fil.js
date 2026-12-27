import { days } from '../job.js';
export default days(`
! Meg, ikaw na.
# Guro sa elementarya = guro, teacher, titser | 42 ang umuwi. 41 ang suot ang sariling tsinelas.
pick | Nawawalang gamit | Hanapin ang kanang sapatos ni Miguel | Ito 'yon | Kaliwang sapatos; walang pangalan / *Kanang sapatos; "MIGUEL" / Tumbler; 13 piraso | Ilista ang nawawalang gamit at sabihan ang mga magulang.
tick | Field trip | Singilin sina Paolo at Bea sa waiver | Paalala | Andrea / *Paolo / Jayden / *Bea | Paalalahanan ang mga magulang na wala pang waiver.
choose | Card: Jayden | Isulat ang "madaldal" nang maganda | I-save | Puna: Madaldal / *Masiglang nakikilahok / Saklolo | Isulat ang mga puna sa card mula sa notes ko.
stamp | Takdang-aralin | Tatakan ang limang notebook | TSEK | Andrea / Paolo / Bea / Jayden / Miguel | I-encode ang mga score ngayong linggo.
pick | Gamit sa klase | Umorder ng glue stick | Order | Glitter; hinding-hindi na / *Glue stick; wala nang takip lahat / Manila paper; sariling bulsa | Umorder ng gamit sa klase at itago ang resibo.
out | Imbitasyon | Umiwas sa meeting ng Biyernes | Sige po! / Nagche-check po ako | Pahinga ng guro, required; Biyernes 4:30 | Tanggihan ang mga meeting pagkatapos ng klase.
write | Sa nanay ni Jayden | Sabihin kung nasaan ang hamster | Ipadala | Hello po! Maliit na bagay lang: nasa bag ni Jayden ang hamster ng klase. Sabi niya, gusto raw sumama. Okay lang po kahit Lunes. | Sumulat sa magulang tungkol sa nangyari ngayong araw.
# Call center agent = call center, bpo, customer service | Salamat sa pagtawag. Huwag na pong ulitin.
pick | Pila | Sagutin ang kalmado | Sagutin | Line 1; sumisigaw / Line 2; "Robot ka ba?" / *Line 3; kalmado, sa ngayon | Ayusin ang mga callback ayon sa kung alin ang madalian.
tick | Notes ng tawag | Burahin ang "ang kulit" at "hay naku" | Burahin | *Ang kulit / Order 2041 / *Hay naku / Refund | Linisin ang notes ko bago i-file.
choose | Lunch sa gabi | Umorder ng pagkain sa alas-dos | Order | Lunch: Fried chicken / *Lugaw na may itlog / Kape ulit | Umorder ng pagkain ko sa graveyard shift.
stamp | Tickets | Isara ang limang ticket | SARADO | 2041 / 2042 / 2043 / 2044 / 2045 | Isara ang mga ticket na tapos na.
pick | Palitan ng shift | Makipagpalit kay Joy sa Biyernes | Palit | Mark; fiesta / *Joy; puwede / Paolo; ibang fiesta | Humanap ng makakapalit ko sa shift.
out | Imbitasyon | Umiwas sa team building ng alas-sais | Game! / Matutulog na po | Zumba pagkatapos ng shift; Sabado, 6 am | Tumanggi sa kahit ano pagkatapos ng shift ko.
write | Kay Mr. Miller | Sagutin ang ikasiyam niyang email | Ipadala | Hi Mr. Miller, salamat po sa ikasiyam na email. Hindi po nakasaksak ang toaster. Masaya po kami para sa inyong dalawa. | Sagutin ang customer na ilang beses nang sumulat.
# Santa Claus | Pasko mula Setyembre. Pagod na po.
pick | Paradahan ng sleigh | Iparada ang walo sa Tagaytay | Iparada | EDSA; sa a-27 ang dating / *Tagaytay; malamig, kasya ang 8 / Boracay; ayaw nang umalis ng reindeer
tick | Listahan ng pasaway | Tanggalin sina Miguel at Bea | Patawarin | *Miguel / Kuya Boy / *Bea / Ang manok na panabong
pick | Balik-regalo | Bawiin ang karaoke | Bawiin | Mug mula kay Tita; ikasiyam na / *Karaoke; nagmamakaawa ang kapitbahay / Face towel; laging kailangan
stamp | Exchange gift | Tatakan ang limang regalo | OKS NA | Tita / Tito / Ninang / Lolo / Kuya
choose | Sa may bintana | Bawasan ang spaghetti sa susunod | I-save | Meryenda: Spaghetti / *Bibingka / Dagdag na spaghetti
out | Imbitasyon | Umiwas sa videoke ng mga duwende | Ho ho ho / Tulog na po | Magdala ng ulam at kanta; Disyembre 31, 8 pm
write | Kay Miguel, 7 | Ipaliwanag ang nawawalang pony | Ipadala | Mahal na Miguel, walang tsimenea kaya sa bintana namin sinubukan. Hindi kasya ang pony. Enjoy mo na lang ang medyas. Santa
`);
