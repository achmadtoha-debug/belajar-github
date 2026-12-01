
// =====================================
// UI.10C - PERSONALISASI APLIKASI
// SIMPERSEDIAAN
// =====================================

(function () {

    "use strict";

    // 01. Kunci penyimpanan pengaturan

    const KUNCI_PENGATURAN =
        "belajar-github:simpersediaan:pengaturan-tampilan";

    const KUNCI_TEMA =
        "belajar-github:simpersediaan:tema";


    // 02. Pengaturan bawaan

    const pengaturanDefault = {

        ukuran: "normal",

        kerapatan: "standar",

        jumlahData: "10",

        animasi: "aktif"

    };


    // 03. Pilihan yang diperbolehkan

    const pilihanValid = {

        ukuran: ["kecil", "normal", "besar"],

        kerapatan: ["ringkas", "standar", "longgar"],

        jumlahData: ["10", "25", "50", "100"],

        animasi: ["aktif", "nonaktif"]

    };


    let pengaturan = {
        ...pengaturanDefault
    };


    // 04. Membaca pengaturan tersimpan

    try {

        const data = JSON.parse(
            localStorage.getItem(KUNCI_PENGATURAN)
            || "{}"
        );

        for (const kunci of Object.keys(pilihanValid)) {

            if (pilihanValid[kunci].includes(data?.[kunci])) {

                pengaturan[kunci] = data[kunci];

            }

        }

    } catch (error) {

        console.warn(
            "Pengaturan tampilan tidak dapat dibaca.",
            error
        );

    }


    // 05. Menjalankan setelah HTML tersedia

    function mulaiPengaturan() {

        const temaHeader =
            document.getElementById("pilihan-tema-aplikasi");

        const temaPengaturan =
            document.getElementById("pengaturan-tema");

        const ukuran =
            document.getElementById("pengaturan-ukuran");

        const kerapatan =
            document.getElementById("pengaturan-kerapatan");

        const jumlahData =
            document.getElementById("pengaturan-jumlah-data");

        const animasi =
            document.getElementById("pengaturan-animasi");

        const pagination =
            document.getElementById("jumlah-data-halaman");

        const tombolReset =
            document.getElementById("reset-pengaturan-tampilan");

        const status =
            document.getElementById("status-pengaturan");


        // Memastikan elemen lengkap

        if (!temaHeader || !temaPengaturan ||
            !ukuran || !kerapatan || !jumlahData ||
            !animasi || !pagination || !tombolReset || !status) {

            console.warn(
                "Elemen pengaturan tampilan belum lengkap."
            );

            return;

        }


        // 06. Menampilkan status penyimpanan

        function tampilkanStatus(pesan, berhasil) {

            status.textContent = pesan;

            status.dataset.status =
                berhasil ? "berhasil" : "gagal";

        }


        // 07. Menyimpan preferensi

        function simpanPengaturan() {

            try {

                localStorage.setItem(
                    KUNCI_PENGATURAN,
                    JSON.stringify(pengaturan)
                );

                tampilkanStatus(
                    "Pengaturan tampilan tersimpan otomatis.",
                    true
                );

                return true;

            } catch (error) {

                tampilkanStatus(
                    "Pengaturan diterapkan, tetapi gagal disimpan.",
                    false
                );

                return false;

            }

        }


        // 08. Menerapkan pengaturan

        function terapkanPengaturan() {

            const root = document.documentElement;

            root.dataset.ukuran =
                pengaturan.ukuran;

            root.dataset.kerapatan =
                pengaturan.kerapatan;

            root.dataset.animasi =
                pengaturan.animasi;


            // Menyesuaikan dropdown pengaturan

            ukuran.value = pengaturan.ukuran;

            kerapatan.value = pengaturan.kerapatan;

            jumlahData.value = pengaturan.jumlahData;

            animasi.value = pengaturan.animasi;

            temaPengaturan.value = temaHeader.value;


            // Menghubungkan dengan pagination lama

            if (pagination.value !== pengaturan.jumlahData) {

                pagination.value = pengaturan.jumlahData;

                pagination.dispatchEvent(
                    new Event("change", {
                        bubbles: true
                    })
                );

            }

        }


        // 09. Menyimpan perubahan dropdown

        function ubahPengaturan(kunci, nilai) {

            if (!pilihanValid[kunci].includes(nilai)) {

                return;

            }

            pengaturan[kunci] = nilai;

            terapkanPengaturan();

            simpanPengaturan();

        }


        ukuran.addEventListener("change", function () {

            ubahPengaturan("ukuran", ukuran.value);

        });


        kerapatan.addEventListener("change", function () {

            ubahPengaturan("kerapatan", kerapatan.value);

        });


        jumlahData.addEventListener("change", function () {

            ubahPengaturan("jumlahData", jumlahData.value);

        });


        animasi.addEventListener("change", function () {

            ubahPengaturan("animasi", animasi.value);

        });


        // 10. Sinkronisasi pagination

        pagination.addEventListener("change", function () {

            if (pilihanValid.jumlahData.includes(pagination.value)) {

                pengaturan.jumlahData = pagination.value;

                jumlahData.value = pagination.value;

                simpanPengaturan();

            }

        });


        // 11. Sinkronisasi tema dengan theme.js

        temaPengaturan.addEventListener("change", function () {

            temaHeader.value = temaPengaturan.value;

            temaHeader.dispatchEvent(
                new Event("change", {
                    bubbles: true
                })
            );

        });


        temaHeader.addEventListener("change", function () {

            temaPengaturan.value = temaHeader.value;

            try {

                const tersimpan =
                    localStorage.getItem(KUNCI_TEMA);

                tampilkanStatus(
                    tersimpan === temaHeader.value
                        ? "Pilihan tema berhasil disimpan."
                        : "Tema belum berhasil disimpan.",
                    tersimpan === temaHeader.value
                );

            } catch (error) {

                tampilkanStatus(
                    "Penyimpanan tema tidak dapat diperiksa.",
                    false
                );

            }

        });


        // 12. Reset pengaturan tampilan

        tombolReset.addEventListener("click", function () {

            pengaturan = {
                ...pengaturanDefault
            };

            terapkanPengaturan();

            const preferensiTersimpan =
                simpanPengaturan();


            // Mengembalikan tema gelap

            temaHeader.value = "dark";

            temaHeader.dispatchEvent(
                new Event("change", {
                    bubbles: true
                })
            );

            temaPengaturan.value = "dark";


            // Memastikan reset berhasil disimpan

            let temaTersimpan = false;

            try {

                temaTersimpan =
                    localStorage.getItem(KUNCI_TEMA) === "dark";

            } catch (error) {

                console.warn(error);

            }

            const berhasil =
                preferensiTersimpan && temaTersimpan;

            tampilkanStatus(

                berhasil

                    ? "Pengaturan tampilan kembali ke bawaan."

                    : "Tampilan direset, tetapi preferensi belum seluruhnya tersimpan.",

                berhasil

            );

        });


        // 13. Menjalankan pengaturan awal

        terapkanPengaturan();

        console.log(
            "Personalisasi SIMPERSEDIAAN berhasil diaktifkan."
        );

    }


    // 14. Inisialisasi

    if (document.readyState === "loading") {

        document.addEventListener(
            "DOMContentLoaded",
            mulaiPengaturan,
            { once: true }
        );

    } else {

        mulaiPengaturan();

    }

})();
