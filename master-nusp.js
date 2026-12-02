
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

    // Pengaturan pagination Master NUSP

let batasTampilanNusp = 50;

let halamanNusp = 1;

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


   

// =====================================
// 09. MENAMPILKAN TABEL MASTER
// NUSP.01C.2 - FILTER DAN PAGINATION
// =====================================

let masterFilterTerakhir = null;


// 09.1 MEMBUAT KONTROL FILTER

function siapkanFilterNusp() {

    let panel = document.getElementById(
        "panel-filter-nusp"
    );

    if (!panel) {

        panel = document.createElement("div");

        panel.id = "panel-filter-nusp";

        panel.className = "nusp-filter-grid";

        panel.innerHTML = `

            <div class="nusp-filter-group">

                <label for="filter-jenis-nusp">
                    Jenis Barang
                </label>

                <select id="filter-jenis-nusp">
                    <option value="">
                        Semua Jenis Barang
                    </option>
                </select>

            </div>


            <div class="nusp-filter-group">

                <label for="filter-satuan-nusp">
                    Satuan Barang
                </label>

                <select id="filter-satuan-nusp">
                    <option value="">
                        Semua Satuan
                    </option>
                </select>

            </div>


            <div class="nusp-filter-group">

                <button type="button"
                    id="reset-filter-nusp">

                    Reset Filter

                </button>

            </div>

        `;

        pencarian.insertAdjacentElement(
            "afterend",
            panel
        );


        // EVENT FILTER JENIS BARANG

        document.getElementById(
            "filter-jenis-nusp"
        ).addEventListener("change", function () {

            halamanNusp = 1;

            tampilkanMaster();

        });


        // EVENT FILTER SATUAN

        document.getElementById(
            "filter-satuan-nusp"
        ).addEventListener("change", function () {

            halamanNusp = 1;

            tampilkanMaster();

        });


        // EVENT RESET FILTER

        document.getElementById(
            "reset-filter-nusp"
        ).addEventListener("click", function () {

            pencarian.value = "";

            document.getElementById(
                "filter-jenis-nusp"
            ).value = "";

            document.getElementById(
                "filter-satuan-nusp"
            ).value = "";

            halamanNusp = 1;

            tampilkanMaster();

        });

    }


    // PERBARUI PILIHAN JIKA MASTER BERUBAH

    if (masterFilterTerakhir !== masterBarang) {

        isiPilihanFilterNusp();

        masterFilterTerakhir = masterBarang;

        halamanNusp = 1;

    }

}


// 09.2 MENGISI DROPDOWN FILTER

function isiPilihanFilterNusp() {

    const filterJenis =
        document.getElementById(
            "filter-jenis-nusp"
        );

    const filterSatuan =
        document.getElementById(
            "filter-satuan-nusp"
        );


    const daftarJenis = new Map();

    const daftarSatuan = new Set();

    let adaSatuanKosong = false;


    // MEMBACA SELURUH MASTER BARANG

    for (const barang of masterBarang) {

        if (barang.kodeKelompok) {

            daftarJenis.set(

                barang.kodeKelompok,

                barang.jenisBarang ||
                barang.kodeKelompok

            );

        }


        if (barang.satuan) {

            daftarSatuan.add(
                barang.satuan
            );

        } else {

            adaSatuanKosong = true;

        }

    }


    // MENGOSONGKAN PILIHAN LAMA

    filterJenis.replaceChildren();

    filterSatuan.replaceChildren();


    // PILIHAN BAWAAN

    filterJenis.add(
        new Option(
            "Semua Jenis Barang",
            ""
        )
    );

    filterSatuan.add(
        new Option(
            "Semua Satuan",
            ""
        )
    );


    // MENGURUTKAN JENIS BARANG

    const jenisTerurut =
        Array.from(daftarJenis.entries())
            .sort((a, b) =>

                a[1].localeCompare(
                    b[1],
                    "id"
                )

            );


    for (const [kode, nama] of jenisTerurut) {

        filterJenis.add(

            new Option(

                nama + " (" + kode + ")",

                kode

            )

        );

    }


    // MENGURUTKAN SATUAN BARANG

    const satuanTerurut =
        Array.from(daftarSatuan)
            .sort((a, b) =>

                a.localeCompare(
                    b,
                    "id"
                )

            );


    for (const satuan of satuanTerurut) {

        filterSatuan.add(

            new Option(
                satuan,
                satuan
            )

        );

    }


    // PILIHAN BARANG TANPA SATUAN

    if (adaSatuanKosong) {

        filterSatuan.add(

            new Option(
                "Satuan Belum Tersedia",
                "__SATUAN_KOSONG__"
            )

        );

    }

}


// 09.3 MENYARING DATA MASTER

function saringMasterNusp() {

    const kataKunci =
        pencarian.value
            .trim()
            .toLowerCase();

    const jenisDipilih =
        document.getElementById(
            "filter-jenis-nusp"
        ).value;

    const satuanDipilih =
        document.getElementById(
            "filter-satuan-nusp"
        ).value;


    return masterBarang.filter(barang => {

        // PENCARIAN TEKS

        const teks = [

            barang.kodeNusp,
            barang.nama,
            barang.namaBarang,
            barang.satuan,
            barang.kodeKelompok,
            barang.jenisBarang

        ].join(" ").toLowerCase();


        const cocokPencarian =
            teks.includes(kataKunci);


        // FILTER JENIS BARANG

        const cocokJenis =

            jenisDipilih === "" ||

            barang.kodeKelompok === jenisDipilih;


        // FILTER SATUAN BARANG

        let cocokSatuan;

        if (
            satuanDipilih ===
            "__SATUAN_KOSONG__"
        ) {

            cocokSatuan =
                !barang.satuan;

        } else {

            cocokSatuan =

                satuanDipilih === "" ||

                barang.satuan === satuanDipilih;

        }


        // SELURUH FILTER HARUS SESUAI

        return (

            cocokPencarian &&

            cocokJenis &&

            cocokSatuan

        );

    });

}


// 09.4 MENAMPILKAN TABEL MASTER

function tampilkanMaster() {

    siapkanFilterNusp();

    const hasilPencarian =
        saringMasterNusp();

    const totalData =
        hasilPencarian.length;


    // MENGHITUNG TOTAL HALAMAN

    const totalHalaman = Math.max(

        1,

        Math.ceil(
            totalData / batasTampilanNusp
        )

    );


    halamanNusp = Math.max(

        1,

        Math.min(
            halamanNusp,
            totalHalaman
        )

    );


    const awal =
        (halamanNusp - 1) *
        batasTampilanNusp;

    const akhir =
        Math.min(

            awal + batasTampilanNusp,

            totalData

        );


    const dataTampil =
        hasilPencarian.slice(
            awal,
            akhir
        );


    const fragment =
        document.createDocumentFragment();


    // MEMBUAT BARIS TABEL

    dataTampil.forEach((barang, index) => {

        const tr =
            document.createElement("tr");


        const isi = [

            awal + index + 1,

            barang.kodeNusp,

            barang.nama || "—",

            barang.namaBarang,

            barang.satuan ||
            "Belum tersedia",

            barang.kodeKelompok,

            barang.jenisBarang || "—"

        ];


        isi.forEach(nilai => {

            const td =
                document.createElement("td");

            td.textContent = nilai;

            tr.appendChild(td);

        });


        // MENANDAI DATA PERLU VERIFIKASI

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


    // KONDISI DATA KOSONG

    if (dataTampil.length === 0) {

        const tr =
            document.createElement("tr");

        const td =
            document.createElement("td");

        td.colSpan = 7;

        td.className =
            "nusp-data-kosong";

        td.textContent =

            masterBarang.length === 0

                ? "Belum tersedia Master NUSP."

                : "Tidak ada barang yang sesuai dengan filter.";

        tr.appendChild(td);

        fragment.appendChild(tr);

    }


    tabel.replaceChildren(fragment);


    // MEMBUAT KONTROL PAGINATION

    let kontrol =
        document.getElementById(
            "pagination-master-nusp"
        );


    if (!kontrol) {

        kontrol =
            document.createElement("div");

        kontrol.id =
            "pagination-master-nusp";

        kontrol.className =
            "nusp-pagination";


        kontrol.innerHTML = `

            <div class="nusp-pagination-limit">

                <label for="nusp-limit">
                    Tampilkan
                </label>

                <select id="nusp-limit">

                    <option value="10">10</option>

                    <option value="25">25</option>

                    <option value="50">50</option>

                    <option value="100">100</option>

                </select>

                <span>data per halaman</span>

            </div>


            <div id="informasi-hasil-nusp"
                role="status">
            </div>


            <div class="nusp-pagination-tombol">

                <button type="button"
                    id="nusp-pertama"
                    title="Halaman pertama"
                    aria-label="Halaman pertama">

                    &laquo;

                </button>


                <button type="button"
                    id="nusp-sebelumnya"
                    title="Halaman sebelumnya"
                    aria-label="Halaman sebelumnya">

                    &lsaquo;

                </button>


                <span id="nusp-halaman-aktif">
                    1 / 1
                </span>


                <button type="button"
                    id="nusp-berikutnya"
                    title="Halaman berikutnya"
                    aria-label="Halaman berikutnya">

                    &rsaquo;

                </button>


                <button type="button"
                    id="nusp-terakhir"
                    title="Halaman terakhir"
                    aria-label="Halaman terakhir">

                    &raquo;

                </button>

            </div>

        `;


        tabel.closest("table")
            .parentElement
            .insertAdjacentElement(

                "afterend",

                kontrol

            );


        // JUMLAH DATA PER HALAMAN

        document.getElementById(
            "nusp-limit"
        ).addEventListener("change", function () {

            batasTampilanNusp =
                Number(this.value);

            halamanNusp = 1;

            tampilkanMaster();

        });


        // HALAMAN PERTAMA

        document.getElementById(
            "nusp-pertama"
        ).addEventListener("click", function () {

            halamanNusp = 1;

            tampilkanMaster();

        });


        // HALAMAN SEBELUMNYA

        document.getElementById(
            "nusp-sebelumnya"
        ).addEventListener("click", function () {

            halamanNusp--;

            tampilkanMaster();

        });


        // HALAMAN BERIKUTNYA

        document.getElementById(
            "nusp-berikutnya"
        ).addEventListener("click", function () {

            halamanNusp++;

            tampilkanMaster();

        });


        // HALAMAN TERAKHIR

        document.getElementById(
            "nusp-terakhir"
        ).addEventListener("click", function () {

            halamanNusp = Math.max(

                1,

                Math.ceil(

                    saringMasterNusp().length /

                    batasTampilanNusp

                )

            );

            tampilkanMaster();

        });

    }


    // INFORMASI JUMLAH DATA

    document.getElementById(
        "nusp-limit"
    ).value =
        String(batasTampilanNusp);


    document.getElementById(
        "informasi-hasil-nusp"
    ).textContent =

        "Menampilkan " +

        FORMAT_NOMOR.format(
            totalData === 0 ? 0 : awal + 1
        ) +

        "–" +

        FORMAT_NOMOR.format(akhir) +

        " dari " +

        FORMAT_NOMOR.format(totalData) +

        " barang | Total master: " +

        FORMAT_NOMOR.format(
            masterBarang.length
        );


    // NOMOR HALAMAN AKTIF

    document.getElementById(
        "nusp-halaman-aktif"
    ).textContent =

        halamanNusp + " / " + totalHalaman;


    // STATUS TOMBOL PAGINATION

    document.getElementById(
        "nusp-pertama"
    ).disabled =
        halamanNusp <= 1;


    document.getElementById(
        "nusp-sebelumnya"
    ).disabled =
        halamanNusp <= 1;


    document.getElementById(
        "nusp-berikutnya"
    ).disabled =
        halamanNusp >= totalHalaman;


    document.getElementById(
        "nusp-terakhir"
    ).disabled =
        halamanNusp >= totalHalaman;

}


// =====================================
// AKHIR BAGIAN 09
// =====================================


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

            halamanNusp = 1;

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

    function () {

        halamanNusp = 1;

        tampilkanMaster();

    }

);

    // 15. INISIALISASI MASTER NUSP

    muatMaster();

    console.log(
        "Master NUSP SIMPERSEDIAAN aktif."
    );

})();
