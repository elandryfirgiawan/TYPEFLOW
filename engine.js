/* Logika mengetik, tanpa DOM, supaya bisa diuji dengan Node. */
(function (root) {
  "use strict";

  const SAMA = { "‘": "'", "’": "'", "‚": "'", "`": "'", "´": "'", "“": '"', "”": '"', "„": '"', "«": '"', "»": '"',
    "–": "-", "—": "-", "‐": "-", "‑": "-", "−": "-", "\u00a0": " ", "\u202f": " ", "\u3000": " " };
  // Mengganti satu karakter dengan satu karakter, jadi panjang teks tidak berubah.
  const samakan = s => s.replace(/[‘’‚`´“”„«»–—‐‑−\u00a0\u202f\u3000]/g, c => SAMA[c]);

  const CAP = /\[(\d{1,3}):(\d{2})(?:[.:](\d{1,3}))?\]/g;
  const PANAH = /^\s*(?:\d+:)?\d{1,2}:\d{2}[.,]\d{3}\s+-->/;

  /* Membuang penanda waktu dari lirik .lrc dan subtitle .srt/.vtt. */
  function buangWaktu(teks) {
    const baris = teks.replace(/^\ufeff/, "").replace(/\r\n?/g, "\n").split("\n");
    if (baris.some(b => PANAH.test(b))) {
      return baris.filter((b, i) => !PANAH.test(b) && !/^WEBVTT/.test(b) &&
        !(/^\s*\d+\s*$/.test(b) && PANAH.test(baris[i + 1] || "")))
        .map(b => b.replace(/<[^>]+>/g, "")).join("\n");
    }
    if (baris.some(b => /^\s*\[\d{1,3}:\d{2}(?:[.:]\d{1,3})?\]/.test(b))) {
      const hasil = [];
      for (const b of baris) {
        const waktu = [...b.matchAll(CAP)].map(m => +m[1] * 60 + +m[2] + +("0." + (m[3] || 0)));
        const isi = b.replace(CAP, "").replace(/<\d+:\d{2}(?:[.:]\d+)?>/g, "").trim();
        // Baris berulang ditulis sekali dengan beberapa cap waktu: [00:10][00:50]Reff
        for (const w of waktu) hasil.push([w, isi]);
      }
      return hasil.sort((a, b) => a[0] - b[0]).map(x => x[1]).join("\n");
    }
    return teks;
  }

  function potong(baris, maks) {
    const hasil = [];
    let kini = "";
    for (const kata of baris.split(" ")) {
      if (kini && kini.length + 1 + kata.length > maks) { hasil.push(kini); kini = kata; }
      else kini = kini ? kini + " " + kata : kata;
    }
    if (kini) hasil.push(kini);
    return hasil;
  }

  /* Mengubah teks mentah menjadi baris-baris yang siap diketik. */
  function siapkan(teks, { sederhana = false, maks = 56 } = {}) {
    let t = samakan(buangWaktu(teks)).normalize("NFC").replace(/…/g, "...")
      .replace(/[\u{10000}-\u{10ffff}\u200b-\u200f\u2060\ufe0e\ufe0f\ufeff\u00ad]/gu, "")
      .replace(/[♪♫♬♩]/g, "");
    if (sederhana) t = t.toLowerCase().replace(/(\p{L})'(?=\p{L})/gu, "$1\u0001").replace(/[^\p{L}\p{M}\p{N}\s\u0001]/gu, " ").replace(/\u0001/g, "'");
    return t.split(/\r\n?|\n/).map(b => b.replace(/\s+/g, " ").trim()).filter(Boolean).flatMap(b => potong(b, maks));
  }

  class Sesi {
    constructor(baris, { ketat = false, batas = 0, mulai = 0 } = {}) {
      if (!baris.length) throw new Error("Teks kosong");
      Object.assign(this, { baris, ketat, batas, i: mulai, mulai, isi: "", benar: 0, salah: 0, pas: 0,
        meleset: {}, kata: new Set(), lalu: 0, sejak: null, selesai: false });
    }
    get target() { return this.baris[this.i % this.baris.length]; }
    get aktif() { return this.sejak !== null; }
    get dimulai() { return this.aktif || this.lalu > 0; }

    waktu(kini) {
      const w = this.lalu + (this.aktif ? kini - this.sejak : 0);
      return this.batas ? Math.min(w, this.batas) : w;
    }
    jeda(kini) { if (this.aktif) { this.lalu = this.waktu(kini); this.sejak = null; } }
    detak(kini) { if (!this.selesai && this.batas && this.waktu(kini) >= this.batas) this.akhiri(kini); }
    akhiri(kini) { this.jeda(kini); this.selesai = true; }

    cocok() { const t = this.target; let n = 0; for (let k = 0; k < this.isi.length; k++) if (this.isi[k] === t[k]) n++; return n; }

    /* Menerima seluruh isi kolom ketik untuk baris ini, mengembalikan isi yang seharusnya. */
    masuk(nilai, kini) {
      this.detak(kini);
      if (this.selesai) return this.isi;
      nilai = samakan(nilai);
      const t = this.target;
      if (!this.aktif && nilai !== this.isi) this.sejak = kini;
      let k = 0;
      while (k < nilai.length && k < this.isi.length && nilai[k] === this.isi[k]) k++;
      let isi = nilai.slice(0, k);
      for (; k < nilai.length; k++) {
        const c = nilai[k];
        if (isi.length >= t.length) {
          if (c === " " || c === "\n") { this.isi = isi; this.benar++; return this.maju(kini); }
          continue;
        }
        if (c === "\n") continue;
        const harap = t[isi.length];
        if (c === harap) this.benar++;
        else {
          this.salah++;
          this.meleset[harap] = (this.meleset[harap] || 0) + 1;
          const kata = this.kataDi(isi.length);
          if (kata) this.kata.add(kata);
          if (this.ketat) break;
        }
        isi += c;
      }
      this.isi = isi;
      if (!this.batas && this.i === this.baris.length - 1 && isi.length === t.length && isi.at(-1) === t.at(-1)) {
        this.pas += this.cocok(); this.isi = ""; this.i++; this.akhiri(kini);
      }
      return this.isi;
    }
    maju(kini) {
      this.pas += this.cocok() + 1;
      this.isi = "";
      this.i++;
      if (!this.batas && this.i >= this.baris.length) this.akhiri(kini);
      return "";
    }
    kataDi(k) {
      const t = this.target;
      if (t[k] === " ") return "";
      return t.slice(t.lastIndexOf(" ", k) + 1, (t + " ").indexOf(" ", k));
    }
    hasil(kini) {
      const ms = this.waktu(kini), total = this.benar + this.salah;
      return {
        ms,
        wpm: ms < 1000 ? 0 : Math.round((this.pas + this.cocok()) / 5 / (ms / 60000)),
        akurasi: total ? Math.floor(this.benar / total * 100) : 100,
        salah: this.salah,
        meleset: Object.entries(this.meleset).sort((a, b) => b[1] - a[1]),
        kata: [...this.kata],
      };
    }
    progres(kini) {
      if (this.selesai) return 1;
      if (this.batas) return this.waktu(kini) / this.batas;
      const pj = b => b.length + 1, semua = this.baris.slice(this.mulai).reduce((n, b) => n + pj(b), 0);
      return (this.baris.slice(this.mulai, this.i).reduce((n, b) => n + pj(b), 0) + this.isi.length) / semua;
    }
  }

  const api = { siapkan, buangWaktu, samakan, Sesi };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.Mesin = api;
})(typeof self !== "undefined" ? self : this);
