// Pengujian JavaScript
console.log("JavaScript SIMPERSEDIAAN berhasil terhubung");

// Mengambil elemen HTML
const jumlahBarang = document.getElementById("jumlah");
const hargaSatuan = document.getElementById("harga");
const jumlahHarga = document.getElementById("total");

// Mengubah format rupiah menjadi satuan sen
function bacaHarga(teks) {

    teks = teks.trim();

    // Memeriksa format angka Indonesia
    const pola = /^(?:\d+|\d{1,3}(?:\.\d{3})+)(?:,\d{1,2})?$/;

    if (!pola.test(teks)) {
        return NaN;
    }

    let bagian = teks.replace(/\./g, "").split(",");

    let rupiah = Number(bagian[0]);
    let sen = Number(((bagian[1] || "") + "00").slice(0, 2));

    return rupiah * 100 + sen;
}

// Fungsi menghitung jumlah harga
function hitungTotal() {

    let jumlah = Number(jumlahBarang.value) || 0;
    let hargaSen = bacaHarga(hargaSatuan.value);

    if (hargaSatuan.value.trim() === "") {
        jumlahHarga.value = "Rp 0";
        return;
    }

    if (!Number.isSafeInteger(hargaSen) || jumlah < 0) {
        jumlahHarga.value = "Format angka tidak valid";
        return;
    }

    // Menghitung total dalam satuan sen
    let totalSen = Math.round(jumlah * hargaSen);

    if (!Number.isSafeInteger(totalSen)) {
        jumlahHarga.value = "Nilai terlalu besar";
        return;
    }

    let total = totalSen / 100;

    // Menentukan penggunaan angka desimal
    let desimal = hargaSatuan.value.includes(",")
        || totalSen % 100 !== 0;

    // Menampilkan hasil format rupiah
    jumlahHarga.value = "Rp " + total.toLocaleString("id-ID", {
        minimumFractionDigits: desimal ? 2 : 0,
        maximumFractionDigits: 2
    });

}

// Menjalankan perhitungan otomatis
jumlahBarang.addEventListener("input", hitungTotal);
hargaSatuan.addEventListener("input", hitungTotal);

// Mengembalikan nilai ketika di-reset
jumlahBarang.form.addEventListener("reset", function () {
    jumlahHarga.value = "Rp 0";
});

// Menghitung nilai awal
hitungTotal();

// Mengambil tombol simpan dan tabel
const tombolSimpan = document.querySelector(".tombol-simpan");
const tabelPenerimaan = document.getElementById("daftar-penerimaan");
let barisDiedit = null;

// Fungsi menyimpan barang ke tabel
function simpanBarang() {

    // Membaca data formulir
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

    // Menghitung jumlah harga
    const totalSen = Math.round(jumlah * hargaSen);

    if (!Number.isSafeInteger(totalSen)) {
        alert("Nilai belanja terlalu besar.");
        return;
    }

    const desimal = hargaSatuan.value.includes(",");

    // Membuat format rupiah
    function formatRupiah(sen) {
        return "Rp " + (sen / 100).toLocaleString("id-ID", {
            minimumFractionDigits:
                desimal || sen % 100 !== 0 ? 2 : 0,
            maximumFractionDigits: 2
        });
    }

 
// Menentukan baris baru atau baris yang diedit
const baris = barisDiedit || tabelPenerimaan.insertRow();

// Membuat kolom jika menambahkan barang baru
if (barisDiedit === null) {

    for (let i = 0; i < 8; i++) {
        baris.insertCell();
    }

    // Membuat tombol edit
    const tombolEdit = document.createElement("button");

    tombolEdit.textContent = "Edit";
    tombolEdit.className = "tombol-edit";
    tombolEdit.type = "button";

    tombolEdit.addEventListener("click", function () {
        editBarang(baris);
    });

    // Membuat tombol hapus
    const tombolHapus = document.createElement("button");

    tombolHapus.textContent = "Hapus";
    tombolHapus.className = "tombol-hapus";
    tombolHapus.type = "button";

    tombolHapus.addEventListener("click", function () {
        hapusBarang(baris);
    });

    // Memasukkan kedua tombol ke kolom aksi
    baris.cells[7].appendChild(tombolEdit);
    baris.cells[7].appendChild(tombolHapus);

}

// Menyimpan nilai asli perhitungan
baris.dataset.totalSen = totalSen;
baris.dataset.desimal = desimal;
baris.dataset.hargaInput = hargaSatuan.value;

// Mengisi atau memperbarui data tabel
baris.cells[0].textContent = baris.sectionRowIndex + 1;
baris.cells[1].textContent = nama;
baris.cells[2].textContent = tanggal;
baris.cells[3].textContent = satuan;
baris.cells[4].textContent = jumlah;
baris.cells[5].textContent = formatRupiah(hargaSen);
baris.cells[6].textContent = formatRupiah(totalSen);


    // Mengosongkan kembali formulir
    jumlahBarang.form.reset();
    hitungTotalBelanja();

}

// Menjalankan fungsi ketika tombol diklik
tombolSimpan.addEventListener("click", simpanBarang);

// Fungsi menghitung seluruh belanja
function hitungTotalBelanja() {

    let totalBelanjaSen = 0;
    let gunakanDesimal = false;

    // Membaca setiap baris penerimaan
    for (const baris of tabelPenerimaan.rows) {

        totalBelanjaSen += Number(baris.dataset.totalSen);

        if (baris.dataset.desimal === "true") {
            gunakanDesimal = true;
        }

    }

    const kolomTotal = document.getElementById("total-belanja");

    if (!Number.isSafeInteger(totalBelanjaSen)) {
        kolomTotal.textContent = "Nilai tidak valid";
        return;
    }

    // Menampilkan total belanja
    kolomTotal.textContent =
        "Rp " + (totalBelanjaSen / 100).toLocaleString("id-ID", {
            minimumFractionDigits:
                gunakanDesimal || totalBelanjaSen % 100 !== 0 ? 2 : 0,
            maximumFractionDigits: 2
            hitungRekonsiliasi(totalBelanjaSen);
        });

}

// Fungsi menghapus barang
function hapusBarang(baris) {

    const konfirmasi = confirm(
        "Apakah Anda yakin ingin menghapus barang ini?"
    );

    if (barisDiedit === baris) {
        jumlahBarang.form.reset();
    }

    // Menghapus baris yang dipilih
    baris.remove();

    // Memperbarui nomor urut
    let nomor = 1;

    for (const data of tabelPenerimaan.rows) {
        data.cells[0].textContent = nomor;
        nomor++;
    }

    // Menghitung ulang total belanja
    hitungTotalBelanja();

}

// Fungsi mengedit barang
function editBarang(baris) {

    // Menentukan baris yang sedang diedit
    barisDiedit = baris;

    // Mengembalikan data ke formulir
    document.getElementById("nama-barang").value =
        baris.cells[1].textContent;

    document.getElementById("tanggal").value =
        baris.cells[2].textContent;

    document.getElementById("satuan").value =
        baris.cells[3].textContent;

    jumlahBarang.value = baris.cells[4].textContent;

    hargaSatuan.value = baris.dataset.hargaInput;

    // Menghitung kembali jumlah harga
    hitungTotal();

    // Mengubah tulisan tombol simpan
    tombolSimpan.textContent = "Simpan Perubahan";

    // Mengarahkan pengguna ke formulir
    document.querySelector(".form-persediaan")
        .scrollIntoView({ behavior: "smooth" });

}

// Mengembalikan kondisi awal setelah reset
jumlahBarang.form.addEventListener("reset", function () {

    barisDiedit = null;

    tombolSimpan.textContent = "Simpan Barang";

});

// Mengambil kolom rekonsiliasi
const nominalSPJ = document.getElementById("nominal-spj");
const selisihBelanja = document.getElementById("selisih-belanja");
const statusBelanja = document.getElementById("status-belanja");

// Fungsi rekonsiliasi belanja
function hitungRekonsiliasi(totalBelanjaSen) {

    // Memeriksa apakah nominal SPJ sudah diisi
    if (nominalSPJ.value.trim() === "") {

        selisihBelanja.textContent = "—";
        statusBelanja.textContent = "Masukkan nominal SPJ";
        statusBelanja.style.color = "#64748b";

        return;
    }

    // Membaca nominal SPJ
    const spjSen = bacaHarga(nominalSPJ.value);

    // Memeriksa format angka
    if (!Number.isSafeInteger(spjSen)) {

        selisihBelanja.textContent = "—";
        statusBelanja.textContent = "Format nominal tidak valid";
        statusBelanja.style.color = "#dc2626";

        return;
    }

    // Menghitung selisih
    const selisihSen = spjSen - totalBelanjaSen;

    // Menampilkan hasil
    selisihBelanja.textContent =
        "Rp " + (selisihSen / 100).toLocaleString("id-ID", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });

    // Menentukan status belanja
    if (selisihSen === 0) {

        statusBelanja.textContent = "Nominal belanja sesuai";
        statusBelanja.style.color = "#15803d";

    } else if (selisihSen > 0) {

        statusBelanja.textContent = "Nominal belanja kurang";
        statusBelanja.style.color = "#dc2626";

    } else {

        statusBelanja.textContent = "Nominal belanja lebih";
        statusBelanja.style.color = "#dc2626";

    }

}

// Menghitung ketika nominal SPJ berubah
nominalSPJ.addEventListener("input", hitungTotalBelanja);

// Menampilkan kondisi awal
hitungTotalBelanja();

