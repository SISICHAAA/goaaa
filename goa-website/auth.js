/* =========================================================
   GOA ENTERPRISES: LOG IN + SIGN UP (saved in localStorage)
   ---------------------------------------------------------
   How it works:
   - Every account is saved in the browser under the key
     "goaUsers" as a list:  [{ name, email, password }]
   - The email of whoever is logged in is saved under
     "goaCurrentUser". Delete it = logged out.
   - Passwords are saved as a scrambled code (a SHA-256
     "hash"), never as the real password.

   Note: localStorage only lives in ONE browser on ONE device.
   Fine for a school/demo project, NOT real security.
   For real users you need a server and a database.

   This file is loaded on every page (see <head>).
   ========================================================= */


/* ---------- 1. Reading + saving accounts ---------- */

// Returns the list of all accounts (or an empty list)
function getUsers() {
  try {
    return JSON.parse(localStorage.getItem("goaUsers")) || [];
  } catch (error) {
    return [];
  }
}

// Saves the list of all accounts
function saveUsers(users) {
  localStorage.setItem("goaUsers", JSON.stringify(users));
}

// Returns the logged-in account, or null if nobody is logged in
function getCurrentUser() {
  try {
    const email = localStorage.getItem("goaCurrentUser");
    return getUsers().find(user => user.email === email) || null;
  } catch (error) {
    return null;
  }
}

function logIn(email) {
  localStorage.setItem("goaCurrentUser", email);
  window.location.href = "index.html";   // go to the home page
}

function logOut() {
  localStorage.removeItem("goaCurrentUser");
  window.location.href = "index.html";
}

// Turns a password into a scrambled code, so the real password is never saved
async function hashPassword(password) {
  const bytes = new TextEncoder().encode(password);
  const hash = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(hash))
    .map(byte => byte.toString(16).padStart(2, "0"))
    .join("");
}

// Shows a red message inside a form (e.g. "Wrong password")
function showMessage(form, text) {
  form.querySelector(".form-message").textContent = text;
}


/* ---------- 2. Header: "Log in"  or  "Hi, Name  Log out" ---------- */

function updateHeader() {
  const link = document.getElementById("account-link");
  const user = getCurrentUser();
  if (!link || !user) return;   // nobody logged in: keep "Log in"

  link.textContent = "Log out";
  link.href = "#";
  link.removeAttribute("aria-current");
  link.addEventListener("click", event => {
    event.preventDefault();
    logOut();
  });

  // Add "Hi, Name" before the link
  const hello = document.createElement("span");
  hello.className = "hello";
  hello.textContent = "Hi, " + user.name;
  link.before(hello);
}


/* ---------- 3. Sign up form (signup.html) ---------- */

function setUpSignUpForm() {
  const form = document.getElementById("signup-form");
  if (!form) return;   // this page has no sign up form

  form.addEventListener("submit", async event => {
    event.preventDefault();   // stop the page from reloading

    const name     = document.getElementById("signup-name").value.trim();
    const email    = document.getElementById("signup-email").value.trim().toLowerCase();
    const password = document.getElementById("signup-password").value;
    const confirm  = document.getElementById("signup-confirm").value;

    // "required", "type=email" and "minlength" in the HTML already check
    // for empty fields, bad emails and short passwords.
    if (password !== confirm) {
      showMessage(form, "The two passwords don't match.");
      return;
    }

    try {
      const users = getUsers();

      if (users.some(user => user.email === email)) {
        showMessage(form, "This email already has an account. Try logging in.");
        return;
      }

      users.push({ name: name, email: email, password: await hashPassword(password) });
      saveUsers(users);
      logIn(email);
    } catch (error) {
      showMessage(form, "Couldn't save your account. Your browser may be blocking storage.");
    }
  });
}


/* ---------- 4. Log in form (login.html) ---------- */

function setUpLoginForm() {
  const form = document.getElementById("login-form");
  if (!form) return;   // this page has no log in form

  form.addEventListener("submit", async event => {
    event.preventDefault();

    const email    = document.getElementById("login-email").value.trim().toLowerCase();
    const password = document.getElementById("login-password").value;

    try {
      const hashed = await hashPassword(password);
      const user = getUsers().find(user => user.email === email && user.password === hashed);

      if (!user) {
        showMessage(form, "Wrong email or password.");
        return;
      }

      logIn(user.email);
    } catch (error) {
      showMessage(form, "Couldn't log in. Your browser may be blocking storage.");
    }
  });
}


/* ---------- 5. Start ---------- */
updateHeader();
setUpSignUpForm();
setUpLoginForm();
