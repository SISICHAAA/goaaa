# GOA Enterprises website

Plain HTML + one CSS file + two small JavaScript files (log in, cart). No frameworks. Open `index.html` in a browser (or use Live Server) to view it.

## Folders

```
index.html      Home page
car.html        Cars           (Division 01)
jets.html       Jets           (Division 02)
phones.html     Phones         (Division 03)
bike.html       Bikes          (Division 04)
specnaz.html    Special Forces (Division 05)
login.html      Log in form
signup.html     Sign up form
cart.html       Shopping cart
style.css       ONE stylesheet used by every page
auth.js         Log in / sign up / log out (localStorage)
cart.js         Shopping cart (localStorage)
images/         All pictures (WebP, already resized)
videos/         All videos (compressed MP4)
fonts/          Heading font (Chakra Petch)
```

## Every page has the same parts

1. **Header**: logo + menu. The current page has `aria-current="page"` on its link, which draws the green underline.
2. **Hero**: big photo with the title (`<section class="hero">`).
3. **About**: title left, text right (`<div class="wrap about">`).
4. **Models**: grid of cards (`<div class="cards">` with one `<article class="card">` per model).
5. **Video**: video, plus an optional specs list next to it (`<div class="video">`).
6. **Footer**: copyright + "Back to top".

## How to…

**Change colors or fonts**: edit the variables at the top of `style.css` (section 1, `:root`). For example, change `--accent` to change the green everywhere.

**Add a model**: copy one whole `<article class="card"> … </article>` block, then change the image, name and specs. The grid adjusts by itself.

**Add a spec line**: `<li><span>Label</span> Value</li>`

**Add an image**: save it as `.webp`, about 800px wide for cards and 1600px wide for heroes. Always include `width`, `height` and `alt`. Add `loading="lazy"` to anything below the top of the page.

**Add a video**: keep it small (under about 5 MB). Always use `preload="none"` and a `poster` image, so the page doesn't download the video until someone presses play.

## Log in + sign up (auth.js)

- **Sign up** saves the account in the browser's `localStorage` under `goaUsers`, then logs you in.
- **Log in** checks the email + password against that list.
- Whoever is logged in is saved under `goaCurrentUser`. The header then shows "Hi, Name" and "Log out" on every page.
- Passwords are saved as a SHA-256 hash, never as the real password.
- To see the saved data: open DevTools (F12) → Application → Local Storage.

**Important:** localStorage lives in one browser on one device, and anyone using that browser can read it. It's fine for a school or demo project, but it is **not real security**. Real accounts need a server and a database.

The header link has `id="account-link"`. auth.js looks for that id, so keep it on every page.

## Shopping cart (cart.js)

- Every product card ends with a price and an "Add to cart" button:

  ```html
  <div class="card-buy">
    <p class="price">$999</p>
    <button class="add-to-cart" data-name="GOA Edge" data-price="999" data-image="images/phone-edge.webp">Add to cart</button>
  </div>
  ```

- **To change a price**, change it in **both** places: the `<p class="price">` text and `data-price` (numbers only, no `$` or commas).
- **To sell a new product**, copy a whole card and change `data-name`, `data-price` and `data-image`. Each `data-name` must be different.
- The cart is saved in `localStorage` under `goaCart`. The header shows the number of items on every page.
- `cart.html` lets you change amounts with − / +, remove items and clear the cart. Checkout needs you to be logged in. It then thanks you and empties the cart. **No payment is taken**: it's a demo shop.
- To use another currency, change the `"$"` in `formatPrice()` at the top of `cart.js`.

**The prices are sample numbers. Change them to whatever you want.**

## Why it's fast

- Images were converted to WebP and resized: ~16 MB → under 1 MB.
- Videos were compressed: ~66 MB → ~7.5 MB, and they only load when played.
- Pictures below the top of the page load only when you scroll to them (`loading="lazy"`).
- One CSS file, one small font file, and two small JavaScript files (`auth.js` + `cart.js`, about 10 KB together).
