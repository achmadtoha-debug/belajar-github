
// =====================================
// SIMPERSEDIAAN
// NUSP.03C
// KODE NUSP DAN SATUAN OTOMATIS
// =====================================

(function () {

    "use strict";

    const KUNCI_NORMALISASI =
        "belajar-github:simpersediaan:normalisasi-satuan:v1";

    const ambil = id =>
        document.getElementById(id);


    // 01. MENGAMBIL ELEMEN FORMULIR

    const halaman =
        ambil("halaman-belanja");

    const master =
        window.SimpMasterNusp;

    const jenis =
        ambil("jenis-barang-belanja");

    const pencarian =
        ambil("cari-barang-belanja");

    const pilihan =
        ambil("hasil-barang-belanja");

    const nama =
        ambil("nama-barang");

    const satuan =
        ambil("satuan");

    const rincian =
        ambil("rincian-pilihan-nusp");

    const grupNama =
        nama?.closest(".form-group");


    // 02. VALIDASI ELEMEN

    if (
        !halaman ||
        !master ||
        !jenis ||
        !pencarian ||
        !pilihan ||
        !nama ||
        !nama.form ||
        !satuan ||
        !rincian ||
        !grupNama
    ) {

        console.error(
            "NUSP.03C gagal: " +
            "elemen integrasi belum lengkap."
        );

        return;

    }


    if (ambil("kode-nusp-belanja")) {

        return;

    }


    // 03. MEMBUAT KOLOM KODE NUSP

    const grupKode =
        document.createElement("div");

    grupKode.className =
        "form-group";

    grupKode.id =
        "grup-kode-nusp-belanja";


    grupKode.innerHTML = `

        <label for="kode-nusp-belanja">

            Kode NUSP (Otomatis)

        </label>

        <input type="text"
            id="kode-nusp-belanja"
            placeholder="Terisi otomatis dari Master NUSP"
            autocomplete="off"
            readonly>

        <small id="status-kode-nusp-belanja">

            Belum ada referensi barang dipilih.

        </small>

    `;


    grupNama.after(grupKode);


    const kode =
        ambil("kode-nusp-belanja");

    const statusKode =
        ambil("status-kode-nusp-belanja");


    // 04. MEMBUAT INFORMASI SATUAN

    const statusSatuan =
        document.createElement("small");

    statusSatuan.id =
        "status-satuan-otomatis";

    statusSatuan.setAttribute(
        "role",
        "status"
    );

    satuan.after(statusSatuan);


    kode.style.fontVariantNumeric =
        "tabular-nums";

    kode.style.color =
        "var(--primary, #35d57c)";

    statusKode.style.fontSize =
        "11px";

    statusSatuan.style.fontSize =
        "11px";

    statusKode.style.lineHeight =
        "1.7";

    statusSatuan.style.lineHeight =
        "1.7";


    let barangAktif = null;

    let satuanOtomatis = "";


    // 05. MEMBACA NORMALISASI SATUAN

    function bacaNormalisasi() {

        try {

            const data =
                localStorage.getItem(
                    KUNCI_NORMALISASI
                );

            if (!data) {

                return {
                    pemetaan: {},
                    valid: true
                };

            }

            const hasil =
                JSON.parse(data);

            if (
                hasil.versi !== 1 ||
                !hasil.pemetaan ||
                typeof hasil.pemetaan !== "object" ||
                Array.isArray(hasil.pemetaan)
            ) {

                throw new Error(
                    "Format normalisasi tidak valid."
                );

            }

            return {

                pemetaan: hasil.pemetaan,

                valid: true

            };

        } catch (error) {

            console.warn(
                "Normalisasi satuan gagal dibaca.",
                error
            );

            return {

                pemetaan: {},

                valid: false

            };

        }

    }


    // 06. MENENTUKAN SATUAN STANDAR

    function tentukanSatuan(
        satuanAsli,
        normalisasi
    ) {

        const asli =
            String(satuanAsli || "").trim();

        if (!asli) return "";


        const pemetaan =
            normalisasi.pemetaan;


        if (
            Object.prototype.hasOwnProperty.call(
                pemetaan,
                asli
            ) &&
            typeof pemetaan[asli] === "string" &&
            pemetaan[asli].trim()
        ) {

            return pemetaan[asli].trim();

        }

        return asli;

    }


    // 07. MENAMBAHKAN PILIHAN SATUAN

    function pastikanPilihanSatuan(nilai) {

        if (!nilai) return;

        const tersedia =
            Array.from(satuan.options)
                .some(option =>

                    option.value === nilai

                );


        if (!tersedia) {

            satuan.add(

                new Option(
                    nilai,
                    nilai
                )

            );

        }

    }


    // 08. MEMUAT REFERENSI SATUAN

    function isiReferensiSatuan() {

        const normalisasi =
            bacaNormalisasi();

        const daftar =
            new Set();

        for (const barang of
            master.daftarBarang()) {

            const asli =
                String(
                    barang.satuan || ""
                ).trim();

            if (!asli) continue;

            daftar.add(asli);

            const standar =
                tentukanSatuan(
                    asli,
                    normalisasi
                );

            if (standar) {

                daftar.add(standar);

            }

        }


        const terurut =
            Array.from(daftar)
                .sort((a, b) =>

                    a.localeCompare(b, "id")

                );


        for (const nilai of terurut) {

            pastikanPilihanSatuan(nilai);

        }

    }


    // 09. MENAMPILKAN STATUS

    function tampilkanStatus(
        elemen,
        pesan,
        kondisi
    ) {

        elemen.textContent = pesan;

        if (kondisi === "berhasil") {

            elemen.style.color =
                "var(--primary, #35d57c)";

        } else if (
            kondisi === "peringatan"
        ) {

            elemen.style.color =
                document.documentElement
                    .dataset.theme === "light"

                    ? "#854d0e"

                    : "#eab308";

        } else {

            elemen.style.color =
                "var(--text-secondary, #9aadb8)";

        }

    }


    // 10. MEMBERSIHKAN REFERENSI

    function bersihkanReferensi(
        hapusSatuan = true
    ) {

        if (barangAktif && hapusSatuan) {

            satuan.value = "";

        }

        barangAktif = null;

        satuanOtomatis = "";

        kode.value = "";


        tampilkanStatus(

            statusKode,

            "Belum ada referensi barang dipilih.",

            "normal"

        );


        tampilkanStatus(

            statusSatuan,

            "Satuan mengikuti Master NUSP " +
            "setelah barang dipilih.",

            "normal"

        );

    }


    // 11. MENGISI KODE DAN SATUAN

    function isiOtomatis() {

        const barang =
            master.cariKode(
                pilihan.value
            );


        if (
            !barang ||
            barang.kodeKelompok !== jenis.value ||
            barang.namaBarang !== nama.value
        ) {

            bersihkanReferensi();

            return;

        }


        barangAktif = barang;

        kode.value = barang.kodeNusp;


        tampilkanStatus(

            statusKode,

            "Kode NUSP terisi dari referensi master.",

            "berhasil"

        );


        const satuanAsli =
            String(
                barang.satuan || ""
            ).trim();


        const normalisasi =
            bacaNormalisasi();


        satuanOtomatis =
            tentukanSatuan(
                satuanAsli,
                normalisasi
            );


        // BARANG TANPA SATUAN

        if (!satuanOtomatis) {

            satuan.value = "";

            tampilkanStatus(

                statusSatuan,

                "Satuan Master NUSP belum tersedia. " +
                "Periksa dokumen sumber sebelum memilih satuan.",

                "peringatan"

            );

            return;

        }


        // MENYESUAIKAN DROPDOWN

        pastikanPilihanSatuan(
            satuanOtomatis
        );

        satuan.value =
            satuanOtomatis;


        // INFORMASI HASIL NORMALISASI

        if (!normalisasi.valid) {

            tampilkanStatus(

                statusSatuan,

                "Normalisasi tidak dapat dibaca. " +
                "Menggunakan satuan asli: " +
                satuanAsli,

                "peringatan"

            );

        } else if (
            satuanAsli !== satuanOtomatis
        ) {

            tampilkanStatus(

                statusSatuan,

                "Normalisasi satuan: " +
                satuanAsli +
                " menjadi " +
                satuanOtomatis,

                "berhasil"

            );

        } else {

            tampilkanStatus(

                statusSatuan,

                "Satuan otomatis dari Master NUSP: " +
                satuanAsli,

                "berhasil"

            );

        }


        console.log(

            "NUSP.03C Barang dipilih:",

            {

                kodeNusp: kode.value,

                namaBarang: nama.value,

                satuanAsli: satuanAsli,

                satuanOtomatis: satuan.value

            }

        );

    }


    // 12. EVENT PEMILIHAN BARANG

    pilihan.addEventListener(

        "change",

        isiOtomatis

    );


    // 13. PERGANTIAN JENIS DAN PENCARIAN

    jenis.addEventListener(

        "change",

        function () {

            bersihkanReferensi();

        }

    );


    pencarian.addEventListener(

        "input",

        function () {

            bersihkanReferensi();

        }

    );


    // 14. PERUBAHAN NAMA MANUAL

    nama.addEventListener(

        "input",

        function () {

            if (
                barangAktif &&
                nama.value !==
                    barangAktif.namaBarang
            ) {

                bersihkanReferensi();

            }

        }

    );


    // 15. PERUBAHAN SATUAN MANUAL

    satuan.addEventListener(

        "change",

        function () {

            if (!barangAktif) return;


            if (
                satuan.value !== satuanOtomatis
            ) {

                tampilkanStatus(

                    statusSatuan,

                    "Satuan diubah secara manual. " +
                    "Pastikan sesuai dokumen penerimaan.",

                    "peringatan"

                );

            } else {

                tampilkanStatus(

                    statusSatuan,

                    "Satuan sesuai referensi NUSP: " +
                    satuanOtomatis,

                    "berhasil"

                );

            }

        }

    );


    // 16. RESET FORMULIR

    nama.form.addEventListener(

        "reset",

        function () {

            bersihkanReferensi(false);

        }

    );


    // 17. KOMPATIBILITAS EDIT TRANSAKSI

    halaman.addEventListener(

        "click",

        function (event) {

            const tombolEdit =
                event.target.closest(
                    ".tombol-edit"
                );

            if (!tombolEdit) return;


            // Pertahankan satuan transaksi lama

            bersihkanReferensi(false);

        },

        true

    );


    // 18. MEMANTAU REFERENSI YANG DIBATALKAN

    const pemantauPilihan =
        new MutationObserver(function () {

            if (

                barangAktif &&

                (
                    rincian.hidden ||
                    pilihan.value !== barangAktif.kodeNusp
                )

            ) {

                bersihkanReferensi();

            }

        });


    pemantauPilihan.observe(

        rincian,

        {

            attributes: true,

            attributeFilter: ["hidden"]

        }

    );


    // 19. PEMBARUAN MASTER NUSP

    const tabelJenis =
        ambil("daftar-jenis-nusp");

    const tabelNormalisasi =
        ambil("daftar-normalisasi-satuan");

    const pemantauMaster =
        new MutationObserver(function () {

            isiReferensiSatuan();

        });


    if (tabelJenis) {

        pemantauMaster.observe(

            tabelJenis,

            { childList: true }

        );

    }


    if (tabelNormalisasi) {

        pemantauMaster.observe(

            tabelNormalisasi,

            { childList: true }

        );

    }


    // 20. INISIALISASI NUSP.03C

    isiReferensiSatuan();

    bersihkanReferensi(false);


    console.log(

        "NUSP.03C KODE DAN SATUAN OTOMATIS AKTIF."

    );


})();
