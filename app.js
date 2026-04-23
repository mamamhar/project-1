const ADMIN_EMAIL = "mohammedamhar20052005@gmail.com";
const ADMIN_PASSWORD = "1234";

const defaultProducts = [
  {
    id: 1,
    name: "Fresh Red Apples",
    category: "Fruits",
    unit: "1 kg",
    price: 3.99,
    image: "https://images.unsplash.com/photo-1567306226416-28f0efdc88ce?q=80&w=1200&auto=format&fit=crop"
  },
  {
    id: 2,
    name: "Organic Bananas",
    category: "Fruits",
    unit: "1 dozen",
    price: 2.49,
    image: "https://images.unsplash.com/photo-1574226516831-e1dff420e37f?q=80&w=1200&auto=format&fit=crop"
  },
  {
    id: 3,
    name: "Green Broccoli",
    category: "Vegetables",
    unit: "500 g",
    price: 2.99,
    image: "https://images.unsplash.com/photo-1459411621453-7b03977f4bfc?q=80&w=1200&auto=format&fit=crop"
  },
  {
    id: 4,
    name: "Carrot Pack",
    category: "Vegetables",
    unit: "500 g",
    price: 1.99,
    image: "https://images.unsplash.com/photo-1447175008436-054170c2e979?q=80&w=1200&auto=format&fit=crop"
  },
  {
    id: 5,
    name: "Orange Juice",
    category: "Beverages",
    unit: "1 L",
    price: 4.25,
    image: "https://images.unsplash.com/photo-1600271886742-f049cd5bba3f?q=80&w=1200&auto=format&fit=crop"
  },
  {
    id: 6,
    name: "Milk Bread",
    category: "Bakery",
    unit: "1 loaf",
    price: 2.20,
    image: "https://images.unsplash.com/photo-1509440159596-0249088772ff?q=80&w=1200&auto=format&fit=crop"
  },
  {
    id: 7,
    name: "Fresh Milk",
    category: "Dairy",
    unit: "1 L",
    price: 1.85,
    image: "https://images.unsplash.com/photo-1550583724-b2692b85b150?q=80&w=1200&auto=format&fit=crop"
  },
  {
    id: 8,
    name: "Dish Wash Liquid",
    category: "Household",
    unit: "750 ml",
    price: 3.40,
    image: "https://images.unsplash.com/photo-1583947581924-860bda6a26df?q=80&w=1200&auto=format&fit=crop"
  }
];

const defaultOffers = [
  {
    id: 101,
    title: "Weekend Fresh Sale",
    description: "Get up to 30% off on selected fruits and vegetables.",
    code: "SAVE30",
    theme: "gradient-red"
  },
  {
    id: 102,
    title: "Bakery Combo",
    description: "Buy 2 breads and get 1 extra item for free.",
    code: "BREAD3",
    theme: "gradient-blue"
  },
  {
    id: 103,
    title: "Dairy Essentials",
    description: "Flat discount on milk, butter, cheese, and yogurt packs.",
    code: "DAIRY20",
    theme: "gradient-green"
  }
];

let selectedCategory = "All";

function isAdminLoggedIn() {
  return localStorage.getItem("adminLoggedIn") === "true";
}

function requireAdminPage() {
  if (!document.getElementById("adminProductForm") && !document.getElementById("adminOfferForm")) return;
  if (!isAdminLoggedIn()) {
    alert("Admin login required");
    window.location.href = "login.html";
  }
}

function getProducts() {
  return JSON.parse(localStorage.getItem("adminProducts")) || defaultProducts;
}

function saveProducts(products) {
  localStorage.setItem("adminProducts", JSON.stringify(products));
}

function getOffers() {
  return JSON.parse(localStorage.getItem("adminOffers")) || defaultOffers;
}

function saveOffers(offers) {
  localStorage.setItem("adminOffers", JSON.stringify(offers));
}

function getCart() {
  return JSON.parse(localStorage.getItem("cart")) || [];
}

function saveCart(cart) {
  localStorage.setItem("cart", JSON.stringify(cart));
  updateCartCount();
}

function updateCartCount() {
  const cart = getCart();
  const qty = cart.reduce((sum, item) => sum + item.qty, 0);
  document.querySelectorAll("#cartCountNav").forEach(el => {
    el.textContent = qty;
  });
}

window.addToCart = function (id) {
  const products = getProducts();
  const product = products.find(p => p.id === id);
  if (!product) return;

  const cart = getCart();
  const existing = cart.find(item => item.id === id);

  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ ...product, qty: 1 });
  }

  saveCart(cart);
};

function renderProducts(targetId, list, limit = null) {
  const container = document.getElementById(targetId);
  if (!container) return;

  let renderList = [...list];
  if (limit) renderList = renderList.slice(0, limit);

  if (renderList.length === 0) {
    container.innerHTML = "<p>No products found.</p>";
    return;
  }

  container.innerHTML = renderList.map(product => `
    <div class="product-card reveal card-tilt ripple-target">
      <img src="${product.image}" alt="${product.name}">
      <h3>${product.name}</h3>
      <p><strong>Category:</strong> ${product.category}</p>
      <p>${product.unit}</p>
      <div class="product-bottom">
        <span>$${Number(product.price).toFixed(2)}</span>
        <button class="btn btn-small ripple-target" onclick="addToCart(${product.id})">Add</button>
      </div>
    </div>
  `).join("");

  initReveal();
  initCardTilt();
  initRipple();
}

function getFilteredProducts() {
  const searchInput = document.getElementById("searchInput");
  const search = searchInput ? searchInput.value.toLowerCase().trim() : "";
  const products = getProducts();

  return products.filter(product => {
    const matchCategory = selectedCategory === "All" || product.category === selectedCategory;
    const matchSearch =
      product.name.toLowerCase().includes(search) ||
      product.category.toLowerCase().includes(search) ||
      product.unit.toLowerCase().includes(search);

    return matchCategory && matchSearch;
  });
}

function updateProductDisplay() {
  renderProducts("productList", getFilteredProducts());
}

window.filterByCategory = function(category, button) {
  selectedCategory = category;
  updateProductDisplay();

  document.querySelectorAll(".filter-btn").forEach(btn => {
    btn.classList.remove("active-filter");
  });

  if (button) {
    button.classList.add("active-filter");
  }
};

function renderOffers() {
  const offerList = document.getElementById("offerList");
  if (!offerList) return;

  const offers = getOffers();

  if (offers.length === 0) {
    offerList.innerHTML = "<p>No offers available.</p>";
    return;
  }

  offerList.innerHTML = offers.map(offer => `
    <div class="offer-card-advanced reveal ripple-target ${offer.theme}">
      <h3>${offer.title}</h3>
      <p>${offer.description}</p>
      <div class="offer-bottom">
        <span>${offer.code}</span>
        <a href="products.html" class="btn btn-light">Shop Now</a>
      </div>
    </div>
  `).join("");

  initReveal();
  initRipple();
}

window.addOffer = function() {
  if (!isAdminLoggedIn()) {
    alert("Admin only");
    return;
  }

  const title = document.getElementById("offerTitle")?.value.trim();
  const description = document.getElementById("offerDescription")?.value.trim();
  const code = document.getElementById("offerCode")?.value.trim();
  const theme = document.getElementById("offerTheme")?.value;

  if (!title || !description || !code || !theme) {
    alert("Fill all offer fields");
    return;
  }

  const offers = getOffers();
  offers.push({
    id: Date.now(),
    title,
    description,
    code,
    theme
  });
  saveOffers(offers);

  document.getElementById("offerTitle").value = "";
  document.getElementById("offerDescription").value = "";
  document.getElementById("offerCode").value = "";
  document.getElementById("offerTheme").value = "";

  renderAdminOffers();
  renderOffers();
};

function renderAdminOffers() {
  const list = document.getElementById("adminOfferList");
  if (!list) return;

  const offers = getOffers();

  list.innerHTML = offers.map((offer, i) => `
    <div class="admin-product-item reveal">
      <h3>${offer.title}</h3>
      <p>${offer.description}</p>
      <p><strong>Code:</strong> ${offer.code}</p>
      <p><strong>Theme:</strong> ${offer.theme}</p>
      <button class="btn btn-secondary" onclick="deleteOffer(${i})">Delete</button>
    </div>
  `).join("");

  initReveal();
}

window.deleteOffer = function(index) {
  if (!isAdminLoggedIn()) {
    alert("Admin only");
    return;
  }

  const offers = getOffers();
  offers.splice(index, 1);
  saveOffers(offers);
  renderAdminOffers();
  renderOffers();
};

function renderCart() {
  const cartItems = document.getElementById("cartItems");
  const cartTotal = document.getElementById("cartTotal");
  if (!cartItems || !cartTotal) return;

  const cart = getCart();

  if (cart.length === 0) {
    cartItems.innerHTML = "<div class='glass-panel'><h3>Your cart is empty</h3></div>";
    cartTotal.textContent = "Total: $0.00";
    return;
  }

  let total = 0;

  cartItems.innerHTML = cart.map((item, index) => {
    total += Number(item.price) * item.qty;
    return `
      <div class="cart-item glass-panel reveal">
        <img src="${item.image}" alt="${item.name}">
        <div>
          <h3>${item.name}</h3>
          <p>${item.unit}</p>
          <p>Qty: ${item.qty}</p>
          <p>Price: $${Number(item.price).toFixed(2)}</p>
        </div>
        <div>
          <button class="btn btn-small" onclick="changeQty(${index},1)">+</button>
          <button class="btn btn-secondary" onclick="changeQty(${index},-1)">-</button>
          <button class="btn btn-small" onclick="removeCartItem(${index})">Remove</button>
        </div>
      </div>
    `;
  }).join("");

  cartTotal.textContent = "Total: $" + total.toFixed(2);
  initReveal();
}

window.changeQty = function(index, delta) {
  const cart = getCart();
  if (!cart[index]) return;
  cart[index].qty += delta;
  if (cart[index].qty <= 0) cart.splice(index, 1);
  saveCart(cart);
  renderCart();
};

window.removeCartItem = function(index) {
  const cart = getCart();
  cart.splice(index, 1);
  saveCart(cart);
  renderCart();
};

window.addProduct = function() {
  if (!isAdminLoggedIn()) {
    alert("Admin only");
    return;
  }

  const name = document.getElementById("adminName")?.value.trim();
  const unit = document.getElementById("adminUnit")?.value.trim();
  const price = document.getElementById("adminPrice")?.value.trim();
  const category = document.getElementById("adminCategory")?.value;
  const image = document.getElementById("adminImage")?.value.trim();

  if (!name || !unit || !price || !category || !image) {
    alert("Fill all product fields");
    return;
  }

  const products = getProducts();
  const newProduct = {
    id: Date.now(),
    name,
    unit,
    price: Number(price),
    category,
    image
  };

  products.push(newProduct);
  saveProducts(products);

  document.getElementById("adminName").value = "";
  document.getElementById("adminUnit").value = "";
  document.getElementById("adminPrice").value = "";
  document.getElementById("adminCategory").value = "";
  document.getElementById("adminImage").value = "";

  renderAdminProducts();
  renderProducts("productList", getProducts());
  renderProducts("homeProductList", getProducts(), 4);
};

function renderAdminProducts() {
  const list = document.getElementById("adminProductList");
  if (!list) return;

  const products = getProducts();

  list.innerHTML = products.map((p, i) => `
    <div class="admin-product-item reveal">
      <h3>${p.name}</h3>
      <p><strong>Category:</strong> ${p.category}</p>
      <p>${p.unit}</p>
      <p>$${Number(p.price).toFixed(2)}</p>
      <img src="${p.image}" alt="${p.name}" width="120" style="border-radius:16px; margin-top:10px;">
      <br><br>
      <button class="btn btn-secondary" onclick="deleteProduct(${i})">Delete</button>
    </div>
  `).join("");

  initReveal();
}

window.deleteProduct = function(index) {
  if (!isAdminLoggedIn()) {
    alert("Admin only");
    return;
  }

  const products = getProducts();
  products.splice(index, 1);
  saveProducts(products);
  renderAdminProducts();
  renderProducts("productList", getProducts());
  renderProducts("homeProductList", getProducts(), 4);
};

function initMenu() {
  const toggle = document.getElementById("menuToggle");
  const nav = document.getElementById("mainNav");
  if (!toggle || !nav) return;

  toggle.addEventListener("click", () => {
    nav.classList.toggle("show");
  });
}

function initReveal() {
  const revealEls = document.querySelectorAll(".reveal");
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) entry.target.classList.add("visible");
    });
  }, { threshold: 0.1 });

  revealEls.forEach(el => observer.observe(el));
}

function initRipple() {
  document.querySelectorAll(".ripple-target").forEach(el => {
    el.addEventListener("click", function (e) {
      const ripple = document.createElement("span");
      ripple.className = "ripple";

      const rect = this.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height);
      ripple.style.width = ripple.style.height = `${size}px`;
      ripple.style.left = `${e.clientX - rect.left - size / 2}px`;
      ripple.style.top = `${e.clientY - rect.top - size / 2}px`;

      this.appendChild(ripple);
      setTimeout(() => ripple.remove(), 700);
    });
  });
}

function initCardTilt() {
  document.querySelectorAll(".card-tilt").forEach(card => {
    card.addEventListener("mousemove", e => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const cx = rect.width / 2;
      const cy = rect.height / 2;
      const rotateX = -((y - cy) / 18);
      const rotateY = (x - cx) / 18;
      card.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-6px)`;
    });

    card.addEventListener("mouseleave", () => {
      card.style.transform = "rotateX(0deg) rotateY(0deg) translateY(0px)";
    });
  });
}

function initLoginForm() {
  const loginForm = document.getElementById("loginForm");
  if (!loginForm) return;

  loginForm.addEventListener("submit", function(e) {
    e.preventDefault();

    const email = document.getElementById("loginEmail").value.trim();
    const password = document.getElementById("loginPassword").value.trim();

    if (email === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
      localStorage.setItem("adminLoggedIn", "true");
      alert("Admin login successful");
      window.location.href = "admin.html";
      return;
    }

    alert("Invalid admin credentials");
  });
}

function initAdminLogout() {
  const logoutBtn = document.getElementById("adminLogoutBtn");
  if (!logoutBtn) return;

  logoutBtn.addEventListener("click", function() {
    localStorage.removeItem("adminLoggedIn");
    alert("Admin logged out");
    window.location.href = "login.html";
  });
}

document.addEventListener("DOMContentLoaded", () => {
  requireAdminPage();

  initMenu();
  initLoginForm();
  initAdminLogout();
  updateCartCount();

  renderProducts("homeProductList", getProducts(), 4);
  renderProducts("productList", getProducts());
  renderOffers();
  renderCart();
  renderAdminProducts();
  renderAdminOffers();

  document.getElementById("searchInput")?.addEventListener("input", updateProductDisplay);
  document.getElementById("clearCartBtn")?.addEventListener("click", () => {
    localStorage.removeItem("cart");
    updateCartCount();
    renderCart();
  });

  initReveal();
  initRipple();
  initCardTilt();
});