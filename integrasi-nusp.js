
// =====================================
// SIMPERSEDIAAN
// NUSP.03A - INTEGRASI MASTER NUSP
// DENGAN LAPORAN BELANJA PERSEDIAAN
// =====================================

(function () {

    "use strict";


    // 01. MENGAMBIL ELEMEN APLIKASI

    const halamanBelanja =
        document.getElementById(
            "halaman-belanja"
        );

    const tabelJenis =
        document.getElementById(
            "daftar-jenis-nusp"
        );

    const namaBarang =
        halamanBelanja?.querySelector(
            "#nama-barang"
        );


    // 02. MEMERIKSA KELENGKAPAN ELEMEN

    if (
        !halamanBelanja ||
        !tabelJenis ||
        !namaBarang ||
        !namaBarang.form
    ) {

        console.error(
            "Integrasi NUSP gagal. " +
            "Elemen referensi atau formulir " +
            "belum ditemukan."
        );

        return;

    }


    const grupNamaBarang =
        namaBarang.closest(".form-group");

    if (!grupNamaBarang) {

        console.error(
            "Kelompok formulir nama barang " +
            "tidak ditemukan."
        );

        return;

    }


    // Mencegah pembuatan elemen duplikat

    if (
        document.getElementById(
            "jenis-barang-belanja"
        )
    ) {

        return;

    }


    // 03. MEMBUAT KOLOM JENIS BARANG

    const grupJenis =
        document.createElement("div");

    grupJenis.id =
        "grup-jenis-barang-belanja";

    grupJenis.className =
        "form-group integrasi-nusp-grup";


    grupJenis.innerHTML = `

        <div class="integrasi-nusp-header">

            <label for="jenis-barang-belanja">

                Jenis Barang

            </label>

            <span class="integrasi-nusp-label">

                MASTER NUSP

            </span>

        </div>


        <select id="jenis-barang-belanja">

            <option value="">

                Pilih Jenis Barang

            </option>

        </select>


        <div class="integrasi-nusp-informasi">

            <span>

                Kode Kelompok:

                <strong id="kode-kelompok-belanja">

                    —

                </strong>

            </span>


            <span id="status-integrasi-nusp"
                role="status">

                Memuat referensi NUSP...

            </span>

        </div>

    `;


    // Menempatkan jenis barang
    // sebelum kolom nama barang

    grupNamaBarang.insertAdjacentElement(

        "beforebegin",

        grupJenis

    );


    // 04. MENGAMBIL ELEMEN BARU

    const pilihanJenis =
        document.getElementById(
            "jenis-barang-belanja"
        );

    const kodeKelompok =
        document.getElementById(
            "kode-kelompok-belanja"
        );

    const status =
        document.getElementById(
            "status-integrasi-nusp"
        );


    // 05. MEMBACA MASTER JENIS BARANG

    function bacaJenisBarang() {

        const hasil = new Map();

        for (const baris of tabelJenis.rows) {

            if (baris.cells.length !== 4) {

                continue;

            }

            const kode =
                baris.cells[1]
                    .textContent.trim();

            const nama =
                baris.cells[2]
                    .textContent.trim();


            if (
                !kode ||
                !nama ||
                kode === "—"
            ) {

                continue;

            }


            hasil.set(kode, {

                kode: kode,

                nama: nama

            });

        }


        return Array.from(hasil.values())

            .sort((a, b) =>

                a.kode.localeCompare(b.kode)

            );

    }


    // 06. MENAMPILKAN KODE KELOMPOK

    function perbaruiKodeKelompok() {

        kodeKelompok.textContent =

            pilihanJenis.value || "—";

    }


    // 07. MENGISI DROPDOWN JENIS BARANG

    function isiPilihanJenisBarang() {

        const pilihanSebelumnya =
            pilihanJenis.value;

        const daftar =
            bacaJenisBarang();


        pilihanJenis.replaceChildren();


        pilihanJenis.add(

            new Option(

                "Pilih Jenis Barang",

                "",

                true,

                true

            )

        );


        for (const jenis of daftar) {

            pilihanJenis.add(

                new Option(

                    jenis.nama +
                    " (" +
                    jenis.kode +
                    ")",

                    jenis.kode

                )

            );

        }


        // Mempertahankan pilihan sebelumnya
        // apabila masih tersedia

        if (
            daftar.some(
                jenis =>
                    jenis.kode ===
                    pilihanSebelumnya
            )
        ) {

            pilihanJenis.value =
                pilihanSebelumnya;

        }


        pilihanJenis.disabled =
            daftar.length === 0;


        status.textContent =

            daftar.length > 0

                ? daftar.length +
                  " jenis barang tersedia."

                : "Master NUSP belum tersedia.";


        status.dataset.kondisi =

            daftar.length > 0

                ? "berhasil"

                : "peringatan";


        perbaruiKodeKelompok();

    }


    // 08. EVENT PILIHAN JENIS BARANG

    pilihanJenis.addEventListener(

        "change",

        function () {

            perbaruiKodeKelompok();

            console.log(

                "Jenis Barang Belanja:",

                pilihanJenis.value

            );

        }

    );


    // 09. RESET FORMULIR

    namaBarang.form.addEventListener(

        "reset",

        function () {

            setTimeout(function () {

                pilihanJenis.value = "";

                perbaruiKodeKelompok();

            }, 0);

        }

    );


    // 10. MEMANTAU PEMBARUAN MASTER NUSP

    const pemantau =
        new MutationObserver(function () {

            isiPilihanJenisBarang();

        });


    pemantau.observe(tabelJenis, {

        childList: true

    });


    // 11. INISIALISASI INTEGRASI

    isiPilihanJenisBarang();


    console.log(

        "Integrasi Master NUSP " +
        "dengan Laporan Belanja aktif."

    );


})();
