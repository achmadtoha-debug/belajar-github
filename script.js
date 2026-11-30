
// Pengujian JavaScript
console.log("JavaScript SIMPERSEDIAAN berhasil terhubung");

// Mengambil elemen HTML
const jumlahBarang = document.getElementById("jumlah");
const hargaSatuan = document.getElementById("harga");
const jumlahHarga = document.getElementById("total");
const tombolSimpan = document.querySelector(".tombol-simpan");
const tabelPenerimaan = document.getElementById("daftar-penerimaan");
const nominalSPJ = document.getElementById("nominal-spj");
const selisihBelanja = document.getElementById("selisih-belanja");
const statusBelanja = document.getElementById("status-belanja");

let barisDiedit = null;
// Mengambil elemen dokumen belanja
const nomorSurat =
    document.getElementById("nomor-surat");

const dokumenFaktur =
    document.getElementById("dokumen-faktur");

const dasarPenerimaan =
    document.getElementById("dasar-penerimaan");

const keteranganBelanja =
    document.getElementById("keterangan");

// Kunci penyimpanan SIMPERSEDIAAN
const KUNCI_STORAGE = "belajar-github:sim-persediaan:v1";
let penyimpananAktif = true;


// =====================================
// MEMBACA HARGA RUPIAH
// =====================================

function bacaHarga(teks) {

    teks = teks.trim();

    const pola = /^(?:\d+|\d{1,3}(?:\.\d{3})+)(?:,\d{1,2})?$/;

    if (!pola.test(teks)) {
        return NaN;
    }

    const bagian = teks.replace(/\./g, "").split(",");
    const rupiah = Number(bagian[0]);
    const sen = Number(((bagian[1] || "") + "00").slice(0, 2));

    return rupiah * 100 + sen;

}


// =====================================
// FORMAT RUPIAH
// =====================================

function formatRupiah(sen, desimal = false) {

    return "Rp " + (sen / 100).toLocaleString("id-ID", {
        minimumFractionDigits:
            desimal || sen % 100 !== 0 ? 2 : 0,
        maximumFractionDigits: 2
    });

}


// =====================================
// MENGHITUNG JUMLAH HARGA
// =====================================

function hitungTotal() {

    const jumlah = Number(jumlahBarang.value) || 0;
    const hargaSen = bacaHarga(hargaSatuan.value);

    if (hargaSatuan.value.trim() === "") {
        jumlahHarga.value = "Rp 0";
        return;
    }

    if (!Number.isSafeInteger(hargaSen) || jumlah < 0) {

        jumlahHarga.value = "Format angka tidak valid";
        return;

    }

    const totalSen = Math.round(jumlah * hargaSen);

    if (!Number.isSafeInteger(totalSen)) {

        jumlahHarga.value = "Nilai terlalu besar";
        return;

    }

    const desimal = hargaSatuan.value.includes(",");

    jumlahHarga.value = formatRupiah(totalSen, desimal);

}


// =====================================
// MENYIMPAN BARANG
// =====================================

function simpanBarang() {

    const tanggal = document.getElementById("tanggal").value;

    const nama = document.getElementById("nama-barang").value.trim();

    const satuan = document.getElementById("satuan").value;

    const jumlah = jumlahBarang.valueAsNumber;

    const hargaSen = bacaHarga(hargaSatuan.value);

    // Memeriksa kelengkapan data
    if (!tanggal || !nama || !satuan ||
        !Number.isFinite(jumlah) || jumlah <= 0 ||
        !Number.isSafeInteger(hargaSen) || hargaSen < 0) {

        alert("Mohon lengkapi data barang dengan benar.");
        return;

    }

    const totalSen = Math.round(jumlah * hargaSen);

    if (!Number.isSafeInteger(totalSen)) {

        alert("Nilai belanja terlalu besar.");
        return;

    }

    // Menampilkan barang ke tabel
    
tampilkanBarang({
    tanggal,
    nama,
    satuan,
    jumlah,

    hargaInput: hargaSatuan.value,

    nomorSurat: nomorSurat.value.trim(),

    dokumenFaktur: dokumenFaktur.value.trim(),

    dasarPenerimaan: dasarPenerimaan.value.trim(),

    keterangan: keteranganBelanja.value.trim()

}, barisDiedit);


    // Menghitung total belanja
    hitungTotalBelanja();

    // Menyimpan data ke LocalStorage
    simpanDataLokal();

    // Mengosongkan formulir
    jumlahBarang.form.reset();

}


// =====================================
// MENAMPILKAN DATA BARANG KE TABEL
// =====================================

function tampilkanBarang(data, barisLama = null) {

    const {
        tanggal,
        nama,
        satuan,
        jumlah,
        hargaInput,
        nomorSurat = "",
        dokumenFaktur = "",
        dasarPenerimaan = "",
        keterangan = ""
    } = data;

    const hargaSen = bacaHarga(hargaInput);

    const totalSen = Math.round(jumlah * hargaSen);

    const desimal = hargaInput.includes(",");

    // Menentukan baris baru atau baris lama
    const baris = barisLama || tabelPenerimaan.insertRow();

    // Membuat kolom untuk barang baru
    if (barisLama === null) {

        for (let i = 0; i < 12; i++) {
            baris.insertCell();
        }

        // Membuat tombol Edit
        const tombolEdit = document.createElement("button");

        tombolEdit.textContent = "Edit";
        tombolEdit.className = "tombol-edit";
        tombolEdit.type = "button";

        tombolEdit.addEventListener("click", function () {

            editBarang(baris);

        });

        // Membuat tombol Hapus
        const tombolHapus = document.createElement("button");

        tombolHapus.textContent = "Hapus";
        tombolHapus.className = "tombol-hapus";
        tombolHapus.type = "button";

        tombolHapus.addEventListener("click", function () {

            hapusBarang(baris);

        });

        // Menambahkan tombol ke kolom Aksi
        baris.cells[11].appendChild(tombolEdit);
        baris.cells[11].appendChild(tombolHapus);

    }

    // Menyimpan nilai asli perhitungan
    baris.dataset.totalSen = totalSen;
    baris.dataset.desimal = desimal;
    baris.dataset.hargaInput = hargaInput;

    // Mengisi data tabel
    baris.cells[0].textContent = baris.sectionRowIndex + 1;
    baris.cells[1].textContent = nama;
    baris.cells[2].textContent = tanggal;
    baris.cells[3].textContent = satuan;
    baris.cells[4].textContent = jumlah;

    baris.cells[5].textContent =
        formatRupiah(hargaSen, desimal);

    baris.cells[6].textContent =
        formatRupiah(totalSen, desimal);
    // Menampilkan dokumen belanja
baris.cells[7].textContent = nomorSurat;
baris.cells[8].textContent = dokumenFaktur;
baris.cells[9].textContent = dasarPenerimaan;
baris.cells[10].textContent = keterangan;

return baris;

    return baris;

}


// =====================================
// MENGHITUNG TOTAL SELURUH BELANJA
// =====================================

function hitungTotalBelanja() {

    let totalBelanjaSen = 0;
    let gunakanDesimal = false;

    // Membaca seluruh baris barang
    for (const baris of tabelPenerimaan.rows) {

        totalBelanjaSen += Number(baris.dataset.totalSen);

        if (baris.dataset.desimal === "true") {

            gunakanDesimal = true;

        }

    }

    const kolomTotal =
        document.getElementById("total-belanja");

    if (!Number.isSafeInteger(totalBelanjaSen)) {

        kolomTotal.textContent = "Nilai tidak valid";

        hitungRekonsiliasi(NaN);

        return;

    }

    // Menampilkan total belanja
    kolomTotal.textContent = formatRupiah(
        totalBelanjaSen,
        gunakanDesimal
    );

    // Menghitung selisih SPJ
    hitungRekonsiliasi(totalBelanjaSen);
    perbaruiRingkasanDokumen();

}


// =====================================
// MENGHAPUS BARANG
// =====================================

function hapusBarang(baris) {

    const konfirmasi = confirm(
        "Apakah Anda yakin ingin menghapus barang ini?"
    );

    // Membatalkan penghapusan
    if (!konfirmasi) {

        return;

    }

    // Membatalkan edit jika barang sedang diedit
    if (barisDiedit === baris) {

        jumlahBarang.form.reset();

    }

    // Menghapus baris barang
    baris.remove();

    // Memperbarui nomor urut
    let nomor = 1;

    for (const data of tabelPenerimaan.rows) {

        data.cells[0].textContent = nomor;

        nomor++;

    }

    // Menghitung kembali total belanja
    hitungTotalBelanja();

    // Memperbarui penyimpanan LocalStorage
    simpanDataLokal();

}


// =====================================
// MENGEDIT BARANG
// =====================================

function editBarang(baris) {

    barisDiedit = baris;

    // Mengembalikan data ke formulir
    document.getElementById("nama-barang").value =
        baris.cells[1].textContent;

    document.getElementById("tanggal").value =
        baris.cells[2].textContent;

    document.getElementById("satuan").value =
        baris.cells[3].textContent;

    jumlahBarang.value =
        baris.cells[4].textContent;

    hargaSatuan.value =
        baris.dataset.hargaInput;
    // Mengembalikan dokumen belanja ke formulir

nomorSurat.value =
    baris.cells[7].textContent;

dokumenFaktur.value =
    baris.cells[8].textContent;

dasarPenerimaan.value =
    baris.cells[9].textContent;

keteranganBelanja.value =
    baris.cells[10].textContent;

    // Menghitung kembali jumlah harga
    hitungTotal();

    // Mengubah tulisan tombol
    tombolSimpan.textContent = "Simpan Perubahan";

    // Mengarahkan pengguna ke formulir
    document.querySelector(".form-persediaan")
        .scrollIntoView({ behavior: "smooth" });

}


// =====================================
// REKONSILIASI BELANJA DAN SPJ
// =====================================

function hitungRekonsiliasi(totalBelanjaSen) {

    // Memeriksa validitas total belanja
    if (!Number.isSafeInteger(totalBelanjaSen)) {

        selisihBelanja.textContent = "—";

        statusBelanja.textContent =
            "Total belanja tidak valid";

        statusBelanja.style.color = "#dc2626";

        return;

    }

    // Memeriksa nominal SPJ
    if (nominalSPJ.value.trim() === "") {

        selisihBelanja.textContent = "—";

        statusBelanja.textContent =
            "Masukkan nominal SPJ";

        statusBelanja.style.color = "#64748b";

        return;

    }

    const spjSen = bacaHarga(nominalSPJ.value);

    // Memeriksa format angka SPJ
    if (!Number.isSafeInteger(spjSen)) {

        selisihBelanja.textContent = "—";

        statusBelanja.textContent =
            "Format nominal tidak valid";

        statusBelanja.style.color = "#dc2626";

        return;

    }

    // Menghitung selisih
    const selisihSen = spjSen - totalBelanjaSen;

    selisihBelanja.textContent =
        formatRupiah(selisihSen, true);

    // Menentukan status belanja
    if (selisihSen === 0) {

        statusBelanja.textContent =
            "Nominal belanja sesuai";

        statusBelanja.style.color = "#15803d";

    } else if (selisihSen > 0) {

        statusBelanja.textContent =
            "Nominal belanja kurang";

        statusBelanja.style.color = "#dc2626";

    } else {

        statusBelanja.textContent =
            "Nominal belanja lebih";

        statusBelanja.style.color = "#dc2626";

    }

}


// =====================================
// FORMAT RUPIAH OTOMATIS
// =====================================

function formatInputRupiah(teks, lengkap = false) {

    // Menghapus titik pemisah ribuan
    const angka = teks.replace(/\./g, "");

    // Memeriksa format angka
    if (!/^\d+(,\d{0,2})?$/.test(angka)) {

        return teks;

    }

    // Memisahkan rupiah dan desimal
    const bagian = angka.split(",");

    // Menambahkan titik setiap tiga angka
    const rupiah = bagian[0].replace(
        /\B(?=(\d{3})+(?!\d))/g, "."
    );

    // Melengkapi dua angka desimal
    if (lengkap) {

        return rupiah + "," +
            (bagian[1] || "").padEnd(2, "0");

    }

    return rupiah +
        (bagian.length === 2 ? "," + bagian[1] : "");

}


// Mengaktifkan format rupiah otomatis
function aktifkanFormatRupiah(kolom, hitungUlang) {

    kolom.addEventListener("input", function () {

        const posisi = kolom.selectionStart;

        const panjang = kolom.value
            .slice(0, posisi)
            .replace(/\./g, "").length;

        kolom.value = formatInputRupiah(kolom.value);

        // Mempertahankan posisi kursor
        let kursor = 0;
        let jumlahKarakter = 0;

        while (
            kursor < kolom.value.length &&
            jumlahKarakter < panjang
        ) {

            if (kolom.value[kursor] !== ".") {

                jumlahKarakter++;

            }

            kursor++;

        }

        kolom.setSelectionRange(kursor, kursor);

    }, true);

    // Melengkapi desimal saat selesai mengetik
    kolom.addEventListener("blur", function () {

        kolom.value = formatInputRupiah(
            kolom.value, true
        );

        hitungUlang();

    });

}


// =====================================
// PENYIMPANAN LOCALSTORAGE
// PELAJARAN 18
// =====================================


// Peringatan apabila penyimpanan gagal
function gagalPenyimpanan(pesan, error) {

    console.error(pesan, error);

    if (penyimpananAktif) {

        penyimpananAktif = false;

        alert(
            pesan +
            " Data pada tabel hanya sementara. " +
            "Jangan muat ulang sebelum mencatatnya."
        );

    }

}


// Menyimpan seluruh data ke browser
function simpanDataLokal() {

    if (!penyimpananAktif) {

        return;

    }

    // Mengambil seluruh data pada tabel
    
const barang = Array.from(

    tabelPenerimaan.rows,

    baris => ({

        nama: baris.cells[1].textContent,

        tanggal: baris.cells[2].textContent,

        satuan: baris.cells[3].textContent,

        jumlah: Number(baris.cells[4].textContent),

        hargaInput: baris.dataset.hargaInput,

        nomorSurat: baris.cells[7].textContent,

        dokumenFaktur: baris.cells[8].textContent,

        dasarPenerimaan: baris.cells[9].textContent,

        keterangan: baris.cells[10].textContent

    })

);

    // Menggabungkan data barang dan SPJ
    const data = {

        versi: 1,

        barang: barang,

        spj: nominalSPJ.value

    };

    // Menyimpan data ke LocalStorage
    try {

        localStorage.setItem(
            KUNCI_STORAGE,
            JSON.stringify(data)
        );

    } catch (error) {

        gagalPenyimpanan(
            "Penyimpanan lokal gagal.",
            error
        );

    }

}


// Memeriksa kelengkapan data tersimpan
function dataBarangValid(data) {

    if (!data ||
        typeof data.nama !== "string" ||
        !data.nama.trim() ||
        typeof data.tanggal !== "string" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(data.tanggal) ||
        typeof data.satuan !== "string" ||
        !data.satuan ||
        typeof data.hargaInput !== "string" ||
        !Number.isFinite(data.jumlah) ||
        data.jumlah <= 0) {

        return false;

    }

    const hargaSen = bacaHarga(data.hargaInput);

    return Number.isSafeInteger(hargaSen) &&
        hargaSen >= 0 &&
        Number.isSafeInteger(
            Math.round(data.jumlah * hargaSen)
        );

}


// Membaca kembali data ketika website dibuka
function muatDataLokal() {

    try {

        // Mengambil data dari LocalStorage
        const teks = localStorage.getItem(
            KUNCI_STORAGE
        );

        // Jika belum ada data
        if (teks === null) {

            return;

        }

        // Mengubah teks menjadi data
        const data = JSON.parse(teks);

        // Memeriksa struktur data
        if (!data ||
            data.versi !== 1 ||
            !Array.isArray(data.barang) ||
            !data.barang.every(dataBarangValid) ||
            typeof data.spj !== "string") {

            throw new Error(
                "Struktur data lokal tidak valid."
            );

        }

        // Menampilkan kembali seluruh barang
        for (const barang of data.barang) {

            tampilkanBarang(barang);

        }

        // Mengembalikan nominal SPJ
        nominalSPJ.value = data.spj;

    } catch (error) {

        // Melindungi data lama jika gagal dibaca
        gagalPenyimpanan(
            "Data lokal tidak dapat dimuat. " +
            "Data lama tidak ditimpa.",
            error
        );

    }

}


// =====================================
// EVENT LISTENER
// =====================================

// Perhitungan otomatis
jumlahBarang.addEventListener(
    "input",
    hitungTotal
);

hargaSatuan.addEventListener(
    "input",
    hitungTotal
);

// Tombol simpan
tombolSimpan.addEventListener(
    "click",
    simpanBarang
);

// Perhitungan rekonsiliasi
nominalSPJ.addEventListener(
    "input",
    hitungTotalBelanja
);


// =====================================
// RESET FORMULIR
// =====================================

jumlahBarang.form.addEventListener(
    "reset",
    function () {

        jumlahHarga.value = "Rp 0";

        barisDiedit = null;

        tombolSimpan.textContent = "Simpan Barang";

    }
);


// =====================================
// MENGAKTIFKAN FORMAT RUPIAH
// =====================================

aktifkanFormatRupiah(
    hargaSatuan,
    hitungTotal
);

aktifkanFormatRupiah(
    nominalSPJ,
    hitungTotalBelanja
);


// =====================================
// MENYIMPAN NOMINAL SPJ OTOMATIS
// =====================================

nominalSPJ.addEventListener(
    "input",
    simpanDataLokal
);

nominalSPJ.addEventListener(
    "blur",
    simpanDataLokal
);


// =====================================
// MENJALANKAN PROGRAM PERTAMA KALI
// =====================================

// Memulihkan data tersimpan
muatDataLokal();

// Menghitung jumlah harga
hitungTotal();

// Menghitung total belanja dan rekonsiliasi
hitungTotalBelanja();

// =====================================
// PELAJARAN 19
// NAVIGASI MENU INTERAKTIF
// =====================================


// Mengambil seluruh tombol navigasi

const tombolNavigasi = document.querySelectorAll(
    ".menu-navigasi button[data-target]"
);


// Mengambil seluruh halaman aplikasi

const daftarHalaman = document.querySelectorAll(
    ".halaman"
);


// =====================================
// FUNGSI MENAMPILKAN HALAMAN
// =====================================

function tampilkanHalaman(idHalaman) {

    // Mencari halaman yang dipilih

    const halamanTujuan = document.getElementById(
        idHalaman
    );

    // Memastikan halaman tersedia

    if (!halamanTujuan ||
        !halamanTujuan.classList.contains("halaman")) {

        console.error(
            "Halaman tidak ditemukan:",
            idHalaman
        );

        return;

    }


    // Menyembunyikan seluruh halaman

    daftarHalaman.forEach(function (halaman) {

        halaman.hidden = true;

    });


    // Menampilkan halaman yang dipilih

    halamanTujuan.hidden = false;


    // Memperbarui status menu aktif

    tombolNavigasi.forEach(function (tombol) {

        const menuAktif =
            tombol.dataset.target === idHalaman;

        tombol.parentElement.classList.toggle(
            "menu-aktif",
            menuAktif
        );

        if (menuAktif) {

            tombol.setAttribute(
                "aria-current",
                "page"
            );

        } else {

            tombol.removeAttribute(
                "aria-current"
            );

        }

    });


    // Menampilkan informasi pada Console

    console.log(
        "Halaman aktif:",
        idHalaman
    );

}


// =====================================
// MENGAKTIFKAN TOMBOL NAVIGASI
// =====================================

tombolNavigasi.forEach(function (tombol) {

    tombol.addEventListener("click", function () {

        const halamanTujuan =
            tombol.dataset.target;

        tampilkanHalaman(halamanTujuan);

    });

});


// =====================================
// PELAJARAN 20B.1
// PENGELOMPOKAN DOKUMEN BELANJA
// =====================================


// Fungsi membuat kelompok dokumen

function buatKelompokDokumen() {

    const kelompok = new Map();

    // Membaca seluruh rincian barang

    for (const baris of tabelPenerimaan.rows) {

        const surat =
            baris.cells[7].textContent.trim();

        const faktur =
            baris.cells[8].textContent.trim();

        const totalSen =
            Number(baris.dataset.totalSen);


        // Membuat identitas kelompok dokumen

        const kunci = faktur
            ? JSON.stringify([surat, faktur])
            : "tanpa-faktur";


        // Membuat kelompok jika belum tersedia

        if (!kelompok.has(kunci)) {

            kelompok.set(kunci, {

                nomorSurat: faktur
                    ? surat
                    : "—",

                dokumenFaktur: faktur
                    || "Belum memiliki faktur",

                jumlahRincian: 0,

                totalSen: 0

            });

        }


        // Mengambil kelompok yang sudah dibuat

        const dokumen = kelompok.get(kunci);


        // Menghitung jumlah rincian barang

        dokumen.jumlahRincian++;


        // Menjumlahkan nilai belanja

        dokumen.totalSen += totalSen;

    }

    return kelompok;

}


// =====================================
// MENAMPILKAN RINGKASAN DOKUMEN DAN SPJ
// =====================================

function perbaruiRingkasanDokumen() {

    const tabelDokumen =
        document.getElementById(
            "ringkasan-dokumen"
        );

    if (!tabelDokumen) {
        return;
    }

    // Mengosongkan tampilan sebelumnya
    tabelDokumen.replaceChildren();

    // Mengambil kelompok dokumen
    const kelompok = buatKelompokDokumen();

    // Membaca nominal SPJ tersimpan
    let dataSPJ;

    try {

        dataSPJ = bacaSPJPerDokumen();

    } catch (error) {

        console.error(
            "Data SPJ dokumen gagal dimuat",
            error
        );

        dataSPJ = null;

    }

    let nomor = 1;


    // Menampilkan seluruh kelompok dokumen
    for (const [kunci, dokumen] of kelompok) {

        const baris = tabelDokumen.insertRow();

        // Nomor urut
        baris.insertCell().textContent =
            nomor;

        // Nomor surat belanja
        baris.insertCell().textContent =
            dokumen.nomorSurat || "—";

        // Dokumen faktur
        baris.insertCell().textContent =
            dokumen.dokumenFaktur;

        // Jumlah rincian
        baris.insertCell().textContent =
            dokumen.jumlahRincian;

        // Subtotal belanja
        baris.insertCell().textContent =
            Number.isSafeInteger(dokumen.totalSen)
                ? formatRupiah(
                    dokumen.totalSen, true
                )
                : "Nilai tidak valid";


        // =================================
        // MEMBUAT KOLOM NOMINAL SPJ
        // =================================

        const kolomSPJ = baris.insertCell();

        const inputSPJ =
            document.createElement("input");

        inputSPJ.type = "text";

        inputSPJ.inputMode = "decimal";

        inputSPJ.className = "input-spj-dokumen";

        inputSPJ.placeholder = "Masukkan nominal";

        inputSPJ.setAttribute(
            "aria-label",
            "Nominal SPJ " + dokumen.dokumenFaktur
        );


        // Memeriksa kelengkapan dokumen
        if (kunci === "tanpa-faktur" ||
            !dokumen.nomorSurat) {

            inputSPJ.disabled = true;

            inputSPJ.placeholder =
                "Lengkapi dokumen";

        } else if (dataSPJ === null) {

            inputSPJ.disabled = true;

            inputSPJ.placeholder =
                "Penyimpanan bermasalah";

        } else {

            // Menampilkan nominal yang tersimpan
            if (dataSPJ.has(kunci)) {

                const nominalSen =
                    dataSPJ.get(kunci);

                inputSPJ.value =
                    formatRupiah(
                        nominalSen, true
                    ).replace(/^Rp\s*/, "");

            }

            // Mengaktifkan format rupiah otomatis
            aktifkanFormatRupiah(
                inputSPJ,
                function () {}
            );

            // Menyimpan nominal setelah selesai
            inputSPJ.addEventListener(
                "blur",
                function () {

                    simpanSPJPerDokumen(
                        kunci,
                        inputSPJ
                    );

                }
            );

            // Menyimpan dengan tombol Enter
            inputSPJ.addEventListener(
                "keydown",
                function (event) {

                    if (event.key === "Enter") {

                        event.preventDefault();

                        inputSPJ.blur();

                    }

                }
            );

        }

        kolomSPJ.appendChild(inputSPJ);

        nomor++;

    }


    // Jika belum ada dokumen
    if (kelompok.size === 0) {

        const baris = tabelDokumen.insertRow();

        const kolom = baris.insertCell();

        kolom.colSpan = 6;

        kolom.textContent =
            "Belum ada dokumen belanja.";

    }

}

    // Menampilkan keterangan jika belum ada data

    if (kelompok.size === 0) {

        const baris = tabelDokumen.insertRow();

        const kolom = baris.insertCell();

        kolom.colSpan = 5;

        kolom.textContent =
            "Belum ada dokumen belanja.";

    }

}

// =====================================
// PELAJARAN 20B.2
// PENYIMPANAN SPJ PER DOKUMEN
// =====================================


// Membaca nominal SPJ yang tersimpan
function bacaSPJPerDokumen() {

    const teks = localStorage.getItem(
        "belajar-github:spj-dokumen:v1"
    );

    // Jika belum ada data
    if (teks === null) {
        return new Map();
    }

    const data = JSON.parse(teks);

    // Memeriksa struktur data
    if (!Array.isArray(data) ||
        !data.every(item =>
            Array.isArray(item) &&
            item.length === 2 &&
            typeof item[0] === "string" &&
            Number.isSafeInteger(item[1]) &&
            item[1] >= 0
        )) {

        throw new Error(
            "Data SPJ dokumen tidak valid."
        );

    }

    return new Map(data);

}


// Menyimpan nominal SPJ berdasarkan dokumen
function simpanSPJPerDokumen(kunci, kolom) {

    const nominal = kolom.value.trim();
    const nominalSen = bacaHarga(nominal);

    // Memeriksa format nominal SPJ
    if (nominal !== "" &&
        (!Number.isSafeInteger(nominalSen) ||
        nominalSen < 0)) {

        kolom.setAttribute("aria-invalid", "true");

        alert("Nominal SPJ tidak valid.");

        return;

    }

    try {

        const data = bacaSPJPerDokumen();

        // Menghapus nominal jika dikosongkan
        if (nominal === "") {

            data.delete(kunci);

        } else {

            // Menyimpan atau memperbarui nominal
            data.set(kunci, nominalSen);

        }

        // Menyimpan data ke LocalStorage
        localStorage.setItem(
            "belajar-github:spj-dokumen:v1",
            JSON.stringify(
                Array.from(data.entries())
            )
        );

        kolom.removeAttribute("aria-invalid");

        console.log(
            "Nominal SPJ dokumen berhasil disimpan",
            kunci
        );

    } catch (error) {

        kolom.setAttribute("aria-invalid", "true");

        console.error(
            "Gagal menyimpan nominal SPJ",
            error
        );

        alert(
            "Nominal SPJ gagal disimpan. " +
            "Perubahan terakhir belum tersimpan."
        );

    }

}

// =====================================
// HALAMAN AWAL APLIKASI
// =====================================

// Menampilkan Dashboard saat website dibuka

tampilkanHalaman("halaman-dashboard");
