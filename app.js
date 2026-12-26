{
  const { siapkan, Sesi } = Mesin;
  const $ = id => document.getElementById(id);
  const KUNCI = "typeflow.v1", DRAF = "typeflow.draf";
  const sekarang = () => performance.now();
  const el = (tag, props = {}, ...anak) => { const e = Object.assign(document.createElement(tag), props); e.append(...anak); return e; };

  /* ---------- Penyimpanan ---------- */
  const awal = { teks: [], riwayat: [], pilih: CONTOH[0].id, opsi: { mode: "0", sederhana: false, ketat: false, tampilPapan: true } };
  let data = awal, bisaSimpan = true;
  try {
    const d = JSON.parse(localStorage.getItem(KUNCI) || localStorage.getItem("ketiklirik.v1")) || {};
    data = { ...awal, ...d, opsi: { ...awal.opsi, ...d.opsi } };
  } catch {}
  const simpan = () => {
    try { localStorage.setItem(KUNCI, JSON.stringify(data)); bisaSimpan = true; }
    catch { if (bisaSimpan) kabar("Browser menolak menyimpan. Teks ini hilang saat halaman ditutup."); bisaSimpan = false; }
  };

  const semua = () => [...data.teks, ...CONTOH];
  let teks = semua().find(t => t.id === data.pilih) || CONTOH[0];
  let sesi, tercatat = false;

  /* ---------- Papan tombol ---------- */
  const BARIS = ["`1234567890-=", "qwertyuiop[]\\", "asdfghjkl;'", "zxcvbnm,./"];
  const GESER = ["~!@#$%^&*()_+", "QWERTYUIOP{}|", 'ASDFGHJKL:"', "ZXCVBNM<>?"];
  const JARI = ["kelingking kiri", "jari manis kiri", "jari tengah kiri", "telunjuk kiri", "telunjuk kanan", "jari tengah kanan", "jari manis kanan", "kelingking kanan"];
  const PETA = ["0012334456777", "0123344567777", "01233445677", "0123344567"];
  const tuts = {}, cari = {};
  BARIS.forEach((b, r) => {
    const div = el("div");
    if (r === 3) div.append(tuts.kiri = el("span", { textContent: "Shift" }));
    [...b].forEach((c, k) => {
      div.append(tuts[c] = el("span", { textContent: c.toUpperCase(), className: "fj".includes(c) ? "jangkar" : "" }));
      cari[c] = { t: c, j: +PETA[r][k] };
      cari[GESER[r][k]] = { t: c, j: +PETA[r][k], shift: true };
    });
    if (r === 3) div.append(tuts.kanan = el("span", { textContent: "Shift" }));
    if (r === 1) div.style.paddingLeft = "3%";
    if (r === 2) div.style.padding = "0 5%";
    $("papan").append(div);
  });
  tuts.spasi = el("span", { textContent: "Spasi" });
  const barisSpasi = el("div", {}, tuts.spasi);
  barisSpasi.style.padding = "0 25%";
  $("papan").append(barisSpasi);

  function sorot(c) {
    for (const t of $("papan").querySelectorAll(".tekan")) t.classList.remove("tekan");
    if (c === undefined || c === " ") {
      tuts.spasi.classList.add("tekan");
      return c === undefined ? "Baris selesai. Tekan Spasi atau Enter untuk lanjut." : "Spasi dengan ibu jari";
    }
    const k = cari[c];
    if (!k) return "Berikutnya: " + c;
    tuts[k.t].classList.add("tekan");
    if (k.shift) tuts[k.j < 4 ? "kanan" : "kiri"].classList.add("tekan");
    return `Berikutnya: ${c} dengan ${JARI[k.j]}${k.shift ? ", tahan Shift" : ""}`;
  }

  /* ---------- Latihan ---------- */
  const jam = ms => { const s = Math.floor(ms / 1000); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); };

  function mulaiUlang(fokus = true) {
    const o = data.opsi;
    let baris = siapkan(teks.teks, { sederhana: o.sederhana });
    if (!baris.length) { baris = siapkan(teks.teks); }
    $("mulai").max = baris.length;
    const n = Math.min(Math.max(Math.trunc(+$("mulai").value) || 1, 1), baris.length);
    $("mulai").value = n;
    sesi = new Sesi(baris, { ketat: o.ketat, batas: o.mode * 1000, mulai: n - 1 });
    tercatat = false;
    $("ketik").value = "";
    $("judul").textContent = teks.judul;
    $("hasil").hidden = true;
    $("latihan").hidden = false;
    gambar();
    if (fokus) $("ketik").focus({ preventScroll: true });
  }

  function gambar() {
    if (sesi.selesai) return tamat();
    const { baris, i, batas, isi, target } = sesi;
    const ambil = n => batas ? (n < 0 ? "" : baris[n % baris.length]) : baris[n] || "";
    $("lewat").textContent = i > sesi.mulai ? ambil(i - 1) : "";
    $("nanti1").textContent = ambil(i + 1);
    $("nanti2").textContent = ambil(i + 2);
    // Kelompokkan huruf berstatus sama supaya kata tetap utuh saat baris melipat.
    const status = k => k < isi.length ? (isi[k] === target[k] ? "ok" : "no") : k === isi.length ? "di" : "";
    const potongan = [];
    for (let k = 0; k < target.length; k++) {
      const s = status(k), akhir = potongan.at(-1);
      if (akhir && akhir.s === s) akhir.t += target[k]; else potongan.push({ s, t: target[k] });
    }
    $("kini").replaceChildren(...potongan.map(p => el("span", { className: p.s, textContent: p.t })));
    $("petunjuk").textContent = petunjuk(sorot(target[isi.length]));
    angka();
  }
  function petunjuk(jari) {
    if (document.activeElement !== $("ketik")) return sesi.dimulai ? "Dijeda. Klik barisnya untuk melanjutkan." : "Klik barisnya, lalu mulai mengetik.";
    if (!sesi.dimulai) return "Mulai mengetik. Waktu berjalan sejak huruf pertama.";
    return jari;
  }
  function angka() {
    const t = sekarang(), h = sesi.hasil(t);
    $("wpm").textContent = h.wpm;
    $("akurasi").textContent = h.akurasi + "%";
    $("waktu").textContent = jam(sesi.batas ? Math.ceil((sesi.batas - h.ms) / 1000) * 1000 : h.ms);
    $("maju").style.width = sesi.progres(t) * 100 + "%";
  }

  function tamat() {
    if (tercatat) return;
    tercatat = true;
    const h = sesi.hasil(sekarang());
    const lama = data.riwayat.filter(r => r.id === teks.id).map(r => r.wpm);
    angka();
    $("ringkas").textContent = `${h.wpm} kata per menit, akurasi ${h.akurasi}%`;
    const rekor = lama.length ? Math.max(...lama) : null;
    $("banding").textContent = rekor === null ? `Selesai dalam ${jam(h.ms)}.`
      : h.wpm > rekor ? `Rekor baru untuk teks ini. Sebelumnya ${rekor} kata per menit.`
      : `Rekormu di teks ini ${rekor} kata per menit.`;
    const isiKeping = (id, daftar) => $(id).replaceChildren(...(daftar.length ? daftar : ["Tidak ada"]).map(t => el("li", { textContent: t })));
    isiKeping("tombol", h.meleset.slice(0, 8).map(([c, n]) => `${c === " " ? "Spasi" : c}  ${n}×`));
    isiKeping("kata", h.kata.slice(0, 16));
    $("latihKata").hidden = !h.kata.length;
    $("latihKata").onclick = () => {
      const kata = h.kata.slice(0, 16);
      pakai({ id: "ulang", judul: "Kata yang meleset", teks: [0, 1, 2].flatMap(n => [...kata.slice(n), ...kata.slice(0, n)]).join(" "), sementara: true });
    };
    if (!teks.sementara && h.ms >= 1000) {
      data.riwayat = [{ id: teks.id, judul: teks.judul, wpm: h.wpm, akurasi: h.akurasi, ms: Math.round(h.ms), pada: Date.now() }, ...data.riwayat].slice(0, 200);
      simpan();
      gambarRiwayat();
    }
    $("latihan").hidden = true;
    $("hasil").hidden = false;
    $("ringkas").focus({ preventScroll: true });
  }

  const ketik = $("ketik");
  const keUjung = () => ketik.setSelectionRange(ketik.value.length, ketik.value.length);
  function terima() {
    const v = sesi.masuk(ketik.value, sekarang());
    if (ketik.value !== v) ketik.value = v;
    gambar();
  }
  ketik.addEventListener("input", e => {
    // Huruf beraksen dan aksara non-Latin disusun dulu oleh sistem, jadi tunggu sampai jadi.
    if (e.isComposing && /[^\x00-\x7f]/.test(sesi.target)) return;
    terima();
  });
  ketik.addEventListener("compositionend", () => setTimeout(terima));
  ketik.addEventListener("keydown", e => {
    if (/^(Arrow|Home|End|Page)/.test(e.key)) e.preventDefault();
    if (e.key === "Enter" && sesi.isi.length < sesi.target.length && !e.isComposing) e.preventDefault();
  });
  for (const n of ["paste", "drop"]) ketik.addEventListener(n, e => e.preventDefault());
  ketik.addEventListener("click", keUjung);
  ketik.addEventListener("focus", () => { keUjung(); gambar(); });
  ketik.addEventListener("blur", () => { sesi.jeda(sekarang()); if (!sesi.selesai) gambar(); });
  setInterval(() => {
    if (!sesi.aktif) return;
    sesi.detak(sekarang());
    sesi.selesai ? gambar() : angka();
  }, 200);

  document.addEventListener("keydown", e => {
    if ($("dialog").open || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === "Escape" && document.activeElement !== $("cari")) { e.preventDefault(); mulaiUlang(); }
    else if (e.key.length === 1 && e.key !== " " && document.activeElement === document.body && !$("latihan").hidden) ketik.focus();
  });

  /* ---------- Pengaturan ---------- */
  for (const id of ["mode", "sederhana", "ketat", "tampilPapan"]) {
    const e = $(id), cek = e.type === "checkbox";
    if (cek) e.checked = data.opsi[id]; else e.value = data.opsi[id];
    e.addEventListener("change", () => {
      data.opsi[id] = cek ? e.checked : e.value;
      simpan();
      if (id === "tampilPapan") $("papan").hidden = !e.checked;
      else { if (id === "sederhana") $("mulai").value = 1; mulaiUlang(false); }
    });
  }
  $("papan").hidden = !data.opsi.tampilPapan;
  $("mulai").addEventListener("change", () => mulaiUlang(false));
  $("atur").addEventListener("submit", e => { e.preventDefault(); mulaiUlang(); });
  $("ulang").addEventListener("click", () => mulaiUlang());
  $("lagi").addEventListener("click", () => mulaiUlang());

  /* ---------- Daftar teks ---------- */
  function pakai(t, fokus = true) {
    teks = t;
    if (!t.sementara) { data.pilih = t.id; simpan(); }
    $("mulai").value = 1;
    gambarDaftar();
    mulaiUlang(fokus);
    scrollTo({ top: 0 });
  }
  function gambarDaftar() {
    const q = $("cari").value.trim().toLowerCase();
    const cocok = semua().filter(t => (t.judul + " " + t.teks).toLowerCase().includes(q));
    $("kosong").hidden = cocok.length > 0;
    $("daftar").replaceChildren(...cocok.map(t => {
      const contoh = CONTOH.includes(t);
      const kata = t.teks.trim().split(/\s+/).length;
      const li = el("li", { className: t.id === teks.id ? "dipakai" : "" },
        el("button", { type: "button", className: "pilih", onclick: () => pakai(t) },
          el("b", { textContent: t.judul }), el("small", { textContent: `${kata} kata${contoh ? ", contoh" : ""}` })));
      if (t.id === teks.id) li.firstChild.setAttribute("aria-current", "true");
      const tombol = (label, aksi) => { const b = el("button", { type: "button", className: "kecil", textContent: label, onclick: aksi }); b.setAttribute("aria-label", `${label} ${t.judul}`); li.append(b); };
      if (!contoh) { tombol("Ubah", () => buka(t)); tombol("Hapus", () => hapus(t)); }
      return li;
    }));
  }
  function hapus(t) {
    const letak = data.teks.indexOf(t);
    data.teks = data.teks.filter(x => x !== t);
    if (teks.id === t.id) pakai(semua()[0], false); else { simpan(); gambarDaftar(); }
    kabar(`"${t.judul}" dihapus.`, () => { data.teks.splice(letak, 0, t); simpan(); gambarDaftar(); });
  }
  $("cari").addEventListener("input", gambarDaftar);

  /* ---------- Riwayat ---------- */
  function gambarRiwayat() {
    const r = data.riwayat.slice(0, 8), maks = Math.max(1, ...r.map(x => x.wpm));
    $("belum").hidden = r.length > 0;
    $("hapusRiwayat").hidden = !r.length;
    $("riwayat").replaceChildren(...r.map(x => {
      const batang = el("div", { className: "batang" });
      batang.style.width = x.wpm / maks * 100 + "%";
      return el("li", {}, el("div", { className: "teks" }, el("b", { textContent: x.judul }), el("span", { textContent: `${x.wpm} kata/menit` })), batang,
        el("small", { textContent: `Akurasi ${x.akurasi}%, ${jam(x.ms)}, ${new Date(x.pada).toLocaleString("id-ID", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}` }));
    }));
  }
  $("hapusRiwayat").addEventListener("click", () => {
    const lama = data.riwayat;
    data.riwayat = []; simpan(); gambarRiwayat();
    kabar("Riwayat dihapus.", () => { data.riwayat = [...data.riwayat, ...lama]; simpan(); gambarRiwayat(); });
  });

  /* ---------- Tambah dan ubah teks ---------- */
  let diubah = null;
  function hitung() {
    const b = siapkan($("isi").value);
    $("info").textContent = b.length ? `${b.join(" ").split(" ").length} kata, ${b.length} baris latihan` : "";
  }
  function buka(t) {
    diubah = t || null;
    let draf = {};
    if (!t) try { draf = JSON.parse(localStorage.getItem(DRAF)) || {}; } catch {}
    $("dJudul").textContent = t ? "Ubah teks" : "Tambah teks";
    $("nama").value = t ? t.judul : draf.nama || "";
    $("isi").value = t ? t.teks : draf.isi || "";
    $("berkas").value = "";
    hitung();
    $("dialog").showModal();
    $("isi").focus();
  }
  const simpanDraf = () => { if (!diubah) try { localStorage.setItem(DRAF, JSON.stringify({ nama: $("nama").value, isi: $("isi").value })); } catch {} };
  $("tambah").addEventListener("click", () => buka());
  $("batal").addEventListener("click", () => $("dialog").close());
  $("nama").addEventListener("input", simpanDraf);
  $("isi").addEventListener("input", () => { hitung(); simpanDraf(); });
  $("berkas").addEventListener("change", async e => {
    const f = e.target.files[0];
    if (!f) return;
    if (f.size > 1e6) { $("info").textContent = "Berkas terlalu besar. Batasnya 1 MB."; return; }
    let isi;
    try { isi = await f.text(); } catch { $("info").textContent = "Berkas tidak bisa dibaca."; return; }
    if (isi.includes("\0")) { $("info").textContent = "Berkas ini bukan teks biasa."; return; }
    $("isi").value = Mesin.buangWaktu(isi).trim();
    if (!$("nama").value) $("nama").value = f.name.replace(/\.[^.]+$/, "").slice(0, 80);
    hitung(); simpanDraf();
  });
  $("formTeks").addEventListener("submit", e => {
    e.preventDefault();
    const isi = $("isi").value.trim(), baris = siapkan(isi);
    if (!baris.length) { $("info").textContent = "Isi teksnya dulu, minimal satu kata."; $("isi").focus(); return; }
    const judul = $("nama").value.trim() || baris[0].slice(0, 50);
    let t;
    if (diubah) { t = { ...diubah, judul, teks: isi }; data.teks = data.teks.map(x => x.id === t.id ? t : x); }
    else {
      t = { id: "t" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), judul, teks: isi };
      data.teks = [t, ...data.teks];
      try { localStorage.removeItem(DRAF); } catch {}
    }
    $("dialog").close();
    $("cari").value = "";
    pakai(t);
  });

  /* ---------- Kabar singkat ---------- */
  let tunda;
  function kabar(pesan, urung) {
    const k = $("kabar"), b = k.lastElementChild;
    k.firstElementChild.textContent = pesan;
    b.hidden = !urung;
    b.onclick = () => { urung(); k.hidden = true; };
    k.hidden = false;
    clearTimeout(tunda);
    tunda = setTimeout(() => k.hidden = true, 8000);
  }

  gambarDaftar();
  gambarRiwayat();
  mulaiUlang(matchMedia("(pointer:fine)").matches);
}
