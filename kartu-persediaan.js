// =====================================
// SIMPERSEDIAAN
// KARTU.01 - INPUT KARTU PERSEDIAAN
// =====================================

(function () {

    "use strict";

    const KUNCI_SIMPAN =
        "belajar-github:simpersediaan:kartu-persediaan:v1";

    const ambil = id =>
        document.getElementById(id);


    // 01. DAFTAR JENIS BARANG CADANGAN (JIKA REKAP JENIS BELUM TERMUAT)

    const JENIS_CADANGAN = [
        ["1.1.7.01.01.01", "Bahan Bangunan Dan Konstruksi"],
        ["1.1.7.01.01.04", "Bahan Bakar Dan Pelumas"],
        ["1.1.7.01.03.01", "Alat Tulis Kantor"],
        ["1.1.7.01.03.02", "Kertas Dan Cover"],
        ["1.1.7.01.03.03", "Bahan Cetak"],
        ["1.1.7.01.03.06", "Bahan Komputer"],
        ["1.1.7.01.03.07", "Perabot Kantor"],
        ["1.1.7.01.03.08", "Alat Listrik"],
        ["1.1.7.01.03.13", "Alat/Bahan Untuk Kegiatan Kantor Lainnya"]
    ];


    // 02. MENGAMBIL ELEMEN HTML

    const form = ambil("kp-form");
    const judulForm = ambil("kp-judul-form");
    const modeBadge = ambil("kp-mode-badge");
    const inputTanggal = ambil("kp-tanggal");
    const pilihJenis = ambil("kp-jenis");
    const inputCariNusp = ambil("kp-cari-nusp");
    const kotakHasilNusp = ambil("kp-hasil-nusp");
    const inputKode = ambil("kp-kode-nusp");
    const inputNama = ambil("kp-nama-barang");
    const inputSatuan = ambil("kp-satuan");
    const inputHarga = ambil("kp-harga");
    const inputKeterangan = ambil("kp-keterangan");
    const inputAwal = ambil("kp-stok-awal");
    const inputTerima = ambil("kp-terima");
    const inputKeluar = ambil("kp-keluar");

    const pratinjauAwal = ambil("kp-pratinjau-awal");
    const pratinjauTerima = ambil("kp-pratinjau-terima");
    const pratinjauKeluar = ambil("kp-pratinjau-keluar");
    const saldoUnitEl = ambil("kp-saldo-unit");
    const saldoJumlahEl = ambil("kp-saldo-jumlah");
    const peringatanSaldo = ambil("kp-peringatan-saldo");

    const tombolSimpan = ambil("kp-tombol-simpan");
    const tombolReset = ambil("kp-tombol-reset");
    const statusForm = ambil("kp-status-form");

    const filterJenis = ambil("kp-filter-jenis");
    const filterCari = ambil("kp-filter-cari");
    const filterReset = ambil("kp-filter-reset");
    const totalCatatan = ambil("kp-total-catatan");
    const tbody = ambil("kp-tbody");
    const footAwal = ambil("kp-foot-awal");
    const footTerima = ambil("kp-foot-terima");
    const footKeluar = ambil("kp-foot-keluar");
    const footSaldo = ambil("kp-foot-saldo");


    // 03. MEMERIKSA KELENGKAPAN ELEMEN

    if (
        !form ||
        !inputTanggal ||
        !pilihJenis ||
        !inputKode ||
        !inputNama ||
        !inputHarga ||
        !inputAwal ||
        !inputTerima ||
        !inputKeluar ||
        !tbody
    ) {

        console.error(
            "KARTU.01: Elemen form Kartu Persediaan belum lengkap."
        );

        return;

    }


    let daftarData = [];
    let idSedangDiedit = null;


    // 04. UTILITAS FORMAT & KONVERSI ANGKA

    function rupiah(sen) {

        const nilai = Number.isFinite(sen) ? sen / 100 : 0;

        return "Rp " + nilai.toLocaleString("id-ID", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });

    }

    function formatUnit(angka) {

        const nilai = Number.isFinite(angka) ? angka : 0;

        return nilai.toLocaleString("id-ID", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });

    }

    function formatInputHarga(sen) {

        const nilai = Number.isFinite(sen) ? sen / 100 : 0;

        return nilai.toLocaleString("id-ID", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });

    }

    function parseRupiahKeSen(teks) {

        let bersih = String(teks ?? "")
            .replace(/Rp/gi, "")
            .replace(/\s+/g, "")
            .trim();

        if (!bersih) return 0;

        if (bersih.includes(",") && bersih.includes(".")) {

            bersih = bersih.replace(/\./g, "").replace(",", ".");

        } else if (bersih.includes(",")) {

            bersih = bersih.replace(",", ".");

        } else if (/^\d{1,3}(?:\.\d{3})+$/.test(bersih)) {

            bersih = bersih.replace(/\./g, "");

        }

        const angka = Number(bersih);

        if (!Number.isFinite(angka) || angka < 0) {

            return NaN;

        }

        return Math.round(angka * 100);

    }

    function parseUnit(nilai) {

        const bersih = String(nilai ?? "").trim();

        if (bersih === "") return 0;

        const angka = Number(bersih.replace(",", "."));

        if (!Number.isFinite(angka) || angka < 0) {

            return NaN;

        }

        return Math.round(angka * 100) / 100;

    }

    function tanggalHariIni() {

        const sekarang = new Date();
        const tahun = sekarang.getFullYear();
        const bulan = String(sekarang.getMonth() + 1).padStart(2, "0");
        const hari = String(sekarang.getDate()).padStart(2, "0");

        return tahun + "-" + bulan + "-" + hari;

    }

    function tampilkanStatus(pesan, kondisi = "normal") {

        statusForm.textContent = pesan;
        statusForm.dataset.kondisi = kondisi;

    }


    // 05. MENGISI DROPDOWN 67 JENIS BARANG

    function ambilDaftarJenis() {

        if (
            window.SimpRekapJenis &&
            typeof window.SimpRekapJenis.daftarBaku === "function"
        ) {

            return window.SimpRekapJenis.daftarBaku();

        }

        return JENIS_CADANGAN.map(item => ({
            kode: item[0],
            nama: item[1]
        }));

    }

    function isiDropdownJenis() {

        const daftar = ambilDaftarJenis();

        const pilihanForm = pilihJenis.value;
        const pilihanFilter = filterJenis.value;

        pilihJenis.replaceChildren(
            new Option("-- Pilih Jenis Barang --", "")
        );

        filterJenis.replaceChildren(
            new Option("Semua Jenis Barang", "")
        );

        for (const item of daftar) {

            const label = item.kode + " — " + item.nama;

            pilihJenis.add(new Option(label, item.kode));
            filterJenis.add(new Option(label, item.kode));

        }

        pilihJenis.value = pilihanForm;
        filterJenis.value = pilihanFilter;

    }

    function cariNamaJenis(kodeKelompok) {

        const daftar = ambilDaftarJenis();
        const cocok = daftar.find(item => item.kode === kodeKelompok);

        return cocok ? cocok.nama : "";

    }

    function ekstrakKodeKelompok(kodeNusp) {

        const bagian = String(kodeNusp || "")
            .trim()
            .split(".")
            .filter(Boolean);

        if (bagian.length >= 6) {

            return bagian.slice(0, 6).join(".");

        }

        return "";

    }


    // 06. PENCARIAN CEPAT MASTER NUSP

    function sembunyikanHasilNusp() {

        kotakHasilNusp.hidden = true;
        kotakHasilNusp.replaceChildren();

    }

    function tampilkanHasilNusp() {

        const kata = inputCariNusp.value.trim().toLowerCase();

        if (kata.length < 2) {

            sembunyikanHasilNusp();
            return;

        }

        if (
            !window.SimpMasterNusp ||
            typeof window.SimpMasterNusp.daftarBarang !== "function"
        ) {

            sembunyikanHasilNusp();
            return;

        }

        const semuaMaster = window.SimpMasterNusp.daftarBarang();

        const cocok = [];

        for (const barang of semuaMaster) {

            const gabungan = [
                barang.kodeNusp,
                barang.namaBarang,
                barang.nama,
                barang.jenisBarang
            ].join(" ").toLowerCase();

            if (gabungan.includes(kata)) {

                cocok.push(barang);

                if (cocok.length >= 15) break;

            }

        }

        if (cocok.length === 0) {

            const kosong = document.createElement("div");
            kosong.className = "kp-hasil-kosong";
            kosong.textContent =
                "Barang tidak ditemukan di Master NUSP. Anda tetap dapat mengisi manual di bawah.";
            kotakHasilNusp.replaceChildren(kosong);
            kotakHasilNusp.hidden = false;
            return;

        }

        const fragment = document.createDocumentFragment();

        for (const barang of cocok) {

            const tombol = document.createElement("button");
            tombol.type = "button";
            tombol.className = "kp-hasil-item";

            const barisAtas = document.createElement("strong");
            barisAtas.textContent = barang.namaBarang;

            const barisBawah = document.createElement("span");
            barisBawah.textContent =
                barang.kodeNusp +
                " • " +
                (barang.jenisBarang || barang.kodeKelompok) +
                (barang.satuan ? " • Satuan: " + barang.satuan : "");

            tombol.append(barisAtas, barisBawah);

            tombol.addEventListener("click", function () {

                inputKode.value = barang.kodeNusp;
                inputNama.value = barang.namaBarang;
                inputSatuan.value = barang.satuan || "";

                if (barang.kodeKelompok) {

                    pilihJenis.value = barang.kodeKelompok;

                }

                inputCariNusp.value = "";
                sembunyikanHasilNusp();
                inputHarga.focus();

                tampilkanStatus(
                    "Barang dipilih dari Master NUSP: " + barang.namaBarang,
                    "berhasil"
                );

            });

            fragment.appendChild(tombol);

        }

        kotakHasilNusp.replaceChildren(fragment);
        kotakHasilNusp.hidden = false;

    }


    // 07. HITUNG PRATINJAU REAL-TIME PADA FORM

    function perbaruiPratinjauForm() {

        const hargaSen = parseRupiahKeSen(inputHarga.value);
        const unitAwal = parseUnit(inputAwal.value);
        const unitTerima = parseUnit(inputTerima.value);
        const unitKeluar = parseUnit(inputKeluar.value);

        const hargaValid = Number.isSafeInteger(hargaSen) ? hargaSen : 0;
        const awalValid = Number.isFinite(unitAwal) ? unitAwal : 0;
        const terimaValid = Number.isFinite(unitTerima) ? unitTerima : 0;
        const keluarValid = Number.isFinite(unitKeluar) ? unitKeluar : 0;

        const jumlahAwalSen = Math.round(awalValid * hargaValid);
        const jumlahTerimaSen = Math.round(terimaValid * hargaValid);
        const jumlahKeluarSen = Math.round(keluarValid * hargaValid);

        const saldoUnit =
            Math.round((awalValid + terimaValid - keluarValid) * 100) / 100;

        const saldoJumlahSen =
            Math.round(saldoUnit * hargaValid);

        pratinjauAwal.textContent = rupiah(jumlahAwalSen);
        pratinjauTerima.textContent = rupiah(jumlahTerimaSen);
        pratinjauKeluar.textContent = rupiah(jumlahKeluarSen);

        saldoUnitEl.textContent = formatUnit(saldoUnit);
        saldoJumlahEl.textContent = rupiah(saldoJumlahSen);

        if (saldoUnit < 0) {

            peringatanSaldo.hidden = false;
            peringatanSaldo.textContent =
                "Perhatian: Pengeluaran melebihi Stok Awal + Penerimaan sehingga Saldo Akhir bernilai negatif (" +
                formatUnit(saldoUnit) + "). Pastikan angka unit sudah sesuai.";

        } else {

            peringatanSaldo.hidden = true;
            peringatanSaldo.textContent = "";

        }

    }


    // 08. SIMPAN & MUAT LOCALSTORAGE

    function simpanKeStorage() {

        try {

            localStorage.setItem(
                KUNCI_SIMPAN,
                JSON.stringify({
                    versi: 1,
                    data: daftarData
                })
            );

            window.dispatchEvent(
                new CustomEvent("simpersediaan:kartu-diperbarui", {
                    detail: {
                        jumlah: daftarData.length
                    }
                })
            );

            return true;

        } catch (error) {

            console.error("KARTU.01 gagal menyimpan:", error);

            tampilkanStatus(
                "Gagal menyimpan ke penyimpanan browser: " + error.message,
                "gagal"
            );

            return false;

        }

    }

    function muatDariStorage() {

        try {

            const mentah = localStorage.getItem(KUNCI_SIMPAN);

            if (!mentah) {

                daftarData = [];
                return;

            }

            const terurai = JSON.parse(mentah);

            if (terurai && Array.isArray(terurai.data)) {

                daftarData = terurai.data;

            } else {

                daftarData = [];

            }

        } catch (error) {

            console.error("KARTU.01 gagal memuat data:", error);
            daftarData = [];

        }

    }


    // 09. RESET & MODE EDIT FORM

    function resetForm(fokusKeNama = false) {

        idSedangDiedit = null;

        form.reset();
        inputTanggal.value = tanggalHariIni();
        inputAwal.value = "0";
        inputTerima.value = "0";
        inputKeluar.value = "0";

        judulForm.textContent = "Input Data Kartu Persediaan";
        modeBadge.textContent = "MODE INPUT BARU";
        modeBadge.classList.remove("edit");
        tombolSimpan.textContent = "Simpan ke Kartu Persediaan";

        sembunyikanHasilNusp();
        perbaruiPratinjauForm();

        if (fokusKeNama) {

            inputCariNusp.focus();

        }

    }

    function mulaiEdit(item) {

        idSedangDiedit = item.id;

        inputTanggal.value = item.tanggal || tanggalHariIni();
        pilihJenis.value = item.kodeKelompok || "";
        inputKode.value = item.kodeNusp || "";
        inputNama.value = item.namaBarang || "";
        inputSatuan.value = item.satuan || "";
        inputHarga.value = formatInputHarga(item.hargaSen);
        inputKeterangan.value = item.keterangan || "";
        inputAwal.value = String(item.stokAwalUnit ?? 0);
        inputTerima.value = String(item.penerimaanUnit ?? 0);
        inputKeluar.value = String(item.pengeluaranUnit ?? 0);

        judulForm.textContent = "Edit Data Kartu Persediaan";
        modeBadge.textContent = "MODE EDIT";
        modeBadge.classList.add("edit");
        tombolSimpan.textContent = "Simpan Perubahan";

        perbaruiPratinjauForm();

        form.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });

        tampilkanStatus(
            "Sedang mengedit: " + item.namaBarang + ". Klik Simpan Perubahan atau Reset Form untuk batal.",
            "normal"
        );

    }


    // 10. MENAMPILKAN DAFTAR CATATAN TERSIMPAN

    function renderDaftarCatatan() {

        const kodeFilter = filterJenis.value;
        const kataFilter = filterCari.value.trim().toLowerCase();

        const hasil = daftarData.filter(item => {

            if (kodeFilter && item.kodeKelompok !== kodeFilter) {

                return false;

            }

            if (kataFilter) {

                const teks = [
                    item.tanggal,
                    item.kodeNusp,
                    item.namaBarang,
                    item.jenisBarang,
                    item.satuan,
                    item.keterangan
                ].join(" ").toLowerCase();

                return teks.includes(kataFilter);

            }

            return true;

        });

        totalCatatan.textContent =
            daftarData.length === 0
                ? "Belum ada catatan tersimpan."
                : "Menampilkan " +
                    hasil.length +
                    " dari " +
                    daftarData.length +
                    " catatan Kartu Persediaan.";

        const fragment = document.createDocumentFragment();

        let totAwalUnit = 0;
        let totTerimaUnit = 0;
        let totKeluarUnit = 0;
        let totSaldoSen = 0;

        if (hasil.length === 0) {

            const tr = document.createElement("tr");
            const td = document.createElement("td");
            td.colSpan = 10;
            td.className = "kp-kosong";
            td.textContent =
                daftarData.length === 0
                    ? "Belum ada data Kartu Persediaan. Silakan input melalui formulir di atas."
                    : "Tidak ditemukan catatan yang sesuai filter.";
            tr.appendChild(td);
            fragment.appendChild(tr);

        } else {

            hasil.forEach((item, index) => {

                const tr = document.createElement("tr");

                const saldoUnit =
                    Math.round(
                        ((item.stokAwalUnit || 0) +
                        (item.penerimaanUnit || 0) -
                        (item.pengeluaranUnit || 0)) * 100
                    ) / 100;

                const saldoSen =
                    Math.round(saldoUnit * (item.hargaSen || 0));

                totAwalUnit += item.stokAwalUnit || 0;
                totTerimaUnit += item.penerimaanUnit || 0;
                totKeluarUnit += item.pengeluaranUnit || 0;
                totSaldoSen += saldoSen;

                const tdNo = document.createElement("td");
                tdNo.textContent = index + 1;

                const tdTanggal = document.createElement("td");
                tdTanggal.textContent = item.tanggal || "—";

                const tdKode = document.createElement("td");
                tdKode.className = "kp-kode";
                tdKode.textContent = item.kodeNusp;

                const tdNama = document.createElement("td");
                const namaKuat = document.createElement("strong");
                namaKuat.textContent = item.namaBarang;
                const infoSub = document.createElement("small");
                infoSub.className = "kp-sub-tabel";
                infoSub.textContent =
                    (item.jenisBarang || item.kodeKelompok) +
                    (item.satuan ? " • " + item.satuan : "") +
                    (item.keterangan ? " • " + item.keterangan : "");
                tdNama.append(namaKuat, infoSub);

                const tdHarga = document.createElement("td");
                tdHarga.className = "kp-angka";
                tdHarga.textContent = rupiah(item.hargaSen);

                const tdAwal = document.createElement("td");
                tdAwal.className = "kp-angka";
                tdAwal.textContent = formatUnit(item.stokAwalUnit);

                const tdTerima = document.createElement("td");
                tdTerima.className = "kp-angka";
                tdTerima.textContent = formatUnit(item.penerimaanUnit);

                const tdKeluar = document.createElement("td");
                tdKeluar.className = "kp-angka";
                tdKeluar.textContent = formatUnit(item.pengeluaranUnit);

                const tdSaldo = document.createElement("td");
                tdSaldo.className = "kp-angka";
                const saldoUnitSpan = document.createElement("strong");
                saldoUnitSpan.textContent = formatUnit(saldoUnit) + " unit";
                const saldoRpSpan = document.createElement("small");
                saldoRpSpan.className = "kp-sub-tabel";
                saldoRpSpan.textContent = rupiah(saldoSen);
                tdSaldo.append(saldoUnitSpan, saldoRpSpan);

                if (saldoUnit < 0) {

                    tdSaldo.classList.add("kp-negatif");

                }

                const tdAksi = document.createElement("td");
                tdAksi.className = "kp-aksi-kolom";

                const tombolEdit = document.createElement("button");
                tombolEdit.type = "button";
                tombolEdit.className = "kp-tombol-kecil";
                tombolEdit.textContent = "Edit";
                tombolEdit.addEventListener("click", function () {

                    mulaiEdit(item);

                });

                const tombolHapus = document.createElement("button");
                tombolHapus.type = "button";
                tombolHapus.className = "kp-tombol-kecil hapus";
                tombolHapus.textContent = "Hapus";
                tombolHapus.addEventListener("click", function () {

                    const setuju = confirm(
                        "Hapus catatan \"" +
                        item.namaBarang +
                        "\" (" +
                        rupiah(item.hargaSen) +
                        ")?"
                    );

                    if (!setuju) return;

                    daftarData = daftarData.filter(
                        data => data.id !== item.id
                    );

                    if (idSedangDiedit === item.id) {

                        resetForm();

                    }

                    simpanKeStorage();
                    renderDaftarCatatan();

                    tampilkanStatus(
                        "Catatan berhasil dihapus.",
                        "berhasil"
                    );

                });

                tdAksi.append(tombolEdit, tombolHapus);

                tr.append(
                    tdNo,
                    tdTanggal,
                    tdKode,
                    tdNama,
                    tdHarga,
                    tdAwal,
                    tdTerima,
                    tdKeluar,
                    tdSaldo,
                    tdAksi
                );

                fragment.appendChild(tr);

            });

        }

        tbody.replaceChildren(fragment);

        footAwal.textContent = formatUnit(totAwalUnit);
        footTerima.textContent = formatUnit(totTerimaUnit);
        footKeluar.textContent = formatUnit(totKeluarUnit);
        footSaldo.textContent = rupiah(totSaldoSen);

    }


    // 11. PROSES SIMPAN FORM

    form.addEventListener("submit", function (event) {

        event.preventDefault();

        const tanggal = inputTanggal.value.trim();
        const kodeNusp = inputKode.value.trim();
        const namaBarang = inputNama.value.trim();
        const satuan = inputSatuan.value.trim();
        const keterangan = inputKeterangan.value.trim();
        const kodeKelompok =
            pilihJenis.value || ekstrakKodeKelompok(kodeNusp);

        const hargaSen = parseRupiahKeSen(inputHarga.value);
        const stokAwalUnit = parseUnit(inputAwal.value);
        const penerimaanUnit = parseUnit(inputTerima.value);
        const pengeluaranUnit = parseUnit(inputKeluar.value);

        if (!tanggal) {

            tampilkanStatus("Tanggal pencatatan wajib diisi.", "gagal");
            inputTanggal.focus();
            return;

        }

        if (!kodeKelompok) {

            tampilkanStatus("Pilih Jenis Barang terlebih dahulu.", "gagal");
            pilihJenis.focus();
            return;

        }

        if (!kodeNusp || !namaBarang) {

            tampilkanStatus(
                "Kode Rekening dan Nama Barang wajib diisi.",
                "gagal"
            );
            inputKode.focus();
            return;

        }

        if (!Number.isSafeInteger(hargaSen) || hargaSen < 0) {

            tampilkanStatus(
                "Format Harga / Unit tidak valid. Contoh: 12.350,00",
                "gagal"
            );
            inputHarga.focus();
            return;

        }

        if (
            !Number.isFinite(stokAwalUnit) ||
            !Number.isFinite(penerimaanUnit) ||
            !Number.isFinite(pengeluaranUnit)
        ) {

            tampilkanStatus(
                "Angka unit tidak boleh negatif atau tidak valid.",
                "gagal"
            );
            return;

        }

        const catatan = {
            id: idSedangDiedit ||
                ("kp-" + Date.now() + "-" + Math.random().toString(36).slice(2, 7)),
            tanggal: tanggal,
            kodeKelompok: kodeKelompok,
            jenisBarang: cariNamaJenis(kodeKelompok),
            kodeNusp: kodeNusp,
            namaBarang: namaBarang,
            satuan: satuan,
            hargaSen: hargaSen,
            stokAwalUnit: stokAwalUnit,
            penerimaanUnit: penerimaanUnit,
            pengeluaranUnit: pengeluaranUnit,
            keterangan: keterangan,
            diperbaruiPada: new Date().toISOString()
        };

        const modeEdit = Boolean(idSedangDiedit);

        if (modeEdit) {

            const indeks = daftarData.findIndex(
                item => item.id === idSedangDiedit
            );

            if (indeks >= 0) {

                daftarData[indeks] = catatan;

            } else {

                daftarData.push(catatan);

            }

        } else {

            daftarData.push(catatan);

        }

        if (!simpanKeStorage()) return;

        renderDaftarCatatan();
        resetForm(true);

        tampilkanStatus(
            modeEdit
                ? "Perubahan data \"" + catatan.namaBarang + "\" berhasil disimpan."
                : "Data \"" + catatan.namaBarang + "\" berhasil disimpan ke Kartu Persediaan.",
            "berhasil"
        );

    });


    // 12. EVENT INTERAKSI LAINNYA

    inputCariNusp.addEventListener("input", tampilkanHasilNusp);

    document.addEventListener("click", function (event) {

        if (
            !kotakHasilNusp.hidden &&
            !event.target.closest(".kp-pencarian-nusp-wrap")
        ) {

            sembunyikanHasilNusp();

        }

    });

    inputKode.addEventListener("input", function () {

        const kodeKelompok = ekstrakKodeKelompok(this.value);

        if (kodeKelompok) {

            const opsiAda = Array.from(pilihJenis.options).some(
                opt => opt.value === kodeKelompok
            );

            if (opsiAda) {

                pilihJenis.value = kodeKelompok;

            }

        }

    });

    [inputHarga, inputAwal, inputTerima, inputKeluar].forEach(el => {

        el.addEventListener("input", perbaruiPratinjauForm);

    });

    tombolReset.addEventListener("click", function () {

        resetForm();
        tampilkanStatus("Formulir dibersihkan.", "normal");

    });

    filterJenis.addEventListener("change", renderDaftarCatatan);

    filterCari.addEventListener("input", renderDaftarCatatan);

    filterReset.addEventListener("click", function () {

        filterJenis.value = "";
        filterCari.value = "";
        renderDaftarCatatan();

    });

    const tombolMenuKartu = document.querySelector(
        '[data-target="halaman-kartu"]'
    );

    tombolMenuKartu?.addEventListener("click", function () {

        isiDropdownJenis();
        renderDaftarCatatan();

    });


    // 13. INISIALISASI & API GLOBAL

    isiDropdownJenis();
    muatDariStorage();
    resetForm();
    renderDaftarCatatan();

    window.SimpKartuPersediaan = Object.freeze({

        daftarData() {

            return daftarData.map(item => ({ ...item }));

        },

        jumlahData() {

            return daftarData.length;

        },

        perbarui() {

            isiDropdownJenis();
            renderDaftarCatatan();

        }

    });

    console.log(
        "KARTU.01 INPUT KARTU PERSEDIAAN AKTIF:",
        daftarData.length,
        "catatan."
    );

})();
