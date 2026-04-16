let section = document.getElementById("section");
let nav = document.getElementById("nav");

let allProducts = [];
let currentProducts = [];
let currentFilters = { vegetarian: false, noNuts: false };



// ================= GET ALL PRODUCTS =================
function getAll() {
  fetch("https://restaurant.stepprojects.ge/api/Products/GetAll")
    .then((response) => response.json())
    .then((data) => {
      allProducts = data;
      currentProducts = data;
      displayProducts(data);
    });
}
getAll();





// ================= PRINT PRODUCT =================
function cartPrint(product) {
  return `
    <div class="card" style="width: 18rem;" data-id="${product.id}" data-price="${product.price}">
      <img src="${product.image}" class="card-img-top" alt="${product.name}">
      <div class="card-body">
        <h5 class="card-title">${product.name}</h5>
        <p class="card-text">price: ${product.price}$</p>
        <p>vegetarian: ${product.vegeterian ? "✅" : "❌"}</p>
        <p>nuts: ${product.nuts ? "❌" : "✅"}</p>

        <div class="d-flex align-items-center gap-2 mb-2">
          <label>Qty</label>
          <input class="quantity-input form-control" type="number" value="1" min="1" style="width: 70px;" />
        </div>

        <button class="btn btn-primary add-to-basket">Add to basket</button>
      </div>
    </div>
  `;
}

// ================= DISPLAY PRODUCTS =================
function displayProducts(products) {
  section.innerHTML = "";
  products.forEach((product) => {
    section.innerHTML += cartPrint(product);
  });
}





// ================= GET CATEGORIES =================
function getAllCategories(){
  fetch("https://restaurant.stepprojects.ge/api/Categories/GetAll")
  .then((response)=>response.json())
  .then((data)=>{
    for (let i=0; i<data.length; i++){
      nav.innerHTML+= `<button class="category-btn" data-id="${data[i].id}">${data[i].name}</button>`
    }
  })
}
getAllCategories()

// ================= FILTERS =================
const btnReset = document.querySelector('.btn-reset');
const btnApply = document.querySelector('.btn-apply');
const vegetarianCheckbox = document.querySelector('input[value="vegetarian only"]');
const noNutsCheckbox = document.querySelector('input[value="no nuts"]');

btnReset.addEventListener('click', () => {
  vegetarianCheckbox.checked = false;
  noNutsCheckbox.checked = false;
  currentFilters.vegetarian = false;
  currentFilters.noNuts = false;
  displayProducts(currentProducts);
});

btnApply.addEventListener('click', () => {
  currentFilters.vegetarian = vegetarianCheckbox.checked;
  currentFilters.noNuts = noNutsCheckbox.checked;
  let filtered = currentProducts.filter(p => {
    if (currentFilters.vegetarian && !p.vegeterian) return false;
    if (currentFilters.noNuts && p.nuts) return false;
    return true;
  });
  displayProducts(filtered);
});

function filtration(id){
  fetch(`https://restaurant.stepprojects.ge/api/Categories/GetCategory/${id}`)
  .then((response)=>response.json())
  .then((data)=>{
    currentProducts = data.products;
    displayProducts(data.products);
  })
}





// ================= CATEGORY CLICK =================
nav.addEventListener("click", (e) => {
  if (!e.target.classList.contains("category-btn")) return;
  const id = e.target.dataset.id;
  filtration(id);
});



// ================= ADD TO BASKET (EVENT DELEGATION) =================
section.addEventListener("click", async (e) => {
  if (!e.target.classList.contains("add-to-basket")) return;

  const card = e.target.closest(".card");
  const productId = parseInt(card.dataset.id);
  const pricePerUnit = parseFloat(card.dataset.price);
  const quantity = parseInt(card.querySelector(".quantity-input").value);

  const payload = {
    productId,
    quantity,
    price: quantity * pricePerUnit,
  };

  try {
    // GET EXISTING BASKET
    const basketRes = await fetch(
      "https://restaurant.stepprojects.ge/api/Baskets/GetAll",
      {
        method: "GET",
        headers: { accept: "text/plain" },
      }
    );

    const basketItems = await basketRes.json();

    const existingItem = basketItems.find(
      (item) => item.product.id === productId
    );

    let endpoint = "";
    let method = "";

    if (existingItem) {
      payload.quantity += existingItem.quantity;
      payload.price = payload.quantity * pricePerUnit;
      endpoint =
        "https://restaurant.stepprojects.ge/api/Baskets/UpdateBasket";
      method = "PUT";
    } else {
      endpoint =
        "https://restaurant.stepprojects.ge/api/Baskets/AddToBasket";
      method = "POST";
    }

    const res = await fetch(endpoint, {
      method: method,
      headers: {
        "Content-Type": "application/json",
        accept: "text/plain",
      },
      body: JSON.stringify(payload),
    });

    if (res.ok) {
      alert("პროდუქტი დაემატა კალათაში");
      window.location.href = "basket.html";
    } else {
      throw new Error();
    }
  } catch (err) {
    console.error(err);
    alert("შეცდომა მოხდა");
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




