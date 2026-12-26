import { useEffect, useRef } from "react";

export interface IsiKabar {
  pesan: string;
  urung?: () => void;
}

export default function Kabar({ isi, onTutup }: { isi: IsiKabar; onTutup: () => void }) {
  const tutup = useRef(onTutup);
  useEffect(() => { tutup.current = onTutup; });
  useEffect(() => {
    const id = setTimeout(() => tutup.current(), 8000);
    return () => clearTimeout(id);
  }, [isi]);
  return (
    <div id="kabar" role="status">
      <span>{isi.pesan}</span>
      {isi.urung && <button type="button" onClick={() => { isi.urung!(); onTutup(); }}>Urungkan</button>}
    </div>
  );
}
