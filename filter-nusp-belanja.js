// =====================================
// SIMPERSEDIAAN
// NUSP.03E.02
// FILTER TRANSAKSI MASTER NUSP
// =====================================

(function () {

    "use strict";

    const ambil = id =>
        document.getElementById(id);


    // 01. ELEMEN UTAMA

    const tabel =
        ambil("daftar-penerimaan");

    const pencarian =
        ambil("cari-belanja");

    const tanggalAwal =
        ambil("filter-tanggal-awal");

    const tanggalAkhir =
        ambil("filter-tanggal-akhir");

    const tombolReset =
        ambil("reset-filter-belanja");

    const jumlahHasil =
        ambil("jumlah-hasil-filter");

    const totalHasil =
        ambil("total-hasil-filter");

    const filterGrid =
        pencarian?.closest(".filter-grid");


    // 02. MEMERIKSA KOMPATIBILITAS

    const filterLama =
        window.perbaruiFilterBelanja;

    const resetLama =
        window.resetFilterBelanja;


    if (

        !tabel ||
        !pencarian ||
        !tanggalAwal ||
        !tanggalAkhir ||
        !tombolReset ||
        !jumlahHasil ||
        !totalHasil ||
        !filterGrid ||
        typeof filterLama !== "function" ||
        typeof resetLama !== "function" ||
        typeof window.perbaruiPratinjauLaporan
            !== "function"

    ) {

        console.error(
            "NUSP.03E.02: Komponen filter belum lengkap."
        );

        return;

    }


    if (ambil("panel-filter-nusp-belanja")) {

        return;

    }


    // 03. MEMBUAT PANEL FILTER NUSP

    const panel =
        document.createElement("div");

    panel.id =
        "panel-filter-nusp-belanja";

    panel.className =
        "filter-grid";

    panel.style.display =
        "grid";

    panel.style.gridTemplateColumns =
        "repeat(auto-fit, minmax(min(100%, 240px), 1fr))";

    panel.style.gap =
        "16px";

    panel.style.marginTop =
        "16px";

    panel.style.marginBottom =
        "16px";


    panel.innerHTML = `

        <div class="form-group">

            <label for="filter-jenis-nusp-belanja">

                Jenis Barang

            </label>

            <select id="filter-jenis-nusp-belanja">

                <option value="">

                    Semua Jenis Barang

                </option>

            </select>

        </div>


        <div class="form-group">

            <label for="filter-status-nusp-belanja">

                Status Integrasi NUSP

            </label>

            <select id="filter-status-nusp-belanja">

                <option value="">

                    Semua Status

                </option>

                <option value="terhubung">

                    Terhubung NUSP

                </option>

                <option value="belum">

                    Belum Terhubung NUSP

                </option>

            </select>

        </div>

    `;


    filterGrid.after(panel);


    const filterJenis =
        panel.querySelector("#filter-jenis-nusp-belanja");

    const filterStatus =
        panel.querySelector("#filter-status-nusp-belanja");


    if (!filterJenis || !filterStatus) {

        console.error(
            "NUSP.03E.02: Elemen dropdown filter NUSP gagal dibuat."
        );

        return;

    }


    pencarian.placeholder =
        "Cari barang, kode NUSP atau nomor dokumen...";


    // 04. FORMAT RUPIAH MANDIRI

    function rupiah(sen) {

        return "Rp " +

            (sen / 100).toLocaleString(

                "id-ID",

                {

                    minimumFractionDigits: 2,

                    maximumFractionDigits: 2

                }

            );

    }


    // 05. MEMUAT PILIHAN JENIS BARANG

    function isiFilterJenis() {

        const pilihanSebelumnya =
            filterJenis.value;

        const daftarJenis =
            new Map();


        for (const baris of tabel.rows) {

            const kode =
                baris.dataset.kodeKelompok || "";

            const nama =
                baris.dataset.jenisBarang || kode;


            if (kode) {

                daftarJenis.set(kode, nama);

            }

        }


        const terurut =
            Array.from(daftarJenis.entries())

                .sort((a, b) =>
                    a[0].localeCompare(b[0])
                );


        filterJenis.replaceChildren(

            new Option(
                "Semua Jenis Barang",
                ""
            )

        );


        for (const [kode, nama] of terurut) {

            filterJenis.add(

                new Option(

                    nama + " (" + kode + ")",

                    kode

                )

            );

        }


        if (daftarJenis.has(pilihanSebelumnya)) {

            filterJenis.value =
                pilihanSebelumnya;

        }

    }


    // 06. FUNGSI FILTER TERINTEGRASI

    function perbaruiFilterNusp() {

        isiFilterJenis();


        const kataKunci =
            pencarian.value.trim().toLowerCase();

        const mulai =
            tanggalAwal.value;

        const selesai =
            tanggalAkhir.value;

        const jenis =
            filterJenis.value;

        const status =
            filterStatus.value;


        const semuaBaris =
            Array.from(tabel.rows);


        let jumlahTampil = 0;

        let totalSen = 0;

        let nominalValid = true;


        // 07. VALIDASI RENTANG TANGGAL

        if (mulai && selesai && mulai > selesai) {

            for (const baris of semuaBaris) {

                baris.hidden = true;

            }

            jumlahHasil.textContent =
                "Tanggal awal tidak boleh melebihi tanggal akhir.";

            totalHasil.textContent = "—";

            window.perbaruiPratinjauLaporan();

            return;

        }


        // 08. MEMERIKSA SELURUH TRANSAKSI

        for (const baris of semuaBaris) {

            const nama =
                baris.cells[1]?.textContent || "";

            const tanggal =
                baris.cells[2]?.textContent || "";

            const satuan =
                baris.cells[3]?.textContent || "";

            const surat =
                baris.cells[7]?.textContent || "";

            const faktur =
                baris.cells[8]?.textContent || "";

            const dasar =
                baris.cells[9]?.textContent || "";

            const keterangan =
                baris.cells[10]?.textContent || "";


            const kodeNusp =
                baris.dataset.kodeNusp || "";

            const kodeKelompok =
                baris.dataset.kodeKelompok || "";

            const jenisBarang =
                baris.dataset.jenisBarang || "";


            // 09. PENCARIAN NAMA DAN KODE

            const teks = [

                nama,

                tanggal,

                satuan,

                surat,

                faktur,

                dasar,

                keterangan,

                kodeNusp,

                kodeKelompok,

                jenisBarang

            ].join(" ").toLowerCase();


            const cocokKata =
                teks.includes(kataKunci);


            // 10. FILTER TANGGAL

            const cocokAwal =
                !mulai || tanggal >= mulai;

            const cocokAkhir =
                !selesai || tanggal <= selesai;


            // 11. FILTER JENIS BARANG

            const cocokJenis =
                !jenis ||
                kodeKelompok === jenis;


            // 12. FILTER STATUS NUSP

            const terhubung =
                kodeNusp.trim() !== "";


            const cocokStatus =

                !status ||

                (
                    status === "terhubung" &&
                    terhubung
                ) ||

                (
                    status === "belum" &&
                    !terhubung
                );


            // 13. MENGGABUNGKAN FILTER

            const cocok =

                cocokKata &&

                cocokAwal &&

                cocokAkhir &&

                cocokJenis &&

                cocokStatus;


            if (baris.hidden === cocok) {

                baris.hidden = !cocok;

            }


            // 14. TOTAL HASIL PENCARIAN

            if (cocok) {

                jumlahTampil++;

                const nilai =
                    baris.dataset.totalSen
                        ? Number(baris.dataset.totalSen)
                        : NaN;

                if (!Number.isSafeInteger(nilai)) {

                    nominalValid = false;

                } else {

                    totalSen += nilai;

                }

            }

        }


        // 15. MENAMPILKAN INFORMASI

        jumlahHasil.textContent =

            jumlahTampil === 0

                ? "Tidak ditemukan transaksi yang sesuai."

                : "Menampilkan " +

                    jumlahTampil +

                    " dari " +

                    semuaBaris.length +

                    " rincian barang";


        totalHasil.textContent =

            nominalValid &&
            Number.isSafeInteger(totalSen)

                ? rupiah(totalSen)

                : "Nilai tidak valid";


        // 16. SINKRONISASI PRATINJAU LAPORAN

        window.perbaruiPratinjauLaporan();

    }


    // 17. RESET SELURUH FILTER

    function resetFilterNusp() {

        pencarian.value = "";

        tanggalAwal.value = "";

        tanggalAkhir.value = "";

        filterJenis.value = "";

        filterStatus.value = "";

        perbaruiFilterNusp();

    }


    // 18. MELEPAS EVENT FILTER LAMA

    pencarian.removeEventListener(

        "input",

        filterLama

    );


    tanggalAwal.removeEventListener(

        "change",

        filterLama

    );


    tanggalAkhir.removeEventListener(

        "change",

        filterLama

    );


    tombolReset.removeEventListener(

        "click",

        resetLama

    );


    // 19. INTEGRASI DENGAN FUNGSI UTAMA

    window.perbaruiFilterBelanja =
        perbaruiFilterNusp;

    window.resetFilterBelanja =
        resetFilterNusp;


    // 20. MENGAKTIFKAN EVENT FILTER BARU

    pencarian.addEventListener(

        "input",

        perbaruiFilterNusp

    );


    tanggalAwal.addEventListener(

        "change",

        perbaruiFilterNusp

    );


    tanggalAkhir.addEventListener(

        "change",

        perbaruiFilterNusp

    );


    filterJenis.addEventListener(

        "change",

        perbaruiFilterNusp

    );


    filterStatus.addEventListener(

        "change",

        perbaruiFilterNusp

    );


    tombolReset.addEventListener(

        "click",

        resetFilterNusp

    );


    // 21. INISIALISASI MODUL

    perbaruiFilterNusp();

    panel.dataset.aktif = "true";


    console.log(

        "NUSP.03E.02 FILTER MASTER NUSP AKTIF."

    );


})();
