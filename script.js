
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


// Mengubah format rupiah menjadi satuan sen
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


// Membuat format rupiah
function formatRupiah(sen, desimal = false) {

    return "Rp " + (sen / 100).toLocaleString("id-ID", {
        minimumFractionDigits: desimal || sen % 100 !== 0 ? 2 : 0,
        maximumFractionDigits: 2
    });

}


// Menghitung jumlah harga satu barang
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


// Menyimpan barang baru atau perubahan barang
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

    const desimal = hargaSatuan.value.includes(",");

    // Menentukan baris baru atau baris yang diedit
    const baris = barisDiedit || tabelPenerimaan.insertRow();

    // Membuat kolom dan tombol untuk barang baru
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
    baris.cells[5].textContent = formatRupiah(hargaSen, desimal);
    baris.cells[6].textContent = formatRupiah(totalSen, desimal);

    // Menghitung ulang total dan mengosongkan formulir
    hitungTotalBelanja();
    jumlahBarang.form.reset();

}


// Menghitung seluruh belanja
function hitungTotalBelanja() {

    let totalBelanjaSen = 0;
    let gunakanDesimal = false;

    for (const baris of tabelPenerimaan.rows) {

        totalBelanjaSen += Number(baris.dataset.totalSen);

        if (baris.dataset.desimal === "true") {
            gunakanDesimal = true;
        }

    }

    const kolomTotal = document.getElementById("total-belanja");

    if (!Number.isSafeInteger(totalBelanjaSen)) {

        kolomTotal.textContent = "Nilai tidak valid";
        hitungRekonsiliasi(NaN);
        return;

    }

    kolomTotal.textContent = formatRupiah(
        totalBelanjaSen,
        gunakanDesimal
    );

    // Menghitung selisih SPJ
    hitungRekonsiliasi(totalBelanjaSen);

}


// Menghapus barang
function hapusBarang(baris) {

    const konfirmasi = confirm(
        "Apakah Anda yakin ingin menghapus barang ini?"
    );

    // Membatalkan penghapusan jika pengguna memilih Batal
    if (!konfirmasi) {
        return;
    }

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

    hitungTotalBelanja();

}


// Mengedit barang
function editBarang(baris) {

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


// Menghitung rekonsiliasi belanja
function hitungRekonsiliasi(totalBelanjaSen) {

    // Memeriksa validitas total belanja
    if (!Number.isSafeInteger(totalBelanjaSen)) {

        selisihBelanja.textContent = "—";
        statusBelanja.textContent = "Total belanja tidak valid";
        statusBelanja.style.color = "#dc2626";

        return;

    }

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

    // Menampilkan hasil selisih
    selisihBelanja.textContent = formatRupiah(selisihSen, true);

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


// Menjalankan fungsi ketika isian berubah atau tombol diklik
jumlahBarang.addEventListener("input", hitungTotal);
hargaSatuan.addEventListener("input", hitungTotal);
tombolSimpan.addEventListener("click", simpanBarang);
nominalSPJ.addEventListener("input", hitungTotalBelanja);


// Mengembalikan kondisi formulir setelah reset
jumlahBarang.form.addEventListener("reset", function () {

    jumlahHarga.value = "Rp 0";
    barisDiedit = null;
    tombolSimpan.textContent = "Simpan Barang";

});


// Menampilkan kondisi awal
hitungTotal();
hitungTotalBelanja();

// =====================================
// FORMAT RUPIAH OTOMATIS
// =====================================

// Fungsi mengatur format angka rupiah
function formatInputRupiah(teks, lengkap = false) {

    // Menghilangkan titik pemisah ribuan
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

    // Mempertahankan desimal saat mengetik
    return rupiah +
        (bagian.length === 2 ? "," + bagian[1] : "");

}


// Mengaktifkan format otomatis pada kolom
function aktifkanFormatRupiah(kolom, hitungUlang) {

    // Format angka ketika pengguna mengetik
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

    // Melengkapi desimal ketika selesai mengisi
    kolom.addEventListener("blur", function () {

        kolom.value = formatInputRupiah(
            kolom.value, true
        );

        hitungUlang();

    });

}


// Mengaktifkan format pada Harga Satuan
aktifkanFormatRupiah(hargaSatuan, hitungTotal);


// Mengaktifkan format pada Nominal SPJ
aktifkanFormatRupiah(nominalSPJ, hitungTotalBelanja);
