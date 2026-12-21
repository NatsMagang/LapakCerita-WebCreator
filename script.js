const toast = document.getElementById("toast");
let toastTimer;
let currentSession = null;

function notify(message) {
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 3000);
}

const search = document.getElementById("fileSearch");
const category = document.getElementById("categoryFilter");

function filterFiles() {
  if (!search || !category) return;
  const q = search.value.toLowerCase().trim();
  document.querySelectorAll(".file-card").forEach((card) => {
    const matchesText = (card.dataset.search || "").includes(q) || card.textContent.toLowerCase().includes(q);
    const matchesCategory = category.value === "all" || card.dataset.category === category.value;
    card.style.display = matchesText && matchesCategory ? "" : "none";
  });
}
search?.addEventListener("input", filterFiles);
category?.addEventListener("change", filterFiles);

const authNav = document.getElementById("authNav");
const logoutBtn = document.getElementById("logoutBtn");
const accessBanner = document.getElementById("accessBanner");
const accessTitle = document.getElementById("accessTitle");
const accessText = document.getElementById("accessText");
const accessAction = document.getElementById("accessAction");

function updateAccessUI(session) {
  currentSession = session || null;
  const isLoggedIn = Boolean(currentSession);
  if (authNav) authNav.hidden = isLoggedIn;
  if (logoutBtn) logoutBtn.hidden = !isLoggedIn;

  if (accessBanner) {
    accessBanner.classList.toggle("unlocked", isLoggedIn);
    accessTitle.textContent = isLoggedIn ? "Akses download terbuka" : "Download area terkunci";
    accessText.textContent = isLoggedIn
      ? `Login sebagai ${currentSession.user.email}. Kamu bisa mengakses file anggota.`
      : "Masuk atau buat akun gratis untuk membuka akses unduhan.";
    accessAction.textContent = isLoggedIn ? "AKSES TERBUKA ✓" : "Login untuk akses ↗";
    accessAction.href = isLoggedIn ? "#downloads" : "login.html";
  }

  document.querySelectorAll(".download-action-label").forEach((label) => {
    label.textContent = isLoggedIn ? "Download file" : "Login untuk download";
  });
}

async function startDownload(link) {
  const storagePath = link.dataset.storagePath;
  if (!currentSession) {
    const next = new URL("index.html", window.location.href);
    next.searchParams.set("download", storagePath);
    const loginUrl = new URL("login.html", window.location.href);
    loginUrl.searchParams.set("next", next.pathname + next.search);
    window.location.href = loginUrl.href;
    return;
  }
  if (!window.LapakAuth || !window.LapakAuth.isConfigured()) {
    notify("Login belum dikonfigurasi. Periksa auth-config.js.");
    return;
  }

  link.classList.add("is-loading");
  try {
    const signedUrl = await window.LapakAuth.createDownloadUrl(storagePath);
    const downloadLink = document.createElement("a");
    downloadLink.href = signedUrl;
    downloadLink.download = link.dataset.fileName || "";
    downloadLink.rel = "noopener";
    document.body.appendChild(downloadLink);
    downloadLink.click();
    downloadLink.remove();
    notify("Link download privat berhasil dibuat.");
  } catch (error) {
    console.error(error);
    notify("File belum diunggah atau akses Storage belum diatur.");
  } finally {
    link.classList.remove("is-loading");
  }
}

document.querySelectorAll(".gated-download").forEach((link) => {
  link.addEventListener("click", (event) => {
    event.preventDefault();
    startDownload(link);
  });
});

logoutBtn?.addEventListener("click", async () => {
  try {
    await window.LapakAuth.signOut();
    updateAccessUI(null);
    notify("Kamu sudah keluar dari akun.");
  } catch (error) {
    notify(error.message || "Tidak bisa keluar. Coba lagi.");
  }
});

if (window.LapakAuth && window.LapakAuth.isConfigured()) {
  window.LapakAuth.getSession().then(updateAccessUI).catch(() => updateAccessUI(null));
  window.LapakAuth.onAuthStateChange((_event, session) => updateAccessUI(session));
} else {
  updateAccessUI(null);
}

const requestedDownload = new URLSearchParams(window.location.search).get("download");
if (requestedDownload) {
  const requestedLink = [...document.querySelectorAll(".gated-download")].find((link) => link.dataset.storagePath === requestedDownload);
  if (requestedLink) {
    requestedLink.scrollIntoView({ behavior: "smooth", block: "center" });
    setTimeout(() => notify("Login berhasil. Tekan Download file untuk melanjutkan."), 500);
  }
  history.replaceState({}, document.title, window.location.pathname + window.location.hash);
}

document.querySelectorAll(".social-card").forEach((card) => {
  card.addEventListener("click", (event) => {
    if (card.getAttribute("href") === "#") {
      event.preventDefault();
      notify("Tambahkan link akun sosial mediamu di index.html.");
    }
  });
});

document.getElementById("donateBtn")?.addEventListener("click", (event) => {
  if (event.currentTarget.getAttribute("href") === "#") {
    event.preventDefault();
    notify("Tambahkan link donasi pilihanmu di index.html.");
  }
});

document.getElementById("menuBtn")?.addEventListener("click", () => {
  notify("Gunakan bagian halaman untuk menjelajah.");
});
