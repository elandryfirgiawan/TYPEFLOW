"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import logo from "@/aset/logo.png";
import { CONTOH, type Teks } from "@/lib/contoh";
import { siapkan } from "@/lib/mesin";
import { ubah, useData, type Data } from "@/lib/simpanan";
import DaftarTeks from "./DaftarTeks";
import DialogTeks from "./DialogTeks";
import Kabar, { type IsiKabar } from "./Kabar";
import Latihan from "./Latihan";
import Pengaturan from "./Pengaturan";
import Riwayat from "./Riwayat";

export default function Aplikasi() {
  const data = useData();
  const { opsi } = data;
  const [sementara, setSementara] = useState<Teks | null>(null);
  const [mulai, setMulai] = useState(1);
  const [putaran, setPutaran] = useState(0);
  const [dialog, setDialog] = useState<{ ubah: Teks | null } | null>(null);
  const [kabar, setKabar] = useState<IsiKabar | null>(null);
  // Dibaca oleh Latihan saat dipasang: apakah kolom ketik langsung aktif.
  const fokus = useRef<boolean | null>(null);

  const semua = useMemo(() => [...data.teks, ...CONTOH], [data.teks]);
  const teks = sementara ?? semua.find(t => t.id === data.pilih) ?? CONTOH[0];
  const baris = useMemo(() => {
    const b = siapkan(teks.teks, { sederhana: opsi.sederhana });
    return b.length ? b : siapkan(teks.teks);
  }, [teks.teks, opsi.sederhana]);
  const awal = Math.min(mulai, baris.length);

  const simpan = useCallback((fn: (d: Data) => Partial<Data>) => {
    if (!ubah(fn)) setKabar({ pesan: "Browser menolak menyimpan. Perubahan ini hilang saat halaman ditutup." });
  }, []);

  const ulang = useCallback((denganFokus = true) => {
    fokus.current = denganFokus;
    setPutaran(n => n + 1);
  }, []);

  function pakai(t: Teks, { denganFokus = true, sekali = false } = {}) {
    setSementara(sekali ? t : null);
    if (!sekali) simpan(() => ({ pilih: t.id }));
    setMulai(1);
    ulang(denganFokus);
    scrollTo({ top: 0 });
  }

  function hapus(t: Teks) {
    const letak = data.teks.indexOf(t);
    simpan(d => ({ teks: d.teks.filter(x => x.id !== t.id) }));
    if (teks.id === t.id) pakai(semua.find(x => x.id !== t.id)!, { denganFokus: false });
    setKabar({
      pesan: `"${t.judul}" dihapus.`,
      urung: () => simpan(d => ({ teks: d.teks.toSpliced(letak, 0, t) })),
    });
  }

  function simpanTeks(t: Teks) {
    simpan(d => ({ teks: d.teks.some(x => x.id === t.id) ? d.teks.map(x => (x.id === t.id ? t : x)) : [t, ...d.teks] }));
    setDialog(null);
    pakai(t);
  }

  useEffect(() => {
    const tekan = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || e.ctrlKey || e.metaKey || e.altKey || document.querySelector("dialog[open]") || document.activeElement?.id === "cari") return;
      e.preventDefault();
      ulang();
    };
    document.addEventListener("keydown", tekan);
    return () => document.removeEventListener("keydown", tekan);
  }, [ulang]);

  return (
    <>
      <header className="pita">
        <h1><Image src={logo} alt="" priority />TypeFlow</h1>
        <button id="tambah" className="utama" type="button" onClick={() => setDialog({ ubah: null })}>Tambah teks</button>
      </header>

      <main>
        <section className="pita panggung" aria-label="Latihan">
          <Latihan
            // Sesi baru dimulai setiap kali teks atau aturannya berubah.
            key={JSON.stringify([teks.id, teks.teks, opsi.mode, opsi.sederhana, opsi.ketat, awal, putaran])}
            judul={teks.judul}
            baris={baris}
            mulai={awal - 1}
            batas={+opsi.mode * 1000}
            ketat={opsi.ketat}
            tampilPapan={opsi.tampilPapan}
            fokus={fokus}
            rekor={data.riwayat.reduce<number | null>((m, r) => (r.id === teks.id ? Math.max(m ?? 0, r.wpm) : m), null)}
            onSelesai={h => {
              if (sementara || h.ms < 1000) return;
              const catatan = { id: teks.id, judul: teks.judul, wpm: h.wpm, akurasi: h.akurasi, ms: Math.round(h.ms), pada: Date.now() };
              simpan(d => ({ riwayat: [catatan, ...d.riwayat].slice(0, 200) }));
            }}
            onUlang={() => ulang()}
            onLatihKata={kata => pakai({
              id: "ulang",
              judul: "Kata yang meleset",
              teks: [0, 1, 2].flatMap(n => [...kata.slice(n), ...kata.slice(0, n)]).join(" "),
            }, { sekali: true })}
          />
          <Pengaturan
            opsi={opsi}
            mulai={awal}
            jumlah={baris.length}
            onOpsi={baru => {
              if (!("tampilPapan" in baru)) fokus.current = false;
              if ("sederhana" in baru) setMulai(1);
              simpan(d => ({ opsi: { ...d.opsi, ...baru } }));
            }}
            onMulai={n => { fokus.current = false; setMulai(n); }}
            onUlang={() => ulang()}
          />
        </section>

        <section className="pita rak">
          <div className="kolom">
            <DaftarTeks semua={semua} dipakai={teks.id} onPakai={t => pakai(t)} onUbah={t => setDialog({ ubah: t })} onHapus={hapus} />
            <Riwayat
              riwayat={data.riwayat}
              onHapus={() => {
                const lama = data.riwayat;
                simpan(() => ({ riwayat: [] }));
                setKabar({ pesan: "Riwayat dihapus.", urung: () => simpan(d => ({ riwayat: [...d.riwayat, ...lama] })) });
              }}
            />
          </div>
        </section>
      </main>

      {dialog && <DialogTeks diubah={dialog.ubah} onSimpan={simpanTeks} onTutup={() => setDialog(null)} />}
      {kabar && <Kabar isi={kabar} onTutup={() => setKabar(null)} />}
    </>
  );
}
