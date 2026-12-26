import type { Opsi } from "@/lib/simpanan";

interface Props {
  opsi: Opsi;
  mulai: number;
  jumlah: number;
  onOpsi: (baru: Partial<Opsi>) => void;
  onMulai: (n: number) => void;
  onUlang: () => void;
}

export default function Pengaturan({ opsi, mulai, jumlah, onOpsi, onMulai, onUlang }: Props) {
  function terapkan(el: HTMLInputElement) {
    const n = Math.min(Math.max(Math.trunc(+el.value) || 1, 1), jumlah);
    el.value = String(n);
    if (n !== mulai) onMulai(n);
  }
  return (
    <form id="atur" className="baris" onSubmit={e => { e.preventDefault(); terapkan(e.currentTarget.elements.namedItem("mulai") as HTMLInputElement); onUlang(); }}>
      <label>Durasi
        <select id="mode" value={opsi.mode} onChange={e => onOpsi({ mode: e.target.value })}>
          <option value="0">Sampai teks habis</option>
          <option value="30">30 detik</option>
          <option value="60">1 menit</option>
          <option value="120">2 menit</option>
          <option value="300">5 menit</option>
        </select>
      </label>
      <label>Mulai dari baris <input key={`${mulai}/${jumlah}`} id="mulai" type="number" inputMode="numeric" min={1} max={jumlah} defaultValue={mulai} onBlur={e => terapkan(e.target)} /></label>
      <label className="cek"><input id="sederhana" type="checkbox" checked={opsi.sederhana} onChange={e => onOpsi({ sederhana: e.target.checked })} /> Tanpa huruf besar dan tanda baca</label>
      <label className="cek"><input id="ketat" type="checkbox" checked={opsi.ketat} onChange={e => onOpsi({ ketat: e.target.checked })} /> Harus benar baru lanjut</label>
      <label className="cek bukanPonsel"><input id="tampilPapan" type="checkbox" checked={opsi.tampilPapan} onChange={e => onOpsi({ tampilPapan: e.target.checked })} /> Tampilkan keyboard</label>
      <button id="ulang" type="button" onClick={onUlang}>Mulai ulang (Esc)</button>
    </form>
  );
}
