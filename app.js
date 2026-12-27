// ==========================================================
// SiKasir - Mini POS Coffee Shop
// ==========================================================

// ===== 1. KONSTANTA =====
const PERSEN_DISKON = 0.1;   // diskon 10%
const MIN_QTY_DISKON = 3;    // minimal 3 pcs
const PREFIX_ID = "TRX";

// Array of objects: daftar menu
const DAFTAR_MENU = [
  { nama: "Kopi Susu Gula Aren", kategori: "Kopi", harga: 20000, gambar: "img-menu/gulaaren.jpeg" },
  { nama: "Americano", kategori: "Kopi", harga: 18000, gambar: "img-menu/americano.jpeg" },
  { nama: "Caffe Latte", kategori: "Kopi", harga: 22000, gambar: "img-menu/caffelate.jpeg" },
  { nama: "Cappuccino", kategori: "Kopi", harga: 22000, gambar: "img-menu/cappucino.jpeg" },
  { nama: "Kentang Goreng", kategori: "Cemilan", harga: 15000, gambar: "img-menu/kentanggoreng.jpeg" },
  { nama: "Roti Bakar Coklat", kategori: "Cemilan", harga: 16000, gambar: "img-menu/rotibakar.jpeg" },
  { nama: "Pisang Goreng Keju", kategori: "Cemilan", harga: 17000, gambar: "img-menu/pisanggoreng.jpeg" },
  { nama: "Dimsum Ayam", kategori: "Cemilan", harga: 20000, gambar: "img-menu/dimsum.jpeg" }
];

// ===== 2. VARIABEL =====
let dataTransaksi = [];  // semua transaksi
let keranjang = [];      // item yang sedang dipesan
let nomorUrut = 1;       // untuk ID
let idEdit = null;       // null = mode tambah

// ===== 3. ELEMEN HTML =====
const inputNama = document.getElementById("nama");
const inputKategori = document.getElementById("kategori");
const inputHarga = document.getElementById("harga");
const inputQty = document.getElementById("qty");
const inputBayar = document.getElementById("bayar");
const teksPesan = document.getElementById("pesan");

// ===== 4. FUNGSI BANTUAN =====

// Mengubah 18000 menjadi Rp18.000
function formatRupiah(angka) {
  let teks = String(angka);
  let hasil = "";

  while (teks.length > 3) {
    hasil = "." + teks.slice(-3) + hasil;
    teks = teks.slice(0, -3);
  }
  return "Rp" + teks + hasil;
}

// Menampilkan pesan di form
function tampilkanPesan(isi, jenis) {
  teksPesan.textContent = isi;
  teksPesan.className = "pesan " + jenis;
}

// Membuat tombol (Hapus, Edit, Struk)
function buatTombol(teks, kelas, aksi) {
  const tombol = document.createElement("button");
  tombol.type = "button";
  tombol.className = "btn " + kelas;
  tombol.textContent = teks;
  tombol.addEventListener("click", aksi);
  return tombol;
}

// ===== 5. MENU =====

// Mengisi form saat kartu menu diklik
function isiFormDariMenu(menu) {
  inputNama.value = menu.nama;
  inputKategori.value = menu.kategori;
  inputHarga.value = menu.harga;
  inputQty.value = 1;
  tampilkanPesan(menu.nama + " dipilih.", "sukses");
}

// Membuat kartu menu bergambar
function tampilkanMenu() {
  for (const menu of DAFTAR_MENU) {
    const kartu = document.createElement("button");
    kartu.type = "button";
    kartu.className = "kartu-menu";
    kartu.innerHTML = `
      <img src="${menu.gambar}" alt="${menu.nama}" class="gambar-menu">
      <span class="nama-menu">${menu.nama}</span>
      <span class="harga-menu">${formatRupiah(menu.harga)}</span>
    `;
    kartu.addEventListener("click", () => isiFormDariMenu(menu));

    const idWadah = menu.kategori === "Kopi" ? "menu-kopi" : "menu-cemilan";
    document.getElementById(idWadah).append(kartu);
  }
}

// ===== 6. KERANJANG =====

// Merapikan nama: "  americano " -> "Americano"
function rapikanNama(nama) {
  const kata = nama.trim().split(/\s+/);

  for (let i = 0; i < kata.length; i++) {
    kata[i] = kata[i].charAt(0).toUpperCase() + kata[i].slice(1).toLowerCase();
  }
  return kata.join(" ");
}

// Tombol + dan -
function ubahQty(selisih) {
  let qtyBaru = Number(inputQty.value) + selisih;

  if (qtyBaru < 1) {
    qtyBaru = 1;
  }
  inputQty.value = qtyBaru;
}

// Menghitung jumlah, subtotal, diskon, dan total
function hitungItems(items) {
  let subtotal = 0;
  let jumlah = 0;

  for (const item of items) {
    subtotal += item.harga * item.qty;
    jumlah += item.qty;
  }

  let diskon = 0;
  if (jumlah >= MIN_QTY_DISKON) {
    diskon = Math.round(subtotal * PERSEN_DISKON);
  }

  return { jumlah, subtotal, diskon, total: subtotal - diskon };
}

// Menampilkan kembalian = uang dibayar - total
function tampilkanKembalian() {
  const total = hitungItems(keranjang).total;
  const kembalian = Number(inputBayar.value) - total;
  const teks = document.getElementById("preview-kembalian");

  if (inputBayar.value === "") {
    teks.textContent = "Rp0";
  } else if (kembalian < 0) {
    teks.textContent = "Kurang " + formatRupiah(-kembalian);
  } else {
    teks.textContent = formatRupiah(kembalian);
  }
}

// Menampilkan isi keranjang dan perhitungannya
function tampilkanKeranjang() {
  const daftar = document.getElementById("daftar-keranjang");
  daftar.innerHTML = "";

  for (let i = 0; i < keranjang.length; i++) {
    const item = keranjang[i];
    const baris = document.createElement("li");
    const teks = document.createElement("span");
    teks.textContent = item.nama + " x" + item.qty + " = " + formatRupiah(item.harga * item.qty);

    baris.append(teks, buatTombol("Hapus", "btn-hapus", () => hapusDariKeranjang(i)));
    daftar.append(baris);
  }

  const hasil = hitungItems(keranjang);
  document.getElementById("preview-subtotal").textContent = formatRupiah(hasil.subtotal);
  document.getElementById("preview-diskon").textContent = formatRupiah(hasil.diskon);
  document.getElementById("preview-total").textContent = formatRupiah(hasil.total);
  tampilkanKembalian();
}

// Memasukkan item dari form ke keranjang
function tambahKeKeranjang() {
  const nama = inputNama.value.trim();
  const kategori = inputKategori.value;
  const harga = Number(inputHarga.value);
  const qty = Number(inputQty.value);

  // Validasi input
  if (nama === "") {
    tampilkanPesan("Nama menu tidak boleh kosong.", "error");
  } else if (kategori === "") {
    tampilkanPesan("Silakan pilih kategori.", "error");
  } else if (!Number.isInteger(harga) || harga <= 0) {
    tampilkanPesan("Harga harus lebih dari 0.", "error");
  } else if (!Number.isInteger(qty) || qty < 1) {
    tampilkanPesan("Qty minimal 1.", "error");
  } else {
    const namaRapi = rapikanNama(nama);
    let sudahAda = false;

    // Kalau menu sama sudah ada, cukup tambah qty-nya
    for (const item of keranjang) {
      if (item.nama === namaRapi && item.harga === harga) {
        item.qty += qty;
        sudahAda = true;
      }
    }

    if (!sudahAda) {
      keranjang.push({ nama: namaRapi, kategori, harga, qty });
    }

    tampilkanKeranjang();
    inputNama.value = "";
    inputKategori.value = "";
    inputHarga.value = "";
    inputQty.value = 1;
    tampilkanPesan(namaRapi + " masuk keranjang.", "sukses");
  }
}

// Menghapus satu item dari keranjang
function hapusDariKeranjang(index) {
  keranjang.splice(index, 1);
  tampilkanKeranjang();
}

// ===== 7. SIMPAN TRANSAKSI =====

// Membuat ID otomatis: TRX001, TRX002, ...
function buatId() {
  const id = PREFIX_ID + String(nomorUrut).padStart(3, "0");
  nomorUrut++;
  return id;
}

// Menyusun object transaksi dari keranjang
function buatTransaksi(id) {
  const hasil = hitungItems(keranjang);
  const bayar = Number(inputBayar.value);

  return {
    id: id,
    waktu: new Date().toLocaleString("id-ID"),
    items: keranjang,
    jumlah: hasil.jumlah,
    subtotal: hasil.subtotal,
    diskon: hasil.diskon,
    total: hasil.total,
    bayar: bayar,
    kembalian: bayar - hasil.total
  };
}

// CREATE
function addData() {
  const transaksi = buatTransaksi(buatId());
  dataTransaksi.push(transaksi);
  return transaksi.id;
}

// Saat tombol Simpan / Update ditekan
function simpanTransaksi(event) {
  event.preventDefault(); // cegah halaman reload

  const total = hitungItems(keranjang).total;
  const bayar = Number(inputBayar.value);

  if (keranjang.length === 0) {
    tampilkanPesan("Keranjang masih kosong.", "error");
    return;
  }
  if (!Number.isInteger(bayar) || bayar < total) {
    tampilkanPesan("Uang yang dibayar kurang atau tidak valid.", "error");
    return;
  }

  let pesan;
  if (idEdit === null) {
    pesan = addData() + " berhasil disimpan.";
  } else {
    updateData(idEdit);
    pesan = idEdit + " berhasil diperbarui.";
  }
  pesan += " Kembalian: " + formatRupiah(bayar - total);

  resetForm();
  simpanData();
  showData();
  tampilkanPesan(pesan, "sukses");
}

// ===== 8. CARI, FILTER, URUTKAN =====

// SEARCH: cari berdasarkan ID atau nama item
function searchData(daftar, kataKunci) {
  const kunci = kataKunci.trim().toLowerCase();
  const hasil = [];

  for (const data of daftar) {
    let cocok = data.id.toLowerCase().includes(kunci);

    for (const item of data.items) {
      if (item.nama.toLowerCase().includes(kunci)) {
        cocok = true;
      }
    }

    if (cocok) {
      hasil.push(data);
    }
  }
  return hasil;
}

// FILTER: tampil jika ada item dari kategori tersebut
function filterData(daftar, kategori) {
  if (kategori === "Semua") {
    return daftar;
  }

  const hasil = [];
  for (const data of daftar) {
    for (const item of data.items) {
      if (item.kategori === kategori) {
        hasil.push(data);
        break;
      }
    }
  }
  return hasil;
}

// SORTING
function sortData(daftar, pilihan) {
  const salinan = [...daftar];

  switch (pilihan) {
    case "nama":
      salinan.sort((a, b) => a.items[0].nama.localeCompare(b.items[0].nama));
      break;
    case "tertinggi":
      salinan.sort((a, b) => b.total - a.total);
      break;
    case "terendah":
      salinan.sort((a, b) => a.total - b.total);
      break;
    default: // terbaru
      salinan.sort((a, b) => Number(b.id.slice(3)) - Number(a.id.slice(3)));
  }
  return salinan;
}

// ===== 9. TAMPILKAN DATA =====

// Membuat satu sel tabel
function buatSel(isi) {
  const sel = document.createElement("td");
  sel.textContent = isi;
  return sel;
}

// Ringkasan di bagian atas
function tampilkanRingkasan() {
  let totalItem = 0;
  let totalOmzet = 0;

  for (const data of dataTransaksi) {
    totalItem += data.jumlah;
    totalOmzet += data.total;
  }

  document.getElementById("total-transaksi").textContent = dataTransaksi.length;
  document.getElementById("total-item").textContent = totalItem;
  document.getElementById("total-omzet").textContent = formatRupiah(totalOmzet);
}

// READ
function showData() {
  let hasil = searchData(dataTransaksi, document.getElementById("cari").value);
  hasil = filterData(hasil, document.getElementById("filter").value);
  hasil = sortData(hasil, document.getElementById("urut").value);

  const tabelBody = document.getElementById("tabel-body");
  tabelBody.innerHTML = "";

  for (const data of hasil) {
    const daftarItem = [];
    const daftarKategori = [];
    const daftarHarga = [];
    for (const item of data.items) {
      daftarItem.push(item.nama + " x" + item.qty);
      daftarHarga.push(formatRupiah(item.harga));
      if (!daftarKategori.includes(item.kategori)) {
        daftarKategori.push(item.kategori);
      }
    }

    const selAksi = document.createElement("td");
    selAksi.append(
      buatTombol("Struk", "btn-struk", () => cetakStruk(data.id)),
      buatTombol("Edit", "btn-edit", () => editData(data.id)),
      buatTombol("Hapus", "btn-hapus", () => deleteData(data.id))
    );

    // Urutan sel harus sama dengan urutan judul kolom di index.html
    const baris = document.createElement("tr");
    baris.append(
      buatSel(data.id),
      buatSel(daftarItem.join(", ")),
      buatSel(daftarKategori.join(", ")),
      buatSel(daftarHarga.join(", ")),
      buatSel(data.jumlah),
      buatSel(formatRupiah(data.subtotal)),
      buatSel(formatRupiah(data.diskon)),
      buatSel(formatRupiah(data.total)),
      buatSel(formatRupiah(data.bayar || 0)),       // || 0 untuk data lama
      buatSel(formatRupiah(data.kembalian || 0)),
      selAksi
    );
    tabelBody.append(baris);
  }

  const info = document.getElementById("info-kosong");
  if (dataTransaksi.length === 0) {
    info.textContent = "Belum ada transaksi.";
  } else if (hasil.length === 0) {
    info.textContent = "Data tidak ditemukan.";
  } else {
    info.textContent = "";
  }

  tampilkanRingkasan();
}

// ===== 10. STRUK =====

// Satu baris struk: teks kiri dan teks kanan
function barisStruk(kiri, kanan) {
  const baris = document.createElement("div");
  for (const isi of [kiri, kanan]) {
    const teks = document.createElement("span");
    teks.textContent = isi;
    baris.append(teks);
  }
  return baris;
}

function cetakStruk(id) {
  const data = dataTransaksi[cariIndex(id)];
  const struk = document.getElementById("struk");

  struk.innerHTML = "<h3>SiKasir</h3><hr>";
  struk.append(barisStruk("No", data.id), barisStruk("Waktu", data.waktu || "-"));
  struk.append(document.createElement("hr"));

  for (const item of data.items) {
    struk.append(barisStruk(item.nama + " x" + item.qty, formatRupiah(item.harga * item.qty)));
  }

  struk.append(
    document.createElement("hr"),
    barisStruk("Subtotal", formatRupiah(data.subtotal)),
    barisStruk("Diskon", formatRupiah(data.diskon)),
    barisStruk("TOTAL", formatRupiah(data.total)),
    barisStruk("Bayar", formatRupiah(data.bayar || 0)),
    barisStruk("Kembali", formatRupiah(data.kembalian || 0)),
    document.createElement("hr"),
    "Terima kasih!"
  );
  window.print();
}

// ===== 11. EDIT & HAPUS =====

// Mencari posisi data berdasarkan ID
function cariIndex(id) {
  let i = 0;
  while (i < dataTransaksi.length) {
    if (dataTransaksi[i].id === id) {
      return i;
    }
    i++;
  }
  return -1;
}

// Masuk mode edit
function editData(id) {
  const data = dataTransaksi[cariIndex(id)];
  idEdit = id;

  // Pakai salinan, agar data asli aman kalau edit dibatalkan
  keranjang = [];
  for (const item of data.items) {
    keranjang.push({ ...item });
  }
  inputBayar.value = data.bayar || "";

  document.getElementById("judul-form").textContent = "Edit Transaksi " + id;
  document.getElementById("btn-simpan").textContent = "Update Transaksi";
  document.getElementById("btn-batal").hidden = false;
  document.getElementById("panel-form").classList.add("mode-edit");

  tampilkanKeranjang();
  tampilkanPesan("Ubah isi keranjang, lalu klik Update.", "sukses");
  document.getElementById("panel-form").scrollIntoView({ behavior: "smooth" });
}

// UPDATE
function updateData(id) {
  const index = cariIndex(id);
  const waktuAwal = dataTransaksi[index].waktu;
  dataTransaksi[index] = buatTransaksi(id);
  dataTransaksi[index].waktu = waktuAwal; // tanggal pesanan tidak berubah
}

// DELETE
function deleteData(id) {
  if (confirm("Hapus transaksi " + id + "?")) {
    dataTransaksi.splice(cariIndex(id), 1);

    if (idEdit === id) {
      resetForm();
    }
    simpanData();
    showData();
    tampilkanPesan(id + " berhasil dihapus.", "sukses");
  }
}

// Kembali ke mode tambah
function resetForm() {
  idEdit = null;
  keranjang = [];
  document.getElementById("form-kasir").reset();
  document.getElementById("judul-form").textContent = "Tambah Transaksi";
  document.getElementById("btn-simpan").textContent = "Simpan Transaksi";
  document.getElementById("btn-batal").hidden = true;
  document.getElementById("panel-form").classList.remove("mode-edit");
  tampilkanKeranjang();
}

// ===== 12. PENYIMPANAN DI BROWSER =====
function simpanData() {
  localStorage.setItem("sikasir", JSON.stringify({ dataTransaksi, nomorUrut }));
}

function muatData() {
  const tersimpan = JSON.parse(localStorage.getItem("sikasir"));
  if (tersimpan) {
    dataTransaksi = tersimpan.dataTransaksi;
    nomorUrut = tersimpan.nomorUrut;
  }
}

// ===== 13. EVENT LISTENER =====
document.getElementById("btn-kurang").addEventListener("click", () => ubahQty(-1));
document.getElementById("btn-tambah").addEventListener("click", () => ubahQty(1));
document.getElementById("btn-keranjang").addEventListener("click", tambahKeKeranjang);
document.getElementById("form-kasir").addEventListener("submit", simpanTransaksi);
document.getElementById("btn-batal").addEventListener("click", resetForm);
inputBayar.addEventListener("input", tampilkanKembalian);
document.getElementById("cari").addEventListener("input", showData);
document.getElementById("filter").addEventListener("change", showData);
document.getElementById("urut").addEventListener("change", showData);

// ===== MULAI APLIKASI =====
tampilkanMenu();
muatData();
showData();