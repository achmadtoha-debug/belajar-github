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
