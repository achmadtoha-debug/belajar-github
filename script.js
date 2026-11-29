// Pengujian JavaScript pertama
console.log("JavaScript SIMPERSEDIAAN berhasil terhubung");

// Mengambil elemen HTML
const jumlahBarang = document.getElementById("jumlah");
const hargaSatuan = document.getElementById("harga");
const jumlahHarga = document.getElementById("total");

// Fungsi menghitung jumlah harga
function hitungTotal() {

    let jumlah = Number(jumlahBarang.value) || 0;
    let harga = Number(hargaSatuan.value) || 0;

    let total = jumlah * harga;

    jumlahHarga.value = "Rp " + total.toLocaleString("id-ID", {
        maximumFractionDigits: 2
    });

}

// Menjalankan perhitungan ketika isian berubah
jumlahBarang.addEventListener("input", hitungTotal);
hargaSatuan.addEventListener("input", hitungTotal);

// Mengembalikan hasil saat formulir di-reset
jumlahBarang.form.addEventListener("reset", function () {
    jumlahHarga.value = "Rp 0";
});
