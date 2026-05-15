const STORAGE_KEY = "foodieHubState";
const ORDER_STATUSES = ["Placed", "Preparing", "Out for Delivery", "Delivered"];

const defaultFoods = [
  {
    id: 1,
    name: "Margherita Pizza",
    category: "Pizza",
    price: 249,
    image: "https://images.unsplash.com/photo-1604068549290-dea0e4a305ca?auto=format&fit=crop&w=900&q=80"
  },
  {
    id: 2,
    name: "Hyderabadi Biryani",
    category: "Indian",
    price: 299,
    image: "https://images.unsplash.com/photo-1563379091339-03246963d96c?auto=format&fit=crop&w=900&q=80"
  },
  {
    id: 3,
    name: "Veg Burger",
    category: "Fast Food",
    price: 169,
    image: "https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=900&q=80"
  },
  {
    id: 4,
    name: "Paneer Tikka Bowl",
    category: "Indian",
    price: 219,
    image: "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=900&q=80"
  },
  {
    id: 5,
    name: "Chocolate Waffle",
    category: "Dessert",
    price: 149,
    image: "https://images.unsplash.com/photo-1562376552-0d160a2f238d?auto=format&fit=crop&w=900&q=80"
  },
  {
    id: 6,
    name: "Masala Dosa",
    category: "South Indian",
    price: 139,
    image: "https://images.unsplash.com/photo-1694849789325-914b71ab4075?auto=format&fit=crop&w=900&q=80"
  }
];

const state = loadState();
const elements = {
  authButton: document.querySelector("#authButton"),
  authDialog: document.querySelector("#authDialog"),
  authForm: document.querySelector("#authForm"),
  cartButton: document.querySelector("#cartButton"),
  cartCount: document.querySelector("#cartCount"),
  cartDrawer: document.querySelector("#cartDrawer"),
  cartItems: document.querySelector("#cartItems"),
  cartTotal: document.querySelector("#cartTotal"),
  categoryFilter: document.querySelector("#categoryFilter"),
  checkoutButton: document.querySelector("#checkoutButton"),
  checkoutDialog: document.querySelector("#checkoutDialog"),
  checkoutForm: document.querySelector("#checkoutForm"),
  closeCart: document.querySelector("#closeCart"),
  demoOrderButton: document.querySelector("#demoOrderButton"),
  foodForm: document.querySelector("#foodForm"),
  foodGrid: document.querySelector("#foodGrid"),
  adminFoodList: document.querySelector("#adminFoodList"),
  adminOrdersList: document.querySelector("#adminOrdersList"),
  ordersList: document.querySelector("#ordersList"),
  resetFoodForm: document.querySelector("#resetFoodForm"),
  searchInput: document.querySelector("#searchInput"),
  toast: document.querySelector("#toast"),
  navToggle: document.querySelector(".nav-toggle"),
  navLinks: document.querySelector(".nav-links")
};

function loadState() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    return JSON.parse(saved);
  }

  return {
    foods: defaultFoods,
    cart: [],
    orders: [],
    user: null
  };
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function formatMoney(amount) {
  return `₹${Number(amount).toLocaleString("en-IN")}`;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function showToast(message) {
  elements.toast.textContent = message;
  elements.toast.classList.add("show");
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => {
    elements.toast.classList.remove("show");
  }, 2200);
}

function getCartTotal() {
  return state.cart.reduce((total, item) => {
    const food = state.foods.find((entry) => entry.id === item.foodId);
    return total + (food ? food.price * item.quantity : 0);
  }, 0);
}

function renderAuth() {
  elements.authButton.textContent = state.user ? `Hi, ${state.user.name}` : "Login";
}

function renderCategories() {
  const current = elements.categoryFilter.value || "All";
  const categories = ["All", ...new Set(state.foods.map((food) => food.category))];
  elements.categoryFilter.innerHTML = categories
    .map((category) => {
      const label = category === "All" ? "All categories" : category;
      return `<option value="${escapeHtml(category)}">${escapeHtml(label)}</option>`;
    })
    .join("");
  elements.categoryFilter.value = categories.includes(current) ? current : "All";
}

function renderFoods() {
  const query = elements.searchInput.value.trim().toLowerCase();
  const category = elements.categoryFilter.value;
  const foods = state.foods.filter((food) => {
    const matchesQuery = food.name.toLowerCase().includes(query) || food.category.toLowerCase().includes(query);
    const matchesCategory = category === "All" || food.category === category;
    return matchesQuery && matchesCategory;
  });

  if (!foods.length) {
    elements.foodGrid.innerHTML = `<div class="empty">No food items match your search.</div>`;
    return;
  }

  elements.foodGrid.innerHTML = foods
    .map((food) => `
      <article class="food-card">
        <img src="${escapeHtml(food.image)}" alt="${escapeHtml(food.name)}" loading="lazy">
        <div class="food-body">
          <div class="food-meta">
            <span class="pill">${escapeHtml(food.category)}</span>
            <span class="price">${formatMoney(food.price)}</span>
          </div>
          <h3>${escapeHtml(food.name)}</h3>
          <button class="primary full" type="button" data-add-cart="${food.id}">Add to cart</button>
        </div>
      </article>
    `)
    .join("");
}

function renderCart() {
  const itemCount = state.cart.reduce((total, item) => total + item.quantity, 0);
  elements.cartCount.textContent = itemCount;
  elements.cartTotal.textContent = formatMoney(getCartTotal());

  if (!state.cart.length) {
    elements.cartItems.innerHTML = `<div class="empty">Your cart is empty. Add something tasty from the menu.</div>`;
    elements.checkoutButton.disabled = true;
    return;
  }

  elements.checkoutButton.disabled = false;
  elements.cartItems.innerHTML = state.cart
    .map((item) => {
      const food = state.foods.find((entry) => entry.id === item.foodId);
      if (!food) return "";
      return `
        <div class="cart-item">
          <div class="cart-row">
            <div>
              <strong>${escapeHtml(food.name)}</strong>
              <span>${formatMoney(food.price)} each</span>
            </div>
            <strong>${formatMoney(food.price * item.quantity)}</strong>
          </div>
          <div class="cart-row">
            <div class="quantity" aria-label="Quantity for ${escapeHtml(food.name)}">
              <button type="button" data-qty="${food.id}" data-change="-1">−</button>
              <span>${item.quantity}</span>
              <button type="button" data-qty="${food.id}" data-change="1">+</button>
            </div>
            <button class="text-button danger" type="button" data-remove-cart="${food.id}">Remove</button>
          </div>
        </div>
      `;
    })
    .join("");
}

function renderOrders() {
  const orders = [...state.orders].reverse();
  if (!orders.length) {
    elements.ordersList.innerHTML = `<div class="empty">No orders yet. Place an order to see live status here.</div>`;
    elements.adminOrdersList.innerHTML = `<div class="empty">No customer orders yet.</div>`;
    return;
  }

  elements.ordersList.innerHTML = orders
    .map((order) => renderOrderCard(order, false))
    .join("");

  elements.adminOrdersList.innerHTML = orders
    .map((order) => renderOrderCard(order, true))
    .join("");
}

function renderOrderCard(order, adminMode) {
  const activeIndex = ORDER_STATUSES.indexOf(order.status);
  const items = order.items.map((item) => `${item.quantity} x ${escapeHtml(item.name)}`).join(", ");
  const statusControl = adminMode
    ? `<select data-order-status="${order.id}" aria-label="Update order status">
        ${ORDER_STATUSES.map((status) => `<option value="${status}" ${status === order.status ? "selected" : ""}>${status}</option>`).join("")}
       </select>`
    : `<span class="pill">${order.status}</span>`;

  return `
    <article class="order-card">
      <div class="order-head">
        <div>
          <strong>Order #${order.id}</strong>
          <p>${items}</p>
        </div>
        <div class="row-actions">
          <strong>${formatMoney(order.total)}</strong>
          ${statusControl}
        </div>
      </div>
      <div class="status-steps">
        ${ORDER_STATUSES.map((status, index) => `<span class="step ${index <= activeIndex ? "active" : ""}">${status}</span>`).join("")}
      </div>
      <small>${escapeHtml(order.paymentMethod)} • ${escapeHtml(order.address)}</small>
    </article>
  `;
}

function renderAdminFoods() {
  if (!state.foods.length) {
    elements.adminFoodList.innerHTML = `<div class="empty">No food items available.</div>`;
    return;
  }

  elements.adminFoodList.innerHTML = state.foods
    .map((food) => `
      <div class="admin-row">
        <div class="row-main">
          <img src="${escapeHtml(food.image)}" alt="${escapeHtml(food.name)}">
          <div class="row-text">
            <strong>${escapeHtml(food.name)}</strong>
            <span>${escapeHtml(food.category)} • ${formatMoney(food.price)}</span>
          </div>
        </div>
        <div class="row-actions">
          <button class="text-button" type="button" data-edit-food="${food.id}">Edit</button>
          <button class="text-button danger" type="button" data-delete-food="${food.id}">Delete</button>
        </div>
      </div>
    `)
    .join("");
}

function renderAll() {
  renderAuth();
  renderCategories();
  renderFoods();
  renderCart();
  renderOrders();
  renderAdminFoods();
}

function addToCart(foodId) {
  const current = state.cart.find((item) => item.foodId === foodId);
  if (current) {
    current.quantity += 1;
  } else {
    state.cart.push({ foodId, quantity: 1 });
  }
  saveState();
  renderCart();
  showToast("Added to cart");
}

function updateQuantity(foodId, change) {
  const item = state.cart.find((entry) => entry.foodId === foodId);
  if (!item) return;
  item.quantity += change;
  if (item.quantity <= 0) {
    state.cart = state.cart.filter((entry) => entry.foodId !== foodId);
  }
  saveState();
  renderCart();
}

function removeFromCart(foodId) {
  state.cart = state.cart.filter((item) => item.foodId !== foodId);
  saveState();
  renderCart();
}

function openCart() {
  elements.cartDrawer.classList.add("open");
  elements.cartDrawer.setAttribute("aria-hidden", "false");
}

function closeCart() {
  elements.cartDrawer.classList.remove("open");
  elements.cartDrawer.setAttribute("aria-hidden", "true");
}

function requireLogin() {
  if (state.user) return true;
  elements.authDialog.showModal();
  return false;
}

function placeOrder(address, paymentMethod) {
  const items = state.cart
    .map((item) => {
      const food = state.foods.find((entry) => entry.id === item.foodId);
      return food ? { foodId: food.id, name: food.name, price: food.price, quantity: item.quantity } : null;
    })
    .filter(Boolean);

  if (!items.length) return;

  const order = {
    id: Date.now().toString().slice(-6),
    userId: state.user.email,
    customerName: state.user.name,
    items,
    total: getCartTotal(),
    status: "Placed",
    paymentMethod,
    paymentStatus: paymentMethod === "Cash on Delivery" ? "Pending" : "Paid",
    address,
    createdAt: new Date().toISOString()
  };

  state.orders.push(order);
  state.cart = [];
  saveState();
  renderAll();
  closeCart();
  showToast("Order placed successfully");
}

function editFood(foodId) {
  const food = state.foods.find((entry) => entry.id === foodId);
  if (!food) return;
  document.querySelector("#foodId").value = food.id;
  document.querySelector("#foodName").value = food.name;
  document.querySelector("#foodCategory").value = food.category;
  document.querySelector("#foodPrice").value = food.price;
  document.querySelector("#foodImage").value = food.image;
  document.querySelector("#foodName").focus();
}

function resetFoodForm() {
  elements.foodForm.reset();
  document.querySelector("#foodId").value = "";
}

function upsertFood(event) {
  event.preventDefault();
  const id = document.querySelector("#foodId").value;
  const food = {
    id: id ? Number(id) : Date.now(),
    name: document.querySelector("#foodName").value.trim(),
    category: document.querySelector("#foodCategory").value.trim(),
    price: Number(document.querySelector("#foodPrice").value),
    image: document.querySelector("#foodImage").value.trim()
  };

  if (id) {
    state.foods = state.foods.map((entry) => (entry.id === food.id ? food : entry));
    showToast("Food item updated");
  } else {
    state.foods.push(food);
    showToast("Food item added");
  }

  saveState();
  resetFoodForm();
  renderAll();
}

function deleteFood(foodId) {
  const foodInCart = state.cart.some((item) => item.foodId === foodId);
  if (foodInCart) {
    showToast("Remove this item from cart before deleting");
    return;
  }
  state.foods = state.foods.filter((food) => food.id !== foodId);
  saveState();
  renderAll();
  showToast("Food item deleted");
}

function loadDemoOrder() {
  if (!state.user) {
    state.user = { name: "Demo User", email: "demo@example.com" };
  }
  state.orders.push({
    id: Date.now().toString().slice(-6),
    userId: state.user.email,
    customerName: state.user.name,
    items: [
      { foodId: 1, name: "Margherita Pizza", price: 249, quantity: 1 },
      { foodId: 5, name: "Chocolate Waffle", price: 149, quantity: 2 }
    ],
    total: 547,
    status: "Preparing",
    paymentMethod: "UPI",
    paymentStatus: "Paid",
    address: "Demo Street, Hyderabad",
    createdAt: new Date().toISOString()
  });
  saveState();
  renderAll();
  showToast("Demo order added");
}

document.addEventListener("click", (event) => {
  const addButton = event.target.closest("[data-add-cart]");
  const qtyButton = event.target.closest("[data-qty]");
  const removeButton = event.target.closest("[data-remove-cart]");
  const editButton = event.target.closest("[data-edit-food]");
  const deleteButton = event.target.closest("[data-delete-food]");

  if (addButton) addToCart(Number(addButton.dataset.addCart));
  if (qtyButton) updateQuantity(Number(qtyButton.dataset.qty), Number(qtyButton.dataset.change));
  if (removeButton) removeFromCart(Number(removeButton.dataset.removeCart));
  if (editButton) editFood(Number(editButton.dataset.editFood));
  if (deleteButton) deleteFood(Number(deleteButton.dataset.deleteFood));
});

elements.navToggle.addEventListener("click", () => {
  const isOpen = elements.navLinks.classList.toggle("open");
  elements.navToggle.setAttribute("aria-expanded", String(isOpen));
});

elements.authButton.addEventListener("click", () => elements.authDialog.showModal());
elements.cartButton.addEventListener("click", openCart);
elements.closeCart.addEventListener("click", closeCart);
elements.categoryFilter.addEventListener("change", renderFoods);
elements.searchInput.addEventListener("input", renderFoods);
elements.foodForm.addEventListener("submit", upsertFood);
elements.resetFoodForm.addEventListener("click", resetFoodForm);
elements.demoOrderButton.addEventListener("click", loadDemoOrder);

elements.authForm.addEventListener("submit", (event) => {
  event.preventDefault();
  state.user = {
    name: document.querySelector("#userName").value.trim(),
    email: document.querySelector("#userEmail").value.trim()
  };
  saveState();
  renderAuth();
  elements.authDialog.close();
  showToast("Logged in successfully");
});

elements.checkoutButton.addEventListener("click", () => {
  if (!state.cart.length) return;
  if (requireLogin()) elements.checkoutDialog.showModal();
});

elements.checkoutForm.addEventListener("submit", (event) => {
  event.preventDefault();
  placeOrder(
    document.querySelector("#deliveryAddress").value.trim(),
    document.querySelector("#paymentMethod").value
  );
  elements.checkoutForm.reset();
  elements.checkoutDialog.close();
});

elements.adminOrdersList.addEventListener("change", (event) => {
  const select = event.target.closest("[data-order-status]");
  if (!select) return;
  const order = state.orders.find((entry) => String(entry.id) === String(select.dataset.orderStatus));
  if (!order) return;
  order.status = select.value;
  saveState();
  renderOrders();
  showToast("Order status updated");
});

renderAll();
