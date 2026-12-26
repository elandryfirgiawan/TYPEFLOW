/* Logika mengetik, tanpa DOM, supaya bisa diuji dengan Node. */

const SAMA: Record<string, string> = { "‘": "'", "’": "'", "‚": "'", "`": "'", "´": "'", "“": '"', "”": '"', "„": '"', "«": '"', "»": '"',
  "–": "-", "—": "-", "‐": "-", "‑": "-", "−": "-", "\u00a0": " ", "\u202f": " ", "\u3000": " " };
// Mengganti satu karakter dengan satu karakter, jadi panjang teks tidak berubah.
export const samakan = (s: string) => s.replace(/[‘’‚`´“”„«»–—‐‑−\u00a0\u202f\u3000]/g, c => SAMA[c]);

const CAP = /\[(\d{1,3}):(\d{2})(?:[.:](\d{1,3}))?\]/g;
const PANAH = /^\s*(?:\d+:)?\d{1,2}:\d{2}[.,]\d{3}\s+-->/;

/* Membuang penanda waktu dari lirik .lrc dan subtitle .srt/.vtt. */
export function buangWaktu(teks: string): string {
  const baris = teks.replace(/^\ufeff/, "").replace(/\r\n?/g, "\n").split("\n");
  if (baris.some(b => PANAH.test(b))) {
    return baris.filter((b, i) => !PANAH.test(b) && !/^WEBVTT/.test(b) &&
      !(/^\s*\d+\s*$/.test(b) && PANAH.test(baris[i + 1] || "")))
      .map(b => b.replace(/<[^>]+>/g, "")).join("\n");
  }
  if (baris.some(b => /^\s*\[\d{1,3}:\d{2}(?:[.:]\d{1,3})?\]/.test(b))) {
    const hasil: [number, string][] = [];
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

function potong(baris: string, maks: number): string[] {
  const hasil: string[] = [];
  let kini = "";
  for (const kata of baris.split(" ")) {
    if (kini && kini.length + 1 + kata.length > maks) { hasil.push(kini); kini = kata; }
    else kini = kini ? kini + " " + kata : kata;
  }
  if (kini) hasil.push(kini);
  return hasil;
}

/* Mengubah teks mentah menjadi baris-baris yang siap diketik. */
export function siapkan(teks: string, { sederhana = false, maks = 56 } = {}): string[] {
  let t = samakan(buangWaktu(teks)).normalize("NFC").replace(/…/g, "...")
    .replace(/[\u{10000}-\u{10ffff}\u200b-\u200f\u2060\ufe0e\ufe0f\ufeff\u00ad]/gu, "")
    .replace(/[♪♫♬♩]/g, "");
  if (sederhana) t = t.toLowerCase().replace(/(\p{L})'(?=\p{L})/gu, "$1\u0001").replace(/[^\p{L}\p{M}\p{N}\s\u0001]/gu, " ").replace(/\u0001/g, "'");
  return t.split(/\r\n?|\n/).map(b => b.replace(/\s+/g, " ").trim()).filter(Boolean).flatMap(b => potong(b, maks));
}

export interface Hasil {
  ms: number;
  wpm: number;
  akurasi: number;
  salah: number;
  meleset: [string, number][];
  kata: string[];
}

export class Sesi {
  baris: string[];
  ketat: boolean;
  /** Batas waktu dalam milidetik, 0 berarti sampai teks habis. */
  batas: number;
  mulai: number;
  i: number;
  isi = "";
  benar = 0;
  salah = 0;
  pas = 0;
  meleset: Record<string, number> = {};
  kata = new Set<string>();
  lalu = 0;
  sejak: number | null = null;
  selesai = false;

  constructor(baris: string[], { ketat = false, batas = 0, mulai = 0 } = {}) {
    if (!baris.length) throw new Error("Teks kosong");
    this.baris = baris;
    this.ketat = ketat;
    this.batas = batas;
    this.mulai = mulai;
    this.i = mulai;
  }
  get target() { return this.baris[this.i % this.baris.length]; }
  get aktif() { return this.sejak !== null; }
  get dimulai() { return this.aktif || this.lalu > 0; }

  waktu(kini: number): number {
    const w = this.lalu + (this.sejak !== null ? kini - this.sejak : 0);
    return this.batas ? Math.min(w, this.batas) : w;
  }
  jeda(kini: number): void { if (this.aktif) { this.lalu = this.waktu(kini); this.sejak = null; } }
  detak(kini: number): void { if (!this.selesai && this.batas && this.waktu(kini) >= this.batas) this.akhiri(kini); }
  akhiri(kini: number): void { this.jeda(kini); this.selesai = true; }

  cocok() { const t = this.target; let n = 0; for (let k = 0; k < this.isi.length; k++) if (this.isi[k] === t[k]) n++; return n; }

  /* Menerima seluruh isi kolom ketik untuk baris ini, mengembalikan isi yang seharusnya. */
  masuk(nilai: string, kini: number): string {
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
  maju(kini: number): string {
    this.pas += this.cocok() + 1;
    this.isi = "";
    this.i++;
    if (!this.batas && this.i >= this.baris.length) this.akhiri(kini);
    return "";
  }
  kataDi(k: number): string {
    const t = this.target;
    if (t[k] === " ") return "";
    return t.slice(t.lastIndexOf(" ", k) + 1, (t + " ").indexOf(" ", k));
  }
  hasil(kini: number): Hasil {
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
  progres(kini: number): number {
    if (this.selesai) return 1;
    if (this.batas) return this.waktu(kini) / this.batas;
    const pj = (b: string) => b.length + 1, semua = this.baris.slice(this.mulai).reduce((n, b) => n + pj(b), 0);
    return (this.baris.slice(this.mulai, this.i).reduce((n, b) => n + pj(b), 0) + this.isi.length) / semua;
  }
}
