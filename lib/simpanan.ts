/* Penyimpanan di localStorage, dipakai lewat useSyncExternalStore. */
import { useSyncExternalStore } from "react";
import { CONTOH, type Teks } from "./contoh";

export interface Opsi {
  /** Durasi dalam detik, "0" berarti sampai teks habis. */
  mode: string;
  sederhana: boolean;
  ketat: boolean;
  tampilPapan: boolean;
}
export interface Catatan {
  id: string;
  judul: string;
  wpm: number;
  akurasi: number;
  ms: number;
  pada: number;
}
export interface Data {
  teks: Teks[];
  riwayat: Catatan[];
  pilih: string;
  opsi: Opsi;
}

const KUNCI = "typeflow.v1";
const AWAL: Data = {
  teks: [],
  riwayat: [],
  pilih: CONTOH[0].id,
  opsi: { mode: "0", sederhana: false, ketat: false, tampilPapan: true },
};

let data: Data | null = null;
const pendengar = new Set<() => void>();

function urai(mentah: string | null): Data {
  const d = JSON.parse(mentah || "null") || {};
  return { ...AWAL, ...d, opsi: { ...AWAL.opsi, ...d.opsi } };
}

function ambil(): Data {
  if (!data) {
    try { data = urai(localStorage.getItem(KUNCI)); } catch { data = AWAL; }
  }
  return data;
}

/** Mengembalikan false jika browser menolak menyimpan. */
export function ubah(fn: (d: Data) => Partial<Data>): boolean {
  data = { ...ambil(), ...fn(ambil()) };
  let tersimpan = true;
  try { localStorage.setItem(KUNCI, JSON.stringify(data)); } catch { tersimpan = false; }
  pendengar.forEach(f => f());
  return tersimpan;
}

function langganan(f: () => void) {
  // Tab lain yang menyimpan ikut terbaca, supaya datanya tidak saling menimpa.
  const dariTab = (e: StorageEvent) => {
    if (e.key !== KUNCI && e.key !== null) return;
    try { data = urai(e.newValue); } catch { return; }
    f();
  };
  pendengar.add(f);
  addEventListener("storage", dariTab);
  return () => { pendengar.delete(f); removeEventListener("storage", dariTab); };
}

export const useData = () => useSyncExternalStore(langganan, ambil, () => AWAL);

const DRAF = "typeflow.draf";
export function bacaDraf(): { nama: string; isi: string } {
  try { return { nama: "", isi: "", ...JSON.parse(localStorage.getItem(DRAF) || "{}") }; } catch { return { nama: "", isi: "" }; }
}
export function simpanDraf(draf: { nama: string; isi: string } | null) {
  try { if (draf) localStorage.setItem(DRAF, JSON.stringify(draf)); else localStorage.removeItem(DRAF); } catch {}
}
