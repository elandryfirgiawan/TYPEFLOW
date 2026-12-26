import { BARIS } from "@/lib/papan";

const JARAK = [undefined, { paddingLeft: "3%" }, { padding: "0 5%" }, undefined];

export default function Papan({ tekan }: { tekan: string[] }) {
  const tombol = (id: string, label: string) => (
    <span key={id} className={[tekan.includes(id) && "tekan", "fj".includes(id) && "jangkar"].filter(Boolean).join(" ")}>{label}</span>
  );
  return (
    <div id="papan" aria-hidden="true">
      {BARIS.map((baris, r) => (
        <div key={r} style={JARAK[r]}>
          {r === 3 && tombol("shiftKiri", "Shift")}
          {[...baris].map(c => tombol(c, c.toUpperCase()))}
          {r === 3 && tombol("shiftKanan", "Shift")}
        </div>
      ))}
      <div style={{ padding: "0 25%" }}>{tombol("spasi", "Spasi")}</div>
    </div>
  );
}
