// =====================================
// SIMPERSEDIAAN
// REKAP.01 - REKAPITULASI JENIS BARANG
// TAHAP 1: FORMAT BAKU 11 KOLOM & 67 JENIS
// =====================================

(function () {

    "use strict";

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

    const inputAwal =
        ambil("rj-tanggal-awal");

    const inputAkhir =
        ambil("rj-tanggal-akhir");

    const inputCari =
        ambil("rj-cari");

    const tombolReset =
        ambil("rj-reset-filter");

    const statusInfo =
        ambil("rj-status-info");

    const kopPeriode =
        ambil("rj-kop-periode-teks");

    const hdrAwal =
        ambil("rj-hdr-awal");

    const hdrMutasi =
        ambil("rj-hdr-mutasi");

    const hdrAkhir =
        ambil("rj-hdr-akhir");

    const tbody =
        ambil("rj-tbody");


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
        !tbody
    ) {

        console.error(
            "REKAP.01: Elemen format Rekapitulasi Jenis Barang belum lengkap."
        );

        return;

    }


    // 04. FORMAT TANGGAL RESMI INDONESIA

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


    // 05. MEMPERBARUI KOP DAN HEADER PERIODE

    function perbaruiHeaderPeriode() {

        const teksAwalStrip =
            formatTanggal(inputAwal.value, true);

        const teksAkhirStrip =
            formatTanggal(inputAkhir.value, true);

        const teksAwalSpasi =
            formatTanggal(inputAwal.value, false);

        const teksAkhirSpasi =
            formatTanggal(inputAkhir.value, false);

        const rentangResmi =
            teksAwalStrip + " S/D " + teksAkhirStrip;

        kopPeriode.textContent = rentangResmi;
        hdrAwal.textContent = teksAwalSpasi;
        hdrMutasi.textContent = rentangResmi;
        hdrAkhir.textContent = teksAkhirSpasi;

    }


    // 06. MERENDER 67 BARIS FORMAT BAKU

    function renderTabelBaku() {

        const kataKunci =
            inputCari.value.trim().toLowerCase();

        const fragment =
            document.createDocumentFragment();

        let jumlahTampil = 0;

        DAFTAR_JENIS_BAKU.forEach((item, index) => {

            const kode = item[0];
            const nama = item[1];

            if (kataKunci) {

                const cocok =
                    kode.toLowerCase().includes(kataKunci) ||
                    nama.toLowerCase().includes(kataKunci);

                if (!cocok) return;

            }

            jumlahTampil++;

            const tr = document.createElement("tr");
            tr.dataset.kodeBarang = kode;

            const tdNo = document.createElement("td");
            tdNo.className = "rj-tengah";
            tdNo.textContent = index + 1;

            const tdKode = document.createElement("td");
            tdKode.className = "rj-kode";
            tdKode.textContent = kode;

            const tdJenis = document.createElement("td");
            tdJenis.className = "rj-jenis";
            tdJenis.textContent = nama;

            tr.append(tdNo, tdKode, tdJenis);

            // 8 kolom angka: Saldo Awal (2), Tambah (2), Kurang (2), Saldo Akhir (2)
            for (let i = 0; i < 8; i++) {

                const tdAngka = document.createElement("td");
                tdAngka.className = "rj-angka";
                tdAngka.textContent = "-";
                tr.appendChild(tdAngka);

            }

            fragment.appendChild(tr);

        });

        if (jumlahTampil === 0) {

            const tr = document.createElement("tr");
            const td = document.createElement("td");
            td.colSpan = 11;
            td.className = "rj-kosong";
            td.textContent =
                "Tidak ada kode atau jenis barang yang sesuai pencarian.";
            tr.appendChild(td);
            fragment.appendChild(tr);

        }

        tbody.replaceChildren(fragment);

        statusInfo.textContent =
            "Menampilkan " +
            jumlahTampil +
            " dari " +
            DAFTAR_JENIS_BAKU.length +
            " jenis barang persediaan.";

    }


    // 07. EVENT PERUBAHAN FILTER

    inputAwal.addEventListener("change", perbaruiHeaderPeriode);

    inputAkhir.addEventListener("change", perbaruiHeaderPeriode);

    inputCari.addEventListener("input", renderTabelBaku);

    tombolReset.addEventListener("click", function () {

        inputAwal.value = "2026-01-01";
        inputAkhir.value = "2026-01-31";
        inputCari.value = "";

        perbaruiHeaderPeriode();
        renderTabelBaku();

    });


    // 08. INISIALISASI

    perbaruiHeaderPeriode();
    renderTabelBaku();

    window.SimpRekapJenis = Object.freeze({

        daftarBaku() {
            return DAFTAR_JENIS_BAKU.map(item => ({
                kode: item[0],
                nama: item[1]
            }));
        },

        perbarui() {
            perbaruiHeaderPeriode();
            renderTabelBaku();
        }

    });

    console.log(
        "REKAP.01 FORMAT BAKU 67 JENIS BARANG AKTIF."
    );

})();
