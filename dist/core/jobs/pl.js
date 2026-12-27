import { days } from '../job.js';
export default days(`
! Idź za mnie do pracy.
# Nauczycielka w podstawówce = nauczyciel, nauczycielka | 26 poszło do domu. 25 w swoich butach.
pick | Rzeczy znalezione | Znajdź prawy kapeć Antka | To ten | Lewy kapeć; bez podpisu / *Prawy kapeć; „ANTEK” / Bidony; 13 sztuk | Spisz rzeczy znalezione i daj znać rodzicom.
tick | Wycieczka | Przypomnij Zosi i Kubie o zgodzie | Przypomnij | Hania / *Zosia / Staś / *Kuba | Przypomnij rodzicom, którzy nie oddali zgody.
choose | Opinia: Staś | Napisz „gada bez przerwy” ładniej | Zapisz | Zachowanie: Gada bez przerwy / *Chętnie zabiera głos / Ratunku | Napisz opinie na półrocze z moich notatek.
stamp | Zeszyty | Podstempluj pięć zeszytów | SPRAWDZONE | Hania / Zosia / Kuba / Staś / Antek | Wpisz oceny z tego tygodnia do dziennika.
pick | Materiały | Zamów klej w sztyfcie | Zamów | Brokat; nigdy więcej / *Klej w sztyfcie; wszystkie bez zakrętki / Flamastry; z własnej kieszeni | Zamów materiały do klasy i zbieraj paragony.
out | Zaproszenie | Wykręć się z rady pedagogicznej | Z przyjemnością / Mam kartkówki | Dobrostan, obowiązkowo; Piątek, 15:30 | Odmawiaj zebrań w piątek po południu.
write | Do mamy Stasia | Wyjaśnij, gdzie jest chomik | Wyślij | Dzień dobry! Drobna sprawa: klasowy chomik jest w plecaku Stasia. Podobno sam chciał. Poniedziałek będzie w porządku. | Napisz do rodzica, co się dziś wydarzyło.
# Pani z urzędu = urzędnik, urzędniczka, sekretarka, pracownik biurowy | Okienko nieczynne. Proszę przyjść z ksero.
pick | Numerki | Wywołaj tego, kto ma wszystko | Wywołaj | Nr 17; brak zdjęcia / *Nr 18; ma wszystko / Nr 19; „ja tylko zapytać” | Posortuj wnioski: które są kompletne?
tick | Sprawa 4711 | Dopisz ksero i podpis do braków | Wezwij | Dowód / *Ksero dowodu / Formularz B / *Podpis | Napisz do osób, którym brakuje dokumentów.
choose | Komunikat | Zwal na system | Zapisz | Dziś nie działa: Humor / *System / Drukarka | Napisz ogłoszenie przy okienku.
stamp | Pisma | Podbij pięć pism | WPŁYNĘŁO | 12/A / 12/B / 12/C / 13 / 14 | Przygotuj typowe pisma na ten tydzień.
pick | Kuchnia | Zamów mleko do kawy | Zamów | Bezkofeinowa; dla nikogo / *Mleko; ktoś znowu wypił / Paprotka; prosi o wodę | Zrób listę zakupów do kuchni.
out | Zaproszenie | Wykręć się ze szkolenia z uprzejmości | Oczywiście / Mam petentów | Uśmiech w 40 krokach; Czwartek, 13:00 | Odmawiaj szkoleń w godzinach pracy.
write | Do pana Nowaka | Napisz, którego papierka brakuje | Wyślij | Szanowny Panie, brakuje tylko jednego papierka. Wydaje go pokój 12. Pokój 12 to my, ale we wtorki. | Napisz uprzejmie, czego jeszcze brakuje.
# Święty Mikołaj | Jedna noc w roku, mówili.
pick | Przegląd sań | Umów sanie na wtorek | Umów | *Wtorek; miejsce na 8 reniferów / Środa; bez reniferów / Piątek; tylko rowery
tick | Lista z rózgą | Skreśl Kubę i Hanię z listy | Wybacz | *Kuba / Pan Zdzisław spod 4 / *Hania / Kot
pick | Zwroty | Odbierz perkusję | Zwrot | Świeczka zapachowa; jej czwarta / *Perkusja; rodzice błagają / Skarpety; w sumie dobre
stamp | Spóźnione listy | Podstempluj ostatnie pięć listów | ZAŁATWIONE | Antek / Zosia / Staś / Lena / Babcia
choose | Pasza | Zamów 40 worków marchewki | Zamów | Marchew: 1 worek / *40 worków / Brukselka
out | Zaproszenie | Wykręć się z karaoke elfów | Ho, ho, ho / Śpię | Firmowa wigilia, reszta bigosu; 31 grudnia, 20:00
write | Do Kuby, lat 7 | Wyjaśnij brak kucyka | Wyślij | Drogi Kubo, kucyk nie zmieścił się w kominie. Próbowaliśmy dwa razy. Jedno wolne miejsce przy stole już zajął. Miłych skarpet. M.
`);
