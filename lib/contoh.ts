/* Teks contoh. Semuanya ditulis khusus untuk proyek ini, jadi bebas dipakai ulang. */
export interface Teks {
  id: string;
  judul: string;
  teks: string;
}

export const CONTOH: Teks[] = [
  { id: "c-lampu", judul: "Lampu Kota (lirik)", teks: `Lampu kota menyala satu per satu
Hujan tipis turun di ujung sepatu
Aku simpan namamu di saku kiri
Agar tak hilang waktu aku berlari

Pelan, pelan, malam belum selesai
Masih ada kopi, masih ada damai
Kalau rindu datang tanpa mengetuk
Biar saja ia duduk

Kereta terakhir lewat tanpa suara
Kursi di sampingku masih punya cerita
Besok pagi kita mulai lagi
Dengan langkah yang lebih berani` },
  { id: "c-paper", judul: "Paper Boats (lirik Inggris)", teks: `I folded up the morning in a paper boat
Wrote your name in pencil on an old raincoat
The river took it slowly past the garden wall
And I never felt the quiet much at all

So let it go, let it go down the line
Every little current has its own good time
If it finds you waiting by the harbor light
Tell it that I made it through the night` },
  { id: "c-pasar", judul: "Pagi di pasar (paragraf)", teks: `Pukul lima pagi, pasar sudah ramai. Bu Ratna menata cabai, tomat, dan bawang di atas meja kayu yang mulai lapuk. "Yang merah baru datang tadi malam," katanya sambil tersenyum. Seorang anak menawar dua ikat kangkung dengan uang receh hasil tabungannya sendiri.

Di sudut lain, penjual kue membuka tutup panci. Uap hangat naik, membawa wangi pandan dan gula merah. Orang-orang berhenti sebentar, lalu ikut mengantre.` },
  { id: "c-angka", judul: "Angka dan tanda baca", teks: `Kereta 07.45 tiba di jalur 3, bukan jalur 8.
Harga: Rp12.500 per kilo (diskon 10%).
Rapat hari Senin, 14/06, pukul 09:30 - 11:00.
"Siapa yang bawa kunci?" tanya Dewi.
Kode pesanan: AB-2047; jumlah = 6 x 24.` },
];
