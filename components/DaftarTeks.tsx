import { useState } from "react";
import { CONTOH, type Teks } from "@/lib/contoh";

interface Props {
  semua: Teks[];
  dipakai: string;
  onPakai: (t: Teks) => void;
  onUbah: (t: Teks) => void;
  onHapus: (t: Teks) => void;
}

export default function DaftarTeks({ semua, dipakai, onPakai, onUbah, onHapus }: Props) {
  const [cari, setCari] = useState("");
  const q = cari.trim().toLowerCase();
  const cocok = semua.filter(t => (t.judul + " " + t.teks).toLowerCase().includes(q));

  return (
    <div>
      <div className="atas">
        <h2>Teks kamu</h2>
        <input id="cari" type="search" placeholder="Cari teks" aria-label="Cari teks" value={cari} onChange={e => setCari(e.target.value)} />
      </div>
      <ul id="daftar">
        {cocok.map(t => {
          const contoh = CONTOH.includes(t);
          return (
            <li key={t.id} className={t.id === dipakai ? "dipakai" : undefined}>
              <button type="button" className="pilih" aria-current={t.id === dipakai || undefined} onClick={() => onPakai(t)}>
                <b>{t.judul}</b>
                <small>{t.teks.trim().split(/\s+/).length} kata{contoh && ", contoh"}</small>
              </button>
              {!contoh && <>
                <button type="button" className="kecil" aria-label={`Ubah ${t.judul}`} onClick={() => onUbah(t)}>Ubah</button>
                <button type="button" className="kecil" aria-label={`Hapus ${t.judul}`} onClick={() => onHapus(t)}>Hapus</button>
              </>}
            </li>
          );
        })}
      </ul>
      {!cocok.length && <p id="kosong">Tidak ada teks yang cocok.</p>}
    </div>
  );
}
