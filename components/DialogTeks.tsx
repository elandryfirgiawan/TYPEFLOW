import { useEffect, useRef, useState } from "react";
import type { Teks } from "@/lib/contoh";
import { buangWaktu, siapkan } from "@/lib/mesin";
import { bacaDraf, simpanDraf } from "@/lib/simpanan";

interface Props {
  diubah: Teks | null;
  onSimpan: (t: Teks) => void;
  onTutup: () => void;
}

export default function DialogTeks({ diubah, onSimpan, onTutup }: Props) {
  const [{ nama, isi }, setForm] = useState(() => (diubah ? { nama: diubah.judul, isi: diubah.teks } : bacaDraf()));
  const [galat, setGalat] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const kolom = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const d = dialog.current;
    d?.showModal();
    kolom.current?.focus();
    return () => d?.close();
  }, []);

  const baris = siapkan(isi);
  const info = galat || (baris.length ? `${baris.join(" ").split(" ").length} kata, ${baris.length} baris latihan` : "");

  function ganti(baru: { nama: string; isi: string }) {
    setForm(baru);
    setGalat("");
    if (!diubah) simpanDraf(baru);
  }
  async function ambilBerkas(f: File | undefined) {
    if (!f) return;
    if (f.size > 1e6) return setGalat("Berkas terlalu besar. Batasnya 1 MB.");
    try {
      const teks = await f.text();
      if (teks.includes("\0")) return setGalat("Berkas ini bukan teks biasa.");
      ganti({ nama: nama || f.name.replace(/\.[^.]+$/, "").slice(0, 80), isi: buangWaktu(teks).trim() });
    } catch {
      setGalat("Berkas tidak bisa dibaca.");
    }
  }
  function kirim(e: React.SubmitEvent) {
    e.preventDefault();
    if (!baris.length) {
      setGalat("Isi teksnya dulu, minimal satu kata.");
      kolom.current?.focus();
      return;
    }
    if (!diubah) simpanDraf(null);
    onSimpan({
      id: diubah?.id ?? "t" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      judul: nama.trim() || baris[0].slice(0, 50),
      teks: isi.trim(),
    });
  }

  return (
    <dialog id="dialog" ref={dialog} aria-labelledby="dJudul" onCancel={e => { if (e.target === e.currentTarget) onTutup(); }}>
      <form id="formTeks" onSubmit={kirim}>
        <h2 id="dJudul">{diubah ? "Ubah teks" : "Tambah teks"}</h2>
        <label htmlFor="nama">Judul</label>
        <input id="nama" maxLength={80} placeholder="Boleh dikosongkan" autoComplete="off" value={nama} onChange={e => ganti({ nama: e.target.value, isi })} />
        <label htmlFor="isi">Teks</label>
        <textarea id="isi" ref={kolom} rows={10} placeholder="Tempel lirik lagu, artikel, catatan, atau apa saja di sini." value={isi} onChange={e => ganti({ nama, isi: e.target.value })} />
        <label htmlFor="berkas">Atau ambil dari berkas (.txt, .md, .lrc, .srt, .vtt)</label>
        <input id="berkas" type="file" accept=".txt,.md,.lrc,.srt,.vtt,text/plain" onChange={e => ambilBerkas(e.target.files?.[0])} />
        <p id="info" role="status">{info}</p>
        <div className="baris"><button className="utama" type="submit">Simpan dan latih</button><button id="batal" type="button" onClick={onTutup}>Batal</button></div>
      </form>
    </dialog>
  );
}
