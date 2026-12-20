const DATA_URL = "data/products.json";

const catalogStatus = document.querySelector("#catalog-status");
const produkGrid = document.querySelector("#produk-dinamis");
const produkRingkasan = document.querySelector("#produk-ringkasan");
const produkUnggulan = document.querySelector("#produk-unggulan");
const tombolFilter = document.querySelectorAll("[data-filter]");

let products = [];
let activeCategory = "Semua";

function setStatus(state, message) {
  catalogStatus.className = "catalog-status";
  if (state) {
    catalogStatus.classList.add(state);
  }
  catalogStatus.textContent = message;
}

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

function createProductCard(product) {
  const status = statusStok(product.stok);

  const card = document.createElement("article");
  card.classList.add("js-product-card");

  if (product.unggulan) {
    const badge = document.createElement("span");
    badge.classList.add("product-badge");
    badge.textContent = "Unggulan";
    card.append(badge);
  }

  const title = document.createElement("h3");
  title.textContent = product.nama;

  const category = document.createElement("p");
  category.classList.add("category-note");
  category.textContent = product.kategori;

  const description = document.createElement("p");
  description.textContent = product.deskripsi;

  const price = document.createElement("p");
  price.classList.add("price");
  price.textContent = formatRupiah(product.harga);

  const stock = document.createElement("span");
  stock.classList.add("stock-badge");
  if (status.className) {
    stock.classList.add(status.className);
  }
  stock.textContent = status.label;

  const orderNote = document.createElement("p");
  orderNote.classList.add("order-note");
  orderNote.textContent = product.stok > 0 ? "Siap dipesan" : "Hubungi admin";

  const removeButton = document.createElement("button");
  removeButton.type = "button";
  removeButton.textContent = "Sembunyikan";
  removeButton.classList.add("ghost-button");
  removeButton.addEventListener("click", () => {
    card.remove();
    produkRingkasan.textContent = "Satu kartu disembunyikan dari tampilan sementara.";
  });

  card.append(title, category, description, price, stock, orderNote, removeButton);
  return card;
}

function createEmptyState() {
  const empty = document.createElement("p");
  empty.classList.add("empty-state");
  empty.textContent =
    products.length === 0
      ? "Belum ada produk pada data JSON."
      : `Belum ada produk pada kategori ${activeCategory}.`;
  return empty;
}

function renderProducts(items) {
  produkGrid.replaceChildren();

  if (items.length === 0) {
    produkGrid.append(createEmptyState());
    produkRingkasan.textContent = `0 produk ditemukan dari ${products.length} total produk.`;
    setStatus("success", "Request berhasil, tetapi tidak ada produk yang cocok.");
    return;
  }

  items.forEach((product) => {
    produkGrid.append(createProductCard(product));
  });
  produkRingkasan.textContent = `Kategori ${activeCategory}: ${items.length} produk ditampilkan dari ${products.length} total produk.`;
  setStatus("success", `${items.length} produk berhasil ditampilkan.`);
}

function renderUnggulan() {
  const unggulan = products.find((product) => product.unggulan === true);
  produkUnggulan.textContent = unggulan
    ? `Produk unggulan hari ini: ${unggulan.nama}`
    : "Belum ada produk unggulan.";
}

function applyFilter(category) {
  activeCategory = category;
  const filtered =
    category === "Semua"
      ? products
      : products.filter((product) => product.kategori === category);
  renderProducts(filtered);
}

async function loadProducts() {
  try {
    setStatus("loading", "Memuat data produk...");
    produkGrid.replaceChildren();

    const response = await fetch(DATA_URL);
    if (!response.ok) {
      throw new Error(`HTTP status ${response.status}`);
    }

    const data = await response.json();
    if (!Array.isArray(data)) {
      throw new Error("Format JSON harus berupa array produk");
    }

    products = data;
    renderUnggulan();
    applyFilter(activeCategory);
  } catch (error) {
    produkGrid.replaceChildren();
    produkRingkasan.textContent = "";
    produkUnggulan.textContent = "";
    setStatus("error", `Gagal memuat produk: ${error.message}`);
  }
}

tombolFilter.forEach((button) => {
  button.addEventListener("click", (event) => {
    tombolFilter.forEach((item) => item.classList.remove("is-active"));
    event.currentTarget.classList.add("is-active");
    applyFilter(event.currentTarget.dataset.filter ?? "Semua");
  });
});

loadProducts();