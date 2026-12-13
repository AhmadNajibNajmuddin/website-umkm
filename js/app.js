"use strict";

console.log("P10 JavaScript aktif");

const produkUmkm = [
  {
    nama: "Kopi Tubruk Signature",
    kategori: "Kopi",
    harga: 45000,
    stok: 12,
    unggulan: true,
  },
  {
    nama: "Cold Brew Aren",
    kategori: "Kopi",
    harga: 22000,
    stok: 4,
    unggulan: false,
  },
  {
    nama: "Paket Seduh Rumahan",
    kategori: "Bundling",
    harga: 75000,
    stok: 0,
    unggulan: true,
  },
  {
    nama: "Biji Kopi Arabika Pekalongan",
    kategori: "Kopi",
    harga: 85000,
    stok: 8,
    unggulan: false,
  },
];

const produkGrid = document.querySelector("#produk-dinamis");
const produkRingkasan = document.querySelector("#produk-ringkasan");
const produkUnggulan = document.querySelector("#produk-unggulan");
const tombolFilter = document.querySelectorAll("[data-filter]");

function formatRupiah(nilai) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(nilai);
}

function statusStok(stok) {
  if (stok <= 0) {
    return { label: "Habis", className: "empty" };
  }
  if (stok <= 5) {
    return { label: "Stok terbatas", className: "warning" };
  }
  return { label: "Tersedia", className: "" };
}

function buatElemenProduk(produk) {
  const status = statusStok(produk.stok);

  const card = document.createElement("article");
  card.classList.add("js-product-card");

  if (produk.unggulan) {
    const badge = document.createElement("span");
    badge.classList.add("product-badge");
    badge.textContent = "Unggulan";
    card.append(badge);
  }

  const title = document.createElement("h3");
  title.textContent = produk.nama;

  const category = document.createElement("p");
  category.classList.add("category-note");
  category.textContent = produk.kategori;

  const price = document.createElement("p");
  price.classList.add("price");
  price.textContent = formatRupiah(produk.harga);

  const stock = document.createElement("span");
  stock.classList.add("stock-badge");
  if (status.className) {
    stock.classList.add(status.className);
  }
  stock.textContent = status.label;

  const orderNote = document.createElement("p");
  orderNote.classList.add("order-note");
  orderNote.textContent = produk.stok > 0 ? "Siap dipesan" : "Hubungi admin";

  const removeButton = document.createElement("button");
  removeButton.type = "button";
  removeButton.textContent = "Sembunyikan";
  removeButton.classList.add("ghost-button");
  removeButton.addEventListener("click", () => {
    card.remove();
    produkRingkasan.textContent = "Satu kartu disembunyikan dari tampilan sementara.";
  });

  card.append(title, category, price, stock, orderNote, removeButton);
  return card;
}

function buatEmptyState(kategori) {
  const empty = document.createElement("p");
  empty.classList.add("empty-state");
  empty.textContent = `Belum ada produk pada kategori ${kategori}.`;
  return empty;
}

function renderProduk(kategoriAktif = "Semua") {
  if (!produkGrid || !produkRingkasan || !produkUnggulan) {
    console.warn("Target render produk tidak ditemukan.");
    return;
  }

  console.log("Render kategori:", kategoriAktif);

  const produkTampil =
    kategoriAktif === "Semua"
      ? produkUmkm
      : produkUmkm.filter((produk) => produk.kategori === kategoriAktif);
  const produkUnggulanData = produkUmkm.find((produk) => produk.unggulan === true);

  produkGrid.replaceChildren();

  if (produkTampil.length === 0) {
    produkGrid.append(buatEmptyState(kategoriAktif));
    produkRingkasan.textContent = `Kategori ${kategoriAktif}: 0 produk ditemukan dari ${produkUmkm.length} total produk.`;
  } else {
    produkTampil.forEach((produk) => {
      produkGrid.append(buatElemenProduk(produk));
    });
    produkRingkasan.textContent = `Kategori ${kategoriAktif}: ${produkTampil.length} produk ditampilkan dari ${produkUmkm.length} total produk.`;
  }

  produkUnggulan.textContent = produkUnggulanData
    ? `Produk unggulan hari ini: ${produkUnggulanData.nama}`
    : "Belum ada produk unggulan.";

  console.table(produkTampil);
}

tombolFilter.forEach((tombol) => {
  tombol.addEventListener("click", (event) => {
    const tombolAktif = event.currentTarget;
    const kategori = tombolAktif.dataset.filter;

    tombolFilter.forEach((item) => item.classList.remove("is-active"));
    tombolAktif.classList.add("is-active");
    renderProduk(kategori);
  });
});

document.addEventListener("DOMContentLoaded", () => renderProduk());