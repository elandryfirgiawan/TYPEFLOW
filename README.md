# TypeFlow

![Logo TypeFlow](aset/logo-lengkap.png)

Latihan mengetik dengan bahan pilihanmu sendiri: lirik lagu, artikel, catatan, atau teks apa pun. Tanpa akun dan tanpa server.

*A typing trainer that uses your own text, such as song lyrics or articles. The interface is in Indonesian. Built with Next.js. No account, no server.*

## Fitur

- Tempel teks sendiri atau ambil dari berkas `.txt`, `.md`, `.lrc`, `.srt`, dan `.vtt`. Penanda waktu lirik dan subtitle dibuang otomatis.
- Teks tampil per baris seperti layar karaoke.
- Kecepatan, akurasi, dan waktu terlihat selama mengetik.
- Mode sampai teks habis, atau 30 detik sampai 5 menit.
- Pilihan tanpa huruf besar dan tanda baca, serta mode harus benar baru lanjut.
- Keyboard di layar menunjukkan tombol berikutnya dan jari yang dipakai (tata letak QWERTY).
- Setelah selesai, kata yang meleset bisa langsung dilatih ulang.

## Menjalankan

Perlu [Node.js](https://nodejs.org) 22.18 atau lebih baru.

```bash
npm install
npm run dev
```

Lalu buka http://localhost:3000.

## Menaruh di internet

`npm run build` menghasilkan situs statis di folder `out/`. Unggah isinya ke hosting statis mana pun, atau hubungkan repositori ini ke Vercel.

Jika alamat situsnya berada di subfolder, seperti di GitHub Pages, isi `BASE_PATH` saat build:

```bash
BASE_PATH=/TYPEFLOW npm run build
```

## Privasi

Teks dan riwayat disimpan di `localStorage` browser, jadi tidak berpindah antarperangkat dan hilang jika data browser dihapus. Halaman tidak meminta apa pun ke situs lain. Hurufnya, Montserrat, ikut disimpan bersama situs saat build.

## Susunan kode

| Folder | Isi |
| --- | --- |
| `app/` | Halaman, gaya, dan ikon (Next.js App Router) |
| `components/` | Komponen antarmuka |
| `lib/mesin.ts` | Merapikan teks, menilai ketikan, menghitung kecepatan |
| `lib/simpanan.ts` | Penyimpanan di browser |
| `lib/contoh.ts` | Teks contoh |
| `aset/` | Logo |
| `test/` | Tes untuk `lib/mesin.ts` |

Jalankan `npm test` untuk tes dan `npm run typecheck` untuk memeriksa tipe.

## Ikut menyumbang

Laporan masalah dan perbaikan dipersilakan. Untuk teks contoh, kirim hanya tulisan sendiri atau karya domain publik. Jangan masukkan lirik lagu yang masih dilindungi hak cipta ke dalam repositori.

## Lisensi

[MIT](LICENSE)
