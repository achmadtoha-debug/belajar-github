
// =====================================
// SIMPERSEDIAAN
// NUSP.02B - NORMALISASI MASTER SATUAN
// =====================================

(function () {

    "use strict";

    const KUNCI_SATUAN =
        "belajar-github:simpersediaan:normalisasi-satuan:v1";

    const FORMAT_NOMOR =
        new Intl.NumberFormat("id-ID");

    let pengaturan = new Map();

    let penyimpananValid = true;


    // 01. MENGAMBIL REFERENSI SATUAN

    const tabelSumber =
        document.getElementById("daftar-satuan-nusp");

    const panelReferensi =
        document.getElementById("panel-referensi-nusp");

    if (!tabelSumber || !panelReferensi) {

        console.error(
            "Referensi Master Satuan tidak ditemukan."
        );

        return;

    }


    // 02. MEMUAT PENGATURAN TERSIMPAN

    try {

        const data =
            localStorage.getItem(KUNCI_SATUAN);

        if (data) {

            const hasil = JSON.parse(data);

            if (
                hasil.versi !== 1 ||
                !hasil.pemetaan ||
                typeof hasil.pemetaan !== "object" ||
                Array.isArray(hasil.pemetaan)
            ) {

                throw new Error(
                    "Format penyimpanan satuan tidak valid."
                );

            }

            for (const [asli, standar] of
                Object.entries(hasil.pemetaan)) {

                if (
                    !asli.trim() ||
                    typeof standar !== "string" ||
                    !standar.trim()
                ) {

                    throw new Error(
                        "Pemetaan satuan tidak valid."
                    );

                }

                pengaturan.set(asli, standar);

            }

        }

    } catch (error) {

        penyimpananValid = false;

        console.error(
            "Pengaturan satuan gagal dimuat.",
            error
        );

    }


    // 03. SARAN NORMALISASI

    function saranSatuan(asli) {

        const daftarSaran = new Map([

            ["ltr", "Liter"],

            ["liter", "Liter"],

            ["buku", "Buku"],

            ["m3", "m³"],

            ["m³", "m³"]

        ]);

        return daftarSaran.get(
            asli.trim().toLowerCase()
        ) || asli;

    }


    // 04. MEMBUAT PANEL NORMALISASI

    const panel =
        document.createElement("details");

    panel.id = "panel-normalisasi-satuan";

    panel.className =
        "nusp-panel nusp-referensi";

    panel.innerHTML = `

        <summary>

            <div>

                <h3>Normalisasi Master Satuan</h3>

                <p>
                    Pengelolaan standar penulisan
                    satuan barang persediaan.
                </p>

            </div>

            <span class="nusp-referensi-panah"
                aria-hidden="true">

                &#9662;

            </span>

        </summary>


        <div class="satuan-normalisasi-grid">

            <div class="satuan-normalisasi-kartu">

                <span>SATUAN ASLI</span>

                <strong id="normalisasi-total-asli">
                    0
                </strong>

            </div>


            <div class="satuan-normalisasi-kartu">

                <span>SATUAN STANDAR</span>

                <strong id="normalisasi-total-standar">
                    0
                </strong>

            </div>


            <div class="satuan-normalisasi-kartu">

                <span>PENYESUAIAN</span>

                <strong id="normalisasi-total-perubahan">
                    0
                </strong>

            </div>

        </div>


        <p class="satuan-normalisasi-catatan">

            Satuan asli tidak akan diubah.
            Penyesuaian hanya untuk menyeragamkan
            penulisan, bukan mengonversi jumlah barang.

        </p>


        <div class="satuan-normalisasi-tombol">

            <button type="button"
                id="terapkan-saran-satuan">

                Terapkan Saran

            </button>


            <button type="button"
                id="batal-normalisasi-satuan">

                Batalkan Perubahan

            </button>

        </div>


        <div class="nusp-tabel-scroll">

            <table class="nusp-referensi-tabel">

                <thead>

                    <tr>

                        <th>No.</th>

                        <th>Satuan Asli</th>

                        <th>Satuan Standar</th>

                        <th>Jumlah Barang</th>

                    </tr>

                </thead>


                <tbody id="daftar-normalisasi-satuan">
                </tbody>

            </table>

        </div>


        <div class="satuan-normalisasi-footer">

            <p id="status-normalisasi-satuan"
                role="status">

                Belum ada perubahan.

            </p>


            <button type="button"
                id="simpan-normalisasi-satuan">

                Simpan Normalisasi

            </button>

        </div>

    `;


    panelReferensi.appendChild(panel);


    // 05. MENGAMBIL ELEMEN PANEL

    const tabel =
        document.getElementById(
            "daftar-normalisasi-satuan"
        );

    const status =
        document.getElementById(
            "status-normalisasi-satuan"
        );

    const tombolSaran =
        document.getElementById(
            "terapkan-saran-satuan"
        );

    const tombolBatal =
        document.getElementById(
            "batal-normalisasi-satuan"
        );

    const tombolSimpan =
        document.getElementById(
            "simpan-normalisasi-satuan"
        );


    // 06. MEMBACA DAFTAR SATUAN ASLI

    function bacaSatuanAsli() {

        const hasil = [];

        for (const baris of tabelSumber.rows) {

            if (baris.cells.length !== 3) {

                continue;

            }

            // Satuan kosong tidak dinormalisasi

            if (
                baris.classList.contains(
                    "nusp-perlu-verifikasi"
                )
            ) {

                continue;

            }

            const nama =
                baris.cells[1].textContent.trim();

            const jumlah =
                baris.cells[2].textContent.trim();

            if (!nama) continue;

            hasil.push({

                nama: nama,

                jumlah: jumlah

            });

        }

        return hasil;

    }


    // 07. MENGHITUNG STATISTIK NORMALISASI

    function perbaruiStatistikSatuan() {

        const daftarInput =
            Array.from(
                tabel.querySelectorAll(
                    "input[data-satuan-asli]"
                )
            );

        const satuanStandar = new Set();

        let perubahan = 0;

        let valid = true;


        for (const input of daftarInput) {

            const asli =
                input.dataset.satuanAsli;

            const standar =
                input.value.trim();

            if (!standar) {

                valid = false;

            } else {

                satuanStandar.add(standar);

            }


            if (standar !== asli) {

                perubahan++;

                input.classList.add(
                    "satuan-diselaraskan"
                );

            } else {

                input.classList.remove(
                    "satuan-diselaraskan"
                );

            }

        }


        document.getElementById(
            "normalisasi-total-asli"
        ).textContent =
            FORMAT_NOMOR.format(
                daftarInput.length
            );


        document.getElementById(
            "normalisasi-total-standar"
        ).textContent =
            FORMAT_NOMOR.format(
                satuanStandar.size
            );


        document.getElementById(
            "normalisasi-total-perubahan"
        ).textContent =
            FORMAT_NOMOR.format(perubahan);


        tombolSimpan.disabled =
            !penyimpananValid ||
            !valid ||
            daftarInput.length === 0;


        tombolSaran.disabled =
            !penyimpananValid ||
            daftarInput.length === 0;


        tombolBatal.disabled =
            daftarInput.length === 0;

    }


    // 08. MENAMPILKAN TABEL NORMALISASI

    function tampilkanNormalisasi() {

        const daftar =
            bacaSatuanAsli();

        const fragment =
            document.createDocumentFragment();


        daftar.forEach((data, index) => {

            const tr =
                document.createElement("tr");

            tr.insertCell().textContent =
                index + 1;

            tr.insertCell().textContent =
                data.nama;


            // Membuat input satuan standar

            const kolomStandar =
                tr.insertCell();

            const input =
                document.createElement("input");

            input.type = "text";

            input.required = true;

            input.className =
                "input-standar-satuan";

            input.dataset.satuanAsli =
                data.nama;

            input.value =
                pengaturan.get(data.nama) ||
                data.nama;

            input.disabled =
                !penyimpananValid;

            input.setAttribute(

                "aria-label",

                "Satuan standar untuk " +
                data.nama

            );

            kolomStandar.appendChild(input);


            tr.insertCell().textContent =
                data.jumlah;

            fragment.appendChild(tr);

        });


        if (daftar.length === 0) {

            const tr =
                document.createElement("tr");

            const td =
                tr.insertCell();

            td.colSpan = 4;

            td.textContent =
                "Belum tersedia Master Satuan.";

            fragment.appendChild(tr);

        }


        tabel.replaceChildren(fragment);

        perbaruiStatistikSatuan();

    }


    // 09. MENERAPKAN SARAN

    tombolSaran.addEventListener(
        "click",
        function () {

            for (const input of
                tabel.querySelectorAll(
                    "input[data-satuan-asli]"
                )) {

                const asli =
                    input.dataset.satuanAsli;

                // Tidak menimpa koreksi manual

                if (input.value.trim() === asli) {

                    input.value =
                        saranSatuan(asli);

                }

            }

            perbaruiStatistikSatuan();

            status.textContent =
                "Saran diterapkan. " +
                "Periksa kembali sebelum menyimpan.";

        }
    );


    // 10. PERUBAHAN MANUAL

    tabel.addEventListener(
        "input",
        function () {

            perbaruiStatistikSatuan();

            status.textContent =
                "Terdapat perubahan yang belum disimpan.";

        }
    );


    // 11. MEMBATALKAN PERUBAHAN

    tombolBatal.addEventListener(
        "click",
        function () {

            tampilkanNormalisasi();

            status.textContent =
                "Dikembalikan ke pengaturan tersimpan.";

        }
    );


    // 12. MENYIMPAN NORMALISASI

    tombolSimpan.addEventListener(
        "click",
        function () {

            if (!penyimpananValid) return;

            const pemetaanBaru =
                new Map(pengaturan);

            for (const input of
                tabel.querySelectorAll(
                    "input[data-satuan-asli]"
                )) {

                const asli =
                    input.dataset.satuanAsli;

                const standar =
                    input.value.trim();

                if (!standar) {

                    status.textContent =
                        "Satuan standar tidak boleh kosong.";

                    input.focus();

                    return;

                }


                if (asli === standar) {

                    pemetaanBaru.delete(asli);

                } else {

                    pemetaanBaru.set(
                        asli,
                        standar
                    );

                }

            }


            try {

                localStorage.setItem(

                    KUNCI_SATUAN,

                    JSON.stringify({

                        versi: 1,

                        pemetaan:
                            Object.fromEntries(
                                pemetaanBaru
                            )

                    })

                );


                pengaturan = pemetaanBaru;

                tampilkanNormalisasi();

                status.textContent =
                    "Normalisasi berhasil disimpan.";

                console.log(
                    "Normalisasi Master Satuan tersimpan."
                );

            } catch (error) {

                status.textContent =
                    "Penyimpanan gagal. " +
                    "Pengaturan lama tetap dipertahankan.";

                console.error(error);

            }

        }
    );


    // 13. MEMANTAU PEMBARUAN MASTER NUSP

    const pemantau =
        new MutationObserver(function () {

            tampilkanNormalisasi();

        });

    pemantau.observe(tabelSumber, {

        childList: true

    });


    // 14. INISIALISASI

    tampilkanNormalisasi();

    if (!penyimpananValid) {

        status.textContent =
            "Pengaturan tersimpan tidak dapat dibaca. " +
            "Data lama tidak ditimpa.";

    } else if (pengaturan.size > 0) {

        status.textContent =
            "Pengaturan normalisasi berhasil dimuat.";

    }

    console.log(
        "Normalisasi Master Satuan aktif."
    );

})();
