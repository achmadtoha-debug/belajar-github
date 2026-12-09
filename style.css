// =====================================
// SIMPERSEDIAAN
// DATA.01 - LAPISAN DATA BELANJA (SKEMA VERSI 2)
// Sumber data yang bisa dibaca modul lain tanpa
// bergantung pada tabel di layar.
// =====================================
(function () {
    "use strict";

    // Kunci lama dipertahankan agar modul lain tidak putus;
    // versi skema dibedakan lewat field "versi" di dalam data.
    const KUNCI = "belajar-github:sim-persediaan:v1";
    const VERSI = 2;

    // Field tambahan sesuai Buku Penerimaan di Excel (diisi di Tahap 2).
    const EKSTRA_BAKU = {
        tanggalFaktur: "",
        tanggalDasar: "",
        kontrakSp: "",
        baPemeriksaan: "",
        baSerahTerima: "",
        buktiPenerimaan: ""
    };

    function buatId() {
        return "bl-" + Date.now().toString(36) + "-" +
            Math.random().toString(36).slice(2, 7);
    }

    function normalisasi(rekaman) {
        return Object.assign({}, rekaman, {
            id: rekaman.id || buatId(),
            ekstra: Object.assign({}, EKSTRA_BAKU, rekaman.ekstra || {})
        });
    }

    // Menyalin data versi 1 apa adanya, sekali saja, sebelum ditulis ulang.
    function cadangkanV1(teks) {
        try {
            const kunci = KUNCI + ":cadangan-v1";
            if (localStorage.getItem(kunci) === null) {
                localStorage.setItem(kunci, teks);
            }
        } catch (error) {
            console.warn("DATA.01: cadangan versi 1 gagal dibuat.", error);
        }
    }

    function tulis(barang, spj) {
        const data = {
            versi: VERSI,
            barang: barang.map(normalisasi),
            spj: String(spj ?? "")
        };
        localStorage.setItem(KUNCI, JSON.stringify(data));
        return data;
    }

    // Daftar transaksi Belanja langsung dari penyimpanan.
    function daftar() {
        const teks = localStorage.getItem(KUNCI);
        if (teks === null) return [];
        const data = JSON.parse(teks);
        return data && Array.isArray(data.barang)
            ? data.barang.map(normalisasi)
            : [];
    }

    window.SimpBelanja = Object.freeze({
        KUNCI, VERSI, EKSTRA_BAKU, buatId, normalisasi, cadangkanV1, tulis, daftar
    });
})();
