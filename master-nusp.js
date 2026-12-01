
// =====================================
// SIMPERSEDIAAN
// NUSP.01B - IMPORT MASTER NUSP
// =====================================

(function () {

    "use strict";

    // 01. KUNCI PENYIMPANAN

    const KUNCI_NUSP =
        "belajar-github:simpersediaan:master-nusp:v1";

    const FORMAT_NOMOR =
        new Intl.NumberFormat("id-ID");

    const BATAS_TAMPILAN = 50;

    let masterBarang = [];

    let sumberMaster = null;


    // 02. MENGAMBIL ELEMEN HTML

    const inputFile =
        document.getElementById("file-master-nusp");

    const tombolImport =
        document.getElementById("tombol-import-nusp");

    const pencarian =
        document.getElementById("cari-master-nusp");

    const tabel =
        document.getElementById("daftar-master-nusp");

    const status =
        document.getElementById("status-master-nusp");

    const totalBarang =
        document.getElementById("nusp-total-barang");

    const totalJenis =
        document.getElementById("nusp-total-jenis");

    const totalSatuan =
        document.getElementById("nusp-total-satuan");


    // 03. MEMERIKSA ELEMEN

    if (!inputFile || !tombolImport ||
        !pencarian || !tabel || !status ||
        !totalBarang || !totalJenis ||
        !totalSatuan) {

        console.error(
            "Elemen Master NUSP belum lengkap."
        );

        return;

    }


    // 04. MEMBERSIHKAN TEKS

    function bersihkanTeks(nilai) {

        return String(nilai ?? "").trim();

    }


    // 05. MENAMPILKAN STATUS

    function tampilkanStatus(pesan, kondisi) {

        status.textContent = pesan;

        status.dataset.kondisi = kondisi;

    }


    // 06. MEMBACA FILE EXCEL

    async function bacaExcel(file) {

        if (typeof window.XLSX === "undefined") {

            throw new Error(
                "Library SheetJS belum berhasil dimuat."
            );

        }

        const buffer = await file.arrayBuffer();

        const workbook = XLSX.read(buffer, {
            type: "array"
        });


        // Memastikan sheet nusp tersedia

        const namaSheet = workbook.SheetNames.find(
            nama => nama.trim().toLowerCase() === "nusp"
        );

        if (!namaSheet) {

            throw new Error(
                "Sheet bernama nusp tidak ditemukan."
            );

        }

        const sheet = workbook.Sheets[namaSheet];


        // Membaca kolom I, J dan K

        const batas = XLSX.utils.decode_range(
            sheet["!ref"]
        );

        const barisExcel = XLSX.utils.sheet_to_json(
            sheet,
            {
                header: 1,
                range: {
                    s: { r: 0, c: 8 },
                    e: { r: batas.e.r, c: 10 }
                },
                raw: false,
                defval: "",
                blankrows: true
            }
        );


        // Memastikan header sesuai

        const header = barisExcel[0] || [];

        if (
            !bersihkanTeks(header[0])
                .toUpperCase().startsWith("NUSP") ||

            bersihkanTeks(header[1])
                .toUpperCase() !== "URAIAN NAMA BARANG" ||

            bersihkanTeks(header[2])
                .toUpperCase() !== "SATUAN"
        ) {

            throw new Error(
                "Header kolom I, J dan K tidak sesuai."
            );

        }


        // Membentuk data sumber

        const hasil = [];

        for (let i = 1; i < barisExcel.length; i++) {

            const baris = barisExcel[i];

            const kode = bersihkanTeks(baris[0]);

            const nama = bersihkanTeks(baris[1]);

            const satuan = bersihkanTeks(baris[2]);

            if (!kode && !nama && !satuan) {

                continue;

            }

            if (!/^\d+(?:\.\d+)*$/.test(kode)) {

                throw new Error(
                    "Kode tidak valid pada baris Excel " +
                    (i + 1)
                );

            }

            hasil.push([
                kode,
                nama,
                satuan,
                i + 1
            ]);

        }

        return {
            versi: 1,
            namaFile: file.name,
            namaSheet: namaSheet,
            tanggalImport: new Date().toISOString(),
            baris: hasil
        };

    }


    // 07. MENGOLAH HIERARKI NUSP

    function olahMaster(sumber) {

        if (!sumber ||
            sumber.versi !== 1 ||
            !Array.isArray(sumber.baris)) {

            throw new Error(
                "Struktur data master tidak valid."
            );

        }

        const petaKode = new Map();

        const kodeInduk = new Set();

        const hasil = [];


        // Membuat peta seluruh kode

        for (const baris of sumber.baris) {

            const [kode, nama, satuan, nomor] = baris;

            if (
                typeof kode !== "string" ||
                !/^\d+(?:\.\d+)*$/.test(kode) ||
                typeof nama !== "string" ||
                typeof satuan !== "string"
            ) {

                throw new Error(
                    "Isi Master NUSP tidak valid."
                );

            }

            if (petaKode.has(kode)) {

                throw new Error(
                    "Kode NUSP duplikat: " + kode
                );

            }

            petaKode.set(kode, {
                kode,
                nama,
                satuan,
                nomor
            });

            const bagian = kode.split(".");

            for (let i = 1; i < bagian.length; i++) {

                kodeInduk.add(
                    bagian.slice(0, i).join(".")
                );

            }

        }


        // Menentukan barang dan klasifikasi

        for (const data of petaKode.values()) {

            const bagian = data.kode.split(".");

            const jumlahSegmen = bagian.length;

            const barangRincian =
                jumlahSegmen === 8;

            const barangTujuhSegmen =
                jumlahSegmen === 7 &&
                data.satuan !== "" &&
                !kodeInduk.has(data.kode);

            if (!barangRincian &&
                !barangTujuhSegmen) {

                continue;

            }

            if (!data.nama) {

                throw new Error(
                    "Nama barang kosong pada kode " +
                    data.kode
                );

            }


            // Kode kelompok: enam segmen

            const kodeKelompok =
                bagian.slice(0, 6).join(".");


            // Kode subkelompok: tujuh segmen

            const kodeSubkelompok =
                bagian.slice(0, 7).join(".");

            const kelompok =
                petaKode.get(kodeKelompok);

            const subkelompok =
                jumlahSegmen === 8
                    ? petaKode.get(kodeSubkelompok)
                    : null;


            // Menyimpan master barang

            hasil.push({

                kodeNusp: data.kode,

                nama: subkelompok?.nama || "",

                namaBarang: data.nama,

                satuan: data.satuan,

                kodeKelompok: kodeKelompok,

                jenisBarang: kelompok?.nama || "",

                barisExcel: data.nomor,

                perluVerifikasi:

                    !data.satuan ||
                    !kelompok?.nama ||
                    (
                        jumlahSegmen === 8 &&
                        !subkelompok?.nama
                    )

            });

        }

        if (hasil.length === 0) {

            throw new Error(
                "Tidak ditemukan rincian barang."
            );

        }

        return hasil;

    }


    // 08. MENGHITUNG STATISTIK

    function perbaruiStatistik() {

        const jenisUnik = new Set();

        const satuanUnik = new Set();

        for (const barang of masterBarang) {

            if (barang.kodeKelompok) {

                jenisUnik.add(
                    barang.kodeKelompok
                );

            }

            if (barang.satuan) {

                satuanUnik.add(
                    barang.satuan
                );

            }

        }

        totalBarang.textContent =
            FORMAT_NOMOR.format(
                masterBarang.length
            );

        totalJenis.textContent =
            FORMAT_NOMOR.format(
                jenisUnik.size
            );

        totalSatuan.textContent =
            FORMAT_NOMOR.format(
                satuanUnik.size
            );

    }


    // 09. MENAMPILKAN TABEL MASTER

    function tampilkanMaster() {

        const kataKunci =
            pencarian.value
                .trim()
                .toLowerCase();

        const hasilPencarian =
            masterBarang.filter(barang => {

                const teks = [
                    barang.kodeNusp,
                    barang.nama,
                    barang.namaBarang,
                    barang.satuan,
                    barang.kodeKelompok,
                    barang.jenisBarang
                ].join(" ").toLowerCase();

                return teks.includes(kataKunci);

            });


        // Membatasi baris yang ditampilkan

        const dataTampil = hasilPencarian.slice(
            0,
            BATAS_TAMPILAN
        );

        const fragment =
            document.createDocumentFragment();


        // Membuat baris tabel

        dataTampil.forEach((barang, index) => {

            const tr =
                document.createElement("tr");

            const isi = [

                index + 1,

                barang.kodeNusp,

                barang.nama || "—",

                barang.namaBarang,

                barang.satuan || "Belum tersedia",

                barang.kodeKelompok,

                barang.jenisBarang || "—"

            ];

            isi.forEach(nilai => {

                const td =
                    document.createElement("td");

                td.textContent = nilai;

                tr.appendChild(td);

            });

            if (barang.perluVerifikasi) {

                tr.classList.add(
                    "nusp-perlu-verifikasi"
                );

                tr.title =
                    "Periksa data sumber pada baris " +
                    barang.barisExcel;

            }

            fragment.appendChild(tr);

        });


        // Jika tidak terdapat hasil

        if (dataTampil.length === 0) {

            const tr =
                document.createElement("tr");

            const td =
                document.createElement("td");

            td.colSpan = 7;

            td.className = "nusp-data-kosong";

            td.textContent =
                masterBarang.length === 0
                    ? "Belum tersedia Master NUSP."
                    : "Data barang tidak ditemukan.";

            tr.appendChild(td);

            fragment.appendChild(tr);

        }

        tabel.replaceChildren(fragment);


        // Menampilkan informasi jumlah hasil

        let informasi =
            document.getElementById(
                "informasi-hasil-nusp"
            );

        if (!informasi) {

            informasi =
                document.createElement("p");

            informasi.id =
                "informasi-hasil-nusp";

            tabel.closest("table")
                .parentElement
                .insertAdjacentElement(
                    "afterend",
                    informasi
                );

        }

        informasi.textContent =

            "Menampilkan " +

            FORMAT_NOMOR.format(dataTampil.length) +

            " dari " +

            FORMAT_NOMOR.format(
                hasilPencarian.length
            ) +

            " hasil pencarian. Total master: " +

            FORMAT_NOMOR.format(
                masterBarang.length
            );

    }


    // 10. MEMUAT DATA TERSIMPAN

    function muatMaster() {

        try {

            const tersimpan =
                localStorage.getItem(KUNCI_NUSP);

            if (!tersimpan) {

                tampilkanMaster();

                return;

            }

            const sumber =
                JSON.parse(tersimpan);

            masterBarang =
                olahMaster(sumber);

            sumberMaster = sumber;

            perbaruiStatistik();

            tampilkanMaster();

            tampilkanStatus(

                FORMAT_NOMOR.format(
                    masterBarang.length
                ) +

                " master barang dimuat dari " +

                sumber.namaFile,

                "berhasil"

            );

        } catch (error) {

            tampilkanStatus(
                "Master tersimpan gagal dimuat. " +
                "Data lama tidak dihapus.",
                "gagal"
            );

            console.error(error);

        }

    }


    // 11. MENJALANKAN IMPORT EXCEL

    async function importMaster(file) {

        if (!file) return;

        tombolImport.disabled = true;

        inputFile.disabled = true;

        tampilkanStatus(
            "Sedang membaca dan memvalidasi Excel...",
            "proses"
        );

        try {

            const sumber =
                await bacaExcel(file);

            const hasil =
                olahMaster(sumber);


            // Memastikan pengguna menyetujui
            // penggantian master sebelumnya

            if (
                sumberMaster ||
                localStorage.getItem(KUNCI_NUSP)
            ) {

                const setuju = confirm(

                    "Ganti Master NUSP sebelumnya " +

                    "dengan " +

                    FORMAT_NOMOR.format(
                        hasil.length
                    ) +

                    " barang dari file baru?"

                );

                if (!setuju) {

                    tampilkanStatus(
                        "Import dibatalkan. " +
                        "Master lama tetap tersedia.",
                        "proses"
                    );

                    return;

                }

            }


            // Simpan data sumber terlebih dahulu

            localStorage.setItem(

                KUNCI_NUSP,

                JSON.stringify(sumber)

            );


            // Perbarui data setelah berhasil disimpan

            sumberMaster = sumber;

            masterBarang = hasil;

            pencarian.value = "";

            perbaruiStatistik();

            tampilkanMaster();

            const perluVerifikasi =
                masterBarang.filter(
                    b => b.perluVerifikasi
                ).length;

            tampilkanStatus(

                "Import berhasil. " +

                FORMAT_NOMOR.format(
                    masterBarang.length
                ) +

                " master barang tersimpan. " +

                FORMAT_NOMOR.format(
                    perluVerifikasi
                ) +

                " barang memerlukan verifikasi.",

                "berhasil"

            );

            console.log(
                "Import Master NUSP berhasil.",
                masterBarang.length
            );

        } catch (error) {

            tampilkanStatus(

                "Import gagal: " +

                error.message,

                "gagal"

            );

            console.error(
                "Kesalahan import NUSP:",
                error
            );

        } finally {

            inputFile.value = "";

            inputFile.disabled = false;

            tombolImport.disabled = false;

        }

    }


    // 12. MENGAKTIFKAN TOMBOL IMPORT

    inputFile.disabled = false;

    tombolImport.disabled = false;

    pencarian.disabled = false;

    tombolImport.addEventListener(

        "click",

        function () {

            inputFile.click();

        }

    );


    // 13. MEMBACA FILE YANG DIPILIH

    inputFile.addEventListener(

        "change",

        function () {

            importMaster(
                inputFile.files[0]
            );

        }

    );


    // 14. MENGAKTIFKAN PENCARIAN

    pencarian.addEventListener(

        "input",

        tampilkanMaster

    );


    // 15. INISIALISASI MASTER NUSP

    muatMaster();

    console.log(
        "Master NUSP SIMPERSEDIAAN aktif."
    );

})();

/* =====================================
   NUSP.01B - STATUS IMPORT EXCEL
   ===================================== */

@media screen {

    #status-master-nusp {

        padding: 14px 18px;
        border-radius: 9px;
        line-height: 1.8;
        overflow-wrap: anywhere;

    }


    /* Import berhasil */

    #status-master-nusp[data-kondisi="berhasil"] {

        color: var(--primary);

        background-color:
            rgba(53, 213, 124, 0.08);

        border: 1px solid
            rgba(53, 213, 124, 0.20);

    }


    /* Import gagal */

    #status-master-nusp[data-kondisi="gagal"] {

        color: var(--accent-red);

        background-color:
            rgba(240, 82, 131, 0.08);

        border: 1px solid
            rgba(240, 82, 131, 0.20);

    }


    /* Proses import */

    #status-master-nusp[data-kondisi="proses"] {

        color: var(--text-secondary);

        background-color:
            var(--dark-elevated);

    }


    /* Data perlu diperiksa */

    #master-nusp .nusp-tabel
    tr.nusp-perlu-verifikasi td:first-child {

        box-shadow:
            inset 3px 0 0 var(--accent-yellow);

    }


    /* Kode NUSP */

    #master-nusp .nusp-tabel
    tbody td:nth-child(2) {

        color: var(--primary);

        font-variant-numeric: tabular-nums;

        white-space: nowrap;

    }


    /* Informasi jumlah data */

    #informasi-hasil-nusp {

        color: var(--text-secondary);

        font-size: 12px;

        margin-top: 18px;

    }


    /* Efek hover tabel */

    #master-nusp .nusp-tabel tbody tr:hover td {

        background-color:
            var(--dark-elevated);

    }


    /* Fokus tombol import */

    .nusp-tombol-import:focus-visible {

        outline: 2px solid var(--primary);

        outline-offset: 3px;

    }

}
