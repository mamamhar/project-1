let selectedCategory = "All";

/* =========================
   PRODUCTS
========================= */
function getProducts() {
  const defaultProducts = [
    {
      name: "Fresh Red Apples",
      unit: "1 kg",
      price: 3.99,
      category: "Fruits",
      image: "https://images.unsplash.com/photo-1567306226416-28f0efdc88ce?q=80&w=1200&auto=format&fit=crop"
    },
    {
      name: "Organic Bananas",
      unit: "1 dozen",
      price: 2.49,
      category: "Fruits",
      image: "https://images.unsplash.com/photo-1574226516831-e1dff420e37f?q=80&w=1200&auto=format&fit=crop"
    },
    {
      name: "Green Broccoli",
      unit: "500 g",
      price: 2.99,
      category: "Vegetables",
      image: "https://images.unsplash.com/photo-1459411621453-7b03977f4bfc?q=80&w=1200&auto=format&fit=crop"
    },
    {
      name: "Orange Juice",
      unit: "1 L",
      price: 4.25,
      category: "Beverages",
      image: "https://images.unsplash.com/photo-1600271886742-f049cd5bba3f?q=80&w=1200&auto=format&fit=crop"
    }
  ];

  const adminProducts = JSON.parse(localStorage.getItem("adminProducts")) || [];
  return [...defaultProducts, ...adminProducts];
}

/* =========================
   ADMIN PRODUCTS
========================= */
function getAdminProductsOnly() {
  return JSON.parse(localStorage.getItem("adminProducts")) || [];
}

function saveAdminProductsOnly(products) {
  localStorage.setItem("adminProducts", JSON.stringify(products));
}

function renderAdminProducts() {
  const adminList = document.getElementById("adminProductList");
  if (!adminList) return;

  const products = getAdminProductsOnly();

  if (products.length === 0) {
    adminList.innerHTML = "<p>No products added yet.</p>";
    return;
  }

  adminList.innerHTML = products.map((p, i) => `
    <div class="admin-product-item">
      <h3>${p.name}</h3>
      <p><strong>Category:</strong> ${p.category}</p>
      <p>${p.unit}</p>
      <p>$${p.price}</p>
      <img src="${p.image}" width="120">
      <br><br>
      <button type="button" class="btn btn-dark" onclick="deleteAdminProduct(${i})">Delete</button>
    </div>
  `).join("");
}

function deleteAdminProduct(index) {
  const products = getAdminProductsOnly();
  products.splice(index, 1);
  saveAdminProductsOnly(products);
  renderAdminProducts();
}

function initAdminForm() {
  const form = document.getElementById("adminProductForm");
  if (!form) return;

  form.addEventListener("submit", function (e) {
    e.preventDefault();

    const name = document.getElementById("adminName").value.trim();
    const unit = document.getElementById("adminUnit").value.trim();
    const price = document.getElementById("adminPrice").value.trim();
    const category = document.getElementById("adminCategory").value;
    const image = document.getElementById("adminImage").value.trim();

    if (!name || !unit || !price || !category || !image) {
      alert("Fill all fields");
      return;
    }

    const products = getAdminProductsOnly();

    products.push({
      name,
      unit,
      price,
      category,
      image
    });

    saveAdminProductsOnly(products);
    form.reset();
    renderAdminProducts();

    alert("Product added successfully");
  });
}

/* =========================
   PRODUCT RENDER
========================= */
function renderProducts(targetId, products, limit = null) {
  const container = document.getElementById(targetId);
  if (!container) return;

  let list = products;
  if (limit) list = list.slice(0, limit);

  if (list.length === 0) {
    container.innerHTML = "<p>No products found.</p>";
    return;
  }

  const allProducts = getProducts();

  container.innerHTML = list.map((product) => {
    const actualIndex = allProducts.findIndex(
      p => p.name === product.name && p.unit === product.unit
    );

    return `
      <div class="product-card">
        <img src="${product.image}" alt="${product.name}">
        <h3>${product.name}</h3>
        <p><strong>Category:</strong> ${product.category}</p>
        <p>${product.unit}</p>
        <div class="product-bottom">
          <span>$${product.price}</span>
          <button class="btn btn-small" onclick="addToCart(${actualIndex})">Add</button>
        </div>
      </div>
    `;
  }).join("");
}

function getFilteredProducts() {
  const allProducts = getProducts();
  const searchInput = document.getElementById("searchInput");
  const searchValue = searchInput ? searchInput.value.toLowerCase() : "";

  return allProducts.filter(product => {
    const matchesCategory =
      selectedCategory === "All" || product.category === selectedCategory;

    const matchesSearch =
      product.name.toLowerCase().includes(searchValue) ||
      product.unit.toLowerCase().includes(searchValue) ||
      product.category.toLowerCase().includes(searchValue);

    return matchesCategory && matchesSearch;
  });
}

function updateProductDisplay() {
  const filteredProducts = getFilteredProducts();
  renderProducts("productList", filteredProducts);
}

function filterByCategory(category, buttonElement) {
  selectedCategory = category;
  updateProductDisplay();

  const allButtons = document.querySelectorAll(".filter-btn");
  allButtons.forEach(btn => btn.classList.remove("active-filter"));

  if (buttonElement) {
    buttonElement.classList.add("active-filter");
  }
}

/* =========================
   CART
========================= */
function getCart() {
  return JSON.parse(localStorage.getItem("cart")) || [];
}

function saveCart(cart) {
  localStorage.setItem("cart", JSON.stringify(cart));
  updateCartCount();
}

function updateCartCount() {
  const countEls = document.querySelectorAll("#cartCountNav");
  const cart = getCart();
  const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);

  countEls.forEach(el => {
    el.textContent = totalQty;
  });
}

function addToCart(index) {
  const products = getProducts();
  const product = products[index];
  if (!product) return;

  const cart = getCart();
  const existing = cart.find(item => item.name === product.name);

  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ ...product, qty: 1 });
  }

  saveCart(cart);
  alert(product.name + " added to cart");
}

function renderCart() {
  const cartItems = document.getElementById("cartItems");
  const cartTotal = document.getElementById("cartTotal");
  if (!cartItems || !cartTotal) return;

  const cart = getCart();

  if (cart.length === 0) {
    cartItems.innerHTML = "<p>Your cart is empty</p>";
    cartTotal.textContent = "Total: $0.00";
    return;
  }

  let total = 0;

  cartItems.innerHTML = cart.map((item, index) => {
    total += Number(item.price) * item.qty;

    return `
      <div class="cart-item">
        <img src="${item.image}">
        <div>
          <h3>${item.name}</h3>
          <p>${item.unit}</p>
          <p>Qty: ${item.qty}</p>
        </div>
        <div>
          <button onclick="changeQty(${index},1)">+</button>
          <button onclick="changeQty(${index},-1)">-</button>
        </div>
      </div>
    `;
  }).join("");

  cartTotal.textContent = "Total: $" + total.toFixed(2);
}

function changeQty(index, delta) {
  const cart = getCart();
  if (!cart[index]) return;

  cart[index].qty += delta;

  if (cart[index].qty <= 0) {
    cart.splice(index, 1);
  }

  saveCart(cart);
  renderCart();
}

/* =========================
   CHECKOUT + ORDERS
========================= */
function getOrders() {
  return JSON.parse(localStorage.getItem("orders")) || [];
}

function saveOrders(orders) {
  localStorage.setItem("orders", JSON.stringify(orders));
}

function renderCheckout() {
  const summary = document.getElementById("checkoutSummary");
  if (!summary) return;

  const cart = getCart();

  let total = 0;

  summary.innerHTML = cart.map(item => {
    const itemTotal = Number(item.price) * item.qty;
    total += itemTotal;

    return `
      <div class="checkout-item">
        <h4>${item.name}</h4>
        <p>${item.qty} x $${item.price}</p>
      </div>
    `;
  }).join("") + `<h3>Total: $${total.toFixed(2)}</h3>`;
}

function initCheckoutForm() {
  const checkoutForm = document.getElementById("checkoutForm");
  if (!checkoutForm) return;

  checkoutForm.addEventListener("submit", function (e) {
    e.preventDefault();

    const cart = getCart();

    const order = {
      id: Date.now(),
      customerName: document.getElementById("customerName").value,
      customerAddress: document.getElementById("customerAddress").value,
      customerPhone: document.getElementById("customerPhone").value,
      customerEmail: document.getElementById("customerEmail").value,
      items: cart,
      total: cart.reduce((sum, item) => sum + Number(item.price) * item.qty, 0),
      status: "Pending"
    };

    const orders = getOrders();
    orders.push(order);
    saveOrders(orders);

    localStorage.removeItem("cart");
    updateCartCount();

    alert("Order placed successfully");
    window.location.href = "index.html";
  });
}

function renderAdminOrders() {
  const ordersBox = document.getElementById("adminOrdersList");
  if (!ordersBox) return;

  const orders = getOrders();

  if (orders.length === 0) {
    ordersBox.innerHTML = "<p>No orders yet.</p>";
    return;
  }

  ordersBox.innerHTML = orders.map(order => `
    <div class="admin-product-item">
      <h3>Order #${order.id}</h3>
      <p>${order.customerName}</p>
      <p>${order.customerPhone}</p>
      <p>$${order.total.toFixed(2)}</p>
      <p>${order.status}</p>
    </div>
  `).join("");
}

/* =========================
   INIT
========================= */
document.addEventListener("DOMContentLoaded", function () {
  const allProducts = getProducts();

  renderProducts("homeProductList", allProducts, 4);
  renderProducts("productList", allProducts);

  const searchInput = document.getElementById("searchInput");
  if (searchInput) {
    searchInput.addEventListener("input", function () {
      updateProductDisplay();
    });
  }

  updateCartCount();
  renderCart();
  renderCheckout();
  initCheckoutForm();

  initAdminForm();
  renderAdminProducts();
  renderAdminOrders();
});