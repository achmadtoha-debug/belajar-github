// SIMPERSEDIAAN - Pelajaran 20B.2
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
const nomorSurat = document.getElementById("nomor-surat");
const dokumenFaktur = document.getElementById("dokumen-faktur");
const dasarPenerimaan = document.getElementById("dasar-penerimaan");
const keteranganBelanja = document.getElementById("keterangan");
const tombolNavigasi = document.querySelectorAll(".menu-navigasi button[data-target]");
const daftarHalaman = document.querySelectorAll(".halaman");

let barisDiedit = null;
let penyimpananAktif = true;

const KUNCI_STORAGE = "belajar-github:sim-persediaan:v1";
const KUNCI_SPJ = "belajar-github:spj-dokumen:v1";


// =====================================
// 1. MEMBACA DAN MEMFORMAT RUPIAH
// =====================================

function bacaHarga(teks) {

    teks = teks.trim();

    const pola = /^(?:\d+|\d{1,3}(?:\.\d{3})+)(?:,\d{1,2})?$/;

    if (!pola.test(teks)) return NaN;

    const bagian = teks.replace(/\./g, "").split(",");
    const rupiah = Number(bagian[0]);
    const sen = Number(((bagian[1] || "") + "00").slice(0, 2));

    return rupiah * 100 + sen;

}


function formatRupiah(sen, desimal = false) {

    return "Rp " + (sen / 100).toLocaleString("id-ID", {
        minimumFractionDigits:
            desimal || sen % 100 !== 0 ? 2 : 0,
        maximumFractionDigits: 2
    });

}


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

    jumlahHarga.value = formatRupiah(
        totalSen,
        hargaSatuan.value.includes(",")
    );

}



// =====================================
// NUSP.03D - MENYIMPAN TRANSAKSI
// =====================================

function simpanBarang() {

    const ambil = id =>
        document.getElementById(id);

    const tanggal = ambil("tanggal").value;

    const nama = ambil("nama-barang").value.trim();

    const satuan = ambil("satuan").value;

    const jumlah = jumlahBarang.valueAsNumber;

    const hargaSen = bacaHarga(hargaSatuan.value);


    // 01. VALIDASI TRANSAKSI

    if (!penyimpananAktif) {

        tampilkanToast(
            "Penyimpanan tidak aktif",
            "Amankan data sebelum melanjutkan.",
            "error"
        );

        return;

    }


    if (

        !tanggal ||
        !nama ||
        !satuan ||
        !Number.isFinite(jumlah) ||
        jumlah <= 0 ||
        !Number.isSafeInteger(hargaSen) ||
        hargaSen < 0

    ) {

        tampilkanToast(
            "Data belum lengkap",
            "Mohon lengkapi data barang dengan benar.",
            "error"
        );

        return;

    }


    const totalSen = Math.round(
        jumlah * hargaSen
    );


    if (!Number.isSafeInteger(totalSen)) {

        tampilkanToast(
            "Nilai belanja tidak valid",
            "Nilai belanja terlalu besar.",
            "error"
        );

        return;

    }


    // 02. MENGAMBIL IDENTITAS MASTER NUSP

    const kodeInput =
        ambil("kode-nusp-belanja")
            ?.value.trim() || "";

    const kodePilihan =
        ambil("hasil-barang-belanja")
            ?.value || "";

    const kelompokInput =
        ambil("jenis-barang-belanja")
            ?.value || "";

    let identitas = {

        kodeNusp: "",

        kodeKelompok: "",

        jenisBarang: "",

        satuanAsli: ""

    };


    // 03. VALIDASI REFERENSI BARANG

    if (kodeInput || kodePilihan) {

        const master =
            window.SimpMasterNusp?.cariKode(
                kodeInput
            );

        if (

            !master ||
            kodeInput !== kodePilihan ||
            master.namaBarang !== nama ||
            master.kodeKelompok !== kelompokInput

        ) {

            tampilkanToast(
                "Referensi NUSP tidak sesuai",
                "Silakan pilih ulang barang dari Master NUSP.",
                "error"
            );

            return;

        }

        identitas = {

            kodeNusp: master.kodeNusp,

            kodeKelompok: master.kodeKelompok,

            jenisBarang: master.jenisBarang || "",

            satuanAsli: master.satuan || ""

        };

    } else if (barisDiedit) {

        // Mempertahankan identitas transaksi lama
        // jika nama barang tidak berubah.

        if (

            barisDiedit.dataset.kodeNusp &&
            barisDiedit.cells[1].textContent !== nama

        ) {

            tampilkanToast(
                "Nama barang berubah",
                "Pilih kembali barang dari Master NUSP.",
                "error"
            );

            return;

        }

        if (barisDiedit.cells[1].textContent === nama) {

            identitas = {

                kodeNusp:
                    barisDiedit.dataset.kodeNusp || "",

                kodeKelompok:
                    barisDiedit.dataset.kodeKelompok || "",

                jenisBarang:
                    barisDiedit.dataset.jenisBarang || "",

                satuanAsli:
                    barisDiedit.dataset.satuanAsli || ""

            };

        }

    }


    // 04. MENENTUKAN JENIS TINDAKAN

    const sedangEdit =
        barisDiedit !== null;


    // 05. MEMBENTUK DATA TRANSAKSI

    const data = {

        tanggal,

        nama,

        satuan,

        jumlah,

        hargaInput: hargaSatuan.value,

        nomorSurat: nomorSurat.value.trim(),

        dokumenFaktur: dokumenFaktur.value.trim(),

        dasarPenerimaan: dasarPenerimaan.value.trim(),

        keterangan: keteranganBelanja.value.trim(),

        ...identitas

    };


    // 06. MENAMPILKAN DAN MENYIMPAN DATA

    const baris = tampilkanBarang(
        data,
        barisDiedit
    );

    const tersimpan = simpanDataLokal();


    if (!tersimpan) {

        barisDiedit = baris;

        tombolSimpan.textContent =
            "Simpan Perubahan";

        return;

    }


    // 07. NOTIFIKASI

    if (sedangEdit) {

        notifikasiHasilTransaksi(

            "Data berhasil diperbarui",

            nama + " telah diperbarui.",

            "info"

        );

    } else {

        notifikasiHasilTransaksi(

            "Barang berhasil disimpan",

            nama + " telah ditambahkan ke daftar penerimaan.",

            "sukses"

        );

    }


    console.log(

        "NUSP.03D Transaksi tersimpan:",

        {

            nama: nama,

            kodeNusp: identitas.kodeNusp,

            kodeKelompok: identitas.kodeKelompok,

            satuan: satuan

        }

    );


    // 08. RESET FORMULIR

    // =================================
    // 08. SINKRONISASI TOTAL BELANJA
    // NUSP.03D FIX02
    // =================================

    hitungTotalBelanja();


    console.log(

        "NUSP.03D FIX02 - Total belanja diperbarui.",

        document.getElementById(
            "total-belanja"
        )?.textContent

    );


   
    // =================================
    // 08. SINKRONISASI TOTAL BELANJA
    // NUSP.03D FIX02
    // =================================

    hitungTotalBelanja();

    console.log(
        "NUSP.03D FIX03 - Total belanja diperbarui.",
        document.getElementById(
            "total-belanja"
        )?.textContent
    );


    // 09. RESET FORMULIR

    jumlahBarang.form.reset();

}


// =====================================
// NUSP.03D - MENAMPILKAN TRANSAKSI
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

        keterangan = "",

        kodeNusp = "",

        kodeKelompok = "",

        jenisBarang = "",

        satuanAsli = ""

    } = data;


    // 01. PERHITUNGAN HARGA

    const hargaSen = bacaHarga(hargaInput);

    const totalSen = Math.round(
        jumlah * hargaSen
    );

    const desimal = hargaInput.includes(",");


    // 02. MENENTUKAN BARIS TRANSAKSI

    const baris =
        barisLama || tabelPenerimaan.insertRow();


    // 03. MEMBUAT KOLOM DAN TOMBOL AKSI

    if (barisLama === null) {

        for (let i = 0; i < 12; i++) {

            baris.insertCell();

        }


        const tombolEdit =
            document.createElement("button");

        tombolEdit.textContent = "Edit";

        tombolEdit.className = "tombol-edit";

        tombolEdit.type = "button";

        tombolEdit.addEventListener(

            "click",

            () => editBarang(baris)

        );


        const tombolHapus =
            document.createElement("button");

        tombolHapus.textContent = "Hapus";

        tombolHapus.className = "tombol-hapus";

        tombolHapus.type = "button";

        tombolHapus.addEventListener(

            "click",

            () => hapusBarang(baris)

        );


        baris.cells[11].append(

            tombolEdit,

            tombolHapus

        );

    }


    // 04. MENYIMPAN DATA HARGA

    baris.dataset.totalSen = totalSen;

    baris.dataset.desimal = desimal;

    baris.dataset.hargaInput = hargaInput;


    // 05. MENYIMPAN IDENTITAS NUSP

    baris.dataset.kodeNusp = kodeNusp;

    baris.dataset.kodeKelompok = kodeKelompok;

    baris.dataset.jenisBarang = jenisBarang;

    baris.dataset.satuanAsli = satuanAsli;


    // 06. MENAMPILKAN DATA TRANSAKSI

    const isiKolom = [

        baris.sectionRowIndex + 1,

        nama,

        tanggal,

        satuan,

        jumlah,

        formatRupiah(hargaSen, desimal),

        formatRupiah(totalSen, desimal),

        nomorSurat,

        dokumenFaktur,

        dasarPenerimaan,

        keterangan

    ];


    isiKolom.forEach((nilai, index) => {

        baris.cells[index].textContent = nilai;

    });


    // 07. INFORMASI REFERENSI BARANG

    baris.cells[1].title = kodeNusp

        ? "Kode NUSP: " + kodeNusp +
          "\nJenis Barang: " + jenisBarang

        : "Belum memiliki referensi NUSP";


    return baris;

}


// =====================================
// 3. TOTAL BELANJA, HAPUS DAN EDIT
// =====================================

function hitungTotalBelanja() {

    let totalBelanjaSen = 0;
    let gunakanDesimal = false;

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

    } else {

        kolomTotal.textContent = formatRupiah(
            totalBelanjaSen,
            gunakanDesimal
        );

        hitungRekonsiliasi(totalBelanjaSen);

    }

    // Memperbarui ringkasan dokumen
    perbaruiRingkasanDokumen();

    // Memperbarui hasil pencarian
    perbaruiFilterBelanja();

    // Memperbarui grafik Dashboard
    perbaruiGrafikSPJ();

}


// Fungsi menghapus baran
    async function hapusBarang(baris) {

    if (!baris ||
        baris.parentElement !== tabelPenerimaan) {

        return;

    }

    const konfirmasi =
        await konfirmasiHapusBarang(baris);

    if (!konfirmasi ||
        baris.parentElement !== tabelPenerimaan) {

        return;

    }

    // Membatalkan edit jika barang sedang diedit
    if (barisDiedit === baris) {
        jumlahBarang.form.reset();
    }

    baris.remove();

    // Memperbarui nomor urut
    let nomor = 1;

    for (const data of tabelPenerimaan.rows) {

        data.cells[0].textContent = nomor++;

    }

    
    hitungTotalBelanja();

    simpanDataLokal();

    notifikasiHasilTransaksi(

        "Barang berhasil dihapus",

        "Transaksi telah dihapus dan " +
        "total belanja telah diperbarui.",

        "peringatan"

    );

}



// Fungsi mengedit barang
function editBarang(baris) {

    barisDiedit = baris;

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

    nomorSurat.value =
        baris.cells[7].textContent;

    dokumenFaktur.value =
        baris.cells[8].textContent;

    dasarPenerimaan.value =
        baris.cells[9].textContent;

    keteranganBelanja.value =
        baris.cells[10].textContent;

    hitungTotal();

    tombolSimpan.textContent = "Simpan Perubahan";

    document.querySelector(".form-persediaan")
        .scrollIntoView({ behavior: "smooth" });

}


// =====================================
// 4. REKONSILIASI BELANJA KESELURUHAN
// =====================================

function hitungRekonsiliasi(totalBelanjaSen) {

    selisihBelanja.textContent = "—";

    if (!Number.isSafeInteger(totalBelanjaSen)) {

        statusBelanja.textContent =
            "Total belanja tidak valid";

        statusBelanja.style.color = "#dc2626";

        return;

    }

    if (nominalSPJ.value.trim() === "") {

        statusBelanja.textContent =
            "Masukkan nominal SPJ";

        statusBelanja.style.color = "#64748b";

        return;

    }

    const spjSen = bacaHarga(nominalSPJ.value);

    if (!Number.isSafeInteger(spjSen)) {

        statusBelanja.textContent =
            "Format nominal tidak valid";

        statusBelanja.style.color = "#dc2626";

        return;

    }

    const selisihSen = spjSen - totalBelanjaSen;

    selisihBelanja.textContent =
        formatRupiah(selisihSen, true);

    statusBelanja.textContent =
        selisihSen === 0
            ? "Nominal belanja sesuai"
            : selisihSen > 0
                ? "Nominal belanja kurang"
                : "Nominal belanja lebih";

    statusBelanja.style.color =
        selisihSen === 0
            ? "#15803d"
            : "#dc2626";

}


// =====================================
// 5. FORMAT RUPIAH OTOMATIS
// =====================================

function formatInputRupiah(teks, lengkap = false) {

    const angka = teks.replace(/\./g, "");

    if (!/^\d+(,\d{0,2})?$/.test(angka)) {

        return teks;

    }

    const bagian = angka.split(",");

    const rupiah = bagian[0].replace(
        /\B(?=(\d{3})+(?!\d))/g, "."
    );

    if (lengkap) {

        return rupiah + "," +
            (bagian[1] || "").padEnd(2, "0");

    }

    return rupiah +
        (bagian.length === 2 ? "," + bagian[1] : "");

}


function aktifkanFormatRupiah(kolom, hitungUlang) {

    kolom.addEventListener("input", function () {

        const posisi = kolom.selectionStart;

        const panjang = kolom.value
            .slice(0, posisi)
            .replace(/\./g, "").length;

        kolom.value =
            formatInputRupiah(kolom.value);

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


    // Melengkapi dua desimal
    kolom.addEventListener("blur", function () {

        kolom.value = formatInputRupiah(
            kolom.value,
            true
        );

        hitungUlang();

    });

}


// =====================================
// 6. PENYIMPANAN LOCALSTORAGE BARANG
// =====================================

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



// =====================================
// NUSP.03D - PENYIMPANAN LOCALSTORAGE
// =====================================

function idBarisBelanja(baris) {
    if (!baris.dataset.idBelanja) {
        baris.dataset.idBelanja = SimpBelanja.buatId();
    }
    return baris.dataset.idBelanja;
}

function ekstraBaris(baris) {
    try {
        return JSON.parse(baris.dataset.ekstraBelanja || "{}");
    } catch (error) {
        return {};
    }
}

function simpanDataLokal() {

    if (!penyimpananAktif) {

        return false;

    }


    // 01. MEMBACA SELURUH TRANSAKSI

    const barang = Array.from(

        tabelPenerimaan.rows,

        baris => ({

            nama:
                baris.cells[1].textContent,

            tanggal:
                baris.cells[2].textContent,

            satuan:
                baris.cells[3].textContent,

            jumlah:
                Number(
                    baris.cells[4].textContent
                ),

            hargaInput:
                baris.dataset.hargaInput,

            nomorSurat:
                baris.cells[7].textContent,

            dokumenFaktur:
                baris.cells[8].textContent,

            dasarPenerimaan:
                baris.cells[9].textContent,

            keterangan:
                baris.cells[10].textContent,


            // IDENTITAS MASTER NUSP

            id: idBarisBelanja(baris),
            ekstra: ekstraBaris(baris),
            kodeNusp:
                baris.dataset.kodeNusp || "",

            kodeKelompok:
                baris.dataset.kodeKelompok || "",

            jenisBarang:
                baris.dataset.jenisBarang || "",

            satuanAsli:
                baris.dataset.satuanAsli || ""

        })

    );


    // 02. MEMBENTUK STRUKTUR PENYIMPANAN

    const data = {

        versi: 1,

        barang,

        spj: nominalSPJ.value

    };


    // 03. MENYIMPAN DATA

    try {

        SimpBelanja.tulis(data.barang, data.spj);

        return true;

    } catch (error) {

        gagalPenyimpanan(

            "Penyimpanan lokal gagal.",

            error

        );

        return false;

    }

}


// Memeriksa data barang tersimpan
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


// Memulihkan data tersimpan
function muatDataLokal() {

    try {

        const teks = localStorage.getItem(
            KUNCI_STORAGE
        );

        if (teks === null) return;

        const data = JSON.parse(teks);

        if (!data ||
            ![1, 2].includes(data.versi) ||
            !Array.isArray(data.barang) ||
            !data.barang.every(dataBarangValid) ||
            typeof data.spj !== "string") {

            throw new Error(
                "Struktur data lokal tidak valid."
            );

        }

        if (data.versi === 1) {
            SimpBelanja.cadangkanV1(teks);
        }

        for (const barang of data.barang) {
            const baris = tampilkanBarang(barang);
            baris.dataset.idBelanja =
                barang.id || SimpBelanja.buatId();
            baris.dataset.ekstraBelanja =
                JSON.stringify(barang.ekstra || {});
        }

        nominalSPJ.value = data.spj;

    } catch (error) {

        gagalPenyimpanan(
            "Data lokal tidak dapat dimuat. " +
            "Data lama tidak ditimpa.",
            error
        );

    }

}


// =====================================
// 7. NAVIGASI MENU INTERAKTIF
// =====================================

function tampilkanHalaman(idHalaman) {

    const halamanTujuan =
        document.getElementById(idHalaman);

    if (!halamanTujuan ||
        !halamanTujuan.classList.contains("halaman")) {

        console.error(
            "Halaman tidak ditemukan:",
            idHalaman
        );

        return;

    }

    // Menyembunyikan seluruh halaman
    daftarHalaman.forEach(halaman => {

        halaman.hidden = true;

    });

    // Menampilkan halaman yang dipilih
    halamanTujuan.hidden = false;

    // Memperbarui menu aktif
    tombolNavigasi.forEach(tombol => {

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

            tombol.removeAttribute("aria-current");

        }

    });

    console.log(
        "Halaman aktif:",
        idHalaman
    );

}


// =====================================
// 8. PENGELOMPOKAN DOKUMEN BELANJA
// =====================================

function buatKelompokDokumen() {

    const kelompok = new Map();

    for (const baris of tabelPenerimaan.rows) {

        const surat =
            baris.cells[7].textContent.trim();

        const faktur =
            baris.cells[8].textContent.trim();

        const totalSen =
            Number(baris.dataset.totalSen);

        // Identitas kelompok dokumen
        const kunci = faktur
            ? JSON.stringify([surat, faktur])
            : "tanpa-faktur";

        // Membuat kelompok baru
        if (!kelompok.has(kunci)) {

            kelompok.set(kunci, {

                nomorSurat: faktur ? surat : "—",

                dokumenFaktur:
                    faktur || "Belum memiliki faktur",

                jumlahRincian: 0,

                totalSen: 0

            });

        }

        const dokumen = kelompok.get(kunci);

        dokumen.jumlahRincian++;

        dokumen.totalSen += totalSen;

    }

    return kelompok;

}


// =====================================
// 9. PENYIMPANAN SPJ PER DOKUMEN
// =====================================

function bacaSPJPerDokumen() {

    const teks = localStorage.getItem(KUNCI_SPJ);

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


// Menyimpan nominal SPJ
function simpanSPJPerDokumen(kunci, kolom) {

    const nominal = kolom.value.trim();

    const nominalSen = bacaHarga(nominal);

    // Memeriksa format nominal
    if (nominal !== "" &&
        (!Number.isSafeInteger(nominalSen) ||
        nominalSen < 0)) {

        kolom.setAttribute(
            "aria-invalid",
            "true"
        );

        alert("Nominal SPJ tidak valid.");

        return;

    }

    try {

        const data = bacaSPJPerDokumen();

        if (nominal === "") {

            data.delete(kunci);

        } else {

            data.set(kunci, nominalSen);

        }

        // Menyimpan ke LocalStorage
        localStorage.setItem(

            KUNCI_SPJ,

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

        kolom.setAttribute(
            "aria-invalid",
            "true"
        );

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
// 10. RINGKASAN DOKUMEN DAN KOLOM SPJ
// =====================================


// =====================================
// 10. RINGKASAN DOKUMEN DAN VALIDASI SPJ
// PELAJARAN 20B.3
// =====================================

function perbaruiRingkasanDokumen() {

    const tabelDokumen =
        document.getElementById(
            "ringkasan-dokumen"
        );

    if (!tabelDokumen) return;

    // Membersihkan tampilan sebelumnya
    tabelDokumen.replaceChildren();

    // Mengambil kelompok dokumen
    const kelompok = buatKelompokDokumen();

    let dataSPJ;

    // Membaca nominal SPJ tersimpan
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


    // Menampilkan setiap dokumen
    for (const [kunci, dokumen] of kelompok) {

        const baris = tabelDokumen.insertRow();

        // Kolom 1 - Nomor urut
        baris.insertCell().textContent =
            nomor++;

        // Kolom 2 - Nomor surat belanja
        baris.insertCell().textContent =
            dokumen.nomorSurat || "—";

        // Kolom 3 - Dokumen faktur
        baris.insertCell().textContent =
            dokumen.dokumenFaktur;

        // Kolom 4 - Jumlah rincian
        baris.insertCell().textContent =
            dokumen.jumlahRincian;

        // Kolom 5 - Subtotal belanja
        baris.insertCell().textContent =
            Number.isSafeInteger(dokumen.totalSen)
                ? formatRupiah(
                    dokumen.totalSen, true
                )
                : "Nilai tidak valid";


        // =================================
        // KOLOM 6 - NOMINAL SPJ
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

        kolomSPJ.appendChild(inputSPJ);


        // =================================
        // KOLOM 7 DAN 8
        // SELISIH DAN STATUS VALIDASI
        // =================================

        const kolomSelisih = baris.insertCell();

        const kolomStatus = baris.insertCell();


        // Fungsi validasi setiap dokumen
        function validasi(belumSimpan = false) {

            kolomSelisih.textContent = "—";

            kolomStatus.className =
                "status-dokumen status-netral";


            // Memeriksa kelengkapan dokumen
            if (inputSPJ.disabled) {

                kolomStatus.textContent =
                    inputSPJ.placeholder;

                return;

            }


            // Memeriksa subtotal belanja
            if (!Number.isSafeInteger(
                dokumen.totalSen
            )) {

                kolomStatus.textContent =
                    "Total tidak valid";

                return;

            }


            // Membaca nominal SPJ
            const teks =
                inputSPJ.value.trim();

            const spjSen = bacaHarga(teks);


            // Memeriksa format nominal
            if (teks !== "" &&
                (!Number.isSafeInteger(spjSen) ||
                spjSen < 0)) {

                kolomStatus.textContent =
                    "Nominal tidak valid";

                kolomStatus.className =
                    "status-dokumen status-selisih";

                return;

            }


            // Memeriksa keberhasilan penyimpanan
            if (!belumSimpan &&
                inputSPJ.getAttribute(
                    "aria-invalid"
                ) === "true") {

                kolomStatus.textContent =
                    "Gagal disimpan";

                kolomStatus.className =
                    "status-dokumen status-selisih";

                return;

            }


            // Jika nominal belum diisi
            if (teks === "") {

                kolomStatus.textContent =
                    belumSimpan
                        ? "Belum disimpan"
                        : "Belum diisi";

                return;

            }


            // Menghitung selisih SPJ
            const selisihSen =
                spjSen - dokumen.totalSen;


            // Menampilkan selisih
            kolomSelisih.textContent =
                formatRupiah(
                    selisihSen, true
                );


            // Menentukan status validasi
            const status =
                selisihSen === 0
                    ? "Sesuai"
                    : selisihSen > 0
                        ? "Belanja kurang"
                        : "Belanja lebih";


            kolomStatus.textContent =
                belumSimpan
                    ? status + " (belum disimpan)"
                    : status;


            // Menentukan warna status
            kolomStatus.className =
                "status-dokumen " +
                (
                    belumSimpan
                        ? "status-netral"
                        : selisihSen === 0
                            ? "status-sesuai"
                            : "status-selisih"
                );

        }


        // =================================
        // MEMERIKSA KELENGKAPAN DOKUMEN
        // =================================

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

            // Memulihkan nominal SPJ tersimpan
            if (dataSPJ.has(kunci)) {

                inputSPJ.value = formatRupiah(

                    dataSPJ.get(kunci),

                    true

                ).replace(/^Rp\s*/, "");

            }


            // Mengaktifkan format rupiah otomatis
            aktifkanFormatRupiah(
                inputSPJ,
                function () {}
            );


            // Menghitung selisih saat mengetik
            inputSPJ.addEventListener(

                "input",

                function () {

                    validasi(true);

                }

            );


            // Menyimpan dan memvalidasi SPJ
            inputSPJ.addEventListener(

                "blur",

                function () {

                    simpanSPJPerDokumen(
                        kunci,
                        inputSPJ
                    );

                    validasi();

                    perbaruiGrafikSPJ();

                }

            );


            // Menyimpan menggunakan tombol Enter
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


        // Menampilkan hasil validasi awal
        validasi();

    }


    // =================================
    // JIKA BELUM ADA DOKUMEN BELANJA
    // =================================

    if (kelompok.size === 0) {

        const kolom =
            tabelDokumen.insertRow().insertCell();

        kolom.colSpan = 8;

        kolom.textContent =
            "Belum ada dokumen belanja.";

    }

}

// =====================================
// 11. EVENT LISTENER
// =====================================

// Perhitungan jumlah harga otomatis
jumlahBarang.addEventListener(
    "input",
    hitungTotal
);

hargaSatuan.addEventListener(
    "input",
    hitungTotal
);


// Tombol Simpan Barang
tombolSimpan.addEventListener(
    "click",
    simpanBarang
);


// Rekonsiliasi keseluruhan
nominalSPJ.addEventListener(
    "input",
    hitungTotalBelanja
);


// Mengembalikan kondisi formulir
jumlahBarang.form.addEventListener(

    "reset",

    function () {

        jumlahHarga.value = "Rp 0";

        barisDiedit = null;

        tombolSimpan.textContent = "Simpan Barang";

    }

);


// Mengaktifkan format rupiah otomatis
aktifkanFormatRupiah(
    hargaSatuan,
    hitungTotal
);

aktifkanFormatRupiah(
    nominalSPJ,
    hitungTotalBelanja
);


// Menyimpan nominal SPJ keseluruhan
nominalSPJ.addEventListener(
    "input",
    simpanDataLokal
);

nominalSPJ.addEventListener(
    "blur",
    simpanDataLokal
);


// Mengaktifkan navigasi
tombolNavigasi.forEach(tombol => {

    tombol.addEventListener(

        "click",

        () => tampilkanHalaman(
            tombol.dataset.target
        )

    );

});


// =====================================
// 12. MENJALANKAN PROGRAM PERTAMA KALI
// =====================================

// Memulihkan seluruh data barang
muatDataLokal();

// Menghitung jumlah harga
hitungTotal();

// Menghitung total dan ringkasan dokumen
hitungTotalBelanja();

// Menampilkan halaman awal
tampilkanHalaman("halaman-dashboard");

// =====================================
// 13. PENCARIAN DAN FILTER TRANSAKSI
// PELAJARAN 20C
// =====================================


// Fungsi menjalankan pencarian dan filter

function perbaruiFilterBelanja() {

    // Mengambil elemen pencarian

    const kolomCari =
        document.getElementById("cari-belanja");

    const tanggalAwal =
        document.getElementById("filter-tanggal-awal");

    const tanggalAkhir =
        document.getElementById("filter-tanggal-akhir");

    const jumlahHasil =
        document.getElementById("jumlah-hasil-filter");

    const totalHasil =
        document.getElementById("total-hasil-filter");


    // Memastikan seluruh elemen tersedia

    if (!kolomCari ||
        !tanggalAwal ||
        !tanggalAkhir ||
        !jumlahHasil ||
        !totalHasil) {

        return;

    }


    // Membaca kata kunci pencarian

    const kataKunci =
        kolomCari.value.trim().toLowerCase();


    // Membaca rentang tanggal

    const mulai = tanggalAwal.value;

    const selesai = tanggalAkhir.value;


    // Menghitung jumlah data

    let jumlahTampil = 0;

    let totalFilterSen = 0;

    const jumlahSemua =
        tabelPenerimaan.rows.length;


    // Memeriksa rentang tanggal

    if (mulai && selesai && mulai > selesai) {

        for (const baris of tabelPenerimaan.rows) {

            baris.hidden = true;

        }

        jumlahHasil.textContent =
            "Tanggal awal tidak boleh melebihi tanggal akhir.";

        totalHasil.textContent = "—";
        perbaruiPratinjauLaporan();
        

        return;

    }


    // Membaca seluruh baris penerimaan barang

    for (const baris of tabelPenerimaan.rows) {


        // Mengambil data dari tabel

        const namaBarang =
            baris.cells[1].textContent;

        const tanggal =
            baris.cells[2].textContent;

        const satuan =
            baris.cells[3].textContent;

        const surat =
            baris.cells[7].textContent;

        const faktur =
            baris.cells[8].textContent;

        const dasar =
            baris.cells[9].textContent;

        const keterangan =
            baris.cells[10].textContent;


        // Menggabungkan data pencarian

        const teksPencarian = [

            namaBarang,
            tanggal,
            satuan,
            surat,
            faktur,
            dasar,
            keterangan

        ].join(" ").toLowerCase();


        // Memeriksa kesesuaian kata kunci

        const cocokKata =
            teksPencarian.includes(kataKunci);


        // Memeriksa tanggal awal

        const cocokTanggalAwal =
            !mulai || tanggal >= mulai;


        // Memeriksa tanggal akhir

        const cocokTanggalAkhir =
            !selesai || tanggal <= selesai;


        // Menggabungkan seluruh kondisi

        const cocok =
            cocokKata &&
            cocokTanggalAwal &&
            cocokTanggalAkhir;


        // Menampilkan atau menyembunyikan baris

        baris.hidden = !cocok;


        // Menghitung hasil pencarian

        if (cocok) {

            jumlahTampil++;

            totalFilterSen +=
                Number(baris.dataset.totalSen);

        }

    }


    // Menampilkan informasi hasil pencarian

    if (jumlahTampil === 0) {

        jumlahHasil.textContent =
            "Tidak ditemukan transaksi yang sesuai.";

    } else {

        jumlahHasil.textContent =
            "Menampilkan " +
            jumlahTampil +
            " dari " +
            jumlahSemua +
            " rincian barang";

    }


    // Menampilkan total hasil pencarian

    totalHasil.textContent =
        Number.isSafeInteger(totalFilterSen)
            ? formatRupiah(totalFilterSen, true)
            : "Nilai tidak valid";
    
// Memperbarui laporan belanja
    perbaruiPratinjauLaporan();
}

// =====================================
// MENGOSONGKAN FILTER TRANSAKSI
// =====================================

function resetFilterBelanja() {

    document.getElementById(
        "cari-belanja"
    ).value = "";

    document.getElementById(
        "filter-tanggal-awal"
    ).value = "";

    document.getElementById(
        "filter-tanggal-akhir"
    ).value = "";

    perbaruiFilterBelanja();

}


// =====================================
// MENGAKTIFKAN PENCARIAN DAN FILTER
// =====================================

const inputCariBelanja =
    document.getElementById("cari-belanja");

const inputTanggalAwal =
    document.getElementById("filter-tanggal-awal");

const inputTanggalAkhir =
    document.getElementById("filter-tanggal-akhir");

const tombolResetFilter =
    document.getElementById("reset-filter-belanja");


if (inputCariBelanja &&
    inputTanggalAwal &&
    inputTanggalAkhir &&
    tombolResetFilter) {

    // Pencarian otomatis saat mengetik

    inputCariBelanja.addEventListener(

        "input",

        perbaruiFilterBelanja

    );


    // Filter tanggal awal

    inputTanggalAwal.addEventListener(

        "change",

        perbaruiFilterBelanja

    );


    // Filter tanggal akhir

    inputTanggalAkhir.addEventListener(

        "change",

        perbaruiFilterBelanja

    );


    // Tombol reset filter

    tombolResetFilter.addEventListener(

        "click",

        resetFilterBelanja

    );


    // Menampilkan kondisi awal

    perbaruiFilterBelanja();

}

// =====================================
// 14. PRATINJAU LAPORAN BELANJA
// PELAJARAN 20D.1
// =====================================


// Mengubah format tanggal laporan

function formatTanggalLaporan(tanggal) {

    if (!tanggal) return "—";

    const bagian = tanggal.split("-");

    if (bagian.length !== 3) {
        return tanggal;
    }

    return bagian[2] + "/" +
        bagian[1] + "/" +
        bagian[0];

}


// Membuat laporan belanja otomatis

function perbaruiPratinjauLaporan() {

    // Mengambil elemen laporan

    const tabelLaporan =
        document.getElementById(
            "data-laporan-belanja"
        );

    const totalLaporan =
        document.getElementById(
            "total-laporan-belanja"
        );

    const periodeLaporan =
        document.getElementById(
            "periode-laporan-belanja"
        );

    const jumlahData =
        document.getElementById(
            "jumlah-data-laporan"
        );


    // Memastikan elemen tersedia

    if (!tabelLaporan ||
        !totalLaporan ||
        !periodeLaporan ||
        !jumlahData ||
        !tabelPenerimaan) {

        return;

    }


    // Mengosongkan laporan sebelumnya

    tabelLaporan.replaceChildren();


    // Membaca filter tanggal

    const awal =
        document.getElementById(
            "filter-tanggal-awal"
        ).value;

    const akhir =
        document.getElementById(
            "filter-tanggal-akhir"
        ).value;


    // Memeriksa rentang tanggal

    if (awal && akhir && awal > akhir) {

        periodeLaporan.textContent =
            "Rentang tanggal tidak valid";

        jumlahData.textContent =
            "Periksa kembali filter tanggal.";

        totalLaporan.textContent = "—";

        return;

    }


    // Menampilkan periode laporan

    if (awal && akhir) {

        periodeLaporan.textContent =
            "Periode: " +
            formatTanggalLaporan(awal) +
            " - " +
            formatTanggalLaporan(akhir);

    } else if (awal) {

        periodeLaporan.textContent =
            "Periode mulai: " +
            formatTanggalLaporan(awal);

    } else if (akhir) {

        periodeLaporan.textContent =
            "Periode sampai: " +
            formatTanggalLaporan(akhir);

    } else {

        periodeLaporan.textContent =
            "Periode: Seluruh tanggal";

    }


    // Mengambil data yang sesuai filter

    const daftarBarang = Array.from(
        tabelPenerimaan.rows
    ).filter(function (baris) {

        return !baris.hidden;

    });


    // Mengurutkan berdasarkan tanggal

    daftarBarang.sort(function (a, b) {

        return a.cells[2].textContent.localeCompare(
            b.cells[2].textContent
        );

    });


    let nomor = 1;

    let totalSen = 0;


    // Menampilkan seluruh data laporan

    for (const sumber of daftarBarang) {

        const baris =
            tabelLaporan.insertRow();


        // Kolom 1 - Nomor urut

        baris.insertCell().textContent =
            nomor++;


        // Kolom 2 - Tanggal penerimaan

        baris.insertCell().textContent =
            formatTanggalLaporan(
                sumber.cells[2].textContent
            );


        // Kolom 3 - Nomor surat belanja

        baris.insertCell().textContent =
            sumber.cells[7].textContent;


        // Kolom 4 - Dokumen faktur

        baris.insertCell().textContent =
            sumber.cells[8].textContent;


        // Kolom 5 - Dasar penerimaan

        baris.insertCell().textContent =
            sumber.cells[9].textContent;


        // Kolom 6 - Nama barang

        baris.insertCell().textContent =
            sumber.cells[1].textContent;


        // Kolom 7 - Satuan

        baris.insertCell().textContent =
            sumber.cells[3].textContent;


        // Kolom 8 - Jumlah barang

        baris.insertCell().textContent =
            sumber.cells[4].textContent;


        // Kolom 9 - Harga satuan

        baris.insertCell().textContent =
            sumber.cells[5].textContent;


        // Kolom 10 - Jumlah harga

        baris.insertCell().textContent =
            sumber.cells[6].textContent;


        // Kolom 11 - Keterangan

        baris.insertCell().textContent =
            sumber.cells[10].textContent;


        // Menjumlahkan nilai belanja

        totalSen +=
            Number(sumber.dataset.totalSen);

    }


    // Apabila tidak ditemukan data

    if (daftarBarang.length === 0) {

        const kolom =
            tabelLaporan.insertRow().insertCell();

        kolom.colSpan = 11;

        kolom.textContent =
            "Tidak ada data laporan yang sesuai.";

    }


    // Menampilkan jumlah rincian

    jumlahData.textContent =
        "Jumlah rincian: " +
        daftarBarang.length;


    // Menampilkan total laporan

    totalLaporan.textContent =
        Number.isSafeInteger(totalSen)
            ? formatRupiah(totalSen, true)
            : "Nilai tidak valid";

}


// Menampilkan laporan ketika aplikasi dibuka

perbaruiPratinjauLaporan();

// =====================================
// 15. DASHBOARD VALIDASI SPJ
// =====================================

function perbaruiGrafikSPJ() {

    const grafik =
        document.getElementById("grafik-spj");

    if (!grafik) return;

    const kelompok = buatKelompokDokumen();

    const jumlah = [0, 0, 0, 0];

    let dataSPJ = null;

    try {

        dataSPJ = bacaSPJPerDokumen();

    } catch (error) {

        console.error(
            "SPJ Dashboard gagal dibaca",
            error
        );

    }

    // Memeriksa status setiap dokumen

    for (const [kunci, dokumen] of kelompok) {

        if (kunci === "tanpa-faktur" ||
            !dokumen.nomorSurat ||
            !Number.isSafeInteger(dokumen.totalSen) ||
            !dataSPJ ||
            !dataSPJ.has(kunci)) {

            jumlah[3]++;
            continue;

        }

        const selisih =
            dataSPJ.get(kunci) -
            dokumen.totalSen;

        if (selisih === 0) {

            jumlah[0]++;

        } else if (selisih > 0) {

            jumlah[1]++;

        } else {

            jumlah[2]++;

        }

    }

    // Menghitung persentase

    const total = kelompok.size;

    const persen = jumlah.map(
        n => total ? n / total * 100 : 0
    );

    const warna = [
        "#35d57c",
        "#f5db48",
        "#f05283",
        "#64748b"
    ];

    const nama = [
        "sesuai",
        "kurang",
        "lebih",
        "belum"
    ];

    let awal = 0;

    const segmen = [];

    // Membuat grafik dan indikator

    for (let i = 0; i < 4; i++) {

        const akhir = awal + persen[i];

        if (jumlah[i] > 0) {

            segmen.push(
                `${warna[i]} ${awal}% ${akhir}%`
            );

        }

        awal = akhir;

        document.getElementById(
            "jumlah-spj-" + nama[i]
        ).textContent =
            jumlah[i] + " kelompok";

        document.getElementById(
            "bar-spj-" + nama[i]
        ).style.width =
            persen[i] + "%";

    }

    // Menampilkan warna donut chart

    if (total === 0) {

        grafik.style.background = "#2e414b";

    } else if (segmen.length === 1) {

        grafik.style.background =
            warna[jumlah.findIndex(n => n > 0)];

    } else {

        grafik.style.background =
            `conic-gradient(${segmen.join(", ")})`;

    }

    // Menampilkan persentase

    document.getElementById(
        "persen-spj"
    ).textContent = total

        ? persen[0].toLocaleString("id-ID", {
            maximumFractionDigits: 1
        }) + "%"

        : "—";

    // Menampilkan total kelompok

    document.getElementById(
        "jumlah-dokumen-spj"
    ).textContent = total;

    // Menampilkan informasi grafik

    document.getElementById(
        "catatan-grafik-spj"
    ).textContent = !dataSPJ

        ? "Penyimpanan SPJ tidak dapat dibaca."

        : "Cakupan: seluruh transaksi tersimpan, " +
          "belum mengikuti pilihan periode.";
    // Memperbarui kartu statistik
perbaruiKartuDashboard(kelompok, jumlah);
perbaruiGrafikBelanjaBulanan();
perbaruiTransaksiTerbaru();
    
}

// Menjalankan grafik pertama kali

perbaruiGrafikSPJ();

// =====================================
// 16. DYNAMIC STATISTICS CARDS
// UI.05
// =====================================

function perbaruiKartuDashboard(kelompok, jumlah) {

    // Menghitung jumlah rincian barang

    const rincian =
        tabelPenerimaan.rows.length;


    // Menghitung total belanja

    let totalSen = 0;

    for (const dokumen of kelompok.values()) {

        totalSen += dokumen.totalSen;

    }


    // Menentukan nilai setiap kartu

    const nilai = {

        "stat-rincian":
            rincian.toLocaleString("id-ID"),


        "stat-total-belanja":
            Number.isSafeInteger(totalSen)

                ? formatRupiah(totalSen, true)

                : "Nilai tidak valid",


        "stat-dokumen":
            kelompok.size.toLocaleString("id-ID"),


        "stat-spj-sesuai":
            jumlah[0] + " / " + kelompok.size

    };


    // Menampilkan nilai pada setiap kartu

    for (const [id, teks] of Object.entries(nilai)) {

        const elemen =
            document.getElementById(id);

        if (elemen) {

            elemen.textContent = teks;

        }

    }

}

// =====================================
// 17. GRAFIK BELANJA BULANAN
// UI.06
// =====================================

function perbaruiGrafikBelanjaBulanan() {

    // Mengambil elemen HTML

    const wadah = document.getElementById(
        "batang-belanja-bulanan"
    );

    const skala = document.getElementById(
        "skala-grafik-belanja"
    );

    const pilihanTahun =
        document.getElementById("tahun");

    if (!wadah || !skala || !pilihanTahun) {
        return;
    }


    // Daftar nama bulan

    const bulanLengkap = [

        "Januari", "Februari", "Maret",
        "April", "Mei", "Juni",
        "Juli", "Agustus", "September",
        "Oktober", "November", "Desember"

    ];

    const bulanSingkat = [

        "Jan", "Feb", "Mar", "Apr",
        "Mei", "Jun", "Jul", "Agu",
        "Sep", "Okt", "Nov", "Des"

    ];


    // Membaca pilihan tahun

    const tahun = pilihanTahun.value;


    // Menyiapkan data 12 bulan

    const totalBulanan =
        Array(12).fill(0);

    const jumlahBulanan =
        Array(12).fill(0);

    let dataValid = true;


    // Membaca seluruh transaksi

    for (const baris of tabelPenerimaan.rows) {

        const tanggal =
            baris.cells[2].textContent.trim();

        const bagian = tanggal.split("-");

        const tahunBarang = bagian[0];

        const bulanBarang =
            Number(bagian[1]) - 1;

        const totalSen =
            Number(baris.dataset.totalSen);


        // Memeriksa tahun transaksi

        if (tahunBarang !== tahun) {
            continue;
        }


        // Memeriksa data transaksi

        if (!Number.isInteger(bulanBarang) ||
            bulanBarang < 0 ||
            bulanBarang > 11 ||
            !Number.isSafeInteger(totalSen) ||
            totalSen < 0) {

            dataValid = false;
            continue;

        }


        // Menghitung belanja per bulan

        totalBulanan[bulanBarang] += totalSen;

        jumlahBulanan[bulanBarang]++;

    }


    // Menghitung total tahunan

    const totalTahunan =
        totalBulanan.reduce(
            (a, b) => a + b, 0
        );


    // Membersihkan grafik sebelumnya

    wadah.replaceChildren();

    skala.replaceChildren();


    // Menampilkan tahun grafik

    document.getElementById(
        "tahun-grafik-belanja"
    ).textContent = "TAHUN " + tahun;


    // Menangani nilai yang tidak valid

    if (!dataValid ||
        !Number.isSafeInteger(totalTahunan)) {

        document.getElementById(
            "total-belanja-tahunan"
        ).textContent = "Nilai tidak valid";

        document.getElementById(
            "nama-bulan-grafik"
        ).textContent = "Data bermasalah";

        document.getElementById(
            "nominal-bulan-grafik"
        ).textContent = "—";

        document.getElementById(
            "jumlah-transaksi-bulan"
        ).textContent = "—";

        document.getElementById(
            "catatan-grafik-belanja"
        ).textContent =
            "Periksa kembali data transaksi.";

        return;

    }


    // Menampilkan total tahunan

    document.getElementById(
        "total-belanja-tahunan"
    ).textContent =
        formatRupiah(totalTahunan, true);


    // Menentukan skala maksimum grafik

    const maksimum =
        Math.max(...totalBulanan);

    const batasGrafik = maksimum || 100;


    // Membuat angka skala grafik

    for (let i = 4; i >= 0; i--) {

        const nilai =
            batasGrafik * i / 4 / 100;

        const teks = document.createElement(
            "span"
        );

        teks.textContent =
            nilai.toLocaleString("id-ID", {

                notation: "compact",

                maximumFractionDigits: 1

            });

        skala.appendChild(teks);

    }


    // Menampilkan rincian bulan

    function tampilkanRincianBulan(indeks) {

        document.getElementById(
            "nama-bulan-grafik"
        ).textContent =
            bulanLengkap[indeks] + " " + tahun;


        document.getElementById(
            "nominal-bulan-grafik"
        ).textContent =
            formatRupiah(
                totalBulanan[indeks], true
            );


        document.getElementById(
            "jumlah-transaksi-bulan"
        ).textContent =
            jumlahBulanan[indeks] +
            " rincian barang";


        // Memperbarui bulan yang aktif

        wadah.querySelectorAll(
            ".batang-bulan"
        ).forEach(function (tombol, i) {

            tombol.classList.toggle(
                "aktif", i === indeks
            );

            tombol.setAttribute(
                "aria-pressed",
                String(i === indeks)
            );

        });

    }


    // Membuat 12 batang grafik

    for (let i = 0; i < 12; i++) {

        const persentase =
            totalBulanan[i] /
            batasGrafik * 100;


        // Membuat tombol bulan

        const tombol =
            document.createElement("button");

        tombol.type = "button";

        tombol.className = "batang-bulan";

        tombol.title =
            bulanLengkap[i] + ": " +
            formatRupiah(totalBulanan[i], true);

        tombol.setAttribute(
            "aria-label",
            tombol.title
        );


        // Membuat background batang

        const track =
            document.createElement("div");

        track.className = "batang-track";


        // Membuat isi batang

        const isi =
            document.createElement("div");

        isi.className = "batang-isi";

        isi.style.setProperty(

            "--tinggi",

            persentase + "%"

        );


        // Membuat nama bulan

        const label =
            document.createElement("span");

        label.className = "batang-nama";

        label.textContent =
            bulanSingkat[i];


        // Menggabungkan elemen

        track.appendChild(isi);

        tombol.appendChild(track);

        tombol.appendChild(label);

        wadah.appendChild(tombol);


        // Menampilkan rincian saat diklik

        tombol.addEventListener(

            "click",

            function () {

                tampilkanRincianBulan(i);

            }

        );

    }


    // Memilih bulan dengan belanja tertinggi

    const bulanAktif =
        totalBulanan.indexOf(maksimum);

    tampilkanRincianBulan(bulanAktif);


    // Menampilkan keterangan grafik

    document.getElementById(
        "catatan-grafik-belanja"
    ).textContent = maksimum > 0

        ? "Klik batang grafik untuk melihat " +
          "nominal belanja setiap bulan."

        : "Belum ada nilai belanja positif " +
          "pada tahun yang dipilih.";

}


// =====================================
// MENGHUBUNGKAN PILIHAN TAHUN
// =====================================

const pilihanTahunGrafik =
    document.getElementById("tahun");

if (pilihanTahunGrafik) {

    pilihanTahunGrafik.addEventListener(

        "change",

        perbaruiGrafikBelanjaBulanan

    );

}


// Menampilkan grafik pertama kali

perbaruiGrafikBelanjaBulanan();

// =====================================
// 18. RECENT TRANSACTIONS
// UI.07
// =====================================

function perbaruiTransaksiTerbaru() {

    // Mengambil elemen HTML

    const wadah = document.getElementById(
        "daftar-transaksi-terbaru"
    );

    const informasi = document.getElementById(
        "info-transaksi-terbaru"
    );

    if (!wadah || !informasi ||
        !tabelPenerimaan) {

        return;

    }


    // Mengosongkan tampilan sebelumnya

    wadah.replaceChildren();


    // Mengambil seluruh transaksi

    const semuaTransaksi = Array.from(
        tabelPenerimaan.rows
    );


    // Mengurutkan tanggal terbaru

    const transaksiTerbaru = semuaTransaksi

        .sort(function (a, b) {

            const tanggalA =
                a.cells[2].textContent;

            const tanggalB =
                b.cells[2].textContent;

            return tanggalB.localeCompare(
                tanggalA
            ) ||
                b.sectionRowIndex -
                a.sectionRowIndex;

        })

        .slice(0, 5);


    // Apabila belum ada transaksi

    if (transaksiTerbaru.length === 0) {

        const pesan =
            document.createElement("p");

        pesan.className =
            "transaksi-terbaru-kosong";

        pesan.textContent =
            "Belum ada transaksi penerimaan barang.";

        wadah.appendChild(pesan);

        informasi.textContent = "0 transaksi";

        return;

    }


    // Menampilkan transaksi terbaru

    for (const sumber of transaksiTerbaru) {

        // Membaca data barang

        const nama =
            sumber.cells[1].textContent;

        const tanggal =
            sumber.cells[2].textContent;

        const satuan =
            sumber.cells[3].textContent;

        const jumlah =
            sumber.cells[4].textContent;

        const faktur =
            sumber.cells[8].textContent;

        const totalSen =
            Number(sumber.dataset.totalSen);


        // Membuat kartu transaksi

        const item =
            document.createElement("div");

        item.className =
            "item-transaksi-terbaru";


        // Membuat wadah ikon

        const ikon =
            document.createElement("div");

        ikon.className =
            "ikon-transaksi-terbaru";

        ikon.setAttribute(
            "aria-hidden", "true"
        );


        // Ikon SVG barang
        // Kode SVG ini bersifat tetap

        ikon.innerHTML = `
            <svg viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.8"
                stroke-linecap="round"
                stroke-linejoin="round">

                <path d="M12 3 3 8v8l9 5 9-5V8z"/>
                <path d="m3 8 9 5 9-5"/>
                <path d="M12 13v8"/>

            </svg>
        `;


        // Membuat detail transaksi

        const detail =
            document.createElement("div");

        detail.className =
            "detail-transaksi-terbaru";


        // Nama barang

        const judul =
            document.createElement("strong");

        judul.textContent = nama;


        // Jumlah dan tanggal

        const keterangan =
            document.createElement("span");

        keterangan.textContent =

            jumlah + " " + satuan +

            " • " +

            formatTanggalLaporan(tanggal);


        // Dokumen faktur

        const dokumen =
            document.createElement("span");

        dokumen.textContent =
            faktur || "Belum memiliki faktur";


        // Menggabungkan detail barang

        detail.appendChild(judul);

        detail.appendChild(keterangan);

        detail.appendChild(dokumen);


        // Menampilkan nominal belanja

        const nominal =
            document.createElement("strong");

        nominal.className =
            "nominal-transaksi-terbaru";

        nominal.textContent =
            Number.isSafeInteger(totalSen)

                ? formatRupiah(totalSen, true)

                : "Nilai tidak valid";


        // Menggabungkan seluruh komponen

        item.appendChild(ikon);

        item.appendChild(detail);

        item.appendChild(nominal);

        wadah.appendChild(item);

    }


    // Menampilkan jumlah rincian

    informasi.textContent =

        "Menampilkan " +

        transaksiTerbaru.length +

        " dari " +

        semuaTransaksi.length +

        " rincian";

}


// =====================================
// TOMBOL LIHAT SEMUA TRANSAKSI
// =====================================

const tombolLihatSemuaTransaksi =
    document.getElementById(
        "lihat-semua-transaksi"
    );

if (tombolLihatSemuaTransaksi) {

    tombolLihatSemuaTransaksi.addEventListener(

        "click",

        function () {

            resetFilterBelanja();

            tampilkanHalaman(
                "halaman-belanja"
            );

        }

    );

}


// Menampilkan transaksi pertama kali

perbaruiTransaksiTerbaru();

// =====================================
// 19. PAGINATION TABEL TRANSAKSI
// UI.08C.2
// =====================================

(function () {

    // 01. Mengambil elemen HTML

    const tabel = document.getElementById(
        "daftar-penerimaan"
    );

    const pilihanJumlah =
        document.getElementById(
            "jumlah-data-halaman"
        );

    const informasi =
        document.getElementById(
            "informasi-pagination"
        );

    const nomorHalaman =
        document.getElementById(
            "nomor-halaman-aktif"
        );

    const tombolSebelumnya =
        document.getElementById(
            "halaman-sebelumnya"
        );

    const tombolSelanjutnya =
        document.getElementById(
            "halaman-selanjutnya"
        );


    // 02. Memastikan elemen tersedia

    if (!tabel ||
        !pilihanJumlah ||
        !informasi ||
        !nomorHalaman ||
        !tombolSebelumnya ||
        !tombolSelanjutnya) {

        console.warn(
            "Elemen pagination belum lengkap."
        );

        return;

    }


    // 03. Menentukan halaman awal

    let halamanAktif = 1;


    // 04. Fungsi memperbarui pagination

    function perbaruiPagination() {

        // Membaca jumlah data per halaman

        const pilihan =
            Number(pilihanJumlah.value);

        const batas =
            Number.isSafeInteger(pilihan)
            && pilihan > 0

                ? pilihan

                : 10;


        // Mengambil seluruh baris transaksi

        const semuaBaris =
            Array.from(tabel.rows);


        // Mengambil baris hasil pencarian
        // tanpa mengganggu filter lama

        const hasilFilter =
            semuaBaris.filter(function (baris) {

                return !baris.hidden;

            });


        // Menghitung jumlah hasil filter

        const jumlahData =
            hasilFilter.length;


        // Menghitung total halaman

        const totalHalaman =
            Math.ceil(jumlahData / batas);


        // Memastikan halaman masih valid

        halamanAktif = Math.max(

            1,

            Math.min(
                halamanAktif,
                Math.max(1, totalHalaman)
            )

        );


        // Menghitung batas awal dan akhir

        const awal =
            (halamanAktif - 1) * batas;

        const akhir =
            Math.min(
                awal + batas,
                jumlahData
            );


        // Menentukan baris halaman aktif

        const barisAktif = new Set(

            hasilFilter.slice(awal, akhir)

        );


        // Menampilkan baris halaman aktif
        // menggunakan class khusus

        for (const baris of semuaBaris) {

            baris.classList.toggle(

                "pagination-tersembunyi",

                !baris.hidden &&
                !barisAktif.has(baris)

            );

        }


        // Menampilkan informasi pagination

        if (jumlahData === 0) {

            informasi.textContent =
                "Menampilkan 0 rincian barang";

            nomorHalaman.textContent =
                "0 / 0";

        } else {

            informasi.textContent =

                "Menampilkan " +

                (awal + 1) +

                "–" +

                akhir +

                " dari " +

                jumlahData +

                " rincian barang";

            nomorHalaman.textContent =

                halamanAktif +

                " / " +

                totalHalaman;

        }


        // Mengatur kondisi tombol

        tombolSebelumnya.disabled =
            halamanAktif <= 1;

        tombolSelanjutnya.disabled =
            halamanAktif >= totalHalaman;

    }


    // 05. Mengubah jumlah data per halaman

    pilihanJumlah.addEventListener(

        "change",

        function () {

            halamanAktif = 1;

            perbaruiPagination();

        }

    );


    // 06. Tombol halaman sebelumnya

    tombolSebelumnya.addEventListener(

        "click",

        function () {

            if (halamanAktif > 1) {

                halamanAktif--;

                perbaruiPagination();

            }

        }

    );


    // 07. Tombol halaman selanjutnya

    tombolSelanjutnya.addEventListener(

        "click",

        function () {

            halamanAktif++;

            perbaruiPagination();

        }

    );


    // 08. Memantau perubahan tabel
    // Simpan, Edit, Hapus dan Filter

    const pemantauTabel =
        new MutationObserver(function () {

            halamanAktif = 1;

            perbaruiPagination();

        });


    // Memantau perubahan data dan filter

    pemantauTabel.observe(tabel, {

        childList: true,

        subtree: true,

        characterData: true,

        attributes: true,

        attributeFilter: ["hidden"]

    });


    // 09. Menjalankan pagination pertama kali

    perbaruiPagination();


    console.log(
        "Pagination transaksi berhasil diaktifkan."
    );

})();

// =====================================
// 20. TOAST NOTIFICATION
// UI.09C.2
// =====================================

function tampilkanToast(
    judul,
    pesan,
    jenis = "sukses",
    durasi = 4000
) {

    // 01. Mengambil wadah notifikasi

    let container =
        document.getElementById("toast-container");


    // Membuat wadah jika belum tersedia

    if (!container) {

        container =
            document.createElement("div");

        container.id = "toast-container";

        document.body.appendChild(container);

    }


    // 02. Menentukan ikon notifikasi

    const daftarIkon = {

        sukses: "✓",

        info: "ⓘ",

        peringatan: "!",

        error: "×"

    };


    // 03. Membuat kartu notifikasi

    const toast =
        document.createElement("div");

    toast.className =
        "toast-notifikasi " + jenis;


    // 04. Membuat ikon

    const ikon =
        document.createElement("div");

    ikon.className = "toast-ikon";

    ikon.textContent =
        daftarIkon[jenis] || "ⓘ";

    ikon.setAttribute("aria-hidden", "true");


    // 05. Membuat wadah isi notifikasi

    const isi =
        document.createElement("div");

    isi.className = "toast-isi";

    isi.setAttribute(
        "role",
        jenis === "error" ? "alert" : "status"
    );


    // 06. Membuat judul

    const judulToast =
        document.createElement("strong");

    judulToast.className = "toast-judul";

    judulToast.textContent = judul;


    // 07. Membuat pesan

    const pesanToast =
        document.createElement("span");

    pesanToast.className = "toast-pesan";

    pesanToast.textContent = pesan;


    // 08. Membuat tombol tutup

    const tombolTutup =
        document.createElement("button");

    tombolTutup.type = "button";

    tombolTutup.className = "toast-tutup";

    tombolTutup.textContent = "×";

    tombolTutup.setAttribute(
        "aria-label",
        "Tutup notifikasi"
    );


    // 09. Menggabungkan elemen

    isi.appendChild(judulToast);

    isi.appendChild(pesanToast);

    toast.appendChild(ikon);

    toast.appendChild(isi);

    toast.appendChild(tombolTutup);

    container.appendChild(toast);


    // 10. Menutup notifikasi

    let timer;

    function tutupToast() {

        clearTimeout(timer);

        toast.remove();

    }

    tombolTutup.addEventListener(
        "click",
        tutupToast
    );


    // 11. Menutup secara otomatis

    if (durasi > 0) {

        timer = setTimeout(
            tutupToast,
            durasi
        );

    }

}


// =====================================
// NOTIFIKASI HASIL PENYIMPANAN
// =====================================

function notifikasiHasilTransaksi(
    judul,
    pesan,
    jenis
) {

    if (!penyimpananAktif) {

        tampilkanToast(

            "Penyimpanan gagal",

            "Perubahan pada tabel belum tersimpan. " +
            "Catat data sebelum memuat ulang halaman.",

            "error",

            0

        );

        return;

    }

    tampilkanToast(
        judul,
        pesan,
        jenis
    );

}

// =====================================
// 21. CUSTOM CONFIRMATION DIALOG
// UI.09C.3
// =====================================

function konfirmasiHapusBarang(baris) {

    // Mengambil elemen dialog

    const dialog = document.getElementById(
        "dialog-hapus-barang"
    );


    // Pengamanan jika dialog belum tersedia

    if (!dialog ||
        typeof dialog.showModal !== "function") {

        return Promise.resolve(

            confirm(
                "Apakah Anda yakin ingin menghapus " +
                baris.cells[1].textContent +
                "?"
            )

        );

    }


    // Mencegah dialog dibuka dua kali

    if (dialog.open) {

        return Promise.resolve(false);

    }


    // Membaca informasi barang

    const nama =
        baris.cells[1].textContent;

    const tanggal =
        baris.cells[2].textContent;

    const satuan =
        baris.cells[3].textContent;

    const jumlah =
        baris.cells[4].textContent;

    const faktur =
        baris.cells[8].textContent;

    const totalSen =
        Number(baris.dataset.totalSen);


    // Menampilkan nama barang

    document.getElementById(
        "dialog-nama-barang"
    ).textContent = nama;


    // Menampilkan tanggal penerimaan

    document.getElementById(
        "dialog-tanggal-barang"
    ).textContent =
        formatTanggalLaporan(tanggal);


    // Menampilkan dokumen faktur

    document.getElementById(
        "dialog-faktur-barang"
    ).textContent =
        faktur || "—";


    // Menampilkan jumlah barang

    document.getElementById(
        "dialog-jumlah-barang"
    ).textContent =
        jumlah + " " + satuan;


    // Menampilkan jumlah harga

    document.getElementById(
        "dialog-nominal-barang"
    ).textContent =

        Number.isSafeInteger(totalSen)

            ? formatRupiah(totalSen, true)

            : "Nilai tidak valid";


    // Mengembalikan keputusan awal

    dialog.returnValue = "batal";


    // Menunggu keputusan pengguna

    return new Promise(function (resolve) {

        function selesai() {

            resolve(
                dialog.returnValue === "hapus"
            );

        }


        // Membaca keputusan ketika ditutup

        dialog.addEventListener(

            "close",

            selesai,

            { once: true }

        );


        // Menampilkan dialog

        try {

            dialog.showModal();

        } catch (error) {

            dialog.removeEventListener(
                "close",
                selesai
            );

            console.error(
                "Dialog tidak dapat dibuka.",
                error
            );

            resolve(false);

        }

    });

}

// =====================================
// SIMPERSEDIAAN
// NUSP.03D FIX03
// SINKRONISASI AWAL APLIKASI
// =====================================

(function () {

    function sinkronisasiTotalAwal() {

        try {

            if (
                typeof hitungTotalBelanja === "function" &&
                penyimpananAktif
            ) {

                hitungTotalBelanja();

                console.log(
                    "NUSP.03D SINKRONISASI AWAL BERHASIL."
                );

            }

        } catch (error) {

            console.error(
                "Sinkronisasi awal gagal:",
                error
            );

        }

    }

    if (document.readyState === "loading") {

        document.addEventListener(
            "DOMContentLoaded",
            sinkronisasiTotalAwal,
            { once: true }
        );

    } else {

        sinkronisasiTotalAwal();

    }

})();
