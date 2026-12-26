import { useEffect, useRef } from "react";
import type { Hasil } from "@/lib/mesin";
import { jam } from "@/lib/waktu";

interface Props {
  hasil: Hasil;
  rekor: number | null;
  onUlang: () => void;
  onLatihKata: (kata: string[]) => void;
}

const Keping = ({ id, isi }: { id: string; isi: string[] }) => (
  <ul id={id} className="keping">{(isi.length ? isi : ["Tidak ada"]).map(t => <li key={t}>{t}</li>)}</ul>
);

export default function HasilLatihan({ hasil: h, rekor, onUlang, onLatihKata }: Props) {
  const judul = useRef<HTMLHeadingElement>(null);
  useEffect(() => judul.current?.focus({ preventScroll: true }), []);
  const kata = h.kata.slice(0, 16);

  return (
    <div id="hasil">
      <h3 id="ringkas" tabIndex={-1} ref={judul}>{h.wpm} kata per menit, akurasi {h.akurasi}%</h3>
      <p id="banding">
        {rekor === null ? `Selesai dalam ${jam(h.ms)}.`
          : h.wpm > rekor ? `Rekor baru untuk teks ini. Sebelumnya ${rekor} kata per menit.`
          : `Rekormu di teks ini ${rekor} kata per menit.`}
      </p>
      <div className="dua">
        <div><h4>Tombol yang paling sering meleset</h4><Keping id="tombol" isi={h.meleset.slice(0, 8).map(([c, n]) => `${c === " " ? "Spasi" : c}  ${n}×`)} /></div>
        <div><h4>Kata yang perlu diulang</h4><Keping id="kata" isi={kata} /></div>
      </div>
      <div className="baris">
        <button id="lagi" className="utama" type="button" onClick={onUlang}>Ulangi teks ini</button>
        {kata.length > 0 && <button id="latihKata" type="button" onClick={() => onLatihKata(kata)}>Latih kata yang meleset</button>}
      </div>
    </div>
  );
}
