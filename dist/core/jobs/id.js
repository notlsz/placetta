import { days } from '../job.js';
export default days(`
! Gantiin aku kerja dong.
# Guru SD = guru, guru sma, guru smp, guru tk, dosen | 32 pulang. 31 pakai sepatunya sendiri.
pick | Barang hilang | Cari sepatu kanan Rafi | Ini dia | Sepatu kiri; tanpa nama / *Sepatu kanan; "RAFI" / Botol minum; ada 13 | Buat daftar barang hilang lalu kabari orang tua.
tick | Karyawisata | Tagih surat izin Bagas dan Nisa | Ingatkan | Putri / *Bagas / Dimas / *Nisa | Ingatkan orang tua yang belum kirim surat izin.
choose | Rapor: Dimas | Tulis "berisik" dengan manis | Simpan | Catatan: Berisik / *Aktif dan percaya diri / Tolong | Tulis catatan rapor dari coretanku.
stamp | PR | Cap lima buku PR | SUDAH | Putri / Bagas / Dimas / Nisa / Rafi | Masukkan nilai minggu ini.
pick | Keperluan kelas | Pesan lem stik | Pesan | Gliter; tidak akan lagi / *Lem stik; tutupnya hilang semua / Spidol; uang sendiri | Pesan keperluan kelas dan simpan notanya.
out | Undangan | Izin dari rapat Jumat sore | Siap, hadir / Lagi koreksi ulangan | Kesejahteraan guru, wajib; Jumat 15.30 | Tolak rapat setelah jam pulang.
write | Ke mamanya Dimas | Jelaskan hamsternya di mana | Kirim | Halo Bunda! Hal kecil saja: hamster kelas ada di tas Dimas. Katanya hamsternya sendiri yang mau ikut. Senin dibawa lagi juga boleh, ya. | Tulis ke orang tua soal kejadian hari ini.
# Admin kantor = admin, karyawan, pegawai kantor, staf admin, sekretaris, budak korporat, pns | Printernya sembuh. Jangan ditanya kenapa.
pick | Gorengan | Pesan bakwan untuk rapat | Pesan | Roti gandum; tidak ada yang mau / *Bakwan; 20, cabainya banyak / Tahu isi; sudah habis | Pesan camilan untuk rapat.
tick | Reimburse | Tolak dua yang tanpa nota | Tolak | Taksi, ada nota / *"Makan klien" / Kertas, ada nota / *"Lain-lain" | Cocokkan klaim dengan notanya.
pick | Ruang rapat | Pesan ruang yang AC-nya dingin | Pesan | Bromo; AC mati / *Rinjani; AC dingin / Pantri; semua dengar | Pesan ruang untuk delapan orang Selasa jam sepuluh.
choose | Notulen | Tulis hasil rapatnya | Simpan | Hasil: "Nanti kita kabari" / *Rapat lagi minggu depan / Nasi kotaknya enak | Rapikan catatanku jadi notulen.
stamp | Surat | Cap lima surat | DITERIMA | 101 / 102 / 103 / 104 / 105 | Siapkan surat-surat minggu ini.
out | Undangan | Izin dari rapat "sebentar aja" | Siap, Pak / Kejar kereta | Sebentar aja, dua jam; Jumat 17.00 | Tolak rapat yang tidak ada agendanya.
write | Ke grup kantor | Tanya soal kotak di kulkas | Kirim | Teman-teman, kotak bekal di kulkas sejak Agustus akan dibuang hari ini. Kalau dia keluar sendiri, jangan panik ya. Terima kasih. | Tulis pengingat yang sopan untuk semua.
# Jin lampu | Tiga permintaan, empat ratus formulir.
pick | Loket permintaan | Kabulkan parkir di Blok M | Kabulkan | Perdamaian dunia; formulir kurang / *Parkir di Blok M; jatah mukjizat / Tiga permintaan lagi; pintar juga
tick | Perawatan lampu | Pesan pengilap dan bantal besar | Pesan | *Pengilap / Uang kos / *Bantal besar / Wi-Fi
choose | Syarat berlaku | Batasi jadi satu unta | Simpan | Unta: 40 / *1 / 0, baca syaratnya
stamp | Permintaan bekas | Cap lima permintaan | TERPAKAI | Emas / Jodoh / Hujan / Viral / Rambut
pick | Keluhan | Tarik kembali sejuta bebek | Tarik | Terlalu terkenal; tidak bisa dikembalikan / *Sejuta bebek; salah ketik / Bisa terbang; takut ketinggian
out | Undangan | Izin dari acara gosok lampu | Siap, Tuan / Saya di dalam lampu | Asap dan tepuk tangan; Tengah malam
write | Ke tuan lama | Jelaskan kenapa karpetnya diderek | Kirim | Tuan, karpet terbangnya diderek. Parkir di balkon lantai 8 tanpa izin. Ini bukan permintaan. Ini surat tilangnya.
`);
