/* =====================================
   REFERENSI ELEMEN HTML
===================================== */
const judulBulan = document.getElementById("judulBulan");
const bulanSebelumnya = document.getElementById("bulanSebelumnya");
const bulanBerikutnya = document.getElementById("bulanBerikutnya");

const pilihTema = document.getElementById("pilihTema");

const btnTambah = document.getElementById("btnTambah");
const btnBatal = document.getElementById("btnBatal");

const modalPenjualan = document.getElementById("modalPenjualan");
const formPenjualan = document.getElementById("formPenjualan");

const tanggal = document.getElementById("tanggal");
const cash = document.getElementById("cash");
const gopay = document.getElementById("gopay");

const daftarPenjualan = document.getElementById("daftarPenjualan");
const totalPenjualan = document.getElementById("totalPenjualan");

/* REFERENSI MODAL BELANJA */
const btnBelanja = document.getElementById("btnBelanja");
const modalBelanja = document.getElementById("modalBelanja");
const tanggalBelanja = document.getElementById("tanggalBelanja");
const btnBatalBelanja = document.getElementById("btnBatalBelanja");

/* REFERENSI MODAL PENGELUARAN */
const btnPengeluaran = document.getElementById("btnPengeluaran");
const modalPengeluaran = document.getElementById("modalPengeluaran");
const tanggalPengeluaran = document.getElementById("tanggalPengeluaran");
const btnBatalPengeluaran = document.getElementById("btnBatalPengeluaran");

/* FORM BELANJA */
const formBelanja = document.getElementById("formBelanja");
const keteranganBelanja = document.getElementById("keteranganBelanja");
const nominalBelanja = document.getElementById("nominalBelanja");

/* FORM PENGELUARAN */
const formPengeluaran = document.getElementById("formPengeluaran");
const keteranganPengeluaran = document.getElementById("keteranganPengeluaran");
const nominalPengeluaran = document.getElementById("nominalPengeluaran");

/* CARD RINGKASAN */
const cardTotalCash = document.getElementById("totalCash");
const cardTotalGopay = document.getElementById("totalGopay");
const totalHari = document.getElementById("totalHari");
const cardTotalPenjualan = document.getElementById("totalSemuaPenjualan");
const cardRataRataPerHari = document.getElementById("rataRataPerHari");
const cardTotalBelanja = document.getElementById("totalBelanja");
const cardTotalPengeluaran = document.getElementById("totalPengeluaran");
const cardSisaCash = document.getElementById("sisaCash");
const cardSisaTransfer = document.getElementById("sisaTransfer");


/* MODAL DETAIL BELANJA */
const cardBelanja = document.getElementById("cardBelanja");
const modalDetailBelanja = document.getElementById("modalDetailBelanja");
const daftarDetailBelanja = document.getElementById("daftarDetailBelanja");
const totalDetailBelanja = document.getElementById("totalDetailBelanja");
const btnTutupDetailBelanja = document.getElementById("btnTutupDetailBelanja");

/* MODAL DETAIL PENGELUARAN */
const cardPengeluaran = document.getElementById("cardPengeluaran");
const modalDetailPengeluaran = document.getElementById("modalDetailPengeluaran");
const daftarDetailPengeluaran = document.getElementById("daftarDetailPengeluaran");
const totalDetailPengeluaran = document.getElementById("totalDetailPengeluaran");
const btnTutupDetailPengeluaran = document.getElementById("btnTutupDetailPengeluaran");

const modalPreviewBackup = document.getElementById("modalPreviewBackup");
const tanggalBackup = document.getElementById("tanggalBackup");
const jumlahPenjualanBackup = document.getElementById("jumlahPenjualanBackup");
const jumlahBelanjaBackup = document.getElementById("jumlahBelanjaBackup");
const jumlahPengeluaranBackup = document.getElementById("jumlahPengeluaranBackup");

const btnHitungBarang = document.getElementById("btnHitungBarang");
const btnKasirCetak = document.getElementById("btnKasirCetak");


/* =====================================
   VARIABEL GLOBAL
===================================== */

let db;
let dataPenjualan = [];
let dataBelanja = [];
let dataPengeluaran = [];
let modeEdit = false;
let tanggalLama = null;
let modeEditBelanja = false;
let idBelanjaLama = null;
let modeEditPengeluaran = false;
let idPengeluaranLama = null;
let dataBackupTerpilih = null;
let bulanAktif = new Date().getMonth();
let tahunAktif = new Date().getFullYear();


/* =====================================
   MEMBUKA DATABASE
===================================== */

const request = indexedDB.open("DatabaseOmsetKu", 2);

request.onupgradeneeded = (e) => {
  db = e.target.result;
  
  // OBJECT STORE PENJUALAN
  if (!db.objectStoreNames.contains("penjualan")) {
    db.createObjectStore("penjualan", {
      keyPath: "tanggal"
    });
  }
  
  // OBJECT STORE BELANJA
  if (!db.objectStoreNames.contains("belanja")) {
    db.createObjectStore("belanja", {
      keyPath: "id",
      autoIncrement: true
    });
  }
  
  // OBJECT STORE PENGELUARAN
  if (!db.objectStoreNames.contains("pengeluaran")) {
    db.createObjectStore("pengeluaran", {
      keyPath: "id",
      autoIncrement: true
    });
  }
};


request.onsuccess = (e) => {

  db = e.target.result;

  console.log("Database berhasil dibuka");

  // Ambil seluruh data dari database
  ambilDataPenjualan();
  ambilDataBelanja();
  ambilDataPengeluaran();
  
  periksaPengingatBackup();

};


request.onerror = () => {

  console.error("Database gagal dibuka");

  alertCustom("Informasi", "Gagal membuka database!", false, "info");

};



bulanSebelumnya.addEventListener("click", () => {
  bulanAktif--;
  
  if (bulanAktif < 0) {
    bulanAktif = 11;
    tahunAktif--;
  }
  
  perbaruiJudulBulan();
  tampilkanPenjualan();
  tampilkanRingkasan();
});

bulanBerikutnya.addEventListener("click", () => {
  bulanAktif++;
  
  if (bulanAktif > 11) {
    bulanAktif = 0;
    tahunAktif++;
  }
  
  perbaruiJudulBulan();
  tampilkanPenjualan();
  tampilkanRingkasan();
});



/* =====================================
   MENGAMBIL DATA PENJUALAN
===================================== */

function ambilDataPenjualan() {

  const transaksi = db.transaction("penjualan", "readonly");

  const store = transaksi.objectStore("penjualan");

  const request = store.getAll();

  request.onsuccess = () => {

    dataPenjualan = request.result;

    // Urutkan berdasarkan tanggal
    dataPenjualan.sort((a, b) =>
      a.tanggal.localeCompare(b.tanggal)
    );

    tampilkanPenjualan();
    tampilkanRingkasan();
    
  };

}


/* =====================================
   MEMBUKA MODAL
===================================== */

btnTambah.addEventListener("click", () => {
  
  formPenjualan.reset();
  modeEdit = false;
  tanggalLama = null;

  const hariIni = new Date();

  const tahun = hariIni.getFullYear();
  const bulan = String(hariIni.getMonth() + 1).padStart(2, "0");
  const hari = String(hariIni.getDate()).padStart(2, "0");

  tanggal.value = `${tahun}-${bulan}-${hari}`;

  modalPenjualan.style.display = "flex";

});


/* =====================================
   MENUTUP MODAL
===================================== */

btnBatal.addEventListener("click", () => {
  
  formPenjualan.reset();
  modeEdit = false;
  tanggalLama = null;
  modalPenjualan.style.display = "none";
  
});

cash.addEventListener("input", () => {
  cash.value = formatRupiah(cash.value.replace(/\D/g, ""));
});

gopay.addEventListener("input", () => {
  gopay.value = formatRupiah(gopay.value.replace(/\D/g, ""));
});

/* =====================================
   MENYIMPAN PENJUALAN
===================================== */
formPenjualan.addEventListener("submit", (e) => {
  
  e.preventDefault();
  
  const tgl = tanggal.value;
  const nominalCash = Number(cash.value.replace(/\D/g, ""));
  const nominalGopay = Number(gopay.value.replace(/\D/g, ""));
  
  // Periksa tanggal duplikat saat tambah atau mengubah tanggal
  const sudahAda = dataPenjualan.some(item =>
  item.tanggal === tgl && item.tanggal !== tanggalLama
);

if (sudahAda) {
  alertCustom("Peringatan", "Penjualan tanggal tersebut sudah dicatat!", false, "info");
  return;
}
  
  const dataBaru = {
    tanggal: tgl,
    cash: nominalCash,
    gopay: nominalGopay
  };
  
  const transaksi = db.transaction("penjualan", "readwrite");
  const store = transaksi.objectStore("penjualan");
  
  if (modeEdit) {
    
    // Hapus data lama jika tanggal berubah
    if (tanggalLama !== tgl) {
      store.delete(tanggalLama);
    }
    
    store.put(dataBaru);
    
    alertCustom("Berhasil Diperbarui", "Data penjualan berhasil diperbarui.", false, "berhasil");
    
  } else {
    
    store.add(dataBaru);
    
    alertCustom("Berhasil Disimpan", "Data penjualan berhasil disimpan.", false, "berhasil");
    
  }
  
  transaksi.oncomplete = () => {
    
    // Ambil ulang data dari IndexedDB
    ambilDataPenjualan();
    
    formPenjualan.reset();
    modalPenjualan.style.display = "none";
    
    modeEdit = false;
    tanggalLama = null;
    
  };
  
  transaksi.onerror = () => {
    alertCustom("Gagal Menyimpan", "Data penjualan tidak berhasil disimpan. Silakan coba kembali.", false, "error");
  };
  
});


/* =====================================
   MENAMPILKAN PENJUALAN
===================================== */

function dataBulanAktif(data) {
  const bulan = String(bulanAktif + 1).padStart(2, "0");
  const periode = `${tahunAktif}-${bulan}`;
  
  return data.filter(item =>
    item.tanggal.startsWith(periode)
  );
}

function dataBulanLaporan(data, periode) {
  return data.filter(item =>
    item.tanggal.startsWith(periode)
  );
}

function hitungRingkasanLaporan(periode) {
  const penjualanBulan = dataBulanLaporan(dataPenjualan, periode);
  const belanjaBulan = dataBulanLaporan(dataBelanja, periode);
  const pengeluaranBulan = dataBulanLaporan(dataPengeluaran, periode);
  
  const totalCash = penjualanBulan.reduce(
    (total, item) => total + (item.cash || 0), 0
  );
  
  const totalTransfer = penjualanBulan.reduce(
    (total, item) => total + (item.gopay || 0), 0
  );
  
  const totalBelanja = belanjaBulan.reduce(
    (total, item) => total + (item.nominal || 0), 0
  );
  
  const totalPengeluaran = pengeluaranBulan.reduce(
    (total, item) => total + (item.nominal || 0), 0
  );
  
  const belanjaCash = belanjaBulan
    .filter(item => !item.sumberDana || item.sumberDana === "cash")
    .reduce((total, item) => total + (item.nominal || 0), 0);
  
  const belanjaRekening = belanjaBulan
    .filter(item => item.sumberDana === "rekening")
    .reduce((total, item) => total + (item.nominal || 0), 0);
  
  const pengeluaranCash = pengeluaranBulan
    .filter(item => !item.sumberDana || item.sumberDana === "cash")
    .reduce((total, item) => total + (item.nominal || 0), 0);
  
  const pengeluaranRekening = pengeluaranBulan
    .filter(item => item.sumberDana === "rekening")
    .reduce((total, item) => total + (item.nominal || 0), 0);
  
  return {
    totalCash,
    totalTransfer,
    totalPenjualan: totalCash + totalTransfer,
    totalBelanja,
    totalPengeluaran,
    sisaCash: totalCash - belanjaCash - pengeluaranCash,
    sisaTransfer: totalTransfer - belanjaRekening - pengeluaranRekening
  };
}

function hitungMingguanLaporan(periode) {
  const penjualan = dataBulanLaporan(dataPenjualan, periode);
  const belanja = dataBulanLaporan(dataBelanja, periode);
  const pengeluaran = dataBulanLaporan(dataPengeluaran, periode);
  
  const mingguan = {};
  
  for (let i = 1; i <= 5; i++) {
    mingguan[i] = {
      penjualan: 0,
      belanja: 0,
      pengeluaran: 0
    };
  }
  
  penjualan.forEach(item => {
    const hari = Number(item.tanggal.split("-")[2]);
    const minggu = Math.ceil(hari / 7);
    
    mingguan[minggu].penjualan +=
      (item.cash || 0) + (item.gopay || 0);
  });
  
  belanja.forEach(item => {
    const hari = Number(item.tanggal.split("-")[2]);
    const minggu = Math.ceil(hari / 7);
    
    mingguan[minggu].belanja += item.nominal || 0;
  });
  
  pengeluaran.forEach(item => {
    const hari = Number(item.tanggal.split("-")[2]);
    const minggu = Math.ceil(hari / 7);
    
    mingguan[minggu].pengeluaran += item.nominal || 0;
  });
  
  return mingguan;
}

function buatTeksLaporan(periode) {
  const ringkasan = hitungRingkasanLaporan(periode);
  const mingguan = hitungMingguanLaporan(periode);
  
  const [tahun, bulan] = periode.split("-").map(Number);
  
  const namaBulan = new Date(tahun, bulan - 1)
    .toLocaleDateString("id-ID", {
      month: "long",
      year: "numeric"
    });
  
  const rupiah = angka =>
    "Rp" + angka.toLocaleString("id-ID");
  
  let teks = `📊 LAPORAN KEUANGAN TOKO
Periode: ${namaBulan}

RINGKASAN BULANAN
Penjualan Cash: ${rupiah(ringkasan.totalCash)}
Penjualan Transfer: ${rupiah(ringkasan.totalTransfer)}
Total Penjualan: ${rupiah(ringkasan.totalPenjualan)}
Total Belanja: ${rupiah(ringkasan.totalBelanja)}
Total Pengeluaran: ${rupiah(ringkasan.totalPengeluaran)}
Sisa Cash: ${rupiah(ringkasan.sisaCash)}
Sisa Transfer: ${rupiah(ringkasan.sisaTransfer)}

RINGKASAN MINGGUAN
`;
  
  const rentangMinggu = [
    "1–7",
    "8–14",
    "15–21",
    "22–28",
    "29–akhir bulan"
  ];
  
  for (let i = 1; i <= 5; i++) {
    const data = mingguan[i];
    
    teks += `
Minggu ${i} (${rentangMinggu[i - 1]})
Penjualan: ${rupiah(data.penjualan)}
Belanja: ${rupiah(data.belanja)}
Pengeluaran: ${rupiah(data.pengeluaran)}
`;
  }
  
  teks += `
Laporan dibuat melalui aplikasi OmsetKu.`;
  
  return teks;
}


function tampilkanPenjualan() {

  daftarPenjualan.innerHTML = "";

  const penjualanBulan = dataBulanAktif(dataPenjualan);

  if (penjualanBulan.length === 0) {
    daftarPenjualan.innerHTML = `
      <tr><!--
        <td colspan="5" style="border:0;height:50dvh;">
          Belum ada penjualan bulan ini
        </td>-->
        <td colspan="5" class="splash">
          <img src="./splash-omsetku.png"/>
        </td>
      </tr>
    `;
    return;
  }

  // Urutkan tanggal dari awal ke akhir
  const dataUrut = [...penjualanBulan].sort(
    (a, b) => a.tanggal.localeCompare(b.tanggal)
  );

  const rupiah = angka =>
    angka.toLocaleString("id-ID");

  let mingguAktif = null;
  let totalCashMinggu = 0;
  let totalTransferMinggu = 0;

  dataUrut.forEach(item => {

    const [tahun, bulan, tanggal] = item.tanggal
      .split("-")
      .map(Number);

    // Menentukan minggu kelipatan 7 hari
    const minggu = Math.ceil(tanggal / 7);

    // Jika berganti minggu, tampilkan subtotal sebelumnya
    if (mingguAktif !== null && minggu !== mingguAktif) {

      const totalMinggu =
        totalCashMinggu + totalTransferMinggu;

      daftarPenjualan.innerHTML += `
        <tr class="baris-total-mingguan">
          <td>M${mingguAktif}</td>
          <td>${rupiah(totalCashMinggu)}</td>
          <td>${rupiah(totalTransferMinggu)}</td>
          <td>${rupiah(totalMinggu)}</td>
          <td><i class="fa-solid fa-chevron-up"></i></td>
        </tr>
      `;

      totalCashMinggu = 0;
      totalTransferMinggu = 0;
    }

    mingguAktif = minggu;

    const cash = item.cash || 0;
    const transfer = item.gopay || 0;
    const penjualan = cash + transfer;

    totalCashMinggu += cash;
    totalTransferMinggu += transfer;

    daftarPenjualan.innerHTML += `
      <tr>
        <td>${String(tanggal).padStart(2, "0")}</td>
        <td>${rupiah(cash)}</td>
        <td>${rupiah(transfer)}</td>
        <td>${rupiah(penjualan)}</td>
        <td>
          <div class="buttons">
            <button type="button" class="btn-edit"
              data-tanggal="${item.tanggal}">
              <i class="fa-solid fa-pencil"></i>
            </button>
            <button type="button" class="btn-hapus"
              data-tanggal="${item.tanggal}">
              <i class="fa-solid fa-trash"></i>
            </button>
          </div>
        </td>
      </tr>
    `;
  });

  // Tampilkan subtotal minggu terakhir
  const totalMingguTerakhir =
    totalCashMinggu + totalTransferMinggu;

  daftarPenjualan.innerHTML += `
    <tr class="baris-total-mingguan">
      <td>M${mingguAktif}</td>
      <td>${rupiah(totalCashMinggu)}</td>
      <td>${rupiah(totalTransferMinggu)}</td>
      <td>${rupiah(totalMingguTerakhir)}</td>
      <td><i class="fa-solid fa-chevron-up"></i></td>
    </tr>
  `;
}

/*
function tampilkanPenjualan() {
  
  daftarPenjualan.innerHTML = "";
  
  const penjualanBulan = dataBulanAktif(dataPenjualan);
  
  if (penjualanBulan.length === 0) {
    daftarPenjualan.innerHTML = `
      <tr>
        <td colspan="5" style="border:0;height:62.5dvh;">Belum ada penjualan bulan ini</td>
      </tr>
    `;
    return;
  }
  
  penjualanBulan.forEach(item => {
    
    const penjualan = item.cash + item.gopay;
    const hari = item.tanggal.split("-")[2];
    
    daftarPenjualan.innerHTML += `
      <tr>
        <td>${hari}</td>
        <td>${item.cash.toLocaleString("id-ID")}</td>
        <td>${item.gopay.toLocaleString("id-ID")}</td>
        <td>${penjualan.toLocaleString("id-ID")}</td>
        <td>
          <div class="buttons">
            <button type="button" class="btn-edit"
              data-tanggal="${item.tanggal}">
              <i class="fa-solid fa-pencil"></i>
            </button>
            <button type="button" class="btn-hapus"
              data-tanggal="${item.tanggal}">
              <i class="fa-solid fa-trash"></i>
            </button>
          </div>
        </td>
      </tr>
    `;
  });
}
*/

async function hapusPenjualan(tanggalData) {
  
  const konfirmasi = await alertCustom("Konfirmasi Hapus", "Yakin ingin hapus penjualan ini?", true, "hapus");
  
  if (!konfirmasi) return;
  
  const transaksi = db.transaction("penjualan", "readwrite");
  const store = transaksi.objectStore("penjualan");
  
  store.delete(tanggalData);
  
  transaksi.oncomplete = () => {
    ambilDataPenjualan();
  };
  
  transaksi.onerror = () => {
    alertCustom("Gagal Menghapus", "Data penjualan gagal dihapus. Silakan coba kembali.", false, "error");
  };
}

daftarPenjualan.addEventListener("click", (e) => {
  
  const tombolEdit = e.target.closest(".btn-edit");
  const tombolHapus = e.target.closest(".btn-hapus");
  
  if (tombolEdit) {
    editPenjualan(tombolEdit.dataset.tanggal);
  }
  
  if (tombolHapus) {
    hapusPenjualan(tombolHapus.dataset.tanggal);
  }
  
});

function editPenjualan(tanggalData) {
  
  const item = dataPenjualan.find(data =>
    data.tanggal === tanggalData
  );
  
  if (!item) return;
  
  modeEdit = true;
  tanggalLama = item.tanggal;
  
  tanggal.value = item.tanggal;
  cash.value = formatRupiah(item.cash);
  gopay.value = formatRupiah(item.gopay);
  
  modalPenjualan.style.display = "flex";
}

function editBelanja(id) {
  
  const item = dataBelanja.find(data =>
    data.id === id
  );
  
  if (!item) return;
  
  modeEditBelanja = true;
  idBelanjaLama = item.id;
  
  tanggalBelanja.value = item.tanggal;
  keteranganBelanja.value = item.keterangan;
  nominalBelanja.value = formatRupiah(item.nominal);
  sumberDanaBelanja.value = item.sumberDana || "cash";
  
  modalBelanja.style.display = "flex";
}

function editPengeluaran(id) {
  
  const item = dataPengeluaran.find(data =>
    data.id === id
  );
  
  if (!item) return;
  
  modeEditPengeluaran = true;
  idPengeluaranLama = item.id;
  
  tanggalPengeluaran.value = item.tanggal;
  keteranganPengeluaran.value = item.keterangan;
  nominalPengeluaran.value = formatRupiah(item.nominal);
  sumberDanaPengeluaran.value = item.sumberDana || "cash";
  
  modalPengeluaran.style.display = "flex";
}

/* TANGGAL HARI INI */
function isiTanggalHariIni(input) {
  const hariIni = new Date();

  const tahun = hariIni.getFullYear();
  const bulan = String(hariIni.getMonth() + 1).padStart(2, "0");
  const hari = String(hariIni.getDate()).padStart(2, "0");

  input.value = `${tahun}-${bulan}-${hari}`;
}

/* BUKA MODAL BELANJA */
btnBelanja.addEventListener("click", () => {
  
  formBelanja.reset();
  modeEditBelanja = false;
  idBelanjaLama = null;
  
  isiTanggalHariIni(tanggalBelanja);
  modalBelanja.style.display = "flex";
  
});

/* TUTUP MODAL BELANJA */
btnBatalBelanja.addEventListener("click", () => {
  
  formBelanja.reset();
  modeEditBelanja = false;
  idBelanjaLama = null;
  modalBelanja.style.display = "none";
  
});

nominalBelanja.addEventListener("input", () => {
  nominalBelanja.value = formatRupiah(
    nominalBelanja.value.replace(/\D/g, "")
  );
});

/* BUKA MODAL PENGELUARAN */
btnPengeluaran.addEventListener("click", () => {
  
  formPengeluaran.reset();
  modeEditPengeluaran = false;
  idPengeluaranLama = null;
  isiTanggalHariIni(tanggalPengeluaran);
  modalPengeluaran.style.display = "flex";
  
});

/* TUTUP MODAL PENGELUARAN */
btnBatalPengeluaran.addEventListener("click", () => {
  
  formPengeluaran.reset();
  modeEditPengeluaran = false;
  idPengeluaranLama = null;
  modalPengeluaran.style.display = "none";
  
});

nominalPengeluaran.addEventListener("input", () => {
  const angka = nominalPengeluaran.value.replace(/\D/g, "");
  nominalPengeluaran.value = formatRupiah(angka);
});


/* =================================
   SIMPAN BELANJA
================================= */

formBelanja.addEventListener("submit", (e) => {
  e.preventDefault();
  
  const dataBaru = {
    tanggal: tanggalBelanja.value,
    keterangan: keteranganBelanja.value.trim(),
    nominal: Number(
      nominalBelanja.value.replace(/\D/g, "")
    ),
    sumberDana: sumberDanaBelanja.value
  };
  
  const transaksi = db.transaction("belanja", "readwrite");
  const store = transaksi.objectStore("belanja");
  
  if (modeEditBelanja) {
    
    dataBaru.id = idBelanjaLama;
    store.put(dataBaru);
    
  } else {
    
    store.add(dataBaru);
    
  }
  
  transaksi.oncomplete = () => {
    
    const sedangEdit = modeEditBelanja;
    
    ambilDataBelanja();
    
    formBelanja.reset();
    modalBelanja.style.display = "none";
    
    modeEditBelanja = false;
    idBelanjaLama = null;
    
    alertCustom(
      sedangEdit ? "Berhasil Diperbarui" : "Berhasil Disimpan",
      sedangEdit ?
      "Data belanja berhasil diperbarui." :
      "Data belanja berhasil disimpan.",
      false,
      "berhasil"
    );
  };
  
  transaksi.onerror = () => {
    alertCustom(
      "Gagal Menyimpan",
      "Data belanja gagal disimpan. Silakan coba kembali.",
      false,
      "error"
    );
  };
});
/* =================================
   SIMPAN PENGELUARAN
================================= */

formPengeluaran.addEventListener("submit", (e) => {
  e.preventDefault();
  
  const dataBaru = {
    tanggal: tanggalPengeluaran.value,
    keterangan: keteranganPengeluaran.value.trim(),
    nominal: Number(
      nominalPengeluaran.value.replace(/\D/g, "")
    ),
    sumberDana: sumberDanaPengeluaran.value
  };
  
  const transaksi = db.transaction("pengeluaran", "readwrite");
  const store = transaksi.objectStore("pengeluaran");
  
  if (modeEditPengeluaran) {
    
    dataBaru.id = idPengeluaranLama;
    store.put(dataBaru);
    
  } else {
    
    store.add(dataBaru);
    
  }
  
  transaksi.oncomplete = () => {
    
    const sedangEdit = modeEditPengeluaran;
    
    ambilDataPengeluaran();
    
    formPengeluaran.reset();
    modalPengeluaran.style.display = "none";
    
    modeEditPengeluaran = false;
    idPengeluaranLama = null;
    
    alertCustom(
      sedangEdit ? "Berhasil Diperbarui" : "Berhasil Disimpan",
      sedangEdit ?
      "Data pengeluaran berhasil diperbarui." :
      "Data pengeluaran berhasil disimpan.",
      false,
      "berhasil"
    );
  };
  
  transaksi.onerror = () => {
    alertCustom(
      "Gagal Menyimpan",
      "Data pengeluaran gagal disimpan. Silakan coba kembali.",
      false,
      "error"
    );
  };
});


/* AMBIL DATA BELANJA */
function ambilDataBelanja() {
  const transaksi = db.transaction("belanja", "readonly");
  const store = transaksi.objectStore("belanja");

  const request = store.getAll();

  request.onsuccess = () => {
    dataBelanja = request.result;
    tampilkanRingkasan();
  };
}

/* AMBIL DATA PENGELUARAN */
function ambilDataPengeluaran() {
  const transaksi = db.transaction("pengeluaran", "readonly");
  const store = transaksi.objectStore("pengeluaran");

  const request = store.getAll();

  request.onsuccess = () => {
    dataPengeluaran = request.result;
    tampilkanRingkasan();
  };
}

/* TAMPILKAN RINGKASAN */
function tampilkanRingkasan() {
  
  const penjualanBulan = dataBulanAktif(dataPenjualan);
  const belanjaBulan = dataBulanAktif(dataBelanja);
  const pengeluaranBulan = dataBulanAktif(dataPengeluaran);
  
  /***** baru *****/
  // Periode bulan yang sedang dipilih
const periodeAktif =
  `${tahunAktif}-${String(bulanAktif + 1).padStart(2, "0")}`;

// Ambil transaksi dari awal sampai bulan aktif
const penjualanKumulatif = dataPenjualan.filter(item =>
  item.tanggal.slice(0, 7) <= periodeAktif
);

const belanjaKumulatif = dataBelanja.filter(item =>
  item.tanggal.slice(0, 7) <= periodeAktif
);

const pengeluaranKumulatif = dataPengeluaran.filter(item =>
  item.tanggal.slice(0, 7) <= periodeAktif
);
  /***** batas baeu *****/
  
  const totalCash = penjualanBulan.reduce(
    (total, item) => total + (item.cash || 0), 0
  );
  
  const totalGopay = penjualanBulan.reduce(
    (total, item) => total + (item.gopay || 0), 0
  );
  
  const totalBelanja = belanjaBulan.reduce(
    (total, item) => total + (item.nominal || 0), 0
  );
  
  const totalPengeluaran = pengeluaranBulan.reduce(
    (total, item) => total + (item.nominal || 0), 0
  );
  
  // Hitung belanja berdasarkan sumber dana
  const belanjaCash = belanjaBulan
    .filter(item => !item.sumberDana || item.sumberDana === "cash")
    .reduce((total, item) => total + (item.nominal || 0), 0);
  
  const belanjaRekening = belanjaBulan
    .filter(item => item.sumberDana === "rekening")
    .reduce((total, item) => total + (item.nominal || 0), 0);
  
  // Hitung pengeluaran berdasarkan sumber dana
  const pengeluaranCash = pengeluaranBulan
    .filter(item => !item.sumberDana || item.sumberDana === "cash")
    .reduce((total, item) => total + (item.nominal || 0), 0);
  
  const pengeluaranRekening = pengeluaranBulan
    .filter(item => item.sumberDana === "rekening")
    .reduce((total, item) => total + (item.nominal || 0), 0);
  
  const totalPenjualan = totalCash + totalGopay;
  
  const rataPerHari = (totalPenjualan / penjualanBulan.length || 0);
  
  /***** sisa cash tf baru *****/
  // Total penjualan cash dari awal sampai bulan aktif
const penjualanCashKumulatif = penjualanKumulatif.reduce(
  (total, item) => total + (item.cash || 0), 0
);

// Total penjualan transfer dari awal sampai bulan aktif
const penjualanTransferKumulatif = penjualanKumulatif.reduce(
  (total, item) => total + (item.gopay || 0), 0
);

// Belanja cash dan rekening secara kumulatif
const belanjaCashKumulatif = belanjaKumulatif
  .filter(item => !item.sumberDana || item.sumberDana === "cash")
  .reduce((total, item) => total + (item.nominal || 0), 0);

const belanjaRekeningKumulatif = belanjaKumulatif
  .filter(item => item.sumberDana === "rekening")
  .reduce((total, item) => total + (item.nominal || 0), 0);

// Pengeluaran cash dan rekening secara kumulatif
const pengeluaranCashKumulatif = pengeluaranKumulatif
  .filter(item => !item.sumberDana || item.sumberDana === "cash")
  .reduce((total, item) => total + (item.nominal || 0), 0);

const pengeluaranRekeningKumulatif = pengeluaranKumulatif
  .filter(item => item.sumberDana === "rekening")
  .reduce((total, item) => total + (item.nominal || 0), 0);

// Saldo berjalan
const sisaCash =
  penjualanCashKumulatif - belanjaCashKumulatif - pengeluaranCashKumulatif;

const sisaTransfer =
  penjualanTransferKumulatif - belanjaRekeningKumulatif - pengeluaranRekeningKumulatif;
  /***** batas sisa cash tf baru *****/
  /*
  const sisaCash = totalCash - belanjaCash - pengeluaranCash;
  
  const sisaTransfer = totalGopay - belanjaRekening - pengeluaranRekening;
  */
  
  const rupiah = angka =>
    "Rp" + angka.toLocaleString("id-ID");
  
  cardTotalCash.textContent = rupiah(totalCash);
  cardTotalGopay.textContent = rupiah(totalGopay);
  totalHari.textContent = `(${penjualanBulan.length} hari)`;
  cardTotalPenjualan.textContent = rupiah(totalPenjualan);
  cardRataRataPerHari.textContent = rupiah(Math.floor(rataPerHari / 1000) * 1000);
  cardTotalBelanja.textContent = rupiah(totalBelanja);
  cardTotalPengeluaran.textContent = rupiah(totalPengeluaran);
  cardSisaCash.textContent = rupiah(sisaCash);
  cardSisaTransfer.textContent = rupiah(sisaTransfer);
}
/*
function tampilkanRingkasan() {
  
  const penjualanBulan = dataBulanAktif(dataPenjualan);
  const belanjaBulan = dataBulanAktif(dataBelanja);
  const pengeluaranBulan = dataBulanAktif(dataPengeluaran);
  
  const totalCash = penjualanBulan.reduce(
    (total, item) => total + (item.cash || 0), 0
  );
  
  const totalGopay = penjualanBulan.reduce(
    (total, item) => total + (item.gopay || 0), 0
  );
  
  const totalBelanja = belanjaBulan.reduce(
    (total, item) => total + (item.nominal || 0), 0
  );
  
  const totalPengeluaran = pengeluaranBulan.reduce(
    (total, item) => total + (item.nominal || 0), 0
  );
  
  // Hitung belanja berdasarkan sumber dana
  const belanjaCash = belanjaBulan
    .filter(item => !item.sumberDana || item.sumberDana === "cash")
    .reduce((total, item) => total + (item.nominal || 0), 0);
  
  const belanjaRekening = belanjaBulan
    .filter(item => item.sumberDana === "rekening")
    .reduce((total, item) => total + (item.nominal || 0), 0);
  
  // Hitung pengeluaran berdasarkan sumber dana
  const pengeluaranCash = pengeluaranBulan
    .filter(item => !item.sumberDana || item.sumberDana === "cash")
    .reduce((total, item) => total + (item.nominal || 0), 0);
  
  const pengeluaranRekening = pengeluaranBulan
    .filter(item => item.sumberDana === "rekening")
    .reduce((total, item) => total + (item.nominal || 0), 0);
  
  const totalPenjualan = totalCash + totalGopay;
  
  const rataPerHari = (totalPenjualan / penjualanBulan.length || 0);
  
  const sisaCash = totalCash - belanjaCash - pengeluaranCash;
  
  const sisaTransfer = totalGopay - belanjaRekening - pengeluaranRekening;
  
  const rupiah = angka =>
    "Rp" + angka.toLocaleString("id-ID");
  
  cardTotalCash.textContent = rupiah(totalCash);
  cardTotalGopay.textContent = rupiah(totalGopay);
  totalHari.textContent = `(${penjualanBulan.length} hari)`;
  cardTotalPenjualan.textContent = rupiah(totalPenjualan);
  cardRataRataPerHari.textContent = rupiah(Math.floor(rataPerHari / 1000) * 1000);
  cardTotalBelanja.textContent = rupiah(totalBelanja);
  cardTotalPengeluaran.textContent = rupiah(totalPengeluaran);
  cardSisaCash.textContent = rupiah(sisaCash);
  cardSisaTransfer.textContent = rupiah(sisaTransfer);
}
*/

/* =================================
   DETAIL BELANJA
================================= */

function tampilkanDetailBelanja() {
  
  daftarDetailBelanja.innerHTML = "";
  
  const belanjaBulan = dataBulanAktif(dataBelanja);
  
  const dataUrut = [...belanjaBulan].sort(
    (a, b) => b.tanggal.localeCompare(a.tanggal)
  );
  
  let total = 0;
  
  dataUrut.forEach(item => {
    
    total += item.nominal;
    
    daftarDetailBelanja.innerHTML += `
      <div class="item-detail" data-id="${item.id}">
        <div class="info-detail">
          <div class="keterangan">${item.keterangan}</div>
          <div class="tanggal-detail">${item.tanggal}</div>
          <div class="sumber-dana-detail ${item.sumberDana === "rekening" ? "rekening" : "cash"}">
            ${item.sumberDana === "rekening" ? "Rekening" : "Cash"}
          </div>
          <div class="nominal-detail">
            Rp${item.nominal.toLocaleString("id-ID")}
          </div>
        </div>
      
        <div class="buttons">
          <button type="button" class="btn-edit-belanja" data-id="${item.id}">
            <i class="fa-solid fa-pencil"></i>
          </button>
      
          <button type="button" class="btn-hapus-belanja" data-id="${item.id}">
            <i class="fa-solid fa-trash"></i>
          </button>
        </div>
      </div>
    `;
  });
  
  totalDetailBelanja.textContent =
    "Rp" + total.toLocaleString("id-ID");
}

daftarDetailBelanja.addEventListener("click", (e) => {
  
  const tombolEdit = e.target.closest(".btn-edit-belanja");
  const tombolHapus = e.target.closest(".btn-hapus-belanja");
  
  if (tombolEdit) {
    
    const id = Number(tombolEdit.dataset.id);
    
    editBelanja(id);
    modalDetailBelanja.style.display = "none";
    
  }
  
  if (tombolHapus) {
    
    const id = Number(tombolHapus.dataset.id);
    
    hapusBelanja(id);
    
  }
  
});

async function hapusBelanja(id) {
  
  const konfirmasi = await alertCustom("Konfirmasi Hapus", "Yakin ingin menghapus data belanja ini?", true, "hapus");
  
  if (!konfirmasi) return;
  
  const transaksi = db.transaction("belanja", "readwrite");
  const store = transaksi.objectStore("belanja");
  
  store.delete(id);
  
  transaksi.oncomplete = () => {
    
    dataBelanja = dataBelanja.filter(item =>
      item.id !== id
    );
    
    tampilkanRingkasan();
    tampilkanDetailBelanja();
    
  };
  
  transaksi.onerror = () => {
    alertCustom("Gagal Menghapus", "Data belanja gagal dihapus. Silakan coba kembali.", false, "error");
  };
}


/* =================================
   DETAIL PENGELUARAN
================================= */

function tampilkanDetailPengeluaran() {
  
  daftarDetailPengeluaran.innerHTML = "";
  
  const pengeluaranBulan = dataBulanAktif(dataPengeluaran);
  
  const dataUrut = [...pengeluaranBulan].sort(
    (a, b) => b.tanggal.localeCompare(a.tanggal)
  );
  
  let total = 0;
  
  dataUrut.forEach(item => {
    
    total += item.nominal;
    
    daftarDetailPengeluaran.innerHTML += `
      <div class="item-detail" data-id="${item.id}">
        <div class="info-detail">
          <div class="keterangan">${item.keterangan}</div>
          <div class="tanggal-detail">${item.tanggal}</div>
          <div class="sumber-dana-detail ${item.sumberDana === "rekening" ? "rekening" : "cash"}">
            ${item.sumberDana === "rekening" ? "Rekening" : "Cash"}
          </div>
          <div class="nominal-detail">
            Rp${item.nominal.toLocaleString("id-ID")}
          </div>
        </div>
    
        <div class="buttons">
          <button type="button" class="btn-edit-pengeluaran"
            data-id="${item.id}">
            <i class="fa-solid fa-pencil"></i>
          </button>
    
          <button type="button" class="btn-hapus-pengeluaran"
            data-id="${item.id}">
            <i class="fa-solid fa-trash"></i>
          </button>
        </div>
      </div>
    `;
  });
  
  totalDetailPengeluaran.textContent =
    "Rp" + total.toLocaleString("id-ID");
}

daftarDetailPengeluaran.addEventListener("click", (e) => {
  
  const tombolEdit = e.target.closest(".btn-edit-pengeluaran");
  const tombolHapus = e.target.closest(".btn-hapus-pengeluaran");
  
  if (tombolEdit) {
    
    const id = Number(tombolEdit.dataset.id);
    
    editPengeluaran(id);
    modalDetailPengeluaran.style.display = "none";
    
  }
  
  if (tombolHapus) {
    
    const id = Number(tombolHapus.dataset.id);
    
    hapusPengeluaran(id);
    
  }
  
});

async function hapusPengeluaran(id) {
  
  const konfirmasi = await alertCustom("Konfirmasi Hapus", "Yakin ingin menghapus pengeluaran ini?", true, "hapus");
  
  if (!konfirmasi) return;
  
  const transaksi = db.transaction("pengeluaran", "readwrite");
  const store = transaksi.objectStore("pengeluaran");
  
  store.delete(id);
  
  transaksi.oncomplete = () => {
    
    dataPengeluaran = dataPengeluaran.filter(item =>
      item.id !== id
    );
    
    tampilkanRingkasan();
    tampilkanDetailPengeluaran();
    
  };
  
  transaksi.onerror = () => {
    alertCustom("Gagal Menghapus", "Data pengeluaran gagal dihapus. Silakan coba kembali.", false, "error");
  };
}


/* BUKA DETAIL BELANJA */
cardBelanja.addEventListener("click", () => {
  tampilkanDetailBelanja();
  modalDetailBelanja.style.display = "flex";
});

/* TUTUP DETAIL BELANJA */
btnTutupDetailBelanja.addEventListener("click", () => {
  modalDetailBelanja.style.display = "none";
});


/* BUKA DETAIL PENGELUARAN */
cardPengeluaran.addEventListener("click", () => {
  tampilkanDetailPengeluaran();
  modalDetailPengeluaran.style.display = "flex";
});

/* TUTUP DETAIL PENGELUARAN */
btnTutupDetailPengeluaran.addEventListener("click", () => {
  modalDetailPengeluaran.style.display = "none";
});

function perbaruiJudulBulan() {
  const namaBulan = [
    "Januari", "Februari", "Maret", "April",
    "Mei", "Juni", "Juli", "Agustus",
    "September", "Oktober", "November", "Desember"
  ];
  
  judulBulan.textContent =
    `${namaBulan[bulanAktif]} ${tahunAktif}`;
}

const menuDropdown = document.getElementById("menuDropdown");

btnMenu.addEventListener("click", () => {
  menuDropdown.classList.toggle("aktif");
});

document.addEventListener("click", (e) => {
  if (
    !menuDropdown.contains(e.target) &&
    !btnMenu.contains(e.target)
  ) {
    menuDropdown.classList.remove("aktif");
  }
});

menuDropdown.addEventListener("click", (e) => {
  if (e.target.closest("button")) {
    menuDropdown.classList.remove("aktif");
  }
});

function backupData() {

  const transaksi = db.transaction(
    ["penjualan", "belanja", "pengeluaran"],
    "readonly"
  );

  const data = {};

  const penjualan = transaksi.objectStore("penjualan").getAll();
  const belanja = transaksi.objectStore("belanja").getAll();
  const pengeluaran = transaksi.objectStore("pengeluaran").getAll();

  transaksi.oncomplete = () => {

    const backup = {
      aplikasi: "OmsetKu",
      versi: 1,
      tanggalBackup: new Date().toISOString(),
      data: {
        penjualan: data.penjualan,
        belanja: data.belanja,
        pengeluaran: data.pengeluaran
      }
    };

    const isiFile = JSON.stringify(backup, null, 2);
  
    const file = new Blob(
      [isiFile],
      { type: "application/json" }
    );
  
    const url = URL.createObjectURL(file);
  
    const link = document.createElement("a");
  
    const tanggal = new Date().toLocaleDateString("id-ID")
      .replace(/\//g, "-");
  
    link.href = url;
    link.download = `OmsetKu_Backup_${tanggal}.json`;
  
    link.click();
  
    localStorage.setItem(
      "backupTerakhir",
      new Date().toISOString()
    );
  
    localStorage.removeItem("pengingatBackup");
  
    URL.revokeObjectURL(url);
  
    alertCustom("Berhasil", "Backup data berhasil dibuat.", false, "berhasil");
  
  };

  penjualan.onsuccess = () => {
    data.penjualan = penjualan.result;
  };

  belanja.onsuccess = () => {
    data.belanja = belanja.result;
  };

  pengeluaran.onsuccess = () => {
    data.pengeluaran = pengeluaran.result;
  };
}

document.getElementById("btnBackup").addEventListener("click", backupData);

const inputFileBackup = document.getElementById("inputFileBackup");

document.getElementById("btnLihatBackup").addEventListener("click", () => {
  inputFileBackup.click();
});

inputFileBackup.addEventListener("change", (e) => {
  
  const file = e.target.files[0];
  
  if (!file) return;
  
  const reader = new FileReader();
  
  reader.onload = () => {
    
    try {
      
      const backup = JSON.parse(reader.result);
      dataBackupTerpilih = backup;
      
      if (
        backup.aplikasi !== "OmsetKu" ||
        !backup.data ||
        !Array.isArray(backup.data.penjualan) ||
        !Array.isArray(backup.data.belanja) ||
        !Array.isArray(backup.data.pengeluaran)
      ) {
        alertCustom("Backup Tidak Valid", "File backup tidak valid atau formatnya tidak sesuai dengan OmsetKu.", false, "error");
        return;
      }
      tanggalBackup.textContent =
        "Tanggal: " + new Date(backup.tanggalBackup).toLocaleString("id-ID");
      
      jumlahPenjualanBackup.textContent =
        backup.data.penjualan.length;
      
      jumlahBelanjaBackup.textContent =
        backup.data.belanja.length;
      
      jumlahPengeluaranBackup.textContent =
        backup.data.pengeluaran.length;
      
      modalPreviewBackup.style.display = "flex";
      
    } catch (error) {
      
      alertCustom("Gagal Membaca File", "File backup tidak dapat dibaca. Pastikan file tidak rusak dan coba pilih kembali.", false, "error");
      
    }
    
  };
  
  reader.readAsText(file);
  
  inputFileBackup.value = "";
  
});

document.getElementById("btnTutupPreviewBackup").addEventListener("click", () => {
  modalPreviewBackup.style.display = "none";
});

document.getElementById("btnPulihkanBackup").addEventListener("click", async () => {
  
  if (!dataBackupTerpilih) {
    alertCustom("Pilih File Backup", "Silakan pilih file backup terlebih dahulu.", false, "peringatan");
    return;
  }
  
  const konfirmasi = await alertCustom("Konfirmasi Pemulihan Data", "Pulihkan data dari file backup ini?\n\nSeluruh data OmsetKu saat ini akan diganti dengan data dari file backup.", true, "peringatan");
  
  if (!konfirmasi) return;
  
  const data = dataBackupTerpilih.data;
  
  try {
    
    const transaksi = db.transaction(
      ["penjualan", "belanja", "pengeluaran"],
      "readwrite"
    );
    
    const storePenjualan = transaksi.objectStore("penjualan");
    const storeBelanja = transaksi.objectStore("belanja");
    const storePengeluaran = transaksi.objectStore("pengeluaran");
    
    // Kosongkan data lama
    storePenjualan.clear();
    storeBelanja.clear();
    storePengeluaran.clear();
    
    // Masukkan data dari backup
    data.penjualan.forEach(item => {
      storePenjualan.put(item);
    });
    
    data.belanja.forEach(item => {
      storeBelanja.put(item);
    });
    
    data.pengeluaran.forEach(item => {
      storePengeluaran.put(item);
    });
    
    transaksi.oncomplete = () => {
      
      // Perbarui tampilan aplikasi
      ambilDataPenjualan();
      ambilDataBelanja();
      ambilDataPengeluaran();
      
      modalPreviewBackup.style.display = "none";
      
      dataBackupTerpilih = null;
      
      alertCustom("Berhasil", "File backup berhasil dipulihkan.", false, "berhasil");
      
    };
    
    transaksi.onerror = () => {
      alertCustom("Pemulihan Gagal", "Pemulihan data backup gagal. Data lama tetap dipertahankan.", false, "error");
    };
    
    transaksi.onabort = () => {
      alertCustom("Pemulihan Dibatalkan", "Pemulihan data backup dibatalkan. Data lama tetap dipertahankan.", false, "error");
    };
    
  } catch (error) {
    
    alertCustom("Terjadi Kesalahan", "Terjadi kesalahan saat memulihkan data backup.", false, "error");
    
  }
  
});

const modalPanduan = document.getElementById("modalPanduan");

document.getElementById("btnPanduan").addEventListener("click", () => {
  modalPanduan.style.display = "flex";
});

document.getElementById("btnTutupPanduan").addEventListener("click", () => {
  modalPanduan.style.display = "none";
});

const modalTentang = document.getElementById("modalTentang");

document.getElementById("btnTentang").addEventListener("click", () => {
  modalTentang.style.display = "flex";
});

document.getElementById("btnTutupTentang").addEventListener("click", () => {
  modalTentang.style.display = "none";
});

document.getElementById("btnBagikan").addEventListener("click", async () => {
  
  const urlAplikasi = window.location.href;
  
  const dataBagikan = {
    title: "OmsetKu",
    text: "Gunakan OmsetKu untuk mencatat penjualan, belanja, dan pengeluaran toko.",
    url: urlAplikasi
  };
  
  if (navigator.share) {
    
    try {
      await navigator.share(dataBagikan);
    } catch (error) {
      if (error.name !== "AbortError") {
        alertCustom("Gagal Berbagi", "Gagal membagikan aplikasi. Silakan coba kembali.", false, "peringatan");
      }
    }
    
  } else {
    
    try {
      await navigator.clipboard.writeText(urlAplikasi);
      alertCustom("Berhasil", "Link aplikasi berhasil disalin dan siap untuk dibagikan.", false, "berhasil");
      
    } catch (error) {
      alertCustom("Browser Tidak Mendukung", "Maaf tidak dapat membagikan aplikasi pada browser ini.", false, "peringatan");
    }
    
  }
  
});

function periksaPengingatBackup() {
  
  if (localStorage.getItem("pengingatBackupAktif") === "false") {
  return;
}
  
  const backupTerakhir = localStorage.getItem("backupTerakhir");
  
  let pertamaPakai = localStorage.getItem("pertamaPakai");
  
  if (!pertamaPakai) {
    pertamaPakai = new Date().toISOString();
    localStorage.setItem("pertamaPakai", pertamaPakai);
  }
  
  const tanggalAcuan = backupTerakhir || pertamaPakai;
  
  const sekarang = new Date();
  const tanggalBackup = new Date(tanggalAcuan);
  
  const selisihHari = Math.floor(
    (sekarang - tanggalBackup) / (1000 * 60 * 60 * 24)
  );
  
  if (selisihHari < 7) return;
  
  const pengingatTerakhir = localStorage.getItem("pengingatBackup");
  
  const hariIni =
  sekarang.getFullYear() + "-" +
  String(sekarang.getMonth() + 1).padStart(2, "0") + "-" +
  String(sekarang.getDate()).padStart(2, "0");
  
  if (pengingatTerakhir === hariIni) return;
  
  alertCustom("Pengingat Backup", "Sudah 7 hari sejak backup terakhir.\n\n" + "Sebaiknya lakukan backup untuk menjaga keamanan data OmsetKu.", false, "peringatan");
  
  localStorage.setItem("pengingatBackup", hariIni);
  
}


const modalAlertCustom = document.getElementById("modalAlertCustom");
const judulModalAlertCustom = document.getElementById("judulModalAlertCustom");
const pesanModalAlertCustom = document.getElementById("pesanModalAlertCustom");
const btnBatalAlertCustom = document.getElementById("btnBatalAlertCustom");
const btnLanjutAlertCustom = document.getElementById("btnLanjutAlertCustom");


let hasilModalAlertCustom = null;

function alertCustom(
  judul,
  pesan,
  konfirmasi = false,
  jenis = "info"
) {

  return new Promise((resolve) => {

    hasilModalAlertCustom = resolve;

    judulModalAlertCustom.textContent = judul;
    pesanModalAlertCustom.textContent = pesan;

    const ikon = {
      info: "fa-circle-info",
      berhasil: "fa-circle-check",
      peringatan: "fa-triangle-exclamation",
      error: "fa-circle-xmark",
      hapus: "fa-trash-can"
    };

    iconAlertCustom.className = "icon-alert-custom " + jenis;

    iconAlertCustom.innerHTML =
      `<i class="fa-solid ${ikon[jenis] || ikon.info}"></i>`;

    btnBatalAlertCustom.style.display =
      konfirmasi ? "block" : "none";

    btnLanjutAlertCustom.textContent =
      konfirmasi ? "Lanjut" : "Mengerti";

    btnLanjutAlertCustom.style.background =
      jenis === "hapus" ? "#dc2626" : "#1688c9";

    modalAlertCustom.style.display = "flex";

  });

}

function tutupAlertCustom(hasil) {

  modalAlertCustom.style.display = "none";

  if (hasilModalAlertCustom) {
    hasilModalAlertCustom(hasil);
    hasilModalAlertCustom = null;
  }

}

btnBatalAlertCustom.addEventListener("click", () => {
  tutupAlertCustom(false);
});

btnLanjutAlertCustom.addEventListener("click", () => {
  tutupAlertCustom(true);
});

const modalPengaturan = document.getElementById("modalPengaturan");

btnPengaturan.addEventListener("click", () => {
  modalPengaturan.style.display = "flex";
});

document.getElementById("btnTutupPengaturan").addEventListener("click", () => {
  modalPengaturan.style.display = "none";
});

const togglePengingatBackup = document.getElementById("togglePengingatBackup");

// Ambil status pengingat yang tersimpan
togglePengingatBackup.checked =
  localStorage.getItem("pengingatBackupAktif") !== "false";

// Simpan perubahan status
togglePengingatBackup.addEventListener("change", () => {
  localStorage.setItem(
    "pengingatBackupAktif",
    togglePengingatBackup.checked
  );
});

// Tampilkan tema yang sedang digunakan
const temaTersimpan = localStorage.getItem("tema") || "light";

pilihTema.value =
  temaTersimpan === "dark" ? "gelap" : "terang";
  
aturTema(temaTersimpan);

// Simpan dan terapkan pilihan tema
pilihTema.addEventListener("change", () => {
  const tema = pilihTema.value === "gelap" ? "dark" : "light";
  aturTema(tema);
});

function aturTema(tema) {
  
  document.documentElement.setAttribute(
    "data-theme",
    tema
  );
  
  localStorage.setItem("tema", tema);
  
  // Ubah warna toolbar browser Android
  const warnaToolbar = document.querySelector(
    'meta[name="theme-color"]'
  );
  
  warnaToolbar.content =
    tema === "dark" ? "#0f172a" : "#1688c9";
  
}

function formatRupiah(angka) {
  return Number(angka || 0).toLocaleString("id-ID");
}

btnHitungBarang.addEventListener("click", () => {
  window.open(
    "https://arnadi86.github.io/hitung-barang/",
    "_blank"
  );
});

btnKasirCetak.addEventListener("click", () => {
  window.open(
    "https://arnadi86.github.io/kasir-cetak/",
    "_blank"
  );
});

btnSaweria.addEventListener("click", () => {
  window.open(
    "https://saweria.co/siapdan",
    "_blank"
  );
});

const btnLaporan = document.getElementById("btnLaporan");
const modalLaporan = document.getElementById("modalLaporan");
const bulanLaporan = document.getElementById("bulanLaporan");
const btnBatalLaporan = document.getElementById("btnBatalLaporan");

btnLaporan.addEventListener("click", () => {
  
  const sekarang = new Date();
  
  const tahun = sekarang.getFullYear();
  const bulan = String(sekarang.getMonth() + 1).padStart(2, "0");
  
  bulanLaporan.value = `${tahun}-${bulan}`;
  
  modalLaporan.style.display = "flex";
});

btnBatalLaporan.addEventListener("click", () => {
  modalLaporan.style.display = "none";
});

const btnBuatLaporan = document.getElementById("btnBuatLaporan");

const modalPreviewLaporan = document.getElementById("modalPreviewLaporan");
const isiPreviewLaporan = document.getElementById("isiPreviewLaporan");
const btnBatalPreview = document.getElementById("btnBatalPreview");
const btnBagikanLaporan = document.getElementById("btnBagikanLaporan");

let teksLaporanAktif = "";

btnBuatLaporan.addEventListener("click", () => {
  const periode = bulanLaporan.value;
  
  if (!periode) {
    alertCustom(
      "Peringatan",
      "Pilih bulan laporan terlebih dahulu.",
      false,
      "peringatan"
    );
    return;
  }
  
  teksLaporanAktif = buatTeksLaporan(periode);
  
  isiPreviewLaporan.textContent = teksLaporanAktif;
  
  modalLaporan.style.display = "none";
  modalPreviewLaporan.style.display = "flex";
});
/*
btnBuatLaporan.addEventListener("click", () => {
  const periode = bulanLaporan.value;
  
  if (!periode) {
    alertCustom(
      "Peringatan",
      "Pilih bulan laporan terlebih dahulu.",
      false,
      "peringatan"
    );
    return;
  }
  
  const teksLaporan = buatTeksLaporan(periode);
  
  if (navigator.share) {
  navigator.share({
    title: "Laporan OmsetKu",
    text: teksLaporan
  }).catch(error => {
    console.log("Berbagi dibatalkan:", error);
  });
} else {
  const urlWhatsApp =
    "https://wa.me/?text=" + encodeURIComponent(teksLaporan);
  
  window.open(urlWhatsApp, "_blank");
}

modalLaporan.style.display = "none";
  
});
*/
btnBatalPreview.addEventListener("click", () => {
  modalPreviewLaporan.style.display = "none";
  modalLaporan.style.display = "flex";
});

btnBagikanLaporan.addEventListener("click", async () => {
  if (!teksLaporanAktif) return;
  
  if (navigator.share) {
    try {
      await navigator.share({
        title: "Laporan OmsetKu",
        text: teksLaporanAktif
      });
    } catch (error) {
      console.log("Berbagi dibatalkan:", error);
    }
  } else {
    const urlWhatsApp =
      "https://wa.me/?text=" + encodeURIComponent(teksLaporanAktif);
    
    window.open(urlWhatsApp, "_blank");
  }
  
  modalPreviewLaporan.style.display = "none";
});

if ("serviceWorker" in navigator) {
  window.addEventListener("load", async () => {
    try {
      await navigator.serviceWorker.register("./sw.js");
      console.log("Service Worker berhasil didaftarkan!");
    } catch (error) {
      console.error("Service Worker gagal:", error);
    }
  });
}