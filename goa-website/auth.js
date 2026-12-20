
function getUsers() {
  try {
    return JSON.parse(localStorage.getItem("goaUsers")) || [];
  } catch (error) {
    return [];
  }
}

function saveUsers(users) {
  localStorage.setItem("goaUsers", JSON.stringify(users));
}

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
  window.location.href = "index.html";   
}

function logOut() {
  localStorage.removeItem("goaCurrentUser");
  window.location.href = "index.html";
}

async function hashPassword(password) {
  const bytes = new TextEncoder().encode(password);
  const hash = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(hash))
    .map(byte => byte.toString(16).padStart(2, "0"))
    .join("");
}

function showMessage(form, text) {
  form.querySelector(".form-message").textContent = text;
}



function updateHeader() {
  const link = document.getElementById("account-link");
  const user = getCurrentUser();
  if (!link || !user) return;   

  link.textContent = "Log out";
  link.href = "#";
  link.removeAttribute("aria-current");
  link.addEventListener("click", event => {
    event.preventDefault();
    logOut();
  });

  const hello = document.createElement("span");
  hello.className = "hello";
  hello.textContent = "Hi, " + user.name;
  link.before(hello);
}



function setUpSignUpForm() {
  const form = document.getElementById("signup-form");
  if (!form) return;   

  form.addEventListener("submit", async event => {
    event.preventDefault();   

    const name     = document.getElementById("signup-name").value.trim();
    const email    = document.getElementById("signup-email").value.trim().toLowerCase();
    const password = document.getElementById("signup-password").value;
    const confirm  = document.getElementById("signup-confirm").value;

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



function setUpLoginForm() {
  const form = document.getElementById("login-form");
  if (!form) return;   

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


updateHeader();
setUpSignUpForm();
setUpLoginForm();
