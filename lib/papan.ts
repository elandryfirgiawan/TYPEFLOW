/* Letak tombol QWERTY dan jari yang memakainya. */
export const BARIS = ["`1234567890-=", "qwertyuiop[]\\", "asdfghjkl;'", "zxcvbnm,./"];
const GESER = ["~!@#$%^&*()_+", "QWERTYUIOP{}|", 'ASDFGHJKL:"', "ZXCVBNM<>?"];
const JARI = ["kelingking kiri", "jari manis kiri", "jari tengah kiri", "telunjuk kiri", "telunjuk kanan", "jari tengah kanan", "jari manis kanan", "kelingking kanan"];
const PETA = ["0012334456777", "0123344567777", "01233445677", "0123344567"];

const cari = new Map<string, { tombol: string; jari: number; shift: boolean }>();
BARIS.forEach((baris, r) => [...baris].forEach((c, k) => {
  const jari = +PETA[r][k];
  cari.set(c, { tombol: c, jari, shift: false });
  cari.set(GESER[r][k], { tombol: c, jari, shift: true });
}));

/** Tombol yang harus ditekan untuk huruf berikutnya, dan petunjuknya. `undefined` berarti baris sudah selesai. */
export function arahan(huruf: string | undefined): { tekan: string[]; petunjuk: string } {
  if (huruf === undefined) return { tekan: ["spasi"], petunjuk: "Baris selesai. Tekan Spasi atau Enter untuk lanjut." };
  if (huruf === " ") return { tekan: ["spasi"], petunjuk: "Spasi dengan ibu jari" };
  const k = cari.get(huruf);
  if (!k) return { tekan: [], petunjuk: "Berikutnya: " + huruf };
  return {
    tekan: k.shift ? [k.tombol, k.jari < 4 ? "shiftKanan" : "shiftKiri"] : [k.tombol],
    petunjuk: `Berikutnya: ${huruf} dengan ${JARI[k.jari]}${k.shift ? ", tahan Shift" : ""}`,
  };
}
