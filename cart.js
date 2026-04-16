// ================= BASKET PAGE FUNCTIONALITY =================

let cartContainer = document.getElementById("cart");
let totalEl = document.getElementById("total");

// ================= LOAD CART =================
async function loadCart() {
  try {
    const res = await fetch(
      "https://restaurant.stepprojects.ge/api/Baskets/GetAll",
      {
        headers: { accept: "text/plain" },
      }
    );

    const data = await res.json();

    cartContainer.innerHTML = "";
    let total = 0;

    if (data.length === 0) {
      cartContainer.innerHTML = '<div class="basket-empty">🛒 Your basket is empty</div>';
      totalEl.innerText = "Total: 0$";
      return;
    }

    data.forEach((item) => {
      const itemTotal = item.quantity * item.product.price;
      total += itemTotal;

      cartContainer.innerHTML += `
        <div class="cart-item" data-id="${item.product.id}">
          <img src="${item.product.image}" alt="${item.product.name}">
          <div class="cart-item-info">
            <h3>${item.product.name}</h3>
            <p>Price per unit: ${item.product.price}$</p>
            <p>Quantity: ${item.quantity}</p>
            <p>Total: ${itemTotal.toFixed(2)}$</p>
          </div>
          <div class="cart-item-controls">
            <label>Qty:</label>
            <input type="number" value="${item.quantity}" min="1" class="qty">
            <button class="update" data-id="${item.product.id}">Update</button>
            <button class="delete" data-id="${item.product.id}">Delete</button>
          </div>
        </div>
      `;
    });

    totalEl.innerText = "Total: " + total.toFixed(2) + "$";
  } catch (err) {
    console.error(err);
    cartContainer.innerHTML = '<div class="basket-empty">⚠️ Error loading basket</div>';
  }
}

// Load cart on page load
loadCart();

// ================= CART ITEM EVENTS - USE DOCUMENT DELEGATION =================
document.addEventListener("click", async (e) => {
  // Check if it's a delete button in a cart item
  if (e.target.classList.contains("delete")) {
    const itemDiv = e.target.closest(".cart-item");
    if (!itemDiv) return;

    const productId = parseInt(e.target.dataset.id);

    const confirmDelete = confirm("Delete this item from basket?");
    if (!confirmDelete) return;

    try {
      // Fetch current basket to get item info
      const res = await fetch(
        "https://restaurant.stepprojects.ge/api/Baskets/GetAll",
        {
          method: "GET",
          headers: { accept: "text/plain" },
        }
      );

      const basketItems = await res.json();
      const item = basketItems.find((i) => i.product.id === productId);

      if (!item) {
        alert("Item not found");
        return;
      }

      // Delete by updating quantity to 0
      const deleteRes = await fetch(
        "https://restaurant.stepprojects.ge/api/Baskets/UpdateBasket",
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            accept: "text/plain",
          },
          body: JSON.stringify({
            productId: productId,
            quantity: 0,
            price: 0,
          }),
        }
      );

      if (deleteRes.ok) {
        alert("Item deleted ✓");
        loadCart();
      } else {
        alert("Failed to delete item");
      }
    } catch (err) {
      console.error(err);
      alert("Error: " + err.message);
    }
    return;
  }

  // Check if it's an update button
  if (e.target.classList.contains("update")) {
    const itemDiv = e.target.closest(".cart-item");
    if (!itemDiv) return;

    const productId = parseInt(e.target.dataset.id);
    const quantity = parseInt(itemDiv.querySelector(".qty").value);

    if (quantity < 1) {
      alert("Quantity must be at least 1");
      return;
    }

    try {
      const res = await fetch(
        "https://restaurant.stepprojects.ge/api/Baskets/GetAll",
        {
          method: "GET",
          headers: { accept: "text/plain" },
        }
      );

      const basketItems = await res.json();
      const item = basketItems.find((i) => i.product.id === productId);

      if (!item) {
        alert("Item not found");
        return;
      }

      const updateRes = await fetch(
        "https://restaurant.stepprojects.ge/api/Baskets/UpdateBasket",
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            accept: "text/plain",
          },
          body: JSON.stringify({
            productId: productId,
            quantity: quantity,
            price: quantity * item.product.price,
          }),
        }
      );

      if (updateRes.ok) {
        alert("Quantity updated ✓");
        loadCart();
      } else {
        alert("Failed to update quantity");
      }
    } catch (err) {
      console.error(err);
      alert("Error: " + err.message);
    }
  }
});

const themeToggle = document.getElementById("theme-toggle");

function applyTheme(theme) {
  document.body.classList.toggle("dark-theme", theme === "dark");
  document.body.classList.toggle("light-theme", theme === "light");

  if (themeToggle) {
    themeToggle.textContent = theme === "dark" ? "☀️" : "🌙";
    themeToggle.setAttribute(
      "aria-label",
      theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
    );
  }

  localStorage.setItem("theme", theme);
}

function toggleTheme() {
  const isDark = document.body.classList.contains("dark-theme");
  applyTheme(isDark ? "light" : "dark");
}

const savedTheme = localStorage.getItem("theme") || "light";
applyTheme(savedTheme);

if (themeToggle) {
  themeToggle.addEventListener("click", toggleTheme);
}
