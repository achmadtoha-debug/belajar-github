// =====================================
// SIMPERSEDIAAN
// REKAP.01 - REKAPITULASI JENIS BARANG
// TAHAP 2: TERHUBUNG OTOMATIS KE KARTU PERSEDIAAN
// =====================================

(function () {

    "use strict";

    const KUNCI_KARTU =
        "belajar-github:simpersediaan:kartu-persediaan:v1";

    const ambil = id =>
        document.getElementById(id);

    const NAMA_BULAN = [
        "JANUARI",
        "FEBRUARI",
        "MARET",
        "APRIL",
        "MEI",
        "JUNI",
        "JULI",
        "AGUSTUS",
        "SEPTEMBER",
        "OKTOBER",
        "NOVEMBER",
        "DESEMBER"
    ];


    // 01. DAFTAR 67 JENIS BARANG PERSEDIAAN (FORMAT RESMI)

    const DAFTAR_JENIS_BAKU = [
        ["1.1.7.01.01.01", "Bahan Bangunan Dan Konstruksi"],
        ["1.1.7.01.01.02", "Bahan Kimia"],
        ["1.1.7.01.01.03", "Bahan Peledak"],
        ["1.1.7.01.01.04", "Bahan Bakar Dan Pelumas"],
        ["1.1.7.01.01.05", "Bahan Baku"],
        ["1.1.7.01.01.06", "Bahan Kimia Nuklir"],
        ["1.1.7.01.01.07", "Barang Dalam Proses"],
        ["1.1.7.01.01.08", "Bahan/Bibit Tanaman"],
        ["1.1.7.01.01.09", "Isi Tabung Pemadam Kebakaran"],
        ["1.1.7.01.01.10", "Isi Tabung Gas"],
        ["1.1.7.01.01.11", "Bahan/Bibit Ternak/Bibit Ikan"],
        ["1.1.7.01.01.12", "Bahan Lainnya"],
        ["1.1.7.01.02.01", "Suku Cadang Alat Angkutan"],
        ["1.1.7.01.02.02", "Suku Cadang Alat Besar"],
        ["1.1.7.01.02.03", "Suku Cadang Alat Kedokteran"],
        ["1.1.7.01.02.04", "Suku Cadang Alat Laboratorium"],
        ["1.1.7.01.02.05", "Suku Cadang Alat Pemancar"],
        ["1.1.7.01.02.06", "Suku Cadang Alat Studio Dan Komunikasi"],
        ["1.1.7.01.02.07", "Suku Cadang Alat Pertanian"],
        ["1.1.7.01.02.08", "Suku Cadang Alat Bengkel"],
        ["1.1.7.01.02.09", "Suku Cadang Alat Persenjataan"],
        ["1.1.7.01.02.10", "Persediaan Dari Belanja Bantuan Sosial"],
        ["1.1.7.01.02.11", "Suku Cadang Lainnya"],
        ["1.1.7.01.03.01", "Alat Tulis Kantor"],
        ["1.1.7.01.03.02", "Kertas Dan Cover"],
        ["1.1.7.01.03.03", "Bahan Cetak"],
        ["1.1.7.01.03.04", "Benda Pos"],
        ["1.1.7.01.03.05", "Persediaan Dokumen/Administrasi Tender"],
        ["1.1.7.01.03.06", "Bahan Komputer"],
        ["1.1.7.01.03.07", "Perabot Kantor"],
        ["1.1.7.01.03.08", "Alat Listrik"],
        ["1.1.7.01.03.09", "Perlengkapan Dinas"],
        ["1.1.7.01.03.10", "Kaporlap Dan Perlengkapan Satwa"],
        ["1.1.7.01.03.11", "Perlengkapan Pendukung Olah Raga"],
        ["1.1.7.01.03.12", "Suvenir/Cendera Mata"],
        ["1.1.7.01.03.13", "Alat/Bahan Untuk Kegiatan Kantor Lainnya"],
        ["1.1.7.01.04.01", "Obat"],
        ["1.1.7.01.04.02", "Obat-Obatan Lainnya"],
        ["1.1.7.01.05.01", "Persediaan Untuk Dijual/Diserahkan Kepada Masyarakat"],
        ["1.1.7.01.05.02", "Persediaan Untuk Dijual/Diserahkan Lainnya"],
        ["1.1.7.01.06.01", "Persediaan Untuk Tujuan Strategis/Berjaga-Jaga"],
        ["1.1.7.01.06.02", "Persediaan Untuk Tujuan Strategis/Berjaga-Jaga Lainnya"],
        ["1.1.7.01.07.01", "Natura"],
        ["1.1.7.01.07.02", "Pakan"],
        ["1.1.7.01.07.03", "Natura Dan Pakan Lainnya"],
        ["1.1.7.01.08.01", "Persediaan Penelitian Biologi"],
        ["1.1.7.01.08.02", "Persediaan Penelitian Biologi Lainnya"],
        ["1.1.7.01.08.03", "Persediaan Penelitian Teknologi"],
        ["1.1.7.01.08.04", "Persediaan Penelitian Lainnya"],
        ["1.1.7.01.09.01", "Persediaan Dalam Proses"],
        ["1.1.7.01.09.02", "Persediaan Dalam Proses Lainnya"],
        ["1.1.7.02.01.01", "Komponen Jembatan Baja"],
        ["1.1.7.02.01.02", "Komponen Jembatan Pratekan"],
        ["1.1.7.02.01.03", "Komponen Peralatan"],
        ["1.1.7.02.01.04", "Komponen Rambu-Rambu"],
        ["1.1.7.02.01.05", "Attachment"],
        ["1.1.7.02.01.06", "Komponen Lainnya"],
        ["1.1.7.02.02.01", "Pipa Air Besi Tuang (Dci)"],
        ["1.1.7.02.02.02", "Pipa Asbes Semen (Acp)"],
        ["1.1.7.02.02.03", "Pipa Baja"],
        ["1.1.7.02.02.04", "Pipa Beton Pratekan"],
        ["1.1.7.02.02.05", "Pipa Fiber Glass"],
        ["1.1.7.02.02.06", "Pipa Plastik Pvc (Upvc)"],
        ["1.1.7.02.02.07", "Pipa Lainnya"],
        ["1.1.7.03.01.01", "Komponen Bekas"],
        ["1.1.7.03.01.02", "Pipa Bekas"],
        ["1.1.7.03.01.03", "Komponen Bekas Dan Pipa Bekas Lainnya"]
    ];


    // 02. MENGAMBIL ELEMEN HTML

    const inputAwal = ambil("rj-tanggal-awal");
    const inputAkhir = ambil("rj-tanggal-akhir");
    const inputCari = ambil("rj-cari");
    const tombolReset = ambil("rj-reset-filter");
    const statusInfo = ambil("rj-status-info");
    const kopPeriode = ambil("rj-kop-periode-teks");
    const hdrAwal = ambil("rj-hdr-awal");
    const hdrMutasi = ambil("rj-hdr-mutasi");
    const hdrAkhir = ambil("rj-hdr-akhir");
    const tbody = ambil("rj-tbody");

    const totAwalUnit = ambil("rj-tot-awal-unit");
    const totAwalJumlah = ambil("rj-tot-awal-jumlah");
    const totTambahUnit = ambil("rj-tot-tambah-unit");
    const totTambahJumlah = ambil("rj-tot-tambah-jumlah");
    const totKurangUnit = ambil("rj-tot-kurang-unit");
    const totKurangJumlah = ambil("rj-tot-kurang-jumlah");
    const totAkhirUnit = ambil("rj-tot-akhir-unit");
    const totAkhirJumlah = ambil("rj-tot-akhir-jumlah");

    const badgeTahap = document.querySelector("#halaman-jenis .rj-badge-tahap");


    // 03. MEMERIKSA KELENGKAPAN ELEMEN

    if (
        !inputAwal ||
        !inputAkhir ||
        !inputCari ||
        !tombolReset ||
        !statusInfo ||
        !kopPeriode ||
        !hdrAwal ||
        !hdrMutasi ||
        !hdrAkhir ||
        !tbody ||
        !totAwalUnit ||
        !totAwalJumlah ||
        !totTambahUnit ||
        !totTambahJumlah ||
        !totKurangUnit ||
        !totKurangJumlah ||
        !totAkhirUnit ||
        !totAkhirJumlah
    ) {

        console.error(
            "REKAP.01: Elemen format Rekapitulasi Jenis Barang belum lengkap."
        );

        return;

    }


    if (badgeTahap) {

        badgeTahap.textContent = "TERHUBUNG OTOMATIS: KARTU PERSEDIAAN";

    }


    // 04. UTILITAS TANGGAL & FORMAT ANGKA RESMI

    function rentangBulanBerjalan() {

        const sekarang = new Date();
        const tahun = sekarang.getFullYear();
        const bulan = sekarang.getMonth() + 1;
        const akhirHari = new Date(tahun, bulan, 0).getDate();

        const mm = String(bulan).padStart(2, "0");
        const ddAkhir = String(akhirHari).padStart(2, "0");

        return {
            awal: tahun + "-" + mm + "-01",
            akhir: tahun + "-" + mm + "-" + ddAkhir
        };

    }

    function formatTanggal(nilai, pakaiStrip) {

        const cocok = String(nilai || "").match(
            /^(\d{4})-(\d{2})-(\d{2})$/
        );

        if (!cocok) return "—";

        const tahun = cocok[1];
        const bulan = NAMA_BULAN[Number(cocok[2]) - 1] || "";
        const hari = cocok[3];

        return pakaiStrip
            ? hari + " - " + bulan + " - " + tahun
            : hari + " " + bulan + " " + tahun;

    }

    function formatUnitResmi(nilai) {

        const bersih = Math.round((Number(nilai) || 0) * 100) / 100;

        if (bersih === 0) return "-";

        return bersih.toLocaleString("id-ID", {
            minimumFractionDigits: 0,
            maximumFractionDigits: 2
        });

    }

    function formatJumlahResmi(sen) {

        const nilaiSen = Math.round(Number(sen) || 0);

        if (nilaiSen === 0) return "-";

        return (nilaiSen / 100).toLocaleString("id-ID", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });

    }

    function ekstrakKodeKelompok(item) {

        if (item.kodeKelompok && String(item.kodeKelompok).trim()) {

            return String(item.kodeKelompok).trim();

        }

        const bagian = String(item.kodeNusp || "")
            .trim()
            .split(".")
            .filter(Boolean);

        return bagian.length >= 6
            ? bagian.slice(0, 6).join(".")
            : "";

    }


    // 05. MEMBACA DATA DARI KARTU PERSEDIAAN

    function ambilDataKartu() {

        if (
            window.SimpKartuPersediaan &&
            typeof window.SimpKartuPersediaan.daftarData === "function"
        ) {

            return window.SimpKartuPersediaan.daftarData();

        }

        try {

            const mentah = localStorage.getItem(KUNCI_KARTU);

            if (!mentah) return [];

            const terurai = JSON.parse(mentah);

            return terurai && Array.isArray(terurai.data)
                ? terurai.data
                : [];

        } catch (error) {

            console.error(
                "REKAP.01 gagal membaca data Kartu Persediaan:",
                error
            );

            return [];

        }

    }


    // 06. MENGHITUNG REKAPITULASI PER 67 JENIS BARANG

    function hitungRekapitulasi(opsi = {}) {

        const mulai = String(opsi.mulai ?? inputAwal.value ?? "").trim();
        const selesai = String(opsi.selesai ?? inputAkhir.value ?? "").trim();
        const kataKunci = String(opsi.kataKunci ?? inputCari.value ?? "")
            .trim()
            .toLowerCase();

        const rentangValid = !(mulai && selesai && mulai > selesai);

        const semuaCatatan = ambilDataKartu();

        const peta = new Map();

        DAFTAR_JENIS_BAKU.forEach((item, index) => {

            peta.set(item[0], {
                no: index + 1,
                kode: item[0],
                nama: item[1],
                awalUnit: 0,
                awalSen: 0,
                tambahUnit: 0,
                tambahSen: 0,
                kurangUnit: 0,
                kurangSen: 0,
                akhirUnit: 0,
                akhirSen: 0,
                jumlahCatatan: 0
            });

        });

        let catatanMasukPeriode = 0;
        let catatanKodeLain = 0;

        if (rentangValid) {

            for (const item of semuaCatatan) {

                const tanggal = String(item.tanggal || "").trim();

                if (mulai && (!tanggal || tanggal < mulai)) {

                    continue;

                }

                if (selesai && (!tanggal || tanggal > selesai)) {

                    continue;

                }

                catatanMasukPeriode++;

                const kodeKelompok = ekstrakKodeKelompok(item);
                const baris = peta.get(kodeKelompok);

                if (!baris) {

                    catatanKodeLain++;
                    continue;

                }

                const hargaSen = Number(item.hargaSen) || 0;
                const unitAwal = Number(item.stokAwalUnit) || 0;
                const unitTambah = Number(item.penerimaanUnit) || 0;
                const unitKurang = Number(item.pengeluaranUnit) || 0;

                const senAwal = Math.round(unitAwal * hargaSen);
                const senTambah = Math.round(unitTambah * hargaSen);
                const senKurang = Math.round(unitKurang * hargaSen);

                baris.awalUnit =
                    Math.round((baris.awalUnit + unitAwal) * 100) / 100;
                baris.awalSen += senAwal;

                baris.tambahUnit =
                    Math.round((baris.tambahUnit + unitTambah) * 100) / 100;
                baris.tambahSen += senTambah;

                baris.kurangUnit =
                    Math.round((baris.kurangUnit + unitKurang) * 100) / 100;
                baris.kurangSen += senKurang;

                baris.akhirUnit =
                    Math.round(
                        (baris.awalUnit + baris.tambahUnit - baris.kurangUnit) * 100
                    ) / 100;
                baris.akhirSen =
                    baris.awalSen + baris.tambahSen - baris.kurangSen;

                baris.jumlahCatatan++;

            }

        }

        const semuaBaris = Array.from(peta.values());

        const barisTampil = kataKunci
            ? semuaBaris.filter(b =>
                b.kode.toLowerCase().includes(kataKunci) ||
                b.nama.toLowerCase().includes(kataKunci)
            )
            : semuaBaris;

        const total = {
            awalUnit: 0,
            awalSen: 0,
            tambahUnit: 0,
            tambahSen: 0,
            kurangUnit: 0,
            kurangSen: 0,
            akhirUnit: 0,
            akhirSen: 0
        };

        let kelompokTerisi = 0;

        for (const b of barisTampil) {

            if (b.jumlahCatatan > 0) kelompokTerisi++;

            total.awalUnit =
                Math.round((total.awalUnit + b.awalUnit) * 100) / 100;
            total.awalSen += b.awalSen;

            total.tambahUnit =
                Math.round((total.tambahUnit + b.tambahUnit) * 100) / 100;
            total.tambahSen += b.tambahSen;

            total.kurangUnit =
                Math.round((total.kurangUnit + b.kurangUnit) * 100) / 100;
            total.kurangSen += b.kurangSen;

            total.akhirUnit =
                Math.round((total.akhirUnit + b.akhirUnit) * 100) / 100;
            total.akhirSen += b.akhirSen;

        }

        return {
            mulai,
            selesai,
            rentangValid,
            semuaCatatanCount: semuaCatatan.length,
            catatanMasukPeriode,
            catatanKodeLain,
            kelompokTerisi,
            barisTampil,
            total
        };

    }


    // 07. MEMPERBARUI KOP DAN HEADER PERIODE

    function perbaruiHeaderPeriode() {

        const teksAwalStrip = formatTanggal(inputAwal.value, true);
        const teksAkhirStrip = formatTanggal(inputAkhir.value, true);
        const teksAwalSpasi = formatTanggal(inputAwal.value, false);
        const teksAkhirSpasi = formatTanggal(inputAkhir.value, false);

        const rentangResmi = teksAwalStrip + " S/D " + teksAkhirStrip;

        kopPeriode.textContent = rentangResmi;
        hdrAwal.textContent = teksAwalSpasi;
        hdrMutasi.textContent = rentangResmi;
        hdrAkhir.textContent = teksAkhirSpasi;

    }


    // 08. MERENDER 67 BARIS DENGAN DATA OTOMATIS

    function renderTabelBaku() {

        perbaruiHeaderPeriode();

        const hasil = hitungRekapitulasi();

        const fragment = document.createDocumentFragment();

        if (!hasil.rentangValid) {

            const tr = document.createElement("tr");
            const td = document.createElement("td");
            td.colSpan = 11;
            td.className = "rj-kosong";
            td.textContent =
                "Tanggal awal tidak boleh melebihi tanggal akhir.";
            tr.appendChild(td);
            fragment.appendChild(tr);

        } else if (hasil.barisTampil.length === 0) {

            const tr = document.createElement("tr");
            const td = document.createElement("td");
            td.colSpan = 11;
            td.className = "rj-kosong";
            td.textContent =
                "Tidak ada kode atau jenis barang yang sesuai pencarian.";
            tr.appendChild(td);
            fragment.appendChild(tr);

        } else {

            for (const b of hasil.barisTampil) {

                const tr = document.createElement("tr");
                tr.dataset.kodeBarang = b.kode;

                if (b.jumlahCatatan > 0) {

                    tr.style.fontWeight = "600";
                    tr.style.backgroundColor = "#f0fdf4";

                }

                const tdNo = document.createElement("td");
                tdNo.className = "rj-tengah";
                tdNo.textContent = b.no;

                const tdKode = document.createElement("td");
                tdKode.className = "rj-kode";
                tdKode.textContent = b.kode;

                const tdJenis = document.createElement("td");
                tdJenis.className = "rj-jenis";
                tdJenis.textContent = b.nama;

                const nilaiKolom = [
                    formatUnitResmi(b.awalUnit),
                    formatJumlahResmi(b.awalSen),
                    formatUnitResmi(b.tambahUnit),
                    formatJumlahResmi(b.tambahSen),
                    formatUnitResmi(b.kurangUnit),
                    formatJumlahResmi(b.kurangSen),
                    formatUnitResmi(b.akhirUnit),
                    formatJumlahResmi(b.akhirSen)
                ];

                tr.append(tdNo, tdKode, tdJenis);

                for (const isi of nilaiKolom) {

                    const tdAngka = document.createElement("td");
                    tdAngka.className = "rj-angka";
                    tdAngka.textContent = isi;
                    tr.appendChild(tdAngka);

                }

                fragment.appendChild(tr);

            }

        }

        tbody.replaceChildren(fragment);

        // Memperbarui baris JUMLAH di bawah tabel

        totAwalUnit.textContent = formatUnitResmi(hasil.total.awalUnit);
        totAwalJumlah.textContent = formatJumlahResmi(hasil.total.awalSen);
        totTambahUnit.textContent = formatUnitResmi(hasil.total.tambahUnit);
        totTambahJumlah.textContent = formatJumlahResmi(hasil.total.tambahSen);
        totKurangUnit.textContent = formatUnitResmi(hasil.total.kurangUnit);
        totKurangJumlah.textContent = formatJumlahResmi(hasil.total.kurangSen);
        totAkhirUnit.textContent = formatUnitResmi(hasil.total.akhirUnit);
        totAkhirJumlah.textContent = formatJumlahResmi(hasil.total.akhirSen);

        // Pesan status yang informatif

        if (!hasil.rentangValid) {

            statusInfo.textContent =
                "Rentang tanggal tidak valid: Dari Tanggal melebihi Sampai Tanggal.";

        } else if (hasil.semuaCatatanCount === 0) {

            statusInfo.textContent =
                "Menampilkan " +
                hasil.barisTampil.length +
                " dari " +
                DAFTAR_JENIS_BAKU.length +
                " jenis barang. Belum ada data di Kartu Persediaan.";

        } else if (hasil.catatanMasukPeriode === 0) {

            statusInfo.textContent =
                "Belum ada catatan Kartu Persediaan pada rentang tanggal ini (ada " +
                hasil.semuaCatatanCount +
                " catatan di tanggal lain — ubah Dari Tanggal / Sampai Tanggal untuk menampilkannya).";

        } else {

            let teks =
                "Menampilkan " +
                hasil.barisTampil.length +
                " jenis barang | " +
                hasil.kelompokTerisi +
                " jenis terisi dari " +
                hasil.catatanMasukPeriode +
                " catatan Kartu Persediaan pada periode ini.";

            if (hasil.catatanKodeLain > 0) {

                teks +=
                    " (" +
                    hasil.catatanKodeLain +
                    " catatan memiliki kode kelompok di luar 67 jenis baku.)";

            }

            statusInfo.textContent = teks;

        }

    }


    // 09. EVENT PERUBAHAN FILTER & SINKRONISASI OTOMATIS

    inputAwal.addEventListener("change", renderTabelBaku);

    inputAkhir.addEventListener("change", renderTabelBaku);

    inputCari.addEventListener("input", renderTabelBaku);

    tombolReset.addEventListener("click", function () {

        const bulanIni = rentangBulanBerjalan();
        inputAwal.value = bulanIni.awal;
        inputAkhir.value = bulanIni.akhir;
        inputCari.value = "";

        renderTabelBaku();

    });

    // Otomatis memperbarui begitu ada data disimpan/diedit/dihapus di Kartu Persediaan

    window.addEventListener(
        "simpersediaan:kartu-diperbarui",
        renderTabelBaku
    );

    const tombolMenuJenis = document.querySelector(
        '[data-target="halaman-jenis"]'
    );

    tombolMenuJenis?.addEventListener("click", renderTabelBaku);

    if (document.readyState === "loading") {

        document.addEventListener("DOMContentLoaded", renderTabelBaku);

    }


    // 10. INISIALISASI

    const bulanAwal = rentangBulanBerjalan();
    inputAwal.value = bulanAwal.awal;
    inputAkhir.value = bulanAwal.akhir;

    renderTabelBaku();

    window.SimpRekapJenis = Object.freeze({

        daftarBaku() {

            return DAFTAR_JENIS_BAKU.map(item => ({
                kode: item[0],
                nama: item[1]
            }));

        },

        hitungRekap(opsi) {

            return hitungRekapitulasi(opsi);

        },

        perbarui() {

            renderTabelBaku();

        }

    });

    console.log(
        "REKAP.01 FORMAT BAKU 67 JENIS BARANG AKTIF (TERHUBUNG KARTU PERSEDIAAN)."
    );

})();
