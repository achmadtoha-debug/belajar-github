// =====================================
// SIMPERSEDIAAN
// NUSP.03A - PEMILIH BARANG MASTER NUSP (FORM BELANJA)
// Mengisi Jenis Barang, mencari barang, dan mengisi Nama Barang.
// Kode NUSP dan satuan diisi oleh integrasi-nusp-otomatis.js.
// Wajib dimuat SEBELUM integrasi-nusp-otomatis.js.
// =====================================
(function () {
    "use strict";

    const ambil = id => document.getElementById(id);
    const master = window.SimpMasterNusp;
    const jenis = ambil("jenis-barang-belanja");
    const cari = ambil("cari-barang-belanja");
    const hasil = ambil("hasil-barang-belanja");
    const rincian = ambil("rincian-pilihan-nusp");
    const nama = ambil("nama-barang");

    if (!master || !jenis || !cari || !hasil || !rincian || !nama) {
        console.error("NUSP.03A gagal: elemen pemilih belum lengkap.");
        return;
    }

    const BATAS_HASIL = 100;

    function isiJenis() {
        const terpilih = jenis.value;
        const peta = new Map();
        master.daftarBarang().forEach(barang => {
            if (barang.kodeKelompok && !peta.has(barang.kodeKelompok)) {
                peta.set(barang.kodeKelompok,
                    barang.jenisBarang || barang.kodeKelompok);
            }
        });
        const urut = Array.from(peta).sort((a, b) =>
            a[0].localeCompare(b[0], "id", { numeric: true }));
        jenis.length = 1;
        urut.forEach(([kode, uraian]) =>
            jenis.add(new Option(kode + " - " + uraian, kode)));
        jenis.value = terpilih;
    }

    function isiHasil() {
        const kata = cari.value.trim().toLowerCase();
        hasil.length = 0;
        rincian.hidden = true;
        if (!jenis.value) return;
        const cocok = master.barangMenurutJenis(jenis.value).filter(b =>
            !kata ||
            b.namaBarang.toLowerCase().includes(kata) ||
            b.kodeNusp.includes(kata));
        cocok.slice(0, BATAS_HASIL).forEach(b =>
            hasil.add(new Option(b.namaBarang + " (" + b.kodeNusp + ")",
                b.kodeNusp)));
        if (cocok.length > BATAS_HASIL) {
            rincian.hidden = false;
            rincian.textContent = "Menampilkan " + BATAS_HASIL +
                " dari " + cocok.length + " barang. Persempit pencarian.";
        }
    }

    // Didaftarkan sebelum isiOtomatis (NUSP.03C) agar Nama Barang sudah
    // terisi ketika kode NUSP dicocokkan.
    hasil.addEventListener("change", function () {
        const barang = master.cariKode(hasil.value);
        if (!barang) return;
        nama.value = barang.namaBarang;
        rincian.hidden = false;
        rincian.textContent = "Kode NUSP " + barang.kodeNusp +
            " | Satuan master: " + (barang.satuan || "-");
    });

    jenis.addEventListener("focus", isiJenis);
    jenis.addEventListener("change", isiHasil);
    cari.addEventListener("input", isiHasil);

    isiJenis();
    console.log("NUSP.03A PEMILIH BARANG MASTER NUSP AKTIF.");
})();
