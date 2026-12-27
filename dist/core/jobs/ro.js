import { days } from '../job.js';
export default days(`
! Du-te tu la muncă în locul meu.
# Învățătoare = profesor, profesoară, învățător, educatoare | Au plecat 28. Cu ghetele lor, 27.
pick | Obiecte pierdute | Găsește gheata dreaptă a lui Luca | Asta e | Gheata stângă; fără nume / *Gheata dreaptă; „LUCA” / Fesuri; sunt 13 | Fă lista cu obiecte pierdute și anunță părinții.
tick | Excursie | Amintește-le lui Matei și Mariei de acord | Amintește | Sofia / *Matei / David / *Maria | Amintește-le părinților care nu au trimis acordul.
choose | Calificative: David | Spune frumos „vorbește mult” | Salvează | Purtare: Vorbește mult / *Participă cu entuziasm / Ajutor | Scrie aprecierile din notițele mele.
stamp | Caiete | Ștampilează cinci caiete | VĂZUT | Sofia / Matei / Maria / David / Luca | Trece notele de săptămâna asta.
pick | Rechizite | Comandă lipici stick | Comandă | Sclipici; niciodată / *Lipici stick; toate fără capac / Markere; din banii mei | Comandă materialele pentru clasă și păstrează bonurile.
out | Invitație | Scapă de consiliul profesoral | Cu drag / Corectez lucrări | Starea de bine, obligatoriu; Vineri, 16:00 | Refuză ședințele de vineri după-amiază.
write | Către mama lui David | Explică-i unde e hamsterul | Trimite | Bună ziua! Un mic detaliu: hamsterul clasei e în ghiozdanul lui David. Zice că voia și el acasă. E bine și luni. | Scrie unui părinte ce s-a întâmplat azi.
# Funcționară la ghișeu = funcționar, funcționar public, secretară | Ghișeul 3 s-a închis. Mai vine și mâine o zi.
pick | Bonuri de ordine | Cheamă-l pe cel cu dosar cu șină | Cheamă | Nr. 17; dosar fără șină / *Nr. 18; dosar cu șină / Nr. 19; „doar o întrebare” | Sortează cererile: care sunt complete?
tick | Dosarul 4711 | Cere copia și semnătura | Solicită | Buletin / *Copie buletin / Formular B / *Semnătură | Scrie-le celor cărora le mai lipsesc acte.
choose | Anunț | Dă vina pe sistem | Salvează | Azi a căzut: Moralul / *Sistemul / Imprimanta | Scrie anunțul pentru ghișeu.
stamp | Copii | Ștampilează cinci copii | CONFORM | 12/A / 12/B / 12/C / 13 / 14 | Pregătește răspunsurile tip de săptămâna asta.
pick | Pauza de cafea | Comandă cafeaua pentru contabilă | Comandă | Decofeinizată; pentru nimeni / *Cafea la ibric; contabilitate / Ceai; cine e bolnav? | Strânge comenzile pentru cafea.
out | Invitație | Scapă de ședința de digitalizare | Cu plăcere / Am ghișeu | Digitalizare, veniți cu dosar; Joi, 13:00 | Refuză ședințele din pauza de masă.
write | Către domnul Popescu | Spune-i ce hârtie mai lipsește | Trimite | Stimate domnule Popescu, mai lipsește o singură hârtie. O dă ghișeul 3. La ghișeul 3 suntem noi, dar de mâine. | Scrie politicos ce mai lipsește.
# Moș Crăciun | O noapte pe an, așa mi-au zis.
pick | ITP sanie | Programează sania pe marți | Programează | *Marți; loc pentru 8 reni / Miercuri; fără reni / Vineri; doar biciclete
tick | Lista cu nuieluța | Scoate-i pe Matei și Sofia de pe listă | Iartă | *Matei / Vecinul de la 3 / *Sofia / Pisica
pick | Retururi | Ia înapoi tobele | Ia înapoi | Lumânare parfumată; a patra / *Set de tobe; părinții imploră / Șosete; bune, până la urmă
stamp | Scrisori întârziate | Ștampilează ultimele cinci scrisori | REZOLVAT | Luca / Maria / David / Ana / Bunica
choose | Lângă brad | Cere mai puțin cozonac la anul | Salvează | Gustare: Trei cozonaci / *Lapte / Încă un cozonac
out | Invitație | Scapă de karaoke cu spiridușii | Ho, ho, ho / Dorm | Petrecere, aduceți sarmale; 31 decembrie, 20:00
write | Către Matei, 7 ani | Explică lipsa poneiului | Trimite | Dragă Matei, poneiul nu a încăput pe horn. Am încercat de două ori. În lift, la fel. Să porți șosetele sănătos. M. C.
`);
