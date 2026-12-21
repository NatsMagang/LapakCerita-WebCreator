const authForm = document.getElementById("authForm");
const signInTab = document.getElementById("signInTab");
const signUpTab = document.getElementById("signUpTab");
const nameField = document.getElementById("nameField");
const displayNameInput = document.getElementById("displayName");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const submitAuth = document.getElementById("submitAuth");
const authMessage = document.getElementById("authMessage");
const authTitle = document.getElementById("authTitle");
const authSubtitle = document.getElementById("authSubtitle");
let authMode = "signin";

function setMessage(message, type = "info") {
  authMessage.textContent = message;
  authMessage.className = `auth-message ${type}`;
}

function setMode(mode) {
  authMode = mode;
  const isSignUp = mode === "signup";
  signInTab.classList.toggle("active", !isSignUp);
  signUpTab.classList.toggle("active", isSignUp);
  signInTab.setAttribute("aria-selected", String(!isSignUp));
  signUpTab.setAttribute("aria-selected", String(isSignUp));
  nameField.hidden = !isSignUp;
  displayNameInput.required = isSignUp;
  passwordInput.autocomplete = isSignUp ? "new-password" : "current-password";
  authTitle.textContent = isSignUp ? "Create your account." : "Welcome back.";
  authSubtitle.textContent = isSignUp
    ? "Daftar gratis untuk membuka akses download."
    : "Masuk untuk membuka akses download.";
  submitAuth.innerHTML = isSignUp ? 'Buat akun gratis <span>↗</span>' : 'Masuk ke akun <span>↗</span>';
  setMessage("");
}

function getSafeNextUrl() {
  const next = new URLSearchParams(window.location.search).get("next");
  if (!next) return new URL("index.html", window.location.href).href;
  try {
    const candidate = new URL(next, window.location.href);
    if (candidate.origin !== window.location.origin || candidate.pathname.endsWith("/login.html")) {
      return new URL("index.html", window.location.href).href;
    }
    return candidate.href;
  } catch {
    return new URL("index.html", window.location.href).href;
  }
}

signInTab.addEventListener("click", () => setMode("signin"));
signUpTab.addEventListener("click", () => setMode("signup"));

authForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const email = emailInput.value.trim();
  const password = passwordInput.value;
  const displayName = displayNameInput.value.trim();

  if (!window.LapakAuth || !window.LapakAuth.isConfigured()) {
    setMessage("Login belum dihubungkan. Isi Project URL dan anon key Supabase di auth-config.js, lalu upload ulang ke GitHub.", "error");
    return;
  }
  if (!email || !password || (authMode === "signup" && !displayName)) {
    setMessage("Lengkapi semua kolom terlebih dahulu.", "error");
    return;
  }
  if (password.length < 6) {
    setMessage("Password minimal 6 karakter.", "error");
    return;
  }

  submitAuth.disabled = true;
  submitAuth.textContent = authMode === "signup" ? "Membuat akun..." : "Memeriksa akun...";
  setMessage("");

  try {
    if (authMode === "signup") {
      const result = await window.LapakAuth.signUp(email, password, displayName);
      if (result.session) {
        window.location.replace(getSafeNextUrl());
      } else {
        setMessage("Akun berhasil dibuat. Cek email kamu untuk verifikasi, lalu masuk kembali.", "success");
      }
    } else {
      await window.LapakAuth.signIn(email, password);
      window.location.replace(getSafeNextUrl());
    }
  } catch (error) {
    setMessage(error.message || "Terjadi kesalahan. Coba lagi.", "error");
  } finally {
    submitAuth.disabled = false;
    submitAuth.innerHTML = authMode === "signup" ? 'Buat akun gratis <span>↗</span>' : 'Masuk ke akun <span>↗</span>';
  }
});

if (window.LapakAuth && window.LapakAuth.isConfigured()) {
  window.LapakAuth.getSession().then((session) => {
    if (session) window.location.replace(getSafeNextUrl());
  }).catch(() => {});
}
