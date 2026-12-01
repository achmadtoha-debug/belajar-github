
// =====================================
// SIMPERSEDIAAN
// UI.10B - THEME CONTROLLER
// =====================================

(function () {

    "use strict";


    // 01. Kunci penyimpanan tema

    const KUNCI_TEMA =
        "belajar-github:simpersediaan:tema";


    // 02. Pilihan tema yang tersedia

    const pilihanTema = [
        "dark",
        "light",
        "system"
    ];


    // 03. Membaca pengaturan perangkat

    const temaSistem = window.matchMedia(
        "(prefers-color-scheme: dark)"
    );


    // 04. Tema bawaan aplikasi

    let temaAktif = "dark";


    // 05. Membaca pengaturan tersimpan

    try {

        const temaTersimpan =
            localStorage.getItem(KUNCI_TEMA);

        if (pilihanTema.includes(temaTersimpan)) {

            temaAktif = temaTersimpan;

        }

    } catch (error) {

        console.warn(
            "Pengaturan tema tidak dapat dibaca.",
            error
        );

    }


    // 06. Menentukan tema yang digunakan

    function terapkanTema() {

        let temaTampilan = temaAktif;

        if (temaAktif === "system") {

            temaTampilan = temaSistem.matches

                ? "dark"

                : "light";

        }


        // Mengubah atribut HTML

        document.documentElement.dataset.theme =
            temaTampilan;


        // Menyesuaikan dropdown pilihan tema

        const dropdown = document.getElementById(
            "pilihan-tema-aplikasi"
        );

        if (dropdown) {

            dropdown.value = temaAktif;

        }

    }


    // 07. Menyimpan pilihan tema

    function simpanTema(temaBaru) {

        if (!pilihanTema.includes(temaBaru)) {

            return;

        }

        temaAktif = temaBaru;

        terapkanTema();

        try {

            localStorage.setItem(
                KUNCI_TEMA,
                temaAktif
            );

        } catch (error) {

            console.warn(
                "Pilihan tema tidak dapat disimpan.",
                error
            );

        }

    }


    // 08. Mengikuti perubahan tema perangkat

    function perubahanTemaSistem() {

        if (temaAktif === "system") {

            terapkanTema();

        }

    }


    if (typeof temaSistem.addEventListener
        === "function") {

        temaSistem.addEventListener(
            "change",
            perubahanTemaSistem
        );

    } else if (typeof temaSistem.addListener
        === "function") {

        temaSistem.addListener(
            perubahanTemaSistem
        );

    }


    // 09. Menerapkan tema sejak awal

    terapkanTema();


    // 10. Menghubungkan dropdown tema

    document.addEventListener(
        "DOMContentLoaded",

        function () {

            const dropdown =
                document.getElementById(
                    "pilihan-tema-aplikasi"
                );

            if (dropdown) {

                dropdown.addEventListener(
                    "change",

                    function () {

                        simpanTema(dropdown.value);

                    }
                );

            }

            terapkanTema();

            console.log(
                "Pengaturan tema SIMPERSEDIAAN aktif."
            );

        }
    );

})();
