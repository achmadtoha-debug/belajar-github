
// =====================================
// SIMPERSEDIAAN
// NUSP.03E.01
// TAMPILAN IDENTITAS NUSP TRANSAKSI
// =====================================

(function () {

    "use strict";


    // 01. ELEMEN UTAMA

    const tabel = document.getElementById(
        "daftar-penerimaan"
    );


    if (!tabel) {

        console.error(
            "NUSP.03E.01: Tabel transaksi tidak ditemukan."
        );

        return;

    }


    if (tabel.dataset.tampilanNuspAktif === "true") {

        return;

    }


    // 02. MENAMPILKAN IDENTITAS NUSP

    function tampilkanIdentitasNusp(baris) {

        const kolomNama = baris.cells[1];

        if (!kolomNama) return;


        const kode = String(
            baris.dataset.kodeNusp || ""
        ).trim();

        const kelompok = String(
            baris.dataset.kodeKelompok || ""
        ).trim();

        const jenis = String(
            baris.dataset.jenisBarang || ""
        ).trim();


        // BARANG TERHUBUNG NUSP

        if (kode) {

            kolomNama.dataset.nuspStatus =
                "terhubung";

            kolomNama.dataset.nuspInfo =

                kode +

                (jenis ? "\n" + jenis : "") +

                "\nReferensi NUSP tersimpan";


            kolomNama.title =

                "Kode NUSP: " + kode +

                "\nKode Kelompok: " + kelompok +

                "\nJenis Barang: " + jenis;

        } else {

            // BARANG BELUM TERHUBUNG

            kolomNama.dataset.nuspStatus =
                "belum-terhubung";

            kolomNama.dataset.nuspInfo =
                "Belum terhubung NUSP";

            kolomNama.title =
                "Transaksi belum memiliki referensi Master NUSP.";

        }

    }


    // 03. MEMPERBARUI SELURUH TRANSAKSI

    function perbaruiTampilanNusp() {

        for (const baris of tabel.rows) {

            tampilkanIdentitasNusp(baris);

        }

    }


    // 04. MEMANTAU PERUBAHAN TRANSAKSI

    const pemantau = new MutationObserver(
        function () {

            perbaruiTampilanNusp();

        }
    );


    pemantau.observe(tabel, {

        childList: true,

        subtree: true,

        characterData: true,

        attributes: true,

        attributeFilter: [

            "data-kode-nusp",

            "data-kode-kelompok",

            "data-jenis-barang"

        ]

    });


    // 05. INISIALISASI

    perbaruiTampilanNusp();

    tabel.dataset.tampilanNuspAktif = "true";


    console.log(

        "NUSP.03E.01 TAMPILAN IDENTITAS NUSP AKTIF.",

        {

            totalTransaksi: tabel.rows.length,

            terhubung: Array.from(tabel.rows)

                .filter(
                    b => b.dataset.kodeNusp
                ).length

        }

    );


})();
