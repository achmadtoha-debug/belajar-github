
// =====================================
// SIMPERSEDIAAN
// NUSP.03B FIX02
// INTEGRASI PENCARIAN MASTER NUSP
// =====================================

(function () {

    "use strict";

    const BATAS_HASIL = 50;

    const formatNomor =
        new Intl.NumberFormat("id-ID");

    const ambil = id =>
        document.getElementById(id);


    // 01. ELEMEN UTAMA

    const halaman = ambil("halaman-belanja");

    const namaBarang =
        halaman?.querySelector("#nama-barang");

    const grupNama =
        namaBarang?.closest(".form-group");

    const master =
        window.SimpMasterNusp;

    const tabelJenis =
        ambil("daftar-jenis-nusp");


    if (
        !halaman ||
        !namaBarang ||
        !namaBarang.form ||
        !grupNama ||
        !master ||
        !tabelJenis
    ) {

        console.error(
            "Integrasi NUSP gagal: " +
            "elemen atau API master belum tersedia."
        );

        return;

    }


    if (ambil("jenis-barang-belanja")) {

        console.warn(
            "Integrasi NUSP sudah tersedia. " +
            "Periksa duplikasi pemanggilan file."
        );

        return;

    }


    // 02. MEMBUAT DROPDOWN JENIS BARANG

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
            </span>

        </div>

    `;

    grupNama.before(grupJenis);


    // 03. MEMBUAT PANEL PENCARIAN

    const panelCari =
        document.createElement("div");

    panelCari.id =
        "panel-pencarian-nusp-belanja";

    panelCari.className =
        "form-group integrasi-nusp-pencarian";

    panelCari.innerHTML = `

        <div class="integrasi-nusp-header">

            <label for="cari-barang-belanja">
                Pencarian Master NUSP
            </label>

            <span class="integrasi-nusp-label">
                REFERENSI BARANG
            </span>

        </div>

        <input type="search"
            id="cari-barang-belanja"
            placeholder="Cari nama barang atau kode NUSP..."
            autocomplete="off"
            disabled>

        <label for="hasil-barang-belanja">
            Pilih Barang
        </label>

        <select id="hasil-barang-belanja"
            disabled>
        </select>

        <p id="informasi-pencarian-nusp"
            role="status">
        </p>

        <div id="rincian-pilihan-nusp" hidden>

            <div>

                <span>Nama Barang Terpilih</span>

                <strong id="preview-nama-nusp">
                    —
                </strong>

            </div>

            <div>

                <span>Kode NUSP</span>

                <strong id="preview-kode-nusp">
                    —
                </strong>

            </div>

            <div>

                <span>Satuan Asli NUSP</span>

                <strong id="preview-satuan-nusp">
                    —
                </strong>

            </div>

            <p id="preview-validasi-nusp"
                role="status">
            </p>

        </div>

    `;

    grupNama.before(panelCari);


    // 04. ELEMEN PENCARIAN

    const jenis =
        ambil("jenis-barang-belanja");

    const kodeKelompok =
        ambil("kode-kelompok-belanja");

    const status =
        ambil("status-integrasi-nusp");

    const cari =
        ambil("cari-barang-belanja");

    const pilihan =
        ambil("hasil-barang-belanja");

    const informasi =
        ambil("informasi-pencarian-nusp");

    const rincian =
        ambil("rincian-pilihan-nusp");

    let daftarAktif = [];

    let barangTerpilih = null;


    // 05. MEMUAT MASTER JENIS BARANG

    function isiJenisBarang() {

        const sebelumnya = jenis.value;

        const daftar = new Map();

        for (const barang of master.daftarBarang()) {

            if (barang.kodeKelompok) {

                daftar.set(

                    barang.kodeKelompok,

                    barang.jenisBarang ||
                    barang.kodeKelompok

                );

            }

        }

        jenis.replaceChildren(

            new Option("Pilih Jenis Barang", "")

        );

        const terurut =
            Array.from(daftar.entries())

                .sort((a, b) =>

                    a[0].localeCompare(b[0])

                );

        for (const [kode, nama] of terurut) {

            jenis.add(

                new Option(

                    nama + " (" + kode + ")",

                    kode

                )

            );

        }

        if (daftar.has(sebelumnya)) {

            jenis.value = sebelumnya;

        }

        jenis.disabled =
            daftar.size === 0;

        status.textContent = daftar.size

            ? daftar.size +
              " jenis barang tersedia."

            : "Master NUSP belum tersedia.";

        status.dataset.kondisi = daftar.size

            ? "berhasil"

            : "peringatan";

    }


    // 06. MEMBERSIHKAN PILIHAN

    function bersihkanPilihan(hapusNama = false) {

        if (
            hapusNama &&
            barangTerpilih &&
            namaBarang.value ===
                barangTerpilih.namaBarang
        ) {

            namaBarang.value = "";

        }

        barangTerpilih = null;

        pilihan.value = "";

        rincian.hidden = true;

    }


    // 07. MEMUAT BARANG MENURUT JENIS

    function muatBarang() {

        kodeKelompok.textContent =
            jenis.value || "—";

        cari.value = "";

        daftarAktif = jenis.value

            ? master.barangMenurutJenis(
                jenis.value
              )

            : [];

        daftarAktif.sort((a, b) =>

            String(a.namaBarang || "")
                .localeCompare(
                    String(b.namaBarang || ""),
                    "id"
                ) ||

            String(a.kodeNusp || "")
                .localeCompare(
                    String(b.kodeNusp || "")
                )

        );

        cari.disabled =
            !jenis.value ||
            daftarAktif.length === 0;

        tampilkanHasil();

    }


    // 08. PENCARIAN BARANG

    function tampilkanHasil() {

        pilihan.replaceChildren(

            new Option(

                "Pilih barang dari hasil pencarian",

                ""

            )

        );

        if (!jenis.value) {

            pilihan.disabled = true;

            informasi.textContent =
                "Pilih jenis barang terlebih dahulu.";

            return;

        }

        const kataKunci = cari.value

            .trim()

            .toLowerCase()

            .split(/\s+/)

            .filter(Boolean);


        const hasil =
            daftarAktif.filter(barang => {

                const teks = [

                    barang.kodeNusp,

                    barang.namaBarang,

                    barang.nama,

                    barang.satuan

                ].join(" ").toLowerCase();

                return kataKunci.every(

                    kata => teks.includes(kata)

                );

            });


        for (const barang of
            hasil.slice(0, BATAS_HASIL)) {

            pilihan.add(

                new Option(

                    barang.namaBarang +

                    " | " +

                    barang.kodeNusp +

                    " | " +

                    (barang.satuan || "Tanpa satuan"),

                    barang.kodeNusp

                )

            );

        }

        pilihan.disabled =
            hasil.length === 0;

        informasi.textContent =

            formatNomor.format(hasil.length) +

            " barang ditemukan dari " +

            formatNomor.format(daftarAktif.length) +

            " barang dalam jenis ini.";


        if (hasil.length > BATAS_HASIL) {

            informasi.textContent +=

                " Menampilkan 50 hasil pertama. " +

                "Persempit kata kunci pencarian.";

        }

    }


    // 09. MENAMPILKAN BARANG TERPILIH

    function pilihBarang() {

        const barang =
            daftarAktif.find(

                data => data.kodeNusp ===

                    pilihan.value

            );

        if (!barang) {

            bersihkanPilihan(true);

            return;

        }

        barangTerpilih = barang;

        namaBarang.value =
            barang.namaBarang;


        ambil("preview-nama-nusp")
            .textContent =
                barang.namaBarang;


        ambil("preview-kode-nusp")
            .textContent =
                barang.kodeNusp;


        ambil("preview-satuan-nusp")
            .textContent =
                barang.satuan ||
                "Belum tersedia";


        const validasi =
            ambil("preview-validasi-nusp");

        const perluVerifikasi =

            barang.perluVerifikasi ||

            !barang.satuan ||

            !barang.namaBarang ||

            !barang.jenisBarang ||

            !barang.nama;


        validasi.textContent =
            perluVerifikasi

                ? "Referensi barang memerlukan verifikasi."

                : "Referensi barang berhasil dipilih.";


        validasi.dataset.kondisi =
            perluVerifikasi

                ? "peringatan"

                : "berhasil";


        rincian.hidden = false;


        console.log(

            "Barang NUSP dipilih:",

            barang.kodeNusp,

            barang.namaBarang

        );

    }


    // 10. EVENT JENIS BARANG

    jenis.addEventListener(
        "change",
        function () {

            bersihkanPilihan(true);

            muatBarang();

        }
    );


    // 11. EVENT PENCARIAN

    cari.addEventListener(
        "input",
        function () {

            bersihkanPilihan(true);

            tampilkanHasil();

        }
    );


    cari.addEventListener(
        "keydown",
        function (event) {

            if (event.key === "Enter") {

                event.preventDefault();

                if (!pilihan.disabled) {

                    pilihan.focus();

                }

            }

        }
    );


    // 12. EVENT PEMILIHAN BARANG

    pilihan.addEventListener(
        "change",
        pilihBarang
    );


    // 13. KOMPATIBILITAS INPUT MANUAL

    namaBarang.addEventListener(
        "input",
        function () {

            if (

                barangTerpilih &&

                namaBarang.value !==
                    barangTerpilih.namaBarang

            ) {

                bersihkanPilihan(false);

                informasi.textContent =
                    "Nama barang diisi secara manual.";

            }

        }
    );


    // 14. RESET FORMULIR

    namaBarang.form.addEventListener(
        "reset",
        function () {

            setTimeout(function () {

                bersihkanPilihan(false);

                jenis.value = "";

                muatBarang();

            }, 0);

        }
    );


    // 15. KOMPATIBILITAS EDIT TRANSAKSI LAMA

    halaman.addEventListener(
        "click",
        function (event) {

            const tombolEdit =
                event.target.closest(
                    ".tombol-edit"
                );

            if (!tombolEdit) return;

            bersihkanPilihan(false);

            jenis.value = "";

            muatBarang();

        }
    );


    // 16. MEMANTAU PEMBARUAN MASTER

    const pemantau =
        new MutationObserver(function () {

            bersihkanPilihan(true);

            isiJenisBarang();

            muatBarang();

        });

    pemantau.observe(tabelJenis, {

        childList: true

    });


    // 17. INISIALISASI

    isiJenisBarang();

    muatBarang();

    console.log(

        "NUSP.03B FIX02 AKTIF:",

        master.jumlahBarang()

    );

})();
