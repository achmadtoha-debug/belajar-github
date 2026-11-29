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

    // Menambahkan baris baru
    const baris = tabelPenerimaan.insertRow();
    baris.dataset.totalSen = totalSen;
    baris.dataset.desimal = desimal;

    baris.insertCell(0).textContent = tabelPenerimaan.rows.length;
    baris.insertCell(1).textContent = nama;
    baris.insertCell(2).textContent = tanggal;
    baris.insertCell(3).textContent = satuan;
    baris.insertCell(4).textContent = jumlah;
    baris.insertCell(5).textContent = formatRupiah(hargaSen);
    baris.insertCell(6).textContent = formatRupiah(totalSen);
    
// Membuat kolom aksi
const kolomAksi = baris.insertCell(7);

// Membuat tombol hapus
const tombolHapus = document.createElement("button");

tombolHapus.textContent = "Hapus";
tombolHapus.className = "tombol-hapus";
tombolHapus.type = "button";

// Menjalankan fungsi hapus
tombolHapus.addEventListener("click", function () {
    hapusBarang(baris);
});

// Memasukkan tombol ke tabel
kolomAksi.appendChild(tombolHapus);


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
        });

}

// Fungsi menghapus barang
function hapusBarang(baris) {

    const konfirmasi = confirm(
        "Apakah Anda yakin ingin menghapus barang ini?"
    );

    if (!konfirmasi) {
        return;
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

