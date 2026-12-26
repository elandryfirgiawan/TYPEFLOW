import test from "node:test";
import assert from "node:assert/strict";
import { siapkan, Sesi } from "../lib/mesin.ts";

const ketik = (s: Sesi, teks: string, t = 0, jarak = 100) => {
  let v = s.isi;
  for (const c of teks) { v = s.masuk(v + c, t); t += jarak; }
  return t;
};

test("tanda kutip, spasi, dan emoji dirapikan", () =>
  assert.deepEqual(siapkan("“Aku” — kau…  🎵\r\n\r\nit’s"), ['"Aku" - kau...', "it's"]));
test("baris panjang dipotong di batas kata", () => {
  const b = siapkan("kata ".repeat(40));
  assert.ok(b.length > 1 && b.every(x => x.length <= 56));
  assert.equal(b.join(" "), "kata ".repeat(40).trim());
});
test("mode sederhana menjaga apostrof di dalam kata", () =>
  assert.deepEqual(siapkan("Don't stop, 'Kawan'!", { sederhana: true }), ["don't stop kawan"]));
test("cap waktu LRC dibuang dan reff yang berulang diurutkan", () =>
  assert.deepEqual(siapkan("[ar:X]\n[00:10.00][00:30.00]Reff\n[00:20.50]Bait"), ["Reff", "Bait", "Reff"]));
test("subtitle SRT dibersihkan", () =>
  assert.deepEqual(siapkan("1\n00:00:01,000 --> 00:00:02,000\n<i>Halo</i>\n\n2\n00:00:03,000 --> 00:00:04,000\n17"), ["Halo", "17"]));
test("sesi benar semua sampai selesai", () => {
  const s = new Sesi(["ab", "cd"]);
  ketik(s, "ab cd");
  assert.ok(s.selesai);
  assert.equal(s.hasil(0).akurasi, 100);
  assert.equal(s.pas, 5);
});
test("kecepatan: 50 karakter dalam 60 detik adalah 10 kata per menit", () => {
  const s = new Sesi(["a".repeat(50)]);
  s.masuk("a", 0); s.masuk("a".repeat(50), 60000);
  assert.equal(s.hasil(60000).wpm, 10);
});
test("salah yang diperbaiki tetap mengurangi akurasi", () => {
  const s = new Sesi(["ab cd"]);
  s.masuk("x", 0); s.masuk("", 1); s.masuk("a", 2);
  assert.equal(s.hasil(3).akurasi, 50);
  assert.deepEqual(s.hasil(3).kata, ["ab"]);
});
test("mode ketat menahan huruf salah", () => {
  const s = new Sesi(["ab"], { ketat: true });
  assert.equal(s.masuk("x", 0), "");
  assert.equal(s.masuk("a", 1), "a");
});
test("huruf berlebih di akhir baris diabaikan", () => {
  const s = new Sesi(["ab", "c"]);
  s.masuk("ab", 0);
  assert.equal(s.masuk("abz", 1), "ab");
  assert.equal(s.salah, 0);
});
test("mode waktu mengulang teks, berhenti di batas, dan jeda tidak dihitung", () => {
  const s = new Sesi(["a"], { batas: 1000 });
  ketik(s, "a a a", 0, 10);
  assert.equal(s.i, 2);
  s.jeda(100); s.detak(9000);
  assert.ok(!s.selesai);
  s.masuk("a ", 9000); s.detak(9900);
  assert.ok(s.selesai);
  assert.equal(s.hasil(99999).ms, 1000);
});
