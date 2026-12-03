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

        if (!sheet || !sheet["!ref"]) {

            throw new Error(
                "Sheet nusp kosong atau belum memiliki data."
            );

        }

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


    // =====================================
    // 08. MENGHITUNG STATISTIK
    // NUSP.02A - MASTER JENIS DAN SATUAN
    // =====================================


    // 08.1 MENGELOMPOKKAN MASTER BARANG

    function buatReferensiNusp() {

        const jenis = new Map();

        const satuan = new Map();


        for (const barang of masterBarang) {

            // MASTER JENIS BARANG

            const kodeKelompok =
                barang.kodeKelompok || "";

            if (!jenis.has(kodeKelompok)) {

                jenis.set(kodeKelompok, {

                    kode: kodeKelompok,

                    nama: barang.jenisBarang ||
                          "Belum tersedia",

                    jumlah: 0

                });

            }

            jenis.get(kodeKelompok).jumlah++;


            // MASTER SATUAN BARANG

            const namaSatuan =
                barang.satuan || "";

            if (!satuan.has(namaSatuan)) {

                satuan.set(namaSatuan, {

                    nama: namaSatuan,

                    jumlah: 0

                });

            }

            satuan.get(namaSatuan).jumlah++;

        }


        // MENGURUTKAN DATA

        return {

            jenis: Array.from(jenis.values())

                .sort((a, b) =>

                    a.kode.localeCompare(b.kode)

                ),


            satuan: Array.from(satuan.values())

                .sort((a, b) =>

                    a.nama.localeCompare(
                        b.nama,
                        "id"
                    )

                )

        };

    }


    // 08.2 MEMBUAT PANEL REFERENSI

    function siapkanPanelReferensiNusp() {

        let panel = document.getElementById(
            "panel-referensi-nusp"
        );

        if (panel) return panel;


        const panelImport =
            document.getElementById(
                "panel-import-master-nusp"
            );

        if (!panelImport) {

            console.warn(
                "Panel Import NUSP tidak ditemukan."
            );

            return null;

        }


        panel = document.createElement("div");

        panel.id = "panel-referensi-nusp";


        panel.innerHTML = `

            <!-- MASTER JENIS BARANG -->

            <details class="nusp-panel nusp-referensi">

                <summary>

                    <div>

                        <h3>Master Jenis Barang</h3>

                        <p id="ringkasan-jenis-nusp">
                            0 kelompok persediaan
                        </p>

                    </div>

                    <span class="nusp-referensi-panah"
                        aria-hidden="true">

                        ▾

                    </span>

                </summary>


                <div class="nusp-tabel-scroll">

                    <table class="nusp-referensi-tabel">

                        <thead>

                            <tr>

                                <th>No.</th>

                                <th>Kode Kelompok</th>

                                <th>Jenis Barang</th>

                                <th>Jumlah Master Barang</th>

                            </tr>

                        </thead>


                        <tbody id="daftar-jenis-nusp">
                        </tbody>


                        <tfoot>

                            <tr>

                                <td colspan="3">
                                    TOTAL BARANG
                                </td>

                                <td id="total-referensi-jenis">
                                    0
                                </td>

                            </tr>

                        </tfoot>

                    </table>

                </div>

            </details>


            <!-- MASTER SATUAN BARANG -->

            <details class="nusp-panel nusp-referensi">

                <summary>

                    <div>

                        <h3>Master Satuan Barang</h3>

                        <p id="ringkasan-satuan-nusp">
                            0 satuan barang
                        </p>

                    </div>

                    <span class="nusp-referensi-panah"
                        aria-hidden="true">

                        ▾

                    </span>

                </summary>


                <div class="nusp-tabel-scroll">

                    <table class="nusp-referensi-tabel">

                        <thead>

                            <tr>

                                <th>No.</th>

                                <th>Satuan Barang</th>

                                <th>Jumlah Master Barang</th>

                            </tr>

                        </thead>


                        <tbody id="daftar-satuan-nusp">
                        </tbody>


                        <tfoot>

                            <tr>

                                <td colspan="2">
                                    TOTAL BARANG
                                </td>

                                <td id="total-referensi-satuan">
                                    0
                                </td>

                            </tr>

                        </tfoot>

                    </table>

                </div>

                <p class="nusp-referensi-catatan">

                    Penulisan satuan dipertahankan
                    sesuai file NUSP asli.
                    Satuan kosong ditandai
                    sebagai belum tersedia.

                </p>

            </details>

        `;


        // LETAKKAN SEBELUM PANEL IMPORT

        panelImport.insertAdjacentElement(

            "beforebegin",

            panel

        );


        return panel;

    }


    // 08.3 MEMBUAT BARIS TABEL REFERENSI

    function buatBarisReferensiNusp(
        fragment,
        nilai,
        peringatan = false
    ) {

        const tr =
            document.createElement("tr");


        if (peringatan) {

            tr.classList.add(
                "nusp-perlu-verifikasi"
            );

        }


        for (const isi of nilai) {

            const td =
                document.createElement("td");

            td.textContent = isi;

            tr.appendChild(td);

        }


        fragment.appendChild(tr);

    }


    // 08.4 MENAMPILKAN MASTER REFERENSI

    function tampilkanReferensiNusp(referensi) {

        const panel =
            siapkanPanelReferensiNusp();

        if (!panel) return;


        const tabelJenis =
            document.getElementById(
                "daftar-jenis-nusp"
            );

        const tabelSatuan =
            document.getElementById(
                "daftar-satuan-nusp"
            );


        const fragmentJenis =
            document.createDocumentFragment();

        const fragmentSatuan =
            document.createDocumentFragment();


        let jumlahJenis = 0;

        let jumlahSatuan = 0;


        // MENAMPILKAN MASTER JENIS BARANG

        referensi.jenis.forEach((data, index) => {

            buatBarisReferensiNusp(

                fragmentJenis,

                [

                    index + 1,

                    data.kode || "—",

                    data.nama,

                    FORMAT_NOMOR.format(
                        data.jumlah
                    )

                ],

                !data.kode

            );

            jumlahJenis += data.jumlah;

        });


        // MENAMPILKAN MASTER SATUAN

        referensi.satuan.forEach((data, index) => {

            buatBarisReferensiNusp(

                fragmentSatuan,

                [

                    index + 1,

                    data.nama ||
                    "Satuan Belum Tersedia",

                    FORMAT_NOMOR.format(
                        data.jumlah
                    )

                ],

                !data.nama

            );

            jumlahSatuan += data.jumlah;

        });


        tabelJenis.replaceChildren(
            fragmentJenis
        );

        tabelSatuan.replaceChildren(
            fragmentSatuan
        );


        // MENAMPILKAN TOTAL KELOMPOK

        const totalJenisUnik =
            referensi.jenis.filter(

                data => data.kode !== ""

            ).length;


        const totalSatuanUnik =
            referensi.satuan.filter(

                data => data.nama !== ""

            ).length;


        document.getElementById(
            "ringkasan-jenis-nusp"
        ).textContent =

            FORMAT_NOMOR.format(totalJenisUnik) +

            " kelompok persediaan";


        document.getElementById(
            "ringkasan-satuan-nusp"
        ).textContent =

            FORMAT_NOMOR.format(totalSatuanUnik) +

            " satuan barang";


        // MENAMPILKAN TOTAL BARANG

        document.getElementById(
            "total-referensi-jenis"
        ).textContent =

            FORMAT_NOMOR.format(jumlahJenis);


        document.getElementById(
            "total-referensi-satuan"
        ).textContent =

            FORMAT_NOMOR.format(jumlahSatuan);

    }


    // 08.5 MEMPERBARUI STATISTIK UTAMA

    function perbaruiStatistik() {

        const referensi =
            buatReferensiNusp();


        const jenisUnik =
            referensi.jenis.filter(

                data => data.kode !== ""

            ).length;


        const satuanUnik =
            referensi.satuan.filter(

                data => data.nama !== ""

            ).length;


        totalBarang.textContent =

            FORMAT_NOMOR.format(
                masterBarang.length
            );


        totalJenis.textContent =

            FORMAT_NOMOR.format(
                jenisUnik
            );


        totalSatuan.textContent =

            FORMAT_NOMOR.format(
                satuanUnik
            );


        // MEMPERBARUI KEDUA PANEL REFERENSI

        tampilkanReferensiNusp(
            referensi
        );

    }


    // MENYIAPKAN TAMPILAN AWAL

    perbaruiStatistik();


    // =====================================
    // AKHIR BAGIAN 08
    // =====================================


    // =====================================
    // 09. MENAMPILKAN TABEL MASTER
    // NUSP.01C.3 - VALIDASI MASTER NUSP
    // =====================================

    let masterFilterTerakhir = null;


    // 09.1 MEMERIKSA KELENGKAPAN BARANG

    function validasiBarangNusp(barang) {

        const masalah = [];

        const kode = String(
            barang.kodeNusp || ""
        ).trim();

        const bagian = kode.split(".");


        // Pemeriksaan kode NUSP

        if (
            !/^\d+(?:\.\d+){6,7}$/.test(kode)
        ) {

            masalah.push("Kode NUSP tidak valid");

        }


        // Pemeriksaan nama barang

        if (!barang.namaBarang?.trim()) {

            masalah.push("Nama barang kosong");

        }


        // Pemeriksaan satuan

        if (!barang.satuan?.trim()) {

            masalah.push("Satuan belum tersedia");

        }


        // Pemeriksaan kode kelompok

        if (
            !barang.kodeKelompok ||
            barang.kodeKelompok !==
            bagian.slice(0, 6).join(".")
        ) {

            masalah.push("Kode kelompok tidak sesuai");

        }


        // Pemeriksaan jenis barang

        if (!barang.jenisBarang?.trim()) {

            masalah.push("Jenis barang belum tersedia");

        }


        // Pemeriksaan subkelompok

        if (
            bagian.length === 8 &&
            !barang.nama?.trim()
        ) {

            masalah.push("Subkelompok belum tersedia");

        }


        return {

            lengkap: masalah.length === 0,

            masalah: masalah

        };

    }


    // 09.2 MEMBUAT PANEL VALIDASI

    function siapkanPanelValidasiNusp() {

        let panel = document.getElementById(
            "panel-validasi-nusp"
        );

        if (panel) return panel;


        panel = document.createElement("div");

        panel.id = "panel-validasi-nusp";

        panel.className = "nusp-panel";


        panel.innerHTML = `

            <h3>Validasi Kelengkapan Master NUSP</h3>

            <p>
                Monitoring kelengkapan referensi
                barang persediaan.
            </p>


            <div class="nusp-validasi-layout">


                <div class="nusp-validasi-grafik">

                    <div id="nusp-grafik-validasi"
                        class="nusp-donut">

                        <div class="nusp-donut-tengah">

                            <strong id="nusp-persen-lengkap">
                                —
                            </strong>

                            <span>DATA LENGKAP</span>

                        </div>

                    </div>

                </div>


                <div class="nusp-validasi-ringkasan">


                    <div class="nusp-validasi-item">

                        <span>DATA LENGKAP</span>

                        <div class="nusp-progress">

                            <div id="nusp-bar-lengkap"
                                class="nusp-progress-lengkap">
                            </div>

                        </div>

                        <strong id="nusp-jumlah-lengkap">
                            0 barang
                        </strong>

                    </div>


                    <div class="nusp-validasi-item">

                        <span>PERLU VERIFIKASI</span>

                        <div class="nusp-progress">

                            <div id="nusp-bar-verifikasi"
                                class="nusp-progress-verifikasi">
                            </div>

                        </div>

                        <strong id="nusp-jumlah-verifikasi">
                            0 barang
                        </strong>

                    </div>


                </div>

            </div>


            <div class="nusp-validasi-rincian">


                <div>

                    <span>Satuan belum tersedia</span>

                    <strong id="nusp-validasi-satuan">
                        0
                    </strong>

                </div>


                <div>

                    <span>Subkelompok belum tersedia</span>

                    <strong id="nusp-validasi-subkelompok">
                        0
                    </strong>

                </div>


                <div>

                    <span>Jenis barang belum tersedia</span>

                    <strong id="nusp-validasi-jenis">
                        0
                    </strong>

                </div>


                <div>

                    <span>Masalah lainnya</span>

                    <strong id="nusp-validasi-lainnya">
                        0
                    </strong>

                </div>


            </div>


            <p class="nusp-catatan-validasi">

                Satu barang dapat memiliki lebih
                dari satu masalah kelengkapan.
                Validasi tidak mengubah data asli.

            </p>

        `;


        const panelDaftar =
            tabel.closest(".nusp-panel");

        panelDaftar.insertAdjacentElement(
            "beforebegin",
            panel
        );


        return panel;

    }


    // 09.3 MENGHITUNG STATISTIK VALIDASI

    function perbaruiValidasiNusp() {

        siapkanPanelValidasiNusp();


        let lengkap = 0;

        let verifikasi = 0;

        let satuanKosong = 0;

        let subkelompokKosong = 0;

        let jenisKosong = 0;

        let masalahLainnya = 0;


        for (const barang of masterBarang) {

            const hasil =
                validasiBarangNusp(barang);


            if (hasil.lengkap) {

                lengkap++;

            } else {

                verifikasi++;

            }


            if (
                hasil.masalah.includes(
                    "Satuan belum tersedia"
                )
            ) {

                satuanKosong++;

            }


            if (
                hasil.masalah.includes(
                    "Subkelompok belum tersedia"
                )
            ) {

                subkelompokKosong++;

            }


            if (
                hasil.masalah.includes(
                    "Jenis barang belum tersedia"
                )
            ) {

                jenisKosong++;

            }


            if (
                hasil.masalah.some(masalah =>

                    ![
                        "Satuan belum tersedia",
                        "Subkelompok belum tersedia",
                        "Jenis barang belum tersedia"
                    ].includes(masalah)

                )
            ) {

                masalahLainnya++;

            }

        }


        const total = masterBarang.length;

        const persenLengkap = total
            ? lengkap / total * 100
            : 0;

        const persenVerifikasi = total
            ? verifikasi / total * 100
            : 0;


        document.getElementById(
            "nusp-persen-lengkap"
        ).textContent = total

            ? persenLengkap.toLocaleString(
                "id-ID",
                { maximumFractionDigits: 1 }
            ) + "%"

            : "—";


        document.getElementById(
            "nusp-jumlah-lengkap"
        ).textContent =

            FORMAT_NOMOR.format(lengkap) +
            " barang";


        document.getElementById(
            "nusp-jumlah-verifikasi"
        ).textContent =

            FORMAT_NOMOR.format(verifikasi) +
            " barang";


        document.getElementById(
            "nusp-validasi-satuan"
        ).textContent =
            FORMAT_NOMOR.format(satuanKosong);


        document.getElementById(
            "nusp-validasi-subkelompok"
        ).textContent =
            FORMAT_NOMOR.format(subkelompokKosong);


        document.getElementById(
            "nusp-validasi-jenis"
        ).textContent =
            FORMAT_NOMOR.format(jenisKosong);


        document.getElementById(
            "nusp-validasi-lainnya"
        ).textContent =
            FORMAT_NOMOR.format(masalahLainnya);


        // Grafik progress

        document.getElementById(
            "nusp-bar-lengkap"
        ).style.width =
            persenLengkap + "%";


        document.getElementById(
            "nusp-bar-verifikasi"
        ).style.width =
            persenVerifikasi + "%";


        // Grafik donut

        const grafik = document.getElementById(
            "nusp-grafik-validasi"
        );


        grafik.style.background = total

            ? `conic-gradient(
                var(--primary, #35d57c)
                0% ${persenLengkap}%,
                #eab308 ${persenLengkap}% 100%
            )`

            : "var(--dark-border, #344852)";


        grafik.setAttribute(
            "aria-label",

            lengkap + " barang lengkap, " +
            verifikasi + " barang perlu verifikasi"
        );

    }


    // 09.4 MEMBUAT KONTROL FILTER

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
                    </select>

                </div>


                <div class="nusp-filter-group">

                    <label for="filter-satuan-nusp">
                        Satuan Barang
                    </label>

                    <select id="filter-satuan-nusp">
                    </select>

                </div>


                <div class="nusp-filter-group">

                    <label for="filter-status-nusp">
                        Status Validasi
                    </label>

                    <select id="filter-status-nusp">

                        <option value="">
                            Semua Status
                        </option>

                        <option value="lengkap">
                            Lengkap
                        </option>

                        <option value="verifikasi">
                            Perlu Verifikasi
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


            // Event dropdown

            const daftarFilter = [

                "filter-jenis-nusp",

                "filter-satuan-nusp",

                "filter-status-nusp"

            ];


            daftarFilter.forEach(id => {

                document.getElementById(id)
                    .addEventListener(
                        "change",
                        function () {

                            halamanNusp = 1;

                            tampilkanMaster();

                        }
                    );

            });


            // Event reset filter

            document.getElementById(
                "reset-filter-nusp"
            ).addEventListener("click", function () {

                pencarian.value = "";

                daftarFilter.forEach(id => {

                    document.getElementById(id)
                        .value = "";

                });

                halamanNusp = 1;

                tampilkanMaster();

            });

        }


        // Perbarui filter jika master berubah

        if (masterFilterTerakhir !== masterBarang) {

            isiPilihanFilterNusp();

            document.getElementById(
                "filter-status-nusp"
            ).value = "";

            perbaruiValidasiNusp();

            masterFilterTerakhir = masterBarang;

            halamanNusp = 1;

        }

    }


    // 09.5 MENGISI PILIHAN FILTER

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


        for (const barang of masterBarang) {

            if (barang.kodeKelompok) {

                daftarJenis.set(

                    barang.kodeKelompok,

                    barang.jenisBarang ||
                    barang.kodeKelompok

                );

            }


            if (barang.satuan) {

                daftarSatuan.add(barang.satuan);

            } else {

                adaSatuanKosong = true;

            }

        }


        filterJenis.replaceChildren();

        filterSatuan.replaceChildren();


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


        const jenisTerurut =
            Array.from(daftarJenis.entries())

                .sort((a, b) =>
                    a[1].localeCompare(b[1], "id")
                );


        for (const [kode, nama] of jenisTerurut) {

            filterJenis.add(

                new Option(
                    nama + " (" + kode + ")",
                    kode
                )

            );

        }


        const satuanTerurut =
            Array.from(daftarSatuan)

                .sort((a, b) =>
                    a.localeCompare(b, "id")
                );


        for (const satuan of satuanTerurut) {

            filterSatuan.add(

                new Option(satuan, satuan)

            );

        }


        if (adaSatuanKosong) {

            filterSatuan.add(

                new Option(
                    "Satuan Belum Tersedia",
                    "__SATUAN_KOSONG__"
                )

            );

        }

    }


    // 09.6 MENYARING DATA MASTER

    function saringMasterNusp() {

        const kataKunci =
            pencarian.value.trim().toLowerCase();


        const jenisDipilih =
            document.getElementById(
                "filter-jenis-nusp"
            ).value;


        const satuanDipilih =
            document.getElementById(
                "filter-satuan-nusp"
            ).value;


        const statusDipilih =
            document.getElementById(
                "filter-status-nusp"
            ).value;


        return masterBarang.filter(barang => {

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


            const cocokJenis =

                jenisDipilih === "" ||

                barang.kodeKelompok === jenisDipilih;


            const cocokSatuan =

                satuanDipilih === "__SATUAN_KOSONG__"

                    ? !barang.satuan

                    : satuanDipilih === "" ||
                      barang.satuan === satuanDipilih;


            const hasilValidasi =
                validasiBarangNusp(barang);


            const cocokStatus =

                statusDipilih === "" ||

                (
                    statusDipilih === "lengkap" &&
                    hasilValidasi.lengkap
                ) ||

                (
                    statusDipilih === "verifikasi" &&
                    !hasilValidasi.lengkap
                );


            return (

                cocokPencarian &&

                cocokJenis &&

                cocokSatuan &&

                cocokStatus

            );

        });

    }


    // 09.7 MEMBUAT KOLOM STATUS VALIDASI

    function siapkanKolomValidasiNusp() {

        const header =
            tabel.closest("table")
                .querySelector("thead tr");


        if (
            !header.querySelector(
                "#kolom-status-validasi-nusp"
            )
        ) {

            const th = document.createElement("th");

            th.id =
                "kolom-status-validasi-nusp";

            th.textContent =
                "Status Validasi";

            header.appendChild(th);

        }

    }


    // 09.8 MENAMPILKAN TABEL MASTER

    function tampilkanMaster() {

        siapkanFilterNusp();

        siapkanKolomValidasiNusp();


        const hasilPencarian =
            saringMasterNusp();

        const totalData =
            hasilPencarian.length;


        const totalHalaman = Math.max(

            1,

            Math.ceil(
                totalData / batasTampilanNusp
            )

        );


        halamanNusp = Math.max(

            1,

            Math.min(halamanNusp, totalHalaman)

        );


        const awal =
            (halamanNusp - 1) * batasTampilanNusp;


        const akhir = Math.min(

            awal + batasTampilanNusp,

            totalData

        );


        const dataTampil =
            hasilPencarian.slice(awal, akhir);


        const fragment =
            document.createDocumentFragment();


        // Membuat baris tabel

        dataTampil.forEach((barang, index) => {

            const tr =
                document.createElement("tr");


            const hasilValidasi =
                validasiBarangNusp(barang);


            const isi = [

                awal + index + 1,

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


            // Kolom status validasi

            const tdStatus =
                document.createElement("td");


            const statusEl =
                document.createElement("span");


            statusEl.className =
                hasilValidasi.lengkap

                    ? "nusp-status-lengkap"

                    : "nusp-status-verifikasi";


            statusEl.textContent =
                hasilValidasi.lengkap

                    ? "Lengkap"

                    : "Perlu Verifikasi";


            tdStatus.appendChild(statusEl);


            // Menampilkan alasan verifikasi

            if (!hasilValidasi.lengkap) {

                tr.classList.add(
                    "nusp-perlu-verifikasi"
                );


                const alasan =
                    document.createElement("small");

                alasan.className =
                    "nusp-alasan-verifikasi";

                alasan.textContent =
                    hasilValidasi.masalah.join("; ");

                tdStatus.appendChild(alasan);


                tr.title =
                    hasilValidasi.masalah.join("; ") +

                    " | Baris Excel: " +

                    barang.barisExcel;

            }


            tr.appendChild(tdStatus);

            fragment.appendChild(tr);

        });


        // Kondisi data kosong

        if (dataTampil.length === 0) {

            const tr =
                document.createElement("tr");

            const td =
                document.createElement("td");


            td.colSpan = 8;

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


        // Membuat pagination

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
                        aria-label="Halaman pertama"
                        title="Halaman pertama">

                        «

                    </button>


                    <button type="button"
                        id="nusp-sebelumnya"
                        aria-label="Halaman sebelumnya"
                        title="Halaman sebelumnya">

                        ‹

                    </button>


                    <span id="nusp-halaman-aktif">
                        1 / 1
                    </span>


                    <button type="button"
                        id="nusp-berikutnya"
                        aria-label="Halaman berikutnya"
                        title="Halaman berikutnya">

                        ›

                    </button>


                    <button type="button"
                        id="nusp-terakhir"
                        aria-label="Halaman terakhir"
                        title="Halaman terakhir">

                        »

                    </button>

                </div>

            `;


            tabel.closest("table")
                .parentElement
                .insertAdjacentElement(
                    "afterend",
                    kontrol
                );


            document.getElementById("nusp-limit")
                .addEventListener("change", function () {

                    batasTampilanNusp =
                        Number(this.value);

                    halamanNusp = 1;

                    tampilkanMaster();

                });


            document.getElementById("nusp-pertama")
                .addEventListener("click", function () {

                    halamanNusp = 1;

                    tampilkanMaster();

                });


            document.getElementById("nusp-sebelumnya")
                .addEventListener("click", function () {

                    halamanNusp--;

                    tampilkanMaster();

                });


            document.getElementById("nusp-berikutnya")
                .addEventListener("click", function () {

                    halamanNusp++;

                    tampilkanMaster();

                });


            document.getElementById("nusp-terakhir")
                .addEventListener("click", function () {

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


        // Informasi hasil pencarian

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

            FORMAT_NOMOR.format(masterBarang.length);


        // Halaman aktif

        document.getElementById(
            "nusp-halaman-aktif"
        ).textContent =

            halamanNusp + " / " + totalHalaman;


        // Status tombol pagination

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

            window.dispatchEvent(

                new CustomEvent(
                    "simpersediaan:master-nusp-diperbarui",
                    {
                        detail: {
                            jumlah: masterBarang.length,
                            namaFile: sumber.namaFile
                        }
                    }
                )

            );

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

            const pesanError =
                error?.name === "QuotaExceededError"
                    ? "Kapasitas penyimpanan browser (localStorage) tidak cukup untuk menyimpan file NUSP."
                    : error.message;

            tampilkanStatus(

                "Import gagal: " +

                pesanError,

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


    // =====================================
    // 15. INISIALISASI MASTER NUSP
    // NUSP.03B - AKSES REFERENSI
    // =====================================

    muatMaster();

    window.SimpMasterNusp = Object.freeze({

        daftarBarang() {

            return masterBarang.map(
                barang => ({ ...barang })
            );

        },

        barangMenurutJenis(kodeKelompok) {

            return masterBarang

                .filter(barang =>
                    barang.kodeKelompok === kodeKelompok
                )

                .map(barang => ({ ...barang }));

        },

        cariKode(kodeNusp) {

            const barang = masterBarang.find(
                data => data.kodeNusp === kodeNusp
            );

            return barang ? { ...barang } : null;

        },

        jumlahBarang() {

            return masterBarang.length;

        }

    });

    console.log(
        "Master NUSP SIMPERSEDIAAN aktif."
    );

    console.log(
        "NUSP.03B API AKTIF:",
        window.SimpMasterNusp.jumlahBarang()
    );

})();
