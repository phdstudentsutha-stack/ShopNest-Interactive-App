/* ShopNest — JavaScript Module End Assignment
 * Features: Fetch + async/await, dynamic DOM rendering, live search,
 * category filter, cart with localStorage, live cart count.
 */

"use strict";

/* ---------- Constants ---------- */
const PRODUCTS_URL = "products.json";
const CART_STORAGE_KEY = "shopnest_cart";
const CATEGORIES = ["All", "Electronics", "Clothing", "Footwear", "Books"];
const PLACEHOLDER_IMG =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300">' +
      '<rect width="100%" height="100%" fill="#e6e9f2"/>' +
      '<text x="50%" y="50%" fill="#8a93a8" font-family="sans-serif" font-size="22" ' +
      'text-anchor="middle" dominant-baseline="middle">No image</text></svg>'
  );

/* ---------- State ---------- */
const state = {
  products: [],
  cart: [], // [{ id, qty }]
  searchTerm: "",
  category: "All",
};

/* ---------- DOM references ---------- */
const els = {
  searchInput: document.getElementById("search-input"),
  filters: document.getElementById("category-filters"),
  resultsInfo: document.getElementById("results-info"),
  statusMessage: document.getElementById("status-message"),
  productGrid: document.getElementById("product-grid"),
  noResults: document.getElementById("no-results"),
  cartToggle: document.getElementById("cart-toggle"),
  cartCount: document.getElementById("cart-count"),
  cartPanel: document.getElementById("cart-panel"),
  cartClose: document.getElementById("cart-close"),
  cartItems: document.getElementById("cart-items"),
  cartEmpty: document.getElementById("cart-empty"),
  cartTotal: document.getElementById("cart-total"),
  clearCart: document.getElementById("clear-cart"),
  overlay: document.getElementById("overlay"),
};

/* ---------- Helpers ---------- */
function formatPrice(amount) {
  return "₹" + amount.toLocaleString("en-IN");
}

function getProductById(id) {
  return state.products.find((p) => p.id === id);
}

function createEl(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text !== undefined) el.textContent = text;
  return el;
}

function createImage(src, alt) {
  const img = document.createElement("img");
  img.src = src;
  img.alt = alt;
  img.loading = "lazy";
  img.addEventListener("error", () => {
    img.src = PLACEHOLDER_IMG; // fallback if the image fails to load
  }, { once: true });
  return img;
}

function ratingStars(rating) {
  const full = Math.round(rating);
  return "★".repeat(full) + "☆".repeat(5 - full) + ` ${rating.toFixed(1)}`;
}

/* ---------- Data loading (Fetch + async/await) ---------- */
async function fetchProducts() {
  const response = await fetch(PRODUCTS_URL);
  if (!response.ok) {
    throw new Error(`HTTP ${response.status} while loading products`);
  }
  const data = await response.json();
  if (!Array.isArray(data)) {
    throw new Error("Product data is not an array");
  }
  return data;
}

function showStatus(message, isError = false) {
  els.statusMessage.textContent = message;
  els.statusMessage.classList.toggle("error", isError);
  els.statusMessage.hidden = !message;
}

/* ---------- Filtering ---------- */
function getFilteredProducts() {
  const term = state.searchTerm.trim().toLowerCase();
  return state.products.filter((product) => {
    const matchesCategory =
      state.category === "All" || product.category === state.category;
    const matchesSearch = product.name.toLowerCase().includes(term);
    return matchesCategory && matchesSearch;
  });
}

/* ---------- Rendering: products ---------- */
function createProductCard(product) {
  const card = createEl("article", "product-card");
  card.dataset.id = product.id;

  const discount = Math.round(
    ((product.originalPrice - product.price) / product.originalPrice) * 100
  );
  if (discount > 0) {
    card.appendChild(createEl("span", "discount-badge", `${discount}% OFF`));
  }

  card.appendChild(createImage(product.imageUrl, product.name));

  const body = createEl("div", "product-body");
  body.appendChild(createEl("span", "product-category", product.category));
  body.appendChild(createEl("h3", "product-name", product.name));
  body.appendChild(createEl("span", "product-rating", ratingStars(product.rating)));

  const priceRow = createEl("div", "product-price");
  priceRow.appendChild(createEl("span", "price-current", formatPrice(product.price)));
  priceRow.appendChild(createEl("span", "price-original", formatPrice(product.originalPrice)));
  body.appendChild(priceRow);

  const addBtn = createEl("button", "btn btn-primary", "Add to Cart");
  addBtn.dataset.action = "add";
  addBtn.dataset.id = product.id;
  body.appendChild(addBtn);

  card.appendChild(body);
  return card;
}

function renderProducts() {
  const filtered = getFilteredProducts();
  els.productGrid.replaceChildren(...filtered.map(createProductCard));

  const hasResults = filtered.length > 0;
  els.noResults.hidden = hasResults || state.products.length === 0;
  els.resultsInfo.textContent = state.products.length
    ? `Showing ${filtered.length} of ${state.products.length} products`
    : "";
}

function renderCategoryButtons() {
  const buttons = CATEGORIES.map((category) => {
    const btn = createEl("button", "filter-btn", category);
    btn.dataset.category = category;
    btn.classList.toggle("active", category === state.category);
    return btn;
  });
  els.filters.replaceChildren(...buttons);
}

/* ---------- Cart logic ---------- */
function saveCart() {
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(state.cart));
  } catch (err) {
    console.warn("Could not save cart to localStorage:", err);
  }
}

function loadCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(CART_STORAGE_KEY));
    if (!Array.isArray(saved)) return [];
    // keep only well-formed entries
    return saved.filter(
      (item) => item && Number.isInteger(item.id) && Number.isInteger(item.qty) && item.qty > 0
    );
  } catch (err) {
    return [];
  }
}

function addToCart(productId) {
  const existing = state.cart.find((item) => item.id === productId);
  if (existing) {
    existing.qty += 1;
  } else {
    state.cart.push({ id: productId, qty: 1 });
  }
  updateCart();
}

function changeQuantity(productId, delta) {
  const item = state.cart.find((i) => i.id === productId);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) {
    removeFromCart(productId);
    return;
  }
  updateCart();
}

function removeFromCart(productId) {
  state.cart = state.cart.filter((item) => item.id !== productId);
  updateCart();
}

function clearCart() {
  state.cart = [];
  updateCart();
}

function getCartCount() {
  return state.cart.reduce((sum, item) => sum + item.qty, 0);
}

function getCartTotal() {
  return state.cart.reduce((sum, item) => {
    const product = getProductById(item.id);
    return product ? sum + product.price * item.qty : sum;
  }, 0);
}

/* ---------- Rendering: cart ---------- */
function createCartItem(item) {
  const product = getProductById(item.id);
  if (!product) return null;

  const li = createEl("li", "cart-item");
  li.dataset.id = product.id;
  li.appendChild(createImage(product.imageUrl, product.name));

  const info = createEl("div", "cart-item-info");
  info.appendChild(createEl("div", "cart-item-name", product.name));
  info.appendChild(createEl("div", "cart-item-price", formatPrice(product.price) + " each"));

  const controls = createEl("div", "cart-item-controls");

  const minus = createEl("button", "qty-btn", "–");
  minus.dataset.action = "decrease";
  minus.dataset.id = product.id;
  minus.setAttribute("aria-label", `Decrease quantity of ${product.name}`);

  const qty = createEl("span", "qty-value", String(item.qty));

  const plus = createEl("button", "qty-btn", "+");
  plus.dataset.action = "increase";
  plus.dataset.id = product.id;
  plus.setAttribute("aria-label", `Increase quantity of ${product.name}`);

  const lineTotal = createEl("span", "line-total", formatPrice(product.price * item.qty));

  const remove = createEl("button", "remove-btn", "Remove");
  remove.dataset.action = "remove";
  remove.dataset.id = product.id;

  controls.append(minus, qty, plus, lineTotal, remove);
  info.appendChild(controls);
  li.appendChild(info);
  return li;
}

function renderCart() {
  const rows = state.cart.map(createCartItem).filter(Boolean);
  els.cartItems.replaceChildren(...rows);
  els.cartEmpty.hidden = rows.length > 0;
  els.clearCart.disabled = rows.length === 0;
  els.cartTotal.textContent = formatPrice(getCartTotal());
  els.cartCount.textContent = getCartCount();
}

function updateCart() {
  saveCart();
  renderCart();
}

/* ---------- Cart panel open / close ---------- */
function openCart() {
  els.cartPanel.classList.add("open");
  els.cartPanel.setAttribute("aria-hidden", "false");
  els.overlay.hidden = false;
}

function closeCart() {
  els.cartPanel.classList.remove("open");
  els.cartPanel.setAttribute("aria-hidden", "true");
  els.overlay.hidden = true;
}

/* ---------- Event handlers ---------- */
function handleSearchInput(event) {
  state.searchTerm = event.target.value;
  renderProducts();
}

function handleCategoryClick(event) {
  const btn = event.target.closest("button[data-category]");
  if (!btn) return;
  state.category = btn.dataset.category;
  renderCategoryButtons();
  renderProducts();
}

function handleProductGridClick(event) {
  const btn = event.target.closest('button[data-action="add"]');
  if (!btn) return;
  addToCart(Number(btn.dataset.id));
}

function handleCartClick(event) {
  const btn = event.target.closest("button[data-action]");
  if (!btn) return;
  const id = Number(btn.dataset.id);
  switch (btn.dataset.action) {
    case "increase": changeQuantity(id, 1); break;
    case "decrease": changeQuantity(id, -1); break;
    case "remove": removeFromCart(id); break;
  }
}

function bindEvents() {
  els.searchInput.addEventListener("input", handleSearchInput);
  els.filters.addEventListener("click", handleCategoryClick);
  els.productGrid.addEventListener("click", handleProductGridClick);
  els.cartItems.addEventListener("click", handleCartClick);
  els.cartToggle.addEventListener("click", openCart);
  els.cartClose.addEventListener("click", closeCart);
  els.overlay.addEventListener("click", closeCart);
  els.clearCart.addEventListener("click", clearCart);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeCart();
  });
}

/* ---------- App start ---------- */
async function init() {
  renderCategoryButtons();
  bindEvents();
  state.cart = loadCart(); // restore saved cart
  renderCart();

  showStatus("Loading products...");
  try {
    state.products = await fetchProducts();
    // drop any saved cart entries whose product no longer exists
    state.cart = state.cart.filter((item) => getProductById(item.id));
    saveCart();
    showStatus("");
    renderProducts();
    renderCart();
  } catch (err) {
    console.error(err);
    showStatus(
      "Could not load products. If you opened index.html directly, run it through a local server (e.g. VS Code Live Server).",
      true
    );
  }
}

init();
