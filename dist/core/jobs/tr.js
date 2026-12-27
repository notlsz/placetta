import { days } from '../job.js';
export default days(`
! Benim yerime işe git.
# İlkokul öğretmeni = öğretmen, sınıf öğretmeni, hoca | 34'ü eve gitti. 33'ü kendi botuyla.
pick | Kayıp eşya | Ali'nin sağ botunu bul | İşte bu | Sol bot; isimsiz / *Sağ bot; "ALİ" / Suluk; 13 tane | Kayıp eşya listesini yaz, velilere haber ver.
tick | Gezi izni | Defne'yle Mert'e izin kâğıdını hatırlat | Hatırlat | Zeynep / *Defne / Emir / *Mert | İzin kâğıdını getirmeyen velilere hatırlat.
choose | Karne: Emir | "Hiç susmuyor"u güzelce yaz | Kaydet | Görüş: Hiç susmuyor / *Derse istekle katılır / İmdat | Karne görüşlerini notlarımdan yaz.
stamp | Defterler | Beş defteri damgala | GÖRÜLDÜ | Zeynep / Defne / Emir / Mert / Ali | Bu haftanın notlarını sisteme gir.
pick | Malzeme | Yapıştırıcı sipariş et | Sipariş | Sim; bir daha asla / *Yapıştırıcı; hepsi kapaksız / Tahta kalemi; kendi cebimden | Sınıf malzemelerini sipariş et, fişleri sakla.
out | Davet | Cuma toplantısından kaç | Memnuniyetle / Yazılı okuyorum | Öğretmen motivasyonu, zorunlu; Cuma 16.30 | Cuma çıkışındaki toplantılara hayır de.
write | Emir'in annesine | Hamsterın nerede olduğunu anlat | Gönder | Merhaba! Küçük bir şey: sınıfın hamsterı Emir'in çantasında. "Gelmek istedi" diyor. Pazartesi getirse olur. Kolay gelsin. | Bugün olanları bir veliye yaz.
# Devlet dairesinde memur = memur, devlet memuru, sekreter, ofis çalışanı | Sistem gitti. Ben de gidiyorum.
pick | Sıra numarası | Evrakı tam olanı çağır | Çağır | 17; fotoğraf eksik / *18; evrak tamam / 19; "bir şey soracaktım" | Başvuruları ayır: hangisi tam, hangisi eksik?
tick | Dosya 4711 | Fotokopiyle imzayı iste | İste | Kimlik / *Fotokopi / Form B / *İmza | Evrakı eksik olanlara yaz.
choose | Duyuru | Suçu sisteme at | Kaydet | Bugün çalışmayan: Moral / *Sistem / Yazıcı | Gişe için duyuru yaz.
stamp | Dilekçeler | Beş dilekçeyi damgala | ALINDI | 12/A / 12/B / 12/C / 13 / 14 | Bu haftanın yazılarını hazırla.
pick | Çay ocağı | Demli bir çay söyle | Söyle | Açık çay; kimse istemedi / *Demli çay; müdüre / Oralet; 1996'dan beri | Odanın çay siparişini topla.
out | Davet | Öğle arasındaki eğitimden kaç | Tabii efendim / Vatandaş bekliyor | Güler yüz semineri; Perşembe 12.30 | Öğle arasına konan toplantılara hayır de.
write | Ahmet Bey'e | Hangi kâğıdın eksik olduğunu yaz | Gönder | Ahmet Bey merhaba, bir tek kâğıt eksik. 3 numaralı gişe veriyor. 3 numara biziz ama yarın sabah. Kolay gelsin. | Neyin eksik olduğunu kibarca yaz.
# Nasreddin Hoca | Ya tutarsa?
pick | Pazar yeri | Eşeği salı pazarına yazdır | Yazdır | *Salı; bir eşeklik yer / Çarşamba; yalnız atlar / Cuma; yalnız motorlar
tick | Kazan defteri | Doğuran kazanla tencereyi yaz | Kaydet | *Kazan / Komşunun kendisi / *Küçük tencere / Damdaki ip
pick | Şikâyetler | Göle maya çaldı diyeni cevapla | Cevapla | Eşeğe ters bindi; yön meselesi / *Göle maya çaldı; ya tutarsa / Kürkü yedirdi; ye kürküm ye
stamp | Davalar | Beş davayı damgala | SEN HAKLISIN | Ali / Veli / Komşu / Kadı / Hanım
choose | Yoğurt | Göle 40 kaşık maya söyle | Sipariş | Maya: 1 kaşık / *40 kaşık / Hazır yoğurt
out | Davet | Kürksüz gidilen düğünden kaç | Şeref duyarız / Kürküm davetli | Yemekli, kürk mecburi; Cumartesi 20.00
write | Komşuya | Kazanın öldüğünü bildir | Gönder | Komşum, başın sağ olsun, kazan öldü. Doğurduğuna inandın da öldüğüne mi inanmıyorsun? Selamlar. N. H.
`);
