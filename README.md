# TypeFlow

![Logo TypeFlow](aset/logo-lengkap.png)

Latihan mengetik dengan bahan pilihanmu sendiri: lirik lagu, artikel, catatan, atau teks apa pun. Tanpa akun dan tanpa server.

*A typing trainer that uses your own text, such as song lyrics or articles. The interface is in Indonesian. No account, no server, no build step.*

## Fitur

- Tempel teks sendiri atau ambil dari berkas `.txt`, `.md`, `.lrc`, `.srt`, dan `.vtt`. Penanda waktu lirik dan subtitle dibuang otomatis.
- Teks tampil per baris seperti layar karaoke.
- Kecepatan, akurasi, dan waktu terlihat selama mengetik.
- Mode sampai teks habis, atau 30 detik sampai 5 menit.
- Pilihan tanpa huruf besar dan tanda baca, serta mode harus benar baru lanjut.
- Keyboard di layar menunjukkan tombol berikutnya dan jari yang dipakai (tata letak QWERTY).
- Setelah selesai, kata yang meleset bisa langsung dilatih ulang.

## Menjalankan

Buka `index.html` di browser. Tidak ada yang perlu dipasang.

Untuk menaruhnya di internet, unggah semua berkas ke hosting statis mana pun, misalnya GitHub Pages.

## Privasi

Teks dan riwayat disimpan di `localStorage` browser, jadi tidak berpindah antarperangkat dan hilang jika data browser dihapus. Satu-satunya permintaan ke luar adalah huruf Montserrat dari Google Fonts. Tanpa internet, halaman memakai huruf bawaan perangkat.

## Susunan kode

| Berkas | Isi |
| --- | --- |
| `index.html`, `style.css` | Halaman dan tampilan |
| `engine.js` | Merapikan teks, menilai ketikan, menghitung kecepatan |
| `app.js` | Antarmuka dan penyimpanan |
| `contoh.js` | Teks contoh |
| `aset/` | Logo dan ikon |
| `test/` | Tes untuk `engine.js` |

Jalankan tes dengan `npm test` (Node.js 20 atau lebih baru).

## Ikut menyumbang

Laporan masalah dan perbaikan dipersilakan. Untuk teks contoh, kirim hanya tulisan sendiri atau karya domain publik. Jangan masukkan lirik lagu yang masih dilindungi hak cipta ke dalam repositori.

## Lisensi

[MIT](LICENSE)
