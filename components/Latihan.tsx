import { useEffect, useReducer, useRef, useState, type RefObject } from "react";
import { Sesi, type Hasil } from "@/lib/mesin";
import { arahan } from "@/lib/papan";
import { jam } from "@/lib/waktu";
import HasilLatihan from "./HasilLatihan";
import Papan from "./Papan";

interface Props {
  judul: string;
  baris: string[];
  mulai: number;
  batas: number;
  ketat: boolean;
  tampilPapan: boolean;
  /** null saat halaman baru dibuka: hanya aktif sendiri di perangkat dengan mouse. */
  fokus: RefObject<boolean | null>;
  rekor: number | null;
  onSelesai: (h: Hasil) => void;
  onUlang: () => void;
  onLatihKata: (kata: string[]) => void;
}

const sekarang = () => performance.now();

/* Satu sesi mengetik. Komponen ini dipasang ulang lewat `key` untuk memulai sesi baru. */
export default function Latihan({ judul, baris, mulai, batas, ketat, tampilPapan, fokus, rekor, onSelesai, onUlang, onLatihKata }: Props) {
  // Sesi berubah di tempat, jadi setiap perubahan diikuti segarkan().
  const [sesi] = useState(() => new Sesi(baris, { mulai, batas, ketat }));
  const [kini, segarkan] = useReducer(sekarang, 0);
  const [aktif, setAktif] = useState(false);
  const [akhir, setAkhir] = useState<{ hasil: Hasil; rekor: number | null } | null>(null);
  const kolom = useRef<HTMLTextAreaElement>(null);
  const tercatat = useRef(false);

  function periksa() {
    segarkan();
    if (!sesi.selesai || tercatat.current) return;
    tercatat.current = true;
    const hasil = sesi.hasil(sekarang());
    setAkhir({ hasil, rekor });
    onSelesai(hasil);
  }
  function terima() {
    const el = kolom.current;
    if (!el) return;
    const isi = sesi.masuk(el.value, sekarang());
    if (el.value !== isi) el.value = isi;
    periksa();
  }
  const keUjung = () => kolom.current?.setSelectionRange(kolom.current.value.length, kolom.current.value.length);

  const detak = useRef(() => {});
  useEffect(() => {
    detak.current = () => {
      if (!sesi.aktif) return;
      sesi.detak(sekarang());
      periksa();
    };
  });
  useEffect(() => {
    const id = setInterval(() => detak.current(), 200);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (fokus.current ?? matchMedia("(pointer:fine)").matches) kolom.current?.focus({ preventScroll: true });
    // Mengetik di mana saja pada halaman langsung masuk ke kolom ketik.
    const tekan = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.key.length !== 1 || e.key === " " || document.activeElement !== document.body) return;
      kolom.current?.focus();
    };
    document.addEventListener("keydown", tekan);
    return () => document.removeEventListener("keydown", tekan);
  }, [fokus]);

  const h = akhir?.hasil ?? sesi.hasil(kini);
  const { i, isi, target } = sesi;
  const ambil = (n: number) => (batas ? baris[n % baris.length] : baris[n]) ?? "";
  const { tekan, petunjuk } = arahan(target[isi.length]);
  const pesan = !aktif ? (sesi.dimulai ? "Dijeda. Klik barisnya untuk melanjutkan." : "Klik barisnya, lalu mulai mengetik.")
    : !sesi.dimulai ? "Mulai mengetik. Waktu berjalan sejak huruf pertama." : petunjuk;

  return (
    <>
      <div className="atas">
        <h2 id="judul">{judul}</h2>
        <dl>
          <div><dt>Kata/menit</dt><dd id="wpm">{h.wpm}</dd></div>
          <div><dt>Akurasi</dt><dd id="akurasi">{h.akurasi}%</dd></div>
          <div><dt>Waktu</dt><dd id="waktu">{jam(batas ? Math.ceil((batas - h.ms) / 1000) * 1000 : h.ms)}</dd></div>
        </dl>
      </div>

      {akhir ? <HasilLatihan {...akhir} onUlang={onUlang} onLatihKata={onLatihKata} /> : (
        <div id="latihan">
          <div id="layar">
            <p id="lewat" className="redup" aria-hidden="true">{i > mulai ? ambil(i - 1) : ""}</p>
            <p id="kini">{kelompok(target, isi).map((p, n) => <span key={n} className={p.status}>{p.teks}</span>)}</p>
            <p id="nanti1" aria-hidden="true">{ambil(i + 1)}</p>
            <p id="nanti2" className="redup" aria-hidden="true">{ambil(i + 2)}</p>
            <textarea
              id="ketik" ref={kolom} rows={1} aria-label="Ketik baris yang ditampilkan" aria-describedby="kini"
              autoComplete="off" autoCorrect="off" autoCapitalize="off" spellCheck={false} enterKeyHint="next"
              onInput={e => {
                // Huruf beraksen dan aksara non-Latin disusun dulu oleh sistem, jadi tunggu sampai jadi.
                if ((e.nativeEvent as InputEvent).isComposing && /[^\x00-\x7f]/.test(sesi.target)) return;
                terima();
              }}
              onCompositionEnd={() => setTimeout(terima)}
              onKeyDown={e => {
                if (/^(Arrow|Home|End|Page)/.test(e.key)) e.preventDefault();
                if (e.key === "Enter" && sesi.isi.length < sesi.target.length && !e.nativeEvent.isComposing) e.preventDefault();
              }}
              onPaste={e => e.preventDefault()}
              onDrop={e => e.preventDefault()}
              onClick={keUjung}
              onFocus={() => { keUjung(); setAktif(true); }}
              onBlur={() => { sesi.jeda(sekarang()); setAktif(false); segarkan(); }}
            />
          </div>
          <div className="jalur"><div id="maju" style={{ width: sesi.progres(kini) * 100 + "%" }} /></div>
          <p id="petunjuk" role="status">{pesan}</p>
          {tampilPapan && <Papan tekan={tekan} />}
        </div>
      )}
    </>
  );
}

/* Mengelompokkan huruf berstatus sama supaya kata tetap utuh saat baris melipat. */
function kelompok(target: string, isi: string) {
  const hasil: { status: string; teks: string }[] = [];
  for (let k = 0; k < target.length; k++) {
    const status = k < isi.length ? (isi[k] === target[k] ? "ok" : "no") : k === isi.length ? "di" : "";
    const akhir = hasil.at(-1);
    if (akhir?.status === status) akhir.teks += target[k];
    else hasil.push({ status, teks: target[k] });
  }
  return hasil;
}
