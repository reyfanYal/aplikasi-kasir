
let listTransaksi = [];
let grandTotalHariIni = 0;

// --- Elemen DOM ---
const tabInputBtn = document.getElementById("tabInputBtn");
const tabRekapBtn = document.getElementById("tabRekapBtn");
const pageInput = document.getElementById("pageInput");
const pageRekap = document.getElementById("pageRekap");

const formTransaksi = document.getElementById("formTransaksi");
const inputHargaSatuan = document.getElementById("hargaSatuan");
const inputJumlahBeli = document.getElementById("jumlahBeli");
const inputJumlahBelanja = document.getElementById("jumlahBelanja");
const inputDiskon = document.getElementById("diskon");
const inputTotalBayar = document.getElementById("totalBayar");
const inputUangKonsumen = document.getElementById("uangKonsumen");
const inputUangKembali = document.getElementById("uangKembali");

const btnReset = document.getElementById("btnReset");
const dataRekapBody = document.getElementById("dataRekapBody");
const emptyRow = document.getElementById("emptyRow");
const grandTotalText = document.getElementById("grandTotalText");
const btnExport = document.getElementById("btnExport");

// --- FUNGSI HELPER FORMAT UANG ---
// Fungsi mengubah angka jadi ada titiknya (misal: 5000 -> 5.000)
function formatRibuan(angka) {
    if (!angka) return "0";
    let clean = angka.toString().replace(/\D/g, ""); // Buang semua huruf/titik
    return clean.replace(/\B(?=(\d{3})+(?!\d))/g, "."); // Tambahkan titik tiap 3 angka
}

// Fungsi mengubah string ber-titik kembali jadi angka murni (misal: 5.000 -> 5000)
function cleanRibuan(stringAngka) {
    if (!stringAngka) return 0;
    return parseInt(stringAngka.toString().replace(/\./g, "")) || 0;
}

// --- Logika Navigasi Tab ---
tabInputBtn.addEventListener("click", () => beralihTab(pageInput, pageRekap, tabInputBtn, tabRekapBtn));
tabRekapBtn.addEventListener("click", () => beralihTab(pageRekap, pageInput, tabRekapBtn, tabInputBtn));

function beralihTab(bukaPage, tutupPage, tombolAktif, tombolNonaktif) {
    bukaPage.classList.add("active");
    tutupPage.classList.remove("active");
    tombolAktif.classList.add("active");
    tombolNonaktif.classList.remove("active");
}

// --- Logika Input Real-time dengan Titik ---
inputHargaSatuan.addEventListener("input", function(e) {
    e.target.value = formatRibuan(e.target.value);
    kalkulasiTransaksi();
});

inputUangKonsumen.addEventListener("input", function(e) {
    e.target.value = formatRibuan(e.target.value);
    hitungKembalian();
});

inputJumlahBeli.addEventListener("input", kalkulasiTransaksi);
btnReset.addEventListener("click", () => {
    const konfirmasi = confirm("Apakah Anda yakin ingin membatalkan dan mengosongkan isian form?");
    if (konfirmasi) {
        formTransaksi.reset();
        kalkulasiTransaksi(); // Jalankan fungsi ini agar semua angka kembali jadi 0
    }
});

// --- Logika Hitung Otomatis ---
function kalkulasiTransaksi() {
    // Gunakan cleanRibuan() agar titiknya hilang saat dihitung matematika
    const harga = cleanRibuan(inputHargaSatuan.value);
    const jumlah = parseInt(inputJumlahBeli.value) || 0;

    const jumlahBelanja = harga * jumlah;
    inputJumlahBelanja.value = formatRibuan(jumlahBelanja); // Tampilkan dengan titik

    let diskon = 0;
    if (jumlahBelanja >= 3500000) {
        diskon = jumlahBelanja * 0.05;
    }
    inputDiskon.value = formatRibuan(diskon);

    const totalBayar = jumlahBelanja - diskon;
    inputTotalBayar.value = formatRibuan(totalBayar);

    hitungKembalian();
}

function hitungKembalian() {
    const totalBayar = cleanRibuan(inputTotalBayar.value);
    const uangKonsumen = cleanRibuan(inputUangKonsumen.value);
    
    const uangKembali = uangKonsumen - totalBayar;
    inputUangKembali.value = formatRibuan(uangKembali >= 0 ? uangKembali : 0);
}

// --- Logika Simpan Transaksi ---
formTransaksi.addEventListener("submit", function(e) {
    e.preventDefault();

    kalkulasiTransaksi();

    const totalBayar = cleanRibuan(inputTotalBayar.value);
    const uangKonsumen = cleanRibuan(inputUangKonsumen.value);

    if (uangKonsumen < totalBayar) {
        alert("Transaksi Gagal! Uang konsumen tidak mencukupi.");
        return;
    }

    const dataBaru = {
        idPembeli: document.getElementById("idPembeli").value,
        namaPembeli: document.getElementById("namaPembeli").value,
        idBarang: document.getElementById("idBarang").value,
        namaBarang: document.getElementById("namaBarang").value,
        hargaSatuan: cleanRibuan(inputHargaSatuan.value), // Simpan versi angka murni
        jumlahBeli: parseInt(inputJumlahBeli.value) || 0,
        totalBayar: totalBayar // Simpan versi angka murni
    };

    listTransaksi.push(dataBaru);
    perbaruiTabelRekap();

    const inputLagi = confirm("Transaksi berhasil disimpan!\nApakah ingin menginput data Pembeli lagi?");
    if (inputLagi) {
        formTransaksi.reset();
        kalkulasiTransaksi();
    } else {
        tabRekapBtn.click();
    }
});

// --- Update UI Tabel Rekap ---
function perbaruiTabelRekap() {
    dataRekapBody.innerHTML = "";
    grandTotalHariIni = 0;

    if (listTransaksi.length === 0) {
        dataRekapBody.appendChild(emptyRow);
        grandTotalText.innerText = "Rp 0";
        return;
    }

    listTransaksi.forEach((item, index) => {
        grandTotalHariIni += item.totalBayar;

        const row = document.createElement("tr");
        row.innerHTML = `
            <td>${index + 1}</td>
            <td>${item.idPembeli}</td>
            <td>${item.namaPembeli}</td>
            <td>${item.idBarang}</td>
            <td>${item.namaBarang}</td>
            <td>Rp ${formatRibuan(item.hargaSatuan)}</td>
            <td>${item.jumlahBeli}</td>
            <td>Rp ${formatRibuan(item.totalBayar)}</td>
        `;
        dataRekapBody.appendChild(row);
    });

    grandTotalText.innerText = `Rp ${formatRibuan(grandTotalHariIni)}`;
}

// --- Logika Export ke Excel (.CSV) ---
btnExport.addEventListener("click", () => {
    if (listTransaksi.length === 0) {
        alert("Tidak ada data transaksi yang bisa diexport!");
        return;
    }

    let csvContent = "data:text/csv;charset=utf-8,\uFEFF";
    csvContent += "No;ID Pembeli;Nama Pembeli;ID Barang;Nama Barang;Harga Satuan;Jumlah Beli;Total Bayar\n";

    listTransaksi.forEach((item, index) => {
        let row = `${index + 1};${item.idPembeli};${item.namaPembeli};${item.idBarang};${item.namaBarang};${item.hargaSatuan};${item.jumlahBeli};${item.totalBayar}`;
        csvContent += row + "\n";
    });

    csvContent += `;;;;;;Total Pendapatan Harian:;${grandTotalHariIni}\n`;

    const encodedUri = encodeURI(csvContent);
    const downloadLink = document.createElement("a");
    downloadLink.setAttribute("href", encodedUri);
    downloadLink.setAttribute("download", `Rekap_Transaksi_ZhidoLaris_${new Date().toISOString().slice(0,10)}.csv`);
    
    document.body.appendChild(downloadLink);
    downloadLink.click();
    document.body.removeChild(downloadLink);
});