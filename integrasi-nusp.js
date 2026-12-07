// =====================================
// SIMPERSEDIAAN
// KARTU.01 & KARTU.02
// INPUT & LEMBAR RESMI 15 KOLOM KARTU PERSEDIAAN
// =====================================

(function () {
    "use strict";

    const KUNCI_SIMPAN = "belajar-github:simpersediaan:kartu-persediaan:v1";
    const ambil = id => document.getElementById(id);

    const NAMA_BULAN = [
        "JANUARI", "FEBRUARI", "MARET", "APRIL", "MEI", "JUNI",
        "JULI", "AGUSTUS", "SEPTEMBER", "OKTOBER", "NOVEMBER", "DESEMBER"
    ];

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

    // 01. MENGAMBIL ELEMEN FORM & DAFTAR CATATAN
    const halamanKartu = ambil("halaman-kartu");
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

    if (
        !halamanKartu || !form || !inputTanggal || !pilihJenis ||
        !inputKode || !inputNama || !inputHarga || !inputAwal ||
        !inputTerima || !inputKeluar || !tbody
    ) {
        console.error("KARTU.02: Elemen form Kartu Persediaan belum lengkap.");
        return;
    }

    let daftarData = [];
    let idSedangDiedit = null;

    // Referensi elemen Panel Lembar Resmi 15 Kolom
    let lapAwal = null;
    let lapAkhir = null;
    let lapJenis = null;
    let lapReset = null;
    let lapInfo = null;
    let lapKopPeriode = null;
    let lapMetaJenis = null;
    let lapTbody = null;
    let lapTotAwalUnit = null;
    let lapTotAwalJumlah = null;
    let lapTotTerimaUnit = null;
    let lapTotTerimaJumlah = null;
    let lapTotKeluarUnit = null;
    let lapTotKeluarJumlah = null;
    let lapTotSaldoUnit = null;
    let lapTotSaldoJumlah = null;

    // 02. UTILITAS FORMAT & KONVERSI ANGKA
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

    function formatUnitResmi(angka) {
        const bersih = Math.round((Number(angka) || 0) * 100) / 100;
        if (bersih === 0) return "-";
        return bersih.toLocaleString("id-ID", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });
    }

    function formatNominalResmi(sen) {
        const nilaiSen = Math.round(Number(sen) || 0);
        if (nilaiSen === 0) return "-";
        return (nilaiSen / 100).toLocaleString("id-ID", {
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
        if (!Number.isFinite(angka) || angka < 0) return NaN;
        return Math.round(angka * 100);
    }

    function parseUnit(nilai) {
        const bersih = String(nilai ?? "").trim();
        if (bersih === "") return 0;
        const angka = Number(bersih.replace(",", "."));
        if (!Number.isFinite(angka) || angka < 0) return NaN;
        return Math.round(angka * 100) / 100;
    }

    function tanggalHariIni() {
        const sekarang = new Date();
        const tahun = sekarang.getFullYear();
        const bulan = String(sekarang.getMonth() + 1).padStart(2, "0");
        const hari = String(sekarang.getDate()).padStart(2, "0");
        return tahun + "-" + bulan + "-" + hari;
    }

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

    function formatTanggalResmi(nilai) {
        const cocok = String(nilai || "").match(/^(\d{4})-(\d{2})-(\d{2})$/);
        if (!cocok) return "—";
        const tahun = cocok[1];
        const bulan = NAMA_BULAN[Number(cocok[2]) - 1] || "";
        const hari = cocok[3];
        return hari + " - " + bulan + " - " + tahun;
    }

    function tampilkanStatus(pesan, kondisi = "normal") {
        statusForm.textContent = pesan;
        statusForm.dataset.kondisi = kondisi;
    }

    // 03. DROPDOWN 67 JENIS BARANG
    function ambilDaftarJenis() {
        if (window.SimpRekapJenis && typeof window.SimpRekapJenis.daftarBaku === "function") {
            return window.SimpRekapJenis.daftarBaku();
        }
        return JENIS_CADANGAN.map(item => ({ kode: item[0], nama: item[1] }));
    }

    function ekstrakKodeKelompok(kodeNusp) {
        const bagian = String(kodeNusp || "").trim().split(".").filter(Boolean);
        return bagian.length >= 6 ? bagian.slice(0, 6).join(".") : "";
    }

    function cariNamaJenis(kodeKelompok) {
        const cocok = ambilDaftarJenis().find(item => item.kode === kodeKelompok);
        return cocok ? cocok.nama : "";
    }

    function isiDropdownJenis() {
        const daftar = ambilDaftarJenis();
        const pilihanForm = pilihJenis.value;
        const pilihanFilter = filterJenis.value;
        const pilihanLap = lapJenis ? lapJenis.value : "";

        const hitungPerJenis = new Map();
        for (const item of daftarData) {
            const k = item.kodeKelompok || ekstrakKodeKelompok(item.kodeNusp);
            if (k) hitungPerJenis.set(k, (hitungPerJenis.get(k) || 0) + 1);
        }

        pilihJenis.replaceChildren(new Option("-- Pilih Jenis Barang --", ""));
        filterJenis.replaceChildren(new Option("Semua Jenis Barang", ""));
        if (lapJenis) lapJenis.replaceChildren(new Option("Semua Jenis Barang", ""));

        for (const item of daftar) {
            const label = item.kode + " — " + item.nama;
            const jumlah = hitungPerJenis.get(item.kode) || 0;
            const labelLap = jumlah > 0 ? label + " (" + jumlah + " data)" : label;

            pilihJenis.add(new Option(label, item.kode));
            filterJenis.add(new Option(label, item.kode));
            if (lapJenis) lapJenis.add(new Option(labelLap, item.kode));
        }

        pilihJenis.value = pilihanForm;
        filterJenis.value = pilihanFilter;
        if (lapJenis) lapJenis.value = pilihanLap;
    }

    // 04. PENCARIAN CEPAT MASTER NUSP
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
        if (!window.SimpMasterNusp || typeof window.SimpMasterNusp.daftarBarang !== "function") {
            sembunyikanHasilNusp();
            return;
        }

        const cocok = [];
        for (const barang of window.SimpMasterNusp.daftarBarang()) {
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
            kosong.textContent = "Barang tidak ditemukan di Master NUSP. Anda tetap dapat mengisi manual di bawah.";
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
                if (barang.kodeKelompok) pilihJenis.value = barang.kodeKelompok;
                inputCariNusp.value = "";
                sembunyikanHasilNusp();
                inputHarga.focus();
                tampilkanStatus("Barang dipilih dari Master NUSP: " + barang.namaBarang, "berhasil");
            });

            fragment.appendChild(tombol);
        }

        kotakHasilNusp.replaceChildren(fragment);
        kotakHasilNusp.hidden = false;
    }

    // 05. PRATINJAU HITUNG REAL-TIME FORM
    function perbaruiPratinjauForm() {
        const hargaSen = parseRupiahKeSen(inputHarga.value);
        const unitAwal = parseUnit(inputAwal.value);
        const unitTerima = parseUnit(inputTerima.value);
        const unitKeluar = parseUnit(inputKeluar.value);

        const hargaValid = Number.isSafeInteger(hargaSen) ? hargaSen : 0;
        const awalValid = Number.isFinite(unitAwal) ? unitAwal : 0;
        const terimaValid = Number.isFinite(unitTerima) ? unitTerima : 0;
        const keluarValid = Number.isFinite(unitKeluar) ? unitKeluar : 0;

        const saldoUnit = Math.round((awalValid + terimaValid - keluarValid) * 100) / 100;

        pratinjauAwal.textContent = rupiah(Math.round(awalValid * hargaValid));
        pratinjauTerima.textContent = rupiah(Math.round(terimaValid * hargaValid));
        pratinjauKeluar.textContent = rupiah(Math.round(keluarValid * hargaValid));
        saldoUnitEl.textContent = formatUnit(saldoUnit);
        saldoJumlahEl.textContent = rupiah(Math.round(saldoUnit * hargaValid));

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

    // 06. PENYIMPANAN LOCALSTORAGE
    function simpanKeStorage() {
        try {
            localStorage.setItem(
                KUNCI_SIMPAN,
                JSON.stringify({ versi: 1, data: daftarData })
            );
            window.dispatchEvent(
                new CustomEvent("simpersediaan:kartu-diperbarui", {
                    detail: { jumlah: daftarData.length }
                })
            );
            return true;
        } catch (error) {
            console.error("KARTU.02 gagal menyimpan:", error);
            tampilkanStatus("Gagal menyimpan ke penyimpanan browser: " + error.message, "gagal");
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
            daftarData = terurai && Array.isArray(terurai.data) ? terurai.data : [];
        } catch (error) {
            console.error("KARTU.02 gagal memuat data:", error);
            daftarData = [];
        }
    }

    // 07. RESET & MODE EDIT FORM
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
        if (fokusKeNama) inputCariNusp.focus();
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
        form.scrollIntoView({ behavior: "smooth", block: "start" });
        tampilkanStatus(
            "Sedang mengedit: " + item.namaBarang + ". Klik Simpan Perubahan atau Reset Form untuk batal.",
            "normal"
        );
    }

    // 08. TABEL DAFTAR CATATAN TERSIMPAN
    function renderDaftarCatatan() {
        const kodeFilter = filterJenis.value;
        const kataFilter = filterCari.value.trim().toLowerCase();

        const hasil = daftarData.filter(item => {
            if (kodeFilter && item.kodeKelompok !== kodeFilter) return false;
            if (kataFilter) {
                const teks = [
                    item.tanggal, item.kodeNusp, item.namaBarang,
                    item.jenisBarang, item.satuan, item.keterangan
                ].join(" ").toLowerCase();
                return teks.includes(kataFilter);
            }
            return true;
        });

        totalCatatan.textContent = daftarData.length === 0
            ? "Belum ada catatan tersimpan."
            : "Menampilkan " + hasil.length + " dari " + daftarData.length + " catatan Kartu Persediaan.";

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
            td.textContent = daftarData.length === 0
                ? "Belum ada data Kartu Persediaan. Silakan input melalui formulir di atas."
                : "Tidak ditemukan catatan yang sesuai filter.";
            tr.appendChild(td);
            fragment.appendChild(tr);
        } else {
            hasil.forEach((item, index) => {
                const tr = document.createElement("tr");
                const saldoUnit = Math.round(
                    ((item.stokAwalUnit || 0) + (item.penerimaanUnit || 0) - (item.pengeluaranUnit || 0)) * 100
                ) / 100;
                const saldoSen = Math.round(saldoUnit * (item.hargaSen || 0));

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
                if (saldoUnit < 0) tdSaldo.classList.add("kp-negatif");

                const tdAksi = document.createElement("td");
                tdAksi.className = "kp-aksi-kolom";

                const tombolEdit = document.createElement("button");
                tombolEdit.type = "button";
                tombolEdit.className = "kp-tombol-kecil";
                tombolEdit.textContent = "Edit";
                tombolEdit.addEventListener("click", () => mulaiEdit(item));

                const tombolHapus = document.createElement("button");
                tombolHapus.type = "button";
                tombolHapus.className = "kp-tombol-kecil hapus";
                tombolHapus.textContent = "Hapus";
                tombolHapus.addEventListener("click", function () {
                    if (!confirm('Hapus catatan "' + item.namaBarang + '" (' + rupiah(item.hargaSen) + ')?')) return;
                    daftarData = daftarData.filter(d => d.id !== item.id);
                    if (idSedangDiedit === item.id) resetForm();
                    simpanKeStorage();
                    isiDropdownJenis();
                    renderDaftarCatatan();
                    renderLaporanResmi();
                    tampilkanStatus("Catatan berhasil dihapus.", "berhasil");
                });

                tdAksi.append(tombolEdit, tombolHapus);
                tr.append(tdNo, tdTanggal, tdKode, tdNama, tdHarga, tdAwal, tdTerima, tdKeluar, tdSaldo, tdAksi);
                fragment.appendChild(tr);
            });
        }

        tbody.replaceChildren(fragment);
        footAwal.textContent = formatUnit(totAwalUnit);
        footTerima.textContent = formatUnit(totTerimaUnit);
        footKeluar.textContent = formatUnit(totKeluarUnit);
        footSaldo.textContent = rupiah(totSaldoSen);
    }

    // 09. KARTU.02 — LEMBAR FORMAT RESMI 15 KOLOM (PERMENDAGRI 108)
    function siapkanPanelLaporanResmi() {
        if (ambil("kp-panel-laporan-resmi")) return;

        const pembungkus = document.createElement("div");
        pembungkus.id = "kp-panel-laporan-resmi";
        pembungkus.className = "kp-laporan-section";

        pembungkus.innerHTML = `
            <div class="nusp-panel kp-panel">
                <div class="kp-panel-header">
                    <div>
                        <h3>Pratinjau Lembar Resmi Kartu Persediaan</h3>
                        <p>Format baku 15 kolom (Permendagri 108 Tahun 2016) yang otomatis terisi dari catatan di atas.</p>
                    </div>
                    <span class="kp-badge">FORMAT RESMI 15 KOLOM</span>
                </div>

                <div class="kp-lap-filter-grid">
                    <div class="form-group">
                        <label for="kp-lap-awal">Dari Tanggal</label>
                        <input type="date" id="kp-lap-awal">
                    </div>
                    <div class="form-group">
                        <label for="kp-lap-akhir">Sampai Tanggal</label>
                        <input type="date" id="kp-lap-akhir">
                    </div>
                    <div class="form-group">
                        <label for="kp-lap-jenis">Jenis Barang (Kop Laporan)</label>
                        <select id="kp-lap-jenis">
                            <option value="">Semua Jenis Barang</option>
                        </select>
                    </div>
                    <div class="form-group kp-aksi-filter">
                        <button type="button" id="kp-lap-reset" class="kp-tombol-sekunder">Reset Periode</button>
                    </div>
                </div>

                <p id="kp-lap-info" class="kp-status-form" role="status">Memuat pratinjau lembar resmi...</p>
            </div>

            <div class="kp-kertas-wrapper">
                <div class="kp-kertas" id="kp-area-cetak">
                    <div class="kp-kop">
                        <div class="kp-kop-judul">REKAPITULASI KARTU PERSEDIAAN BARANG</div>
                        <div class="kp-kop-periode">PERIODE : <span id="kp-lap-kop-periode">—</span></div>
                    </div>

                    <div class="kp-meta-baris">
                        <span class="kp-meta-label">OPD</span>
                        <span class="kp-meta-titik">:</span>
                        <span class="kp-meta-nilai">BADAN KESATUAN BANGSA DAN POLITIK KOTA SALATIGA</span>
                    </div>

                    <div class="kp-meta-baris kp-meta-akhir">
                        <span class="kp-meta-label">JENIS</span>
                        <span class="kp-meta-titik">:</span>
                        <span id="kp-lap-meta-jenis" class="kp-meta-nilai">SEMUA JENIS BARANG</span>
                    </div>

                    <div class="kp-tabel-resmi-scroll">
                        <table class="kp-tabel-resmi">
                            <thead>
                                <tr>
                                    <th rowspan="2" class="kp-col-no">NO</th>
                                    <th colspan="2">Permendagri 108 Tahun 2016</th>
                                    <th colspan="3">STOK AWAL</th>
                                    <th colspan="3">PENERIMAAN / PENGADAAN</th>
                                    <th colspan="3">PENGELUARAN / PENGGUNAAN</th>
                                    <th colspan="3">SALDO</th>
                                </tr>
                                <tr>
                                    <th class="kp-col-kode">Kode Rekening</th>
                                    <th class="kp-col-nama">Nama Barang</th>
                                    <th class="kp-col-unit">Unit</th>
                                    <th class="kp-col-harga">Harga/ Unit</th>
                                    <th class="kp-col-jumlah">Jumlah</th>
                                    <th class="kp-col-unit">Unit</th>
                                    <th class="kp-col-harga">Harga/ Unit</th>
                                    <th class="kp-col-jumlah">Jumlah</th>
                                    <th class="kp-col-unit">Unit</th>
                                    <th class="kp-col-harga">Harga/ Unit</th>
                                    <th class="kp-col-jumlah">Jumlah</th>
                                    <th class="kp-col-unit">Unit</th>
                                    <th class="kp-col-harga">Harga/ Unit</th>
                                    <th class="kp-col-jumlah">Jumlah</th>
                                </tr>
                            </thead>
                            <tbody id="kp-lap-tbody"></tbody>
                            <tfoot>
                                <tr>
                                    <td colspan="3" class="kp-foot-resmi-label">JUMLAH</td>
                                    <td id="kp-lap-tot-awal-unit" class="kp-resmi-angka">-</td>
                                    <td class="kp-resmi-angka"></td>
                                    <td id="kp-lap-tot-awal-jumlah" class="kp-resmi-angka">-</td>
                                    <td id="kp-lap-tot-terima-unit" class="kp-resmi-angka">-</td>
                                    <td class="kp-resmi-angka"></td>
                                    <td id="kp-lap-tot-terima-jumlah" class="kp-resmi-angka">-</td>
                                    <td id="kp-lap-tot-keluar-unit" class="kp-resmi-angka">-</td>
                                    <td class="kp-resmi-angka"></td>
                                    <td id="kp-lap-tot-keluar-jumlah" class="kp-resmi-angka">-</td>
                                    <td id="kp-lap-tot-saldo-unit" class="kp-resmi-angka">-</td>
                                    <td class="kp-resmi-angka"></td>
                                    <td id="kp-lap-tot-saldo-jumlah" class="kp-resmi-angka">-</td>
                                </tr>
                            </tfoot>
                        </table>
                    </div>
                </div>
            </div>
        `;

        halamanKartu.appendChild(pembungkus);

        lapAwal = ambil("kp-lap-awal");
        lapAkhir = ambil("kp-lap-akhir");
        lapJenis = ambil("kp-lap-jenis");
        lapReset = ambil("kp-lap-reset");
        lapInfo = ambil("kp-lap-info");
        lapKopPeriode = ambil("kp-lap-kop-periode");
        lapMetaJenis = ambil("kp-lap-meta-jenis");
        lapTbody = ambil("kp-lap-tbody");

        lapTotAwalUnit = ambil("kp-lap-tot-awal-unit");
        lapTotAwalJumlah = ambil("kp-lap-tot-awal-jumlah");
        lapTotTerimaUnit = ambil("kp-lap-tot-terima-unit");
        lapTotTerimaJumlah = ambil("kp-lap-tot-terima-jumlah");
        lapTotKeluarUnit = ambil("kp-lap-tot-keluar-unit");
        lapTotKeluarJumlah = ambil("kp-lap-tot-keluar-jumlah");
        lapTotSaldoUnit = ambil("kp-lap-tot-saldo-unit");
        lapTotSaldoJumlah = ambil("kp-lap-tot-saldo-jumlah");

        const bulanIni = rentangBulanBerjalan();
        lapAwal.value = bulanIni.awal;
        lapAkhir.value = bulanIni.akhir;

        lapAwal.addEventListener("change", renderLaporanResmi);
        lapAkhir.addEventListener("change", renderLaporanResmi);
        lapJenis.addEventListener("change", renderLaporanResmi);
        lapReset.addEventListener("click", function () {
            const b = rentangBulanBerjalan();
            lapAwal.value = b.awal;
            lapAkhir.value = b.akhir;
            lapJenis.value = "";
            renderLaporanResmi();
        });
    }

    function hitungDataLaporanResmi(opsi = {}) {
        const mulai = String(opsi.mulai ?? lapAwal?.value ?? "").trim();
        const selesai = String(opsi.selesai ?? lapAkhir?.value ?? "").trim();
        const kodeJenis = String(opsi.kodeJenis ?? lapJenis?.value ?? "").trim();
        const rentangValid = !(mulai && selesai && mulai > selesai);

        const tersaring = rentangValid
            ? daftarData.filter(item => {
                const tgl = String(item.tanggal || "").trim();
                if (mulai && (!tgl || tgl < mulai)) return false;
                if (selesai && (!tgl || tgl > selesai)) return false;
                if (kodeJenis) {
                    const k = item.kodeKelompok || ekstrakKodeKelompok(item.kodeNusp);
                    if (k !== kodeJenis) return false;
                }
                return true;
            })
            : [];

        tersaring.sort((a, b) => {
            const cmpKode = String(a.kodeNusp || "").localeCompare(String(b.kodeNusp || ""));
            return cmpKode !== 0 ? cmpKode : String(a.tanggal || "").localeCompare(String(b.tanggal || ""));
        });

        const total = {
            awalUnit: 0, awalSen: 0,
            terimaUnit: 0, terimaSen: 0,
            keluarUnit: 0, keluarSen: 0,
            saldoUnit: 0, saldoSen: 0
        };

        const baris = tersaring.map((item, idx) => {
            const hargaSen = Number(item.hargaSen) || 0;
            const awalUnit = Number(item.stokAwalUnit) || 0;
            const terimaUnit = Number(item.penerimaanUnit) || 0;
            const keluarUnit = Number(item.pengeluaranUnit) || 0;

            const awalSen = Math.round(awalUnit * hargaSen);
            const terimaSen = Math.round(terimaUnit * hargaSen);
            const keluarSen = Math.round(keluarUnit * hargaSen);
            const saldoUnit = Math.round((awalUnit + terimaUnit - keluarUnit) * 100) / 100;
            const saldoSen = awalSen + terimaSen - keluarSen;

            total.awalUnit = Math.round((total.awalUnit + awalUnit) * 100) / 100;
            total.awalSen += awalSen;
            total.terimaUnit = Math.round((total.terimaUnit + terimaUnit) * 100) / 100;
            total.terimaSen += terimaSen;
            total.keluarUnit = Math.round((total.keluarUnit + keluarUnit) * 100) / 100;
            total.keluarSen += keluarSen;
            total.saldoUnit = Math.round((total.saldoUnit + saldoUnit) * 100) / 100;
            total.saldoSen += saldoSen;

            return {
                no: idx + 1,
                kodeNusp: item.kodeNusp || "",
                namaBarang: item.namaBarang || "",
                hargaSen, awalUnit, awalSen,
                terimaUnit, terimaSen,
                keluarUnit, keluarSen,
                saldoUnit, saldoSen
            };
        });

        const namaJenisKop = kodeJenis
            ? (cariNamaJenis(kodeJenis) || kodeJenis).toUpperCase()
            : "SEMUA JENIS BARANG";

        return {
            mulai, selesai, kodeJenis, namaJenisKop,
            periodeTeks: formatTanggalResmi(mulai) + " S/D " + formatTanggalResmi(selesai),
            rentangValid, baris, total
        };
    }

    function buatSel(teks, kelas = "") {
        const td = document.createElement("td");
        if (kelas) td.className = kelas;
        td.textContent = teks;
        return td;
    }

    function renderLaporanResmi() {
        if (!lapTbody) return;

        const lap = hitungDataLaporanResmi();
        lapKopPeriode.textContent = lap.periodeTeks;
        lapMetaJenis.textContent = lap.namaJenisKop;

        const fragment = document.createDocumentFragment();

        if (!lap.rentangValid) {
            const tr = document.createElement("tr");
            const td = buatSel("Tanggal awal tidak boleh melebihi tanggal akhir.", "kp-resmi-kosong");
            td.colSpan = 15;
            tr.appendChild(td);
            fragment.appendChild(tr);
        } else if (lap.baris.length === 0) {
            const tr = document.createElement("tr");
            const td = buatSel("Belum ada data Kartu Persediaan pada periode / jenis barang ini.", "kp-resmi-kosong");
            td.colSpan = 15;
            tr.appendChild(td);
            fragment.appendChild(tr);
        } else {
            for (const b of lap.baris) {
                const hargaTeks = formatNominalResmi(b.hargaSen);

                const tr1 = document.createElement("tr");
                tr1.className = "kp-baris-masuk";
                tr1.append(
                    buatSel(String(b.no), "kp-resmi-tengah kp-resmi-miring"),
                    buatSel(b.kodeNusp, "kp-resmi-kode"),
                    buatSel(b.namaBarang, "kp-resmi-nama"),
                    buatSel(formatUnitResmi(b.awalUnit), "kp-resmi-angka"),
                    buatSel(hargaTeks, "kp-resmi-angka kp-resmi-miring"),
                    buatSel(formatNominalResmi(b.awalSen), "kp-resmi-angka"),
                    buatSel(formatUnitResmi(b.terimaUnit), "kp-resmi-angka"),
                    buatSel(hargaTeks, "kp-resmi-angka"),
                    buatSel(formatNominalResmi(b.terimaSen), "kp-resmi-angka"),
                    buatSel("-", "kp-resmi-angka"),
                    buatSel("-", "kp-resmi-angka"),
                    buatSel("-", "kp-resmi-angka"),
                    buatSel("-", "kp-resmi-angka"),
                    buatSel("-", "kp-resmi-angka"),
                    buatSel("-", "kp-resmi-angka")
                );

                const tr2 = document.createElement("tr");
                tr2.className = "kp-baris-keluar";
                const hargaSaldoTeks = b.saldoUnit !== 0 ? hargaTeks : "-";
                const kelasSaldo = b.saldoUnit < 0 ? "kp-resmi-angka kp-resmi-negatif" : "kp-resmi-angka";
                tr2.append(
                    buatSel("", "kp-resmi-tengah"),
                    buatSel(b.kodeNusp, "kp-resmi-kode"),
                    buatSel(b.namaBarang, "kp-resmi-nama"),
                    buatSel("", "kp-resmi-angka"),
                    buatSel("", "kp-resmi-angka"),
                    buatSel("", "kp-resmi-angka"),
                    buatSel("", "kp-resmi-angka"),
                    buatSel("-", "kp-resmi-angka"),
                    buatSel("", "kp-resmi-angka"),
                    buatSel(formatUnitResmi(b.keluarUnit), "kp-resmi-angka"),
                    buatSel(hargaTeks, "kp-resmi-angka"),
                    buatSel(formatNominalResmi(b.keluarSen), "kp-resmi-angka"),
                    buatSel(formatUnitResmi(b.saldoUnit), kelasSaldo),
                    buatSel(hargaSaldoTeks, kelasSaldo),
                    buatSel(formatNominalResmi(b.saldoSen), kelasSaldo)
                );

                fragment.append(tr1, tr2);
            }
        }

        lapTbody.replaceChildren(fragment);

        lapTotAwalUnit.textContent = formatUnitResmi(lap.total.awalUnit);
        lapTotAwalJumlah.textContent = formatNominalResmi(lap.total.awalSen);
        lapTotTerimaUnit.textContent = formatUnitResmi(lap.total.terimaUnit);
        lapTotTerimaJumlah.textContent = formatNominalResmi(lap.total.terimaSen);
        lapTotKeluarUnit.textContent = formatUnitResmi(lap.total.keluarUnit);
        lapTotKeluarJumlah.textContent = formatNominalResmi(lap.total.keluarSen);
        lapTotSaldoUnit.textContent = formatUnitResmi(lap.total.saldoUnit);
        lapTotSaldoJumlah.textContent = formatNominalResmi(lap.total.saldoSen);

        if (!lap.rentangValid) {
            lapInfo.textContent = "Rentang tanggal tidak valid: Dari Tanggal melebihi Sampai Tanggal.";
        } else if (lap.baris.length === 0) {
            lapInfo.textContent = daftarData.length === 0
                ? "Belum ada data Kartu Persediaan yang diinput."
                : "Tidak ada data pada filter ini (total tersimpan: " + daftarData.length + " catatan — sesuaikan tanggal atau pilih Semua Jenis Barang).";
        } else {
            lapInfo.textContent = "Menampilkan " + lap.baris.length + " lapisan barang pada lembar resmi (" + lap.namaJenisKop + ").";
        }
    }

    // 10. PROSES SIMPAN FORM
    form.addEventListener("submit", function (event) {
        event.preventDefault();

        const tanggal = inputTanggal.value.trim();
        const kodeNusp = inputKode.value.trim();
        const namaBarang = inputNama.value.trim();
        const satuan = inputSatuan.value.trim();
        const keterangan = inputKeterangan.value.trim();
        const kodeKelompok = pilihJenis.value || ekstrakKodeKelompok(kodeNusp);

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
            tampilkanStatus("Kode Rekening dan Nama Barang wajib diisi.", "gagal");
            inputKode.focus();
            return;
        }
        if (!Number.isSafeInteger(hargaSen) || hargaSen < 0) {
            tampilkanStatus("Format Harga / Unit tidak valid. Contoh: 12.350,00", "gagal");
            inputHarga.focus();
            return;
        }
        if (!Number.isFinite(stokAwalUnit) || !Number.isFinite(penerimaanUnit) || !Number.isFinite(pengeluaranUnit)) {
            tampilkanStatus("Angka unit tidak boleh negatif atau tidak valid.", "gagal");
            return;
        }

        const catatan = {
            id: idSedangDiedit || ("kp-" + Date.now() + "-" + Math.random().toString(36).slice(2, 7)),
            tanggal,
            kodeKelompok,
            jenisBarang: cariNamaJenis(kodeKelompok),
            kodeNusp,
            namaBarang,
            satuan,
            hargaSen,
            stokAwalUnit,
            penerimaanUnit,
            pengeluaranUnit,
            keterangan,
            diperbaruiPada: new Date().toISOString()
        };

        const modeEdit = Boolean(idSedangDiedit);
        if (modeEdit) {
            const indeks = daftarData.findIndex(item => item.id === idSedangDiedit);
            if (indeks >= 0) daftarData[indeks] = catatan;
            else daftarData.push(catatan);
        } else {
            daftarData.push(catatan);
        }

        if (!simpanKeStorage()) return;

        isiDropdownJenis();
        renderDaftarCatatan();
        renderLaporanResmi();
        resetForm(true);

        tampilkanStatus(
            modeEdit
                ? 'Perubahan data "' + catatan.namaBarang + '" berhasil disimpan.'
                : 'Data "' + catatan.namaBarang + '" berhasil disimpan ke Kartu Persediaan.',
            "berhasil"
        );
    });

    // 11. EVENT INTERAKSI
    inputCariNusp.addEventListener("input", tampilkanHasilNusp);

    document.addEventListener("click", function (event) {
        if (!kotakHasilNusp.hidden && !event.target.closest(".kp-pencarian-nusp-wrap")) {
            sembunyikanHasilNusp();
        }
    });

    inputKode.addEventListener("input", function () {
        const kodeKelompok = ekstrakKodeKelompok(this.value);
        if (kodeKelompok) {
            const opsiAda = Array.from(pilihJenis.options).some(opt => opt.value === kodeKelompok);
            if (opsiAda) pilihJenis.value = kodeKelompok;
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

    const tombolMenuKartu = document.querySelector('[data-target="halaman-kartu"]');
    tombolMenuKartu?.addEventListener("click", function () {
        isiDropdownJenis();
        renderDaftarCatatan();
        renderLaporanResmi();
    });

    // 12. INISIALISASI & API GLOBAL
    muatDariStorage();
    siapkanPanelLaporanResmi();
    isiDropdownJenis();
    resetForm();
    renderDaftarCatatan();
    renderLaporanResmi();

    window.SimpKartuPersediaan = Object.freeze({
        daftarData() {
            return daftarData.map(item => ({ ...item }));
        },
        jumlahData() {
            return daftarData.length;
        },
        ambilLaporanResmi(opsi) {
            return hitungDataLaporanResmi(opsi);
        },
        perbarui() {
            isiDropdownJenis();
            renderDaftarCatatan();
            renderLaporanResmi();
        }
    });

    console.log("KARTU.02 INPUT & LEMBAR RESMI 15 KOLOM AKTIF:", daftarData.length, "catatan.");
})();
