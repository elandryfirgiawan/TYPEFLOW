import type { Catatan } from "@/lib/simpanan";
import { jam } from "@/lib/waktu";

const tanggal = (t: number) => new Date(t).toLocaleString("id-ID", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

export default function Riwayat({ riwayat, onHapus }: { riwayat: Catatan[]; onHapus: () => void }) {
  const terbaru = riwayat.slice(0, 8);
  const maks = Math.max(1, ...terbaru.map(r => r.wpm));

  return (
    <div>
      <div className="atas">
        <h2>Riwayat</h2>
        {terbaru.length > 0 && <button id="hapusRiwayat" type="button" onClick={onHapus}>Hapus riwayat</button>}
      </div>
      <ol id="riwayat">
        {terbaru.map(r => (
          <li key={r.pada}>
            <div className="teks"><b>{r.judul}</b><span>{r.wpm} kata/menit</span></div>
            <div className="batang" style={{ width: (r.wpm / maks) * 100 + "%" }} />
            <small>Akurasi {r.akurasi}%, {jam(r.ms)}, {tanggal(r.pada)}</small>
          </li>
        ))}
      </ol>
      {!terbaru.length && <p id="belum">Selesaikan satu latihan, lalu kecepatanmu tercatat di sini.</p>}
    </div>
  );
}
