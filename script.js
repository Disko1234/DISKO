const PRODUCTS = [
  {
    id: "disko-01",
    name: "I LOVE ME",
    price: 249,
    img: "assets/2.webp",
    tag: "ICON",
    desc: "The house script hood. Clean front, raw inside seams, 480 gsm brushed fleece.",
  },
  {
    id: "phantom",
    name: "PHANTOM",
    price: 249,
    img: "assets/3.webp",
    tag: "LIMITED",
    desc: "Glitch-ghost back print on pure black. Run of 150 — when it's gone, it's gone.",
  },
  {
    id: "noreasons",
    name: "NO REASONS",
    price: 249,
    img: "assets/4.webp",
    tag: "NEW",
    desc: "Scatter-type print with violet fog. The letters fall apart as the print fades.",
  },
  {
    id: "mist",
    name: "MIST",
    price: 249,
    img: "assets/5.webp",
    tag: "NEW",
    desc: "Smoke-wash violet print. Softest hand-feel in the drop, same heavy cut.",
  },
];

const SIZES = ["S", "M", "L", "XL"];

const cart = new Map();
const grid = document.getElementById("productGrid");
const cartEl = document.getElementById("cart");
const backdrop = document.getElementById("backdrop");
const itemsEl = document.getElementById("cartItems");
const countEl = document.getElementById("cartCount");
const totalEl = document.getElementById("cartTotal");
const toast = document.getElementById("toast");

function productCard(p) {
  const card = document.createElement("article");
  card.className = "product";
  card.innerHTML = `
    <div class="product__img">
      <img src="${p.img}" alt="${p.name} hoodie" loading="lazy">
      <span class="product__tag">${p.tag}</span>
    </div>
    <div class="product__body">
      <div class="product__top">
        <h3 class="product__name">${p.name}</h3>
        <span class="product__price">${p.price} DH</span>
      </div>
      <p class="product__desc">${p.desc}</p>
      <div class="sizes" role="group" aria-label="Size">
        ${SIZES.map((s, i) => `<button class="size${i === 1 ? " is-active" : ""}" data-size="${s}">${s}</button>`).join("")}
      </div>
      <button class="product__add" data-add="${p.id}">ADD TO BAG</button>
    </div>`;
  return card;
}

function renderGrid() {
  PRODUCTS.forEach((p) => grid.appendChild(productCard(p)));
}

function addToCart(id, size) {
  const p = PRODUCTS.find((x) => x.id === id);
  if (!p) return;
  const key = `${id}__${size}`;
  const entry = cart.get(key) || { ...p, size, qty: 0 };
  entry.qty += 1;
  cart.set(key, entry);
  renderCart();
  showToast(`${p.name} — SIZE ${size} ADDED`);
}

function renderCart() {
  const entries = [...cart.values()];
  if (entries.length === 0) {
    itemsEl.innerHTML = '<p class="cart__empty">Your bag is empty.</p>';
  } else {
    itemsEl.innerHTML = entries
      .map(
        (e) => `
      <div class="cart__item" data-key="${e.id}__${e.size}">
        <img src="${e.img}" alt="">
        <div>
          <div class="cart__item-name">${e.name}</div>
          <div class="cart__item-meta">SIZE ${e.size} · 480 GSM</div>
          <div class="cart__qty">
            <button data-dec="−" aria-label="Decrease">−</button>
            <span>${e.qty}</span>
            <button data-inc="+" aria-label="Increase">+</button>
          </div>
        </div>
        <div class="cart__item-price">${e.price * e.qty} DH</div>
      </div>`
      )
      .join("");
  }
  const count = entries.reduce((n, e) => n + e.qty, 0);
  const total = entries.reduce((n, e) => n + e.price * e.qty, 0);
  countEl.textContent = count;
  totalEl.textContent = `${total} DH`;
}

let toastTimer;
function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add("is-visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 2200);
}

/* Grid: size select + add */
grid.addEventListener("click", (e) => {
  const sizeBtn = e.target.closest(".size");
  if (sizeBtn) {
    sizeBtn.parentElement.querySelectorAll(".size").forEach((b) => b.classList.remove("is-active"));
    sizeBtn.classList.add("is-active");
    return;
  }
  const addBtn = e.target.closest("[data-add]");
  if (addBtn && addBtn.classList.contains("product__add")) {
    const card = addBtn.closest(".product");
    const size = card.querySelector(".size.is-active").dataset.size;
    addToCart(addBtn.dataset.add, size);
  }
});

/* Drops quick-add */
document.querySelectorAll("[data-add]:not(.product__add)").forEach((btn) => {
  btn.addEventListener("click", () => {
    const key = btn.dataset.add;
    addToCart(key, "M");
  });
});

/* Cart panel */
function openCart() {
  cartEl.classList.add("is-open");
  backdrop.classList.add("is-open");
  document.body.style.overflow = "hidden";
}
function closeCart() {
  cartEl.classList.remove("is-open");
  backdrop.classList.remove("is-open");
  document.body.style.overflow = "";
}
document.getElementById("cartOpen").addEventListener("click", openCart);
document.getElementById("cartClose").addEventListener("click", closeCart);
backdrop.addEventListener("click", closeCart);
document.addEventListener("keydown", (e) => e.key === "Escape" && closeCart());

itemsEl.addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-inc], button[data-dec]");
  if (!btn) return;
  const key = btn.closest(".cart__item").dataset.key;
  const entry = cart.get(key);
  if (!entry) return;
  entry.qty += btn.dataset.inc ? 1 : -1;
  if (entry.qty <= 0) cart.delete(key);
  renderCart();
});

/* ---------- Checkout ---------- */
const OWNER_WHATSAPP = "212698528618";
const OWNER_EMAIL = "disko124ft@gmail.com";

const checkoutModal = document.getElementById("checkoutModal");
const coForm = document.getElementById("coForm");
const coDone = document.getElementById("coDone");
const coSummary = document.getElementById("coSummary");
const coName = document.getElementById("coName");
const coPhone = document.getElementById("coPhone");
const coCity = document.getElementById("coCity");
const coAddress = document.getElementById("coAddress");
const coNotes = document.getElementById("coNotes");

const cartTotal = () => [...cart.values()].reduce((n, e) => n + e.price * e.qty, 0);

function openCheckout() {
  const rows = [...cart.values()]
    .map(
      (e) =>
        `<div style="display:flex;justify-content:space-between;gap:10px"><span>${e.name} · S${e.size} ×${e.qty}</span><strong>${e.price * e.qty} DH</strong></div>`
    )
    .join("");
  coSummary.innerHTML =
    rows + `<div class="co-total"><span>TOTAL</span><span>${cartTotal()} DH</span></div>`;
  [coForm, coDone].forEach((v) => v.classList.add("is-hidden"));
  coForm.classList.remove("is-hidden");
  checkoutModal.classList.add("is-open");
  checkoutModal.setAttribute("aria-hidden", "false");
}
function closeCheckout() {
  checkoutModal.classList.remove("is-open");
  checkoutModal.setAttribute("aria-hidden", "true");
}

document.getElementById("checkout").addEventListener("click", () => {
  if (cart.size === 0) {
    showToast("YOUR BAG IS EMPTY");
    return;
  }
  openCheckout();
});
document.getElementById("checkoutClose").addEventListener("click", closeCheckout);
checkoutModal.addEventListener("click", (e) => {
  if (e.target === checkoutModal) closeCheckout();
});

coForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const id = "D-" + Math.floor(1000 + Math.random() * 9000);
  const pay = coForm.querySelector('input[name="coPay"]:checked').value;
  const items = [...cart.values()]
    .map((e) => `• ${e.name} — SIZE ${e.size} × ${e.qty} = ${e.price * e.qty} DH`)
    .join("\n");
  const msg =
    `NOUVELLE COMMANDE ${id}\n` +
    `DISKO — Heavy Hoodies\n\n` +
    `ARTICLES:\n${items}\n` +
    `TOTAL: ${cartTotal()} DH\n\n` +
    `CLIENT:\n` +
    `Nom: ${coName.value.trim()}\n` +
    `Téléphone: ${coPhone.value.trim()}\n` +
    `Ville: ${coCity.value.trim()}\n` +
    `Adresse: ${coAddress.value.trim()}\n` +
    `Mode: ${pay}` +
    (coNotes.value.trim() ? `\nNotes: ${coNotes.value.trim()}` : "");
  document.getElementById("coOrderId").textContent = "ORDER " + id;
  document.getElementById("waLink").href = `https://wa.me/${OWNER_WHATSAPP}?text=${encodeURIComponent(msg)}`;
  document.getElementById("mailLink").href = `mailto:${OWNER_EMAIL}?subject=${encodeURIComponent("DISKO — Commande " + id)}&body=${encodeURIComponent(msg)}`;
  [coForm, coDone].forEach((v) => v.classList.add("is-hidden"));
  coDone.classList.remove("is-hidden");
  cart.clear();
  coForm.reset();
  renderCart();
});

document.getElementById("coDoneClose").addEventListener("click", () => {
  closeCheckout();
  closeCart();
});

/* Newsletter */
document.getElementById("newsForm").addEventListener("submit", (e) => {
  e.preventDefault();
  document.getElementById("newsNote").textContent = "YOU'RE ON THE LIST. WATCH YOUR INBOX.";
  e.target.reset();
});

/* Mobile menu */
const burger = document.getElementById("burger");
const links = document.querySelector(".nav__links");
burger.addEventListener("click", () => links.classList.toggle("is-open"));
links.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => links.classList.remove("is-open")));

/* ---------- Account ---------- */
const accountBtn = document.getElementById("accountOpen");
const accountLabel = document.getElementById("accountLabel");
const accountModal = document.getElementById("accountModal");
const viewSignup = document.getElementById("view-signup");
const viewSignin = document.getElementById("view-signin");
const viewProfile = document.getElementById("view-profile");
const profileName = document.getElementById("profileName");
const profileEmail = document.getElementById("profileEmail");

const USERS_KEY = "disko_users";
const CURRENT_KEY = "disko_current";
const loadUsers = () => JSON.parse(localStorage.getItem(USERS_KEY) || "[]");
const saveUsers = (u) => localStorage.setItem(USERS_KEY, JSON.stringify(u));

function currentUser() {
  return JSON.parse(localStorage.getItem(CURRENT_KEY) || "null");
}

function refreshAccountBtn() {
  const u = currentUser();
  if (u) {
    accountLabel.textContent = u.name.toUpperCase();
    accountBtn.classList.add("is-signed");
  } else {
    accountLabel.textContent = "SIGN IN";
    accountBtn.classList.remove("is-signed");
  }
}

function showView(view) {
  [viewSignup, viewSignin, viewProfile].forEach((v) => v.classList.add("is-hidden"));
  view.classList.remove("is-hidden");
}

function openAccount() {
  showView(currentUser() ? viewProfile : viewSignin);
  const u = currentUser();
  if (u) {
    profileName.textContent = u.name.toUpperCase();
    profileEmail.textContent = u.email;
  }
  accountModal.classList.add("is-open");
  accountModal.setAttribute("aria-hidden", "false");
}
function closeAccount() {
  accountModal.classList.remove("is-open");
  accountModal.setAttribute("aria-hidden", "true");
}

accountBtn.addEventListener("click", openAccount);
document.getElementById("accountClose").addEventListener("click", closeAccount);
accountModal.addEventListener("click", (e) => {
  if (e.target === accountModal) closeAccount();
});

/* Switch signup / signin */
accountModal.querySelectorAll("[data-switch]").forEach((a) => {
  a.addEventListener("click", (e) => {
    e.preventDefault();
    showView(a.dataset.switch === "signup" ? viewSignup : viewSignin);
  });
});

/* Sign up */
viewSignup.addEventListener("submit", (e) => {
  e.preventDefault();
  const name = document.getElementById("suName").value.trim() || "Member";
  const email = document.getElementById("suEmail").value.trim().toLowerCase();
  const pass = document.getElementById("suPass").value;
  const users = loadUsers();
  if (users.some((u) => u.email === email)) {
    showToast("ACCOUNT EXISTS — SIGN IN INSTEAD");
    return;
  }
  users.push({ name, email, pass });
  saveUsers(users);
  localStorage.setItem(CURRENT_KEY, JSON.stringify({ name, email }));
  e.target.reset();
  refreshAccountBtn();
  openAccount();
  showToast("WELCOME TO THE HOUSE, " + name.toUpperCase());
});

/* Sign in */
viewSignin.addEventListener("submit", (e) => {
  e.preventDefault();
  const email = document.getElementById("siEmail").value.trim().toLowerCase();
  const pass = document.getElementById("siPass").value;
  const user = loadUsers().find((u) => u.email === email && u.pass === pass);
  if (!user) {
    showToast("EMAIL OR PASSWORD INCORRECT");
    return;
  }
  localStorage.setItem(CURRENT_KEY, JSON.stringify({ name: user.name, email: user.email }));
  e.target.reset();
  refreshAccountBtn();
  openAccount();
  showToast("WELCOME BACK, " + user.name.toUpperCase());
});

/* Log out */
document.getElementById("logout").addEventListener("click", () => {
  localStorage.removeItem(CURRENT_KEY);
  refreshAccountBtn();
  closeAccount();
  showToast("SEE YOU SOON");
});

refreshAccountBtn();

renderGrid();
renderCart();
