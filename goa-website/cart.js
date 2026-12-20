
function getCart() {
  try {
    return JSON.parse(localStorage.getItem("goaCart")) || [];
  } catch (error) {
    return [];
  }
}

function saveCart(cart) {
  try {
    localStorage.setItem("goaCart", JSON.stringify(cart));
  } catch (error) {
    console.warn("Couldn't save the cart:", error);
  }
  updateCartCount();
}

function formatPrice(number) {
  return "$" + number.toLocaleString("en-US");
}



function updateCartCount() {
  const count = document.getElementById("cart-count");
  if (!count) return;

  let items = 0;
  getCart().forEach(item => items += item.qty);
  count.textContent = items;
}



function setUpAddButtons() {
  document.querySelectorAll(".add-to-cart").forEach(button => {
    button.addEventListener("click", () => {
      const cart = getCart();
      const name = button.dataset.name;
      const item = cart.find(item => item.name === name);

      if (item) {
        item.qty += 1;               
      } else {
        cart.push({                  
          name: name,
          price: Number(button.dataset.price),
          image: button.dataset.image,
          qty: 1
        });
      }
      saveCart(cart);

      button.textContent = "Added ✓";
      button.classList.add("added");
      setTimeout(() => {
        button.textContent = "Add to cart";
        button.classList.remove("added");
      }, 1200);
    });
  });
}


function renderCart() {
  const list = document.getElementById("cart-list");
  const template = document.getElementById("cart-row");   
  const cart = getCart();

  list.innerHTML = "";   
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

  document.getElementById("cart-empty").hidden = cart.length > 0;
  document.getElementById("cart-full").hidden = cart.length === 0;
}

function changeQty(name, change) {
  const cart = getCart();
  const item = cart.find(item => item.name === name);
  item.qty += change;

  saveCart(cart.filter(item => item.qty > 0));
  renderCart();
}

function setUpCartPage() {
  const checkout = document.getElementById("checkout");
  if (!checkout) return;   

  checkout.addEventListener("click", () => {
    const user = getCurrentUser();   

    if (!user) {
      document.getElementById("checkout-message").innerHTML =
        'Please <a href="login.html">log in</a> to place your order.';
      return;
    }

    saveCart([]);  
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


updateCartCount();
setUpAddButtons();
setUpCartPage();
