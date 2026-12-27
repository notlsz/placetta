import { days } from '../job.js';
export default days(`
! Tolong pergi kerja untuk saya.
# Cikgu sekolah rendah = cikgu, guru, pensyarah | 35 dah balik. 34 pakai kasut sendiri.
pick | Barang tercicir | Cari kasut kanan Danish | Yang ni | Kasut kiri; tak ada nama / *Kasut kanan; "DANISH" / Botol air; ada 13 | Buat senarai barang tercicir dan maklumkan ibu bapa.
tick | Lawatan sekolah | Ingatkan Irfan dan Hana hantar borang | Ingatkan | Sofea / *Irfan / Aqil / *Hana | Ingatkan ibu bapa yang belum hantar borang.
choose | Laporan: Aqil | Tulis "bising" cara manis | Simpan | Ulasan: Bising / *Aktif dan yakin diri / Tolong | Tulis ulasan laporan daripada nota saya.
stamp | Kerja rumah | Cop lima buku latihan | DISEMAK | Sofea / Irfan / Aqil / Hana / Danish | Masukkan markah minggu ni.
pick | Barang kelas | Pesan gam stik | Pesan | Gliter; tak nak lagi / *Gam stik; penutup hilang semua / Marker; duit sendiri | Pesan barang kelas dan simpan resitnya.
out | Jemputan | Elak mesyuarat petang Jumaat | Boleh, boleh / Tengah semak buku | Kesejahteraan guru, wajib; Jumaat 5:00 | Tolak mesyuarat lepas waktu sekolah.
write | Kepada mak Aqil | Terangkan hamster ada di mana | Hantar | Assalamualaikum puan. Hal kecil je: hamster kelas ada dalam beg Aqil. Dia kata hamster tu yang nak ikut. Isnin hantar balik pun boleh. | Tulis kepada ibu bapa tentang hal hari ni.
# Kerani pejabat = kerani, admin, setiausaha, penjawat awam | Printer dah elok. Jangan tanya kenapa.
pick | Minum pagi | Pesan teh tarik kurang manis | Pesan | Teh O; untuk bos / *Teh tarik; kurang manis / Kopi; tahun lepas punya | Ambil pesanan minuman untuk semua.
tick | Tuntutan | Tolak dua yang tak ada resit | Tolak | Teksi, ada resit / *"Makan pelanggan" / Kertas, ada resit / *"Lain-lain" | Padankan tuntutan dengan resit.
pick | Bilik mesyuarat | Tempah bilik yang aircond sejuk | Tempah | Bilik 1; aircond rosak / *Bilik 3; aircond sejuk / Pantri; semua dengar | Tempah bilik untuk lapan orang, Selasa pukul sepuluh.
choose | Minit mesyuarat | Tulis keputusan | Simpan | Keputusan: "Nanti kita tengok" / *Mesyuarat lagi / Nasi lemak sedap | Kemaskan nota saya jadi minit mesyuarat.
stamp | Borang cuti | Cop lima borang cuti | LULUS | Aiman / Mei Ling / Kumar / Siti / Jason | Semak kalau cuti bertindih.
out | Jemputan | Elak mesyuarat "sekejap je" | Boleh je / Jalan dah sesak | Sekejap je, dua jam; Jumaat 5:30 | Tolak mesyuarat lepas pukul lima.
write | Kepada semua | Tanya pasal bekas dalam peti sejuk | Hantar | Semua, bekas dalam peti sejuk sejak Merdeka akan dibuang hari ni. Kalau dia keluar sendiri, jangan panik ya. Terima kasih. | Tulis peringatan yang sopan untuk semua.
# Jin lampu | Tiga hajat, empat ratus borang.
pick | Kaunter hajat | Luluskan parking di Bangsar | Lulus | Keamanan dunia; borang tak lengkap / *Parking di Bangsar; kuota keajaiban / Tiga hajat lagi; pandai ya
tick | Jaga lampu | Pesan pengilat dan bantal besar | Pesan | *Pengilat / Sewa / *Bantal besar / Wi-Fi
choose | Terma dan syarat | Hadkan kepada seekor unta | Simpan | Unta: 40 / *1 / 0, baca syarat
stamp | Hajat terpakai | Cop lima hajat | TERPAKAI | Emas / Jodoh / Hujan / Viral / Rambut
pick | Aduan | Ambil balik sejuta itik | Ambil balik | Terlalu popular; tak boleh pulang / *Sejuta itik; salah taip / Boleh terbang; takut tinggi
out | Jemputan | Elak majlis gosok lampu | Ya, tuan / Saya dalam lampu | Asap dan tepukan; Tengah malam
write | Kepada tuan lama | Terangkan kenapa karpet kena tunda | Hantar | Tuan, permaidani terbang tuan kena tunda. Parking atas balkoni tingkat 8, tak ada permit. Ini bukan hajat. Ini saman.
`);
