/* =========================================================
   GOA ENTERPRISES: SHOPPING CART (saved in localStorage)
   ---------------------------------------------------------
   How it works:
   - Every "Add to cart" button carries its product's details:
       data-name="GOA Edge"  data-price="999"  data-image="images/phone-edge.webp"
   - The cart is saved in the browser under the key "goaCart"
     as a list:  [{ name, price, image, qty }]
   - The header shows how many items are in the cart.
   - cart.html shows the items, the total and a Checkout button.

   This file is loaded on every page, AFTER auth.js
   (it uses getCurrentUser() from auth.js at checkout).
   ========================================================= */


/* ---------- 1. Reading + saving the cart ---------- */

// Returns the cart list (or an empty list)
function getCart() {
  try {
    return JSON.parse(localStorage.getItem("goaCart")) || [];
  } catch (error) {
    return [];
  }
}

// Saves the cart list and updates the number in the header
function saveCart(cart) {
  try {
    localStorage.setItem("goaCart", JSON.stringify(cart));
  } catch (error) {
    console.warn("Couldn't save the cart:", error);
  }
  updateCartCount();
}

// 185000  →  "$185,000"   (change "$" here to use another currency)
function formatPrice(number) {
  return "$" + number.toLocaleString("en-US");
}


/* ---------- 2. Header: "Cart (3)" ---------- */

function updateCartCount() {
  const count = document.getElementById("cart-count");
  if (!count) return;

  let items = 0;
  getCart().forEach(item => items += item.qty);
  count.textContent = items;
}


/* ---------- 3. "Add to cart" buttons (product pages) ---------- */

function setUpAddButtons() {
  document.querySelectorAll(".add-to-cart").forEach(button => {
    button.addEventListener("click", () => {
      const cart = getCart();
      const name = button.dataset.name;
      const item = cart.find(item => item.name === name);

      if (item) {
        item.qty += 1;               // already in the cart: one more
      } else {
        cart.push({                  // not in the cart yet: add it
          name: name,
          price: Number(button.dataset.price),
          image: button.dataset.image,
          qty: 1
        });
      }
      saveCart(cart);

      // Show "Added ✓" for a moment
      button.textContent = "Added ✓";
      button.classList.add("added");
      setTimeout(() => {
        button.textContent = "Add to cart";
        button.classList.remove("added");
      }, 1200);
    });
  });
}


/* ---------- 4. The cart page (cart.html) ---------- */

// Draws every item in the cart, plus the total
function renderCart() {
  const list = document.getElementById("cart-list");
  const template = document.getElementById("cart-row");   // one row's HTML, in cart.html
  const cart = getCart();

  list.innerHTML = "";   // start with an empty list
  let items = 0;
  let total = 0;

  cart.forEach(item => {
    const row = template.content.cloneNode(true);

    row.querySelector("img").src = item.image;
    row.querySelector(".cart-name").textContent = item.name;
    row.querySelector(".cart-price").textContent = formatPrice(item.price) + " each";
    row.querySelector(".qty-number").textContent = item.qty;
    row.querySelector(".cart-line-total").textContent = formatPrice(item.price * item.qty);

    row.querySelector(".qty-minus").addEventListener("click", () => changeQty(item.name, -1));
    row.querySelector(".qty-plus").addEventListener("click", () => changeQty(item.name, 1));
    row.querySelector(".cart-remove").addEventListener("click", () => changeQty(item.name, -item.qty));

    list.appendChild(row);
    items += item.qty;
    total += item.price * item.qty;
  });

  document.getElementById("cart-items").textContent = items;
  document.getElementById("cart-total").textContent = formatPrice(total);

  // Show "Your cart is empty" OR the cart, never both
  document.getElementById("cart-empty").hidden = cart.length > 0;
  document.getElementById("cart-full").hidden = cart.length === 0;
}

// +1 or -1 of a product. At 0 it leaves the cart.
function changeQty(name, change) {
  const cart = getCart();
  const item = cart.find(item => item.name === name);
  item.qty += change;

  saveCart(cart.filter(item => item.qty > 0));
  renderCart();
}

function setUpCartPage() {
  const checkout = document.getElementById("checkout");
  if (!checkout) return;   // this is not the cart page

  checkout.addEventListener("click", () => {
    const user = getCurrentUser();   // from auth.js

    if (!user) {
      document.getElementById("checkout-message").innerHTML =
        'Please <a href="login.html">log in</a> to place your order.';
      return;
    }

    saveCart([]);   // empty the cart
    renderCart();
    document.getElementById("order-message").textContent =
      "Thank you, " + user.name + "! Your order is placed.";
  });

  document.getElementById("clear-cart").addEventListener("click", () => {
    saveCart([]);
    renderCart();
  });

  renderCart();
}


/* ---------- 5. Start ---------- */
updateCartCount();
setUpAddButtons();
setUpCartPage();
