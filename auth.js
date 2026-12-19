import { STORAGE_KEYS } from "./store-config.js";

const AUTH_USERS_KEY = STORAGE_KEYS.users;
const AUTH_SESSION_KEY = STORAGE_KEYS.session;
const IS_LOCAL_PREVIEW = ["localhost", "127.0.0.1", "::1"].includes(
  location.hostname,
);
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

function users() {
  try {
    const data = JSON.parse(localStorage.getItem(AUTH_USERS_KEY));
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

function saveUsers(data) {
  localStorage.setItem(AUTH_USERS_KEY, JSON.stringify(data));
}

function bytesToHex(bytes) {
  return [...new Uint8Array(bytes)]
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function hexToBytes(hex) {
  return new Uint8Array(hex.match(/.{1,2}/g).map((byte) => parseInt(byte, 16)));
}

async function passwordHash(password, salt) {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveBits"],
  );
  return bytesToHex(
    await crypto.subtle.deriveBits(
      {
        name: "PBKDF2",
        salt: hexToBytes(salt),
        iterations: 210000,
        hash: "SHA-256",
      },
      key,
      256,
    ),
  );
}

function randomSalt() {
  const salt = new Uint8Array(16);
  crypto.getRandomValues(salt);
  return bytesToHex(salt);
}

function message(text, type = "error") {
  const box = $("[data-auth-message]");
  box.textContent = text;
  box.className = `auth-message ${type}`;
  box.hidden = false;
}

function setBusy(form, busy) {
  const button = form.querySelector("[type=submit]");
  button.disabled = busy;
  button.firstChild.textContent = busy
    ? "Please wait "
    : form.dataset.authForm === "signin"
      ? "Sign in "
      : "Create account ";
}

function getPostAuthRedirect(role) {
  const params = new URLSearchParams(location.search);
  const next = params.get("next");
  const slug = params.get("slug") || params.get("product");
  const category = params.get("category") || "money-bouquets";
  if (next === "product" && slug) {
    return `/product/${encodeURIComponent(category)}/${encodeURIComponent(slug)}`;
  }
  if (next) {
    return next.endsWith(".html") || next.startsWith("/") ? next : `/${next}`;
  }
  if (role === "customer") return "/profile";
  return "/admin";
}

if (!window.KarachiBouquetDB?.configured && !IS_LOCAL_PREVIEW) {
  message(
    "Connect Supabase environment variables (VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY) in Vercel to enable customer & admin accounts.",
    "pending",
  );
}

$$("[data-auth-tab]").forEach((button) =>
  button.addEventListener("click", () => {
    $$("[data-auth-tab]").forEach((b) =>
      b.classList.toggle("active", b === button),
    );
    $$("[data-auth-form]").forEach((f) =>
      f.classList.toggle(
        "active",
        f.dataset.authForm === button.dataset.authTab,
      ),
    );
    $("[data-auth-message]").hidden = true;
  }),
);

$$("[data-toggle-password]").forEach((button) =>
  button.addEventListener("click", () => {
    const input = button.parentElement.querySelector("input");
    const show = input.type === "password";
    input.type = show ? "text" : "password";
    button.querySelector("span").textContent = show
      ? "visibility_off"
      : "visibility";
  }),
);

$("[data-auth-form=signin]").addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!window.KarachiBouquetDB?.configured && !IS_LOCAL_PREVIEW) {
    message(
      "Account authentication requires Supabase configuration in Vercel.",
      "pending",
    );
    return;
  }
  const form = event.currentTarget;
  const data = new FormData(form);
  const email = String(data.get("email")).trim().toLowerCase();
  const password = String(data.get("password"));
  setBusy(form, true);
  try {
    if (window.KarachiBouquetDB?.configured) {
      await window.KarachiBouquetDB.signIn(email, password);
      const profile = await window.KarachiBouquetDB.profile();
      if (profile.approval !== "approved") {
        await window.KarachiBouquetDB.signOut();
        message(
          profile.approval === "pending"
            ? "Your Admin request is awaiting Super Admin approval."
            : "This account request was not approved.",
          profile.approval === "pending" ? "pending" : "error",
        );
        return;
      }
      message("Signed in successfully. Redirecting…", "success");
      setTimeout(() => (location.href = getPostAuthRedirect(profile.role)), 450);
      return;
    }
    const user = users().find((u) => u.email.toLowerCase() === email);
    if (
      !user ||
      (await passwordHash(password, user.salt)) !== user.passwordHash
    ) {
      message("Email or password is incorrect.");
      return;
    }
    if (user.role === "admin" && user.status === "pending") {
      message(
        "Your Admin request is awaiting Super Admin approval.",
        "pending",
      );
      return;
    }
    if (user.status === "rejected") {
      message(
        "This account request was not approved. Contact Karachi Bouquet support.",
      );
      return;
    }
    localStorage.setItem(
      AUTH_SESSION_KEY,
      JSON.stringify({
        userId: user.id,
        role: user.role,
        name: user.name,
        email: user.email,
        createdAt: new Date().toISOString(),
      }),
    );
    message("Signed in successfully. Redirecting…", "success");
    setTimeout(() => (location.href = getPostAuthRedirect(user.role)), 450);
  } catch (error) {
    message(error.message || "Unable to sign in.");
  } finally {
    setBusy(form, false);
  }
});

$("[data-auth-form=signup]").addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!window.KarachiBouquetDB?.configured && !IS_LOCAL_PREVIEW) {
    message(
      "Account registration requires Supabase configuration in Vercel.",
      "pending",
    );
    return;
  }
  const form = event.currentTarget;
  const data = new FormData(form);
  const email = String(data.get("email")).trim().toLowerCase();
  const password = String(data.get("password"));
  const role = String(data.get("role"));
  if (!/^(?=.*[A-Za-z])(?=.*\d)(?=.*[^A-Za-z\d]).{8,}$/.test(password)) {
    message("Password must contain a letter, number, and symbol.");
    return;
  }
  setBusy(form, true);
  try {
    const name = String(data.get("name")).trim();
    const phone = String(data.get("phone")).trim();
    if (window.KarachiBouquetDB?.configured) {
      await window.KarachiBouquetDB.signUp({
        email,
        password,
        fullName: name,
        phone,
        requestedRole: role,
      });
      form.reset();
      message(
        role === "admin"
          ? "Admin request submitted. Sign in after Super Admin approval."
          : "Account created. Check your email to verify it.",
        role === "admin" ? "pending" : "success",
      );
      return;
    }
    if (users().some((u) => u.email.toLowerCase() === email)) {
      message("An account with this email already exists.");
      return;
    }
    const salt = randomSalt();
    const newUser = {
      id: `user-${Date.now()}`,
      name,
      email,
      phone,
      role,
      status: role === "admin" ? "pending" : "approved",
      salt,
      passwordHash: await passwordHash(password, salt),
      createdAt: new Date().toISOString(),
    };
    saveUsers([...users(), newUser]);
    form.reset();
    if (role === "admin") {
      message(
        "Admin request submitted. You can sign in after Super Admin approval.",
        "pending",
      );
    } else {
      message(
        "Customer account created. Select Sign in to continue.",
        "success",
      );
    }
  } catch (error) {
    message(error.message || "Unable to create account.");
  } finally {
    setBusy(form, false);
  }
});
