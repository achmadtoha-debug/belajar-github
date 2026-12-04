// =====================================
// SIMPERSEDIAAN
// REKAP.01 - REKAPITULASI JENIS BARANG
// =====================================

(function () {

    "use strict";

    const ambil = id =>
        document.getElementById(id);

    const FORMAT_NOMOR =
        new Intl.NumberFormat("id-ID");

    const KODE_BELUM_TERHUBUNG =
        "__BELUM_NUSP__";

    const LABEL_PERIODE = {
        "": "Seluruh Periode",
        S1: "Semester I (Jan–Jun)",
        S2: "Semester II (Jul–Des)",
        TW1: "Triwulan I (Jan–Mar)",
        TW2: "Triwulan II (Apr–Jun)",
        TW3: "Triwulan III (Jul–Sep)",
        TW4: "Triwulan IV (Okt–Des)",
        M01: "Januari",
        M02: "Februari",
        M03: "Maret",
        M04: "April",
        M05: "Mei",
        M06: "Juni",
        M07: "Juli",
        M08: "Agustus",
        M09: "September",
        M10: "Oktober",
        M11: "November",
        M12: "Desember"
    };


    // 01. ELEMEN UTAMA

    const tabelSumber =
        ambil("daftar-penerimaan");

    const halamanJenis =
        ambil("halaman-jenis");

    const inputCari =
        ambil("rekap-jenis-cari");

    const pilihTahun =
        ambil("rekap-jenis-tahun");

    const pilihPeriode =
        ambil("rekap-jenis-periode");

    const pilihStatus =
        ambil("rekap-jenis-status");

    const tombolReset =
        ambil("rekap-jenis-reset");

    const ringkasanFilter =
        ambil("rekap-jenis-ringkasan-filter");

    const labelPeriode =
        ambil("rekap-jenis-label-periode");

    const tbodyRekap =
        ambil("rekap-jenis-tbody");

    const footRincian =
        ambil("rekap-jenis-foot-rincian");

    const footTotal =
        ambil("rekap-jenis-foot-total");

    const footPersen =
        ambil("rekap-jenis-foot-persen");

    const catatanPeringatan =
        ambil("rekap-jenis-catatan-peringatan");

    const statKelompok =
        ambil("rekap-jenis-total-kelompok");

    const statRincian =
        ambil("rekap-jenis-total-rincian");

    const statNilai =
        ambil("rekap-jenis-total-nilai");

    const statPersenNusp =
        ambil("rekap-jenis-persen-nusp");

    const statInfoNusp =
        ambil("rekap-jenis-info-nusp");

    const panelDetail =
        ambil("rekap-jenis-panel-detail");

    const detailJudul =
        ambil("rekap-jenis-detail-judul");

    const detailSubjudul =
        ambil("rekap-jenis-detail-subjudul");

    const detailTbody =
        ambil("rekap-jenis-detail-tbody");

    const detailTotal =
        ambil("rekap-jenis-detail-total");

    const tombolTutupDetail =
        ambil("rekap-jenis-detail-tutup");


    // 02. VALIDASI KELENGKAPAN ELEMEN

    if (
        !tabelSumber ||
        !halamanJenis ||
        !inputCari ||
        !pilihTahun ||
        !pilihPeriode ||
        !pilihStatus ||
        !tombolReset ||
        !tbodyRekap
    ) {

        console.error(
            "REKAP.01: Komponen Rekapitulasi Jenis Barang belum lengkap."
        );

        return;

    }


    let kodeDetailAktif = null;
    let kelompokTerakhir = new Map();
    let timerPembaruan = null;


    // 03. UTILITAS FORMAT

    function rupiah(sen) {

        return "Rp " +

            (sen / 100).toLocaleString(
                "id-ID",
                {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2
                }
            );

    }

    function formatPersen(nilai) {

        return nilai.toLocaleString(
            "id-ID",
            {
                minimumFractionDigits: 1,
                maximumFractionDigits: 1
            }
        ) + "%";

    }

    function ambilNamaBarang(sel) {

        if (!sel) return "—";

        const tiruan = sel.cloneNode(true);

        const elemenTambahan = tiruan.querySelectorAll(
            "[class*='nusp'], small, .badge"
        );

        for (const el of elemenTambahan) {

            el.remove();

        }

        const teksBersih = tiruan.textContent
            .replace(/\s+/g, " ")
            .trim();

        return teksBersih ||
            sel.textContent.replace(/\s+/g, " ").trim() ||
            "—";

    }

    function pecahTanggal(teksTanggal) {

        const bersih = String(teksTanggal || "").trim();

        const cocok = bersih.match(/^(\d{4})-(\d{2})-(\d{2})/);

        if (!cocok) {

            return {
                tahun: "",
                bulan: 0
            };

        }

        return {
            tahun: cocok[1],
            bulan: Number(cocok[2])
        };

    }

    function cocokPeriode(bulan, periode) {

        if (!periode) return true;

        if (!bulan || bulan < 1 || bulan > 12) {

            return false;

        }

        if (periode === "S1") return bulan >= 1 && bulan <= 6;
        if (periode === "S2") return bulan >= 7 && bulan <= 12;
        if (periode === "TW1") return bulan >= 1 && bulan <= 3;
        if (periode === "TW2") return bulan >= 4 && bulan <= 6;
        if (periode === "TW3") return bulan >= 7 && bulan <= 9;
        if (periode === "TW4") return bulan >= 10 && bulan <= 12;

        if (periode.startsWith("M")) {

            return bulan === Number(periode.slice(1));

        }

        return true;

    }


    // 04. MEMBACA TRANSAKSI DARI TABEL BELANJA

    function bacaTransaksiBelanja() {

        const daftar = [];

        for (const baris of tabelSumber.rows) {

            const tanggal =
                (baris.cells[2]?.textContent || "").trim();

            const infoTanggal =
                pecahTanggal(tanggal);

            const satuan =
                (baris.cells[3]?.textContent || "").trim();

            const jumlah =
                (baris.cells[4]?.textContent || "").trim();

            const faktur =
                (baris.cells[8]?.textContent || "").trim();

            const kodeNusp =
                (baris.dataset.kodeNusp || "").trim();

            const kodeKelompok =
                (baris.dataset.kodeKelompok || "").trim();

            const jenisBarang =
                (baris.dataset.jenisBarang || "").trim();

            const nilaiSen =
                baris.dataset.totalSen !== undefined &&
                baris.dataset.totalSen !== ""
                    ? Number(baris.dataset.totalSen)
                    : NaN;

            const terhubung =
                kodeKelompok !== "" || kodeNusp !== "";

            daftar.push({

                namaBarang:
                    (baris.dataset.namaBarang || "").trim() ||
                    ambilNamaBarang(baris.cells[1]),

                tanggal: tanggal,

                tahun: infoTanggal.tahun,

                bulan: infoTanggal.bulan,

                satuan: satuan || "—",

                jumlah: jumlah || "0",

                faktur: faktur || "—",

                kodeNusp: kodeNusp,

                kodeKelompok: kodeKelompok,

                jenisBarang: jenisBarang,

                totalSen: nilaiSen,

                nominalValid: Number.isSafeInteger(nilaiSen),

                terhubung: terhubung

            });

        }

        return daftar;

    }


    // 05. MENGISI PILIHAN TAHUN OTOMATIS

    function perbaruiPilihanTahun(semuaTransaksi) {

        const pilihanSebelumnya =
            pilihTahun.value;

        const daftarTahun = new Set();

        for (const item of semuaTransaksi) {

            if (item.tahun) {

                daftarTahun.add(item.tahun);

            }

        }

        const tahunTerurut = Array.from(daftarTahun)
            .sort((a, b) => b.localeCompare(a));

        pilihTahun.replaceChildren(
            new Option("Semua Tahun", "")
        );

        for (const tahun of tahunTerurut) {

            pilihTahun.add(
                new Option("Tahun " + tahun, tahun)
            );

        }

        if (daftarTahun.has(pilihanSebelumnya)) {

            pilihTahun.value = pilihanSebelumnya;

        }

    }


    // 06. MENGHITUNG REKAPITULASI JENIS BARANG

    function hitungRekapitulasi(opsi = {}) {

        const semuaTransaksi =
            bacaTransaksiBelanja();

        const kataKunci =
            String(opsi.kataKunci ?? "").trim().toLowerCase();

        const tahun =
            String(opsi.tahun ?? "");

        const periode =
            String(opsi.periode ?? "");

        const status =
            String(opsi.status ?? "");

        const transaksiPeriode = [];

        for (const item of semuaTransaksi) {

            if (tahun && item.tahun !== tahun) {

                continue;

            }

            if (!cocokPeriode(item.bulan, periode)) {

                continue;

            }

            if (status === "terhubung" && !item.terhubung) {

                continue;

            }

            if (status === "belum" && item.terhubung) {

                continue;

            }

            transaksiPeriode.push(item);

        }

        const petaKelompok = new Map();

        let totalSemuaSen = 0;
        let nominalValidSemua = true;
        let jumlahTerhubung = 0;
        let jumlahBelumTerhubung = 0;

        for (const item of transaksiPeriode) {

            const kunci = item.kodeKelompok
                ? item.kodeKelompok
                : KODE_BELUM_TERHUBUNG;

            const namaKelompok = item.kodeKelompok
                ? (item.jenisBarang || item.kodeKelompok)
                : "Belum Terhubung Master NUSP";

            if (!petaKelompok.has(kunci)) {

                petaKelompok.set(kunci, {

                    kunci: kunci,

                    kodeKelompok: item.kodeKelompok || "",

                    jenisBarang: namaKelompok,

                    belumTerhubung: !item.kodeKelompok,

                    jumlahRincian: 0,

                    totalSen: 0,

                    nominalValid: true,

                    rincian: []

                });

            }

            const grup = petaKelompok.get(kunci);

            grup.jumlahRincian++;

            grup.rincian.push(item);

            if (item.nominalValid) {

                grup.totalSen += item.totalSen;

                totalSemuaSen += item.totalSen;

            } else {

                grup.nominalValid = false;

                nominalValidSemua = false;

            }

            if (item.terhubung) {

                jumlahTerhubung++;

            } else {

                jumlahBelumTerhubung++;

            }

        }

        // Menyaring berdasarkan kata kunci pencarian kelompok

        const daftarKelompok = Array.from(petaKelompok.values())
            .filter(grup => {

                if (!kataKunci) return true;

                const teks = [
                    grup.kodeKelompok,
                    grup.jenisBarang
                ].join(" ").toLowerCase();

                return teks.includes(kataKunci);

            })
            .sort((a, b) => {

                if (a.belumTerhubung !== b.belumTerhubung) {

                    return a.belumTerhubung ? 1 : -1;

                }

                return a.kodeKelompok.localeCompare(
                    b.kodeKelompok
                );

            });

        // Menghitung ulang total sesuai hasil pencarian

        let totalTampilSen = 0;
        let totalTampilRincian = 0;
        let nominalTampilValid = true;
        let terhubungTampil = 0;
        let belumTampil = 0;

        for (const grup of daftarKelompok) {

            totalTampilRincian += grup.jumlahRincian;

            if (grup.nominalValid) {

                totalTampilSen += grup.totalSen;

            } else {

                nominalTampilValid = false;

            }

            if (grup.belumTerhubung) {

                belumTampil += grup.jumlahRincian;

            } else {

                terhubungTampil += grup.jumlahRincian;

            }

        }

        return {

            semuaTransaksi: semuaTransaksi,

            kelompok: daftarKelompok,

            totalKelompokTerhubung: daftarKelompok.filter(
                g => !g.belumTerhubung
            ).length,

            totalRincian: totalTampilRincian,

            totalSen: totalTampilSen,

            nominalValid: nominalTampilValid &&
                Number.isSafeInteger(totalTampilSen),

            terhubung: terhubungTampil,

            belumTerhubung: belumTampil,

            totalPeriodeSen: totalSemuaSen,

            nominalPeriodeValid: nominalValidSemua,

            jumlahTerhubungPeriode: jumlahTerhubung,

            jumlahBelumPeriode: jumlahBelumTerhubung

        };

    }


    // 07. MENAMPILKAN RINCIAN KELOMPOK (DRILL-DOWN)

    function tampilkanDetailKelompok(kunci) {

        const grup = kelompokTerakhir.get(kunci);

        if (!grup) {

            tutupDetailKelompok();

            return;

        }

        kodeDetailAktif = kunci;

        detailJudul.textContent = grup.belumTerhubung
            ? "Rincian Transaksi Belum Terhubung Master NUSP"
            : grup.jenisBarang + " (" + grup.kodeKelompok + ")";

        detailSubjudul.textContent =
            FORMAT_NOMOR.format(grup.jumlahRincian) +
            " rincian transaksi belanja pada kelompok ini.";

        const fragment =
            document.createDocumentFragment();

        grup.rincian.forEach((item, index) => {

            const tr = document.createElement("tr");

            const kolom = [
                index + 1,
                item.tanggal || "—",
                item.kodeNusp || "Belum terhubung",
                item.namaBarang,
                item.satuan,
                item.jumlah,
                item.faktur,
                item.nominalValid
                    ? rupiah(item.totalSen)
                    : "Nilai tidak valid"
            ];

            kolom.forEach((isi, idx) => {

                const td = document.createElement("td");

                td.textContent = isi;

                if (idx === 5 || idx === 7) {

                    td.className = "rekap-jenis-angka";

                }

                tr.appendChild(td);

            });

            fragment.appendChild(tr);

        });

        detailTbody.replaceChildren(fragment);

        detailTotal.textContent = grup.nominalValid
            ? rupiah(grup.totalSen)
            : "Nilai tidak valid";

        panelDetail.hidden = false;

        perbaruiSorotanBarisAktif();

    }

    function tutupDetailKelompok() {

        kodeDetailAktif = null;

        panelDetail.hidden = true;

        detailTbody.replaceChildren();

        perbaruiSorotanBarisAktif();

    }

    function perbaruiSorotanBarisAktif() {

        for (const tr of tbodyRekap.rows) {

            const aktif =
                tr.dataset.kunciKelompok === kodeDetailAktif;

            tr.classList.toggle("rekap-jenis-baris-aktif", aktif);

        }

    }


    // 08. MERENDER HALAMAN REKAPITULASI

    function perbaruiRekapJenis() {

        const semuaTransaksi =
            bacaTransaksiBelanja();

        perbaruiPilihanTahun(semuaTransaksi);

        const hasil = hitungRekapitulasi({
            kataKunci: inputCari.value,
            tahun: pilihTahun.value,
            periode: pilihPeriode.value,
            status: pilihStatus.value
        });

        kelompokTerakhir = new Map();

        for (const grup of hasil.kelompok) {

            kelompokTerakhir.set(grup.kunci, grup);

        }


        // Memperbarui kartu statistik

        statKelompok.textContent =
            FORMAT_NOMOR.format(hasil.totalKelompokTerhubung);

        statRincian.textContent =
            FORMAT_NOMOR.format(hasil.totalRincian);

        statNilai.textContent = hasil.nominalValid
            ? rupiah(hasil.totalSen)
            : "Nilai tidak valid";

        const persenNusp = hasil.totalRincian > 0
            ? (hasil.terhubung / hasil.totalRincian) * 100
            : 0;

        statPersenNusp.textContent =
            formatPersen(persenNusp);

        statInfoNusp.textContent =
            FORMAT_NOMOR.format(hasil.terhubung) +
            " dari " +
            FORMAT_NOMOR.format(hasil.totalRincian) +
            " rincian";


        // Memperbarui label periode

        const teksTahun = pilihTahun.value
            ? "Tahun " + pilihTahun.value
            : "Semua Tahun";

        const teksPeriode =
            LABEL_PERIODE[pilihPeriode.value] ||
            "Seluruh Periode";

        labelPeriode.textContent =
            "Periode: " + teksTahun + " — " + teksPeriode;

        ringkasanFilter.textContent =
            hasil.kelompok.length === 0
                ? "Tidak ada data rekapitulasi yang sesuai filter."
                : "Menampilkan " +
                    FORMAT_NOMOR.format(hasil.kelompok.length) +
                    " kelompok dari " +
                    FORMAT_NOMOR.format(hasil.totalRincian) +
                    " rincian transaksi.";


        // Membangun baris tabel

        const fragment =
            document.createDocumentFragment();

        if (hasil.kelompok.length === 0) {

            const tr = document.createElement("tr");

            const td = document.createElement("td");

            td.colSpan = 7;

            td.className = "nusp-data-kosong";

            td.textContent =
                semuaTransaksi.length === 0
                    ? "Belum ada transaksi pada Laporan Belanja Persediaan."
                    : "Tidak ditemukan jenis barang yang sesuai dengan filter.";

            tr.appendChild(td);

            fragment.appendChild(tr);

        } else {

            hasil.kelompok.forEach((grup, index) => {

                const tr = document.createElement("tr");

                tr.dataset.kunciKelompok = grup.kunci;

                if (grup.belumTerhubung) {

                    tr.classList.add("nusp-perlu-verifikasi");

                }

                const porsi =
                    hasil.nominalValid &&
                    grup.nominalValid &&
                    hasil.totalSen > 0
                        ? (grup.totalSen / hasil.totalSen) * 100
                        : 0;

                const tdNo = document.createElement("td");
                tdNo.textContent = index + 1;

                const tdKode = document.createElement("td");
                tdKode.textContent = grup.kodeKelompok || "—";

                const tdNama = document.createElement("td");
                tdNama.textContent = grup.jenisBarang;

                const tdRincian = document.createElement("td");
                tdRincian.className = "rekap-jenis-angka";
                tdRincian.textContent =
                    FORMAT_NOMOR.format(grup.jumlahRincian) +
                    " item";

                const tdTotal = document.createElement("td");
                tdTotal.className = "rekap-jenis-angka";
                tdTotal.textContent = grup.nominalValid
                    ? rupiah(grup.totalSen)
                    : "Nilai tidak valid";

                const tdPersen = document.createElement("td");
                tdPersen.className = "rekap-jenis-porsi";

                const labelPorsi = document.createElement("span");
                labelPorsi.textContent = formatPersen(porsi);

                const barLuar = document.createElement("div");
                barLuar.className = "rekap-jenis-bar";

                const barDalam = document.createElement("div");
                barDalam.className = grup.belumTerhubung
                    ? "rekap-jenis-bar-isi peringatan"
                    : "rekap-jenis-bar-isi";
                barDalam.style.width =
                    Math.min(100, Math.max(0, porsi)) + "%";

                barLuar.appendChild(barDalam);
                tdPersen.appendChild(labelPorsi);
                tdPersen.appendChild(barLuar);

                const tdAksi = document.createElement("td");
                const tombol = document.createElement("button");
                tombol.type = "button";
                tombol.className = "rekap-jenis-tombol-detail";
                tombol.textContent = "Rincian";
                tombol.addEventListener("click", function () {

                    if (kodeDetailAktif === grup.kunci) {

                        tutupDetailKelompok();

                    } else {

                        tampilkanDetailKelompok(grup.kunci);

                        panelDetail.scrollIntoView({
                            behavior: "smooth",
                            block: "nearest"
                        });

                    }

                });

                tdAksi.appendChild(tombol);

                tr.append(
                    tdNo,
                    tdKode,
                    tdNama,
                    tdRincian,
                    tdTotal,
                    tdPersen,
                    tdAksi
                );

                fragment.appendChild(tr);

            });

        }

        tbodyRekap.replaceChildren(fragment);


        // Memperbarui footer tabel

        footRincian.textContent =
            FORMAT_NOMOR.format(hasil.totalRincian) + " item";

        footTotal.textContent = hasil.nominalValid
            ? rupiah(hasil.totalSen)
            : "Nilai tidak valid";

        footPersen.textContent =
            hasil.totalRincian > 0 && hasil.totalSen > 0
                ? "100,0%"
                : "0,0%";


        // Catatan peringatan jika ada data belum terhubung NUSP

        if (hasil.belumTerhubung > 0) {

            catatanPeringatan.hidden = false;

            catatanPeringatan.textContent =
                "Terdapat " +
                FORMAT_NOMOR.format(hasil.belumTerhubung) +
                " rincian transaksi yang belum terhubung ke Master NUSP. " +
                "Lengkapi kode NUSP pada halaman Laporan Belanja Persediaan agar klasifikasi jenis barang akurat.";

        } else {

            catatanPeringatan.hidden = true;

            catatanPeringatan.textContent = "";

        }


        // Sinkronisasi panel detail jika sedang terbuka

        if (kodeDetailAktif) {

            if (kelompokTerakhir.has(kodeDetailAktif)) {

                tampilkanDetailKelompok(kodeDetailAktif);

            } else {

                tutupDetailKelompok();

            }

        }

    }

    function jadwalkanPembaruan() {

        if (timerPembaruan) {

            clearTimeout(timerPembaruan);

        }

        timerPembaruan = setTimeout(function () {

            timerPembaruan = null;

            perbaruiRekapJenis();

        }, 60);

    }


    // 09. EVENT FILTER DAN NAVIGASI

    inputCari.addEventListener("input", perbaruiRekapJenis);

    pilihTahun.addEventListener("change", perbaruiRekapJenis);

    pilihPeriode.addEventListener("change", perbaruiRekapJenis);

    pilihStatus.addEventListener("change", perbaruiRekapJenis);

    tombolReset.addEventListener("click", function () {

        inputCari.value = "";
        pilihTahun.value = "";
        pilihPeriode.value = "";
        pilihStatus.value = "";

        tutupDetailKelompok();

        perbaruiRekapJenis();

    });

    tombolTutupDetail?.addEventListener(
        "click",
        tutupDetailKelompok
    );

    const tombolMenuJenis = document.querySelector(
        '[data-target="halaman-jenis"]'
    );

    tombolMenuJenis?.addEventListener(
        "click",
        perbaruiRekapJenis
    );

    window.addEventListener(
        "simpersediaan:master-nusp-diperbarui",
        jadwalkanPembaruan
    );


    // 10. PEMANTAU OTOMATIS TABEL BELANJA

    const pemantauBelanja = new MutationObserver(
        jadwalkanPembaruan
    );

    pemantauBelanja.observe(tabelSumber, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: [
            "data-kode-nusp",
            "data-kode-kelompok",
            "data-jenis-barang",
            "data-total-sen"
        ]
    });


    // 11. INISIALISASI DAN API GLOBAL

    if (document.readyState === "loading") {

        document.addEventListener(
            "DOMContentLoaded",
            jadwalkanPembaruan
        );

    }

    perbaruiRekapJenis();

    window.SimpRekapJenis = Object.freeze({

        hitung(opsi) {

            return hitungRekapitulasi(opsi);

        },

        perbarui() {

            perbaruiRekapJenis();

        }

    });

    console.log(
        "REKAP.01 REKAPITULASI JENIS BARANG AKTIF."
    );

})();
