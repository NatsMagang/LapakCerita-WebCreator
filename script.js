

"use strict";

// ==============================
// GLOBAL STATE
// ==============================

const toast = document.getElementById("toast");

let toastTimer = null;
let currentSession = null;
let sessionReady = false;
let authSubscription = null;

// ==============================
// NOTIFICATION
// ==============================

function notify(message) {
  if (!toast) return;

  toast.textContent = message;
  toast.classList.add("show");

  clearTimeout(toastTimer);

  toastTimer = setTimeout(() => {
    toast.classList.remove("show");
  }, 3000);
}

// ==============================
// SEARCH & CATEGORY FILTER
// ==============================

const search = document.getElementById("fileSearch");
const category = document.getElementById("categoryFilter");

function filterFiles() {
  if (!search || !category) return;

  const query = search.value.toLowerCase().trim();

  document.querySelectorAll(".file-card").forEach((card) => {
    const matchesText =
      (card.dataset.search || "").toLowerCase().includes(query) ||
      card.textContent.toLowerCase().includes(query);

    const matchesCategory =
      category.value === "all" ||
      card.dataset.category === category.value;

    card.style.display =
      matchesText && matchesCategory ? "" : "none";
  });
}

search?.addEventListener("input", filterFiles);
category?.addEventListener("change", filterFiles);

// ==============================
// AUTH ELEMENTS
// ==============================

const authNav = document.getElementById("authNav");
const logoutBtn = document.getElementById("logoutBtn");

const accessBanner = document.getElementById("accessBanner");
const accessTitle = document.getElementById("accessTitle");
const accessText = document.getElementById("accessText");
const accessAction = document.getElementById("accessAction");

// ==============================
// UPDATE AUTH UI
// ==============================

function updateAccessUI(session) {
  currentSession = session || null;

  const isLoggedIn = Boolean(currentSession);

  if (authNav) {
    authNav.hidden = isLoggedIn;
  }

  if (logoutBtn) {
    logoutBtn.hidden = !isLoggedIn;
  }

  if (accessBanner) {
    accessBanner.classList.toggle("unlocked", isLoggedIn);

    if (accessTitle) {
      accessTitle.textContent = isLoggedIn
        ? "Akses download terbuka"
        : "Download area terkunci";
    }

    if (accessText) {
      accessText.textContent = isLoggedIn
        ? `Login sebagai ${currentSession.user.email}. Kamu bisa mengakses file anggota.`
        : "Masuk atau buat akun gratis untuk membuka akses unduhan.";
    }

    if (accessAction) {
      accessAction.textContent = isLoggedIn
        ? "AKSES TERBUKA ✓"
        : "Login untuk akses ↗";

      accessAction.href = isLoggedIn
        ? "#downloads"
        : "login.html";
    }
  }

  document.querySelectorAll(".download-action-label").forEach((label) => {
    label.textContent = isLoggedIn
      ? "Download file"
      : "Login untuk download";
  });
}

// ==============================
// INITIALIZE AUTH
// ==============================

async function initializeAuth() {
  if (
    !window.LapakAuth ||
    !window.LapakAuth.isConfigured()
  ) {
    sessionReady = true;
    updateAccessUI(null);
    console.warn("Supabase Auth belum dikonfigurasi.");
    return;
  }

  try {
    const session = await window.LapakAuth.getSession();

    updateAccessUI(session);
  } catch (error) {
    console.error("Session error:", error);
    updateAccessUI(null);
  } finally {
    sessionReady = true;
  }

  // Listen for login/logout changes
  const subscription =
    window.LapakAuth.onAuthStateChange((event, session) => {
      updateAccessUI(session);
    });

  authSubscription =
    subscription?.data?.subscription || null;
}

// ==============================
// LOGIN REDIRECT
// ==============================

function redirectToLogin(storagePath) {
  const next = new URL(
    "index.html",
    window.location.href
  );

  next.searchParams.set("download", storagePath);

  const loginUrl = new URL(
    "login.html",
    window.location.href
  );

  loginUrl.searchParams.set(
    "next",
    next.pathname + next.search
  );

  window.location.href = loginUrl.href;
}

// ==============================
// DOWNLOAD SYSTEM
// ==============================

async function startDownload(link) {
  const storagePath = link.dataset.storagePath;
  const fileName = link.dataset.fileName || "";

  if (!storagePath) {
    notify("Lokasi file belum dikonfigurasi.");
    return;
  }

  if (link.dataset.busy === "true") {
    return;
  }

  if (!sessionReady) {
    notify("Sedang memeriksa akun. Tunggu sebentar...");
    return;
  }

  if (!currentSession) {
    redirectToLogin(storagePath);
    return;
  }

  if (
    !window.LapakAuth ||
    !window.LapakAuth.isConfigured()
  ) {
    notify("Supabase belum dikonfigurasi.");
    return;
  }

  link.dataset.busy = "true";
  link.classList.add("is-loading");
  link.setAttribute("aria-busy", "true");

  try {
    // Check session again before download
    const session = await window.LapakAuth.getSession();

    if (!session) {
      updateAccessUI(null);
      redirectToLogin(storagePath);
      return;
    }

    updateAccessUI(session);

    // Generate signed URL (60 seconds)
    const signedUrl =
      await window.LapakAuth.createDownloadUrl(
        storagePath,
        fileName
      );

    if (!signedUrl) {
      throw new Error("Signed URL tidak tersedia.");
    }

    // Trigger browser download
    const downloadLink = document.createElement("a");

    downloadLink.href = signedUrl;
    downloadLink.rel = "noopener";

    if (fileName) {
      downloadLink.download = fileName;
    }

    document.body.appendChild(downloadLink);
    downloadLink.click();
    downloadLink.remove();

    notify("Link download berhasil dibuat.");
  } catch (error) {
    console.error("Download error:", error);

    notify(
      error.message ||
      "Download gagal. Periksa file dan Storage Policy."
    );
  } finally {
    link.dataset.busy = "false";
    link.classList.remove("is-loading");
    link.removeAttribute("aria-busy");
  }
}

// ==============================
// DOWNLOAD BUTTON EVENTS
// ==============================

document.querySelectorAll(".gated-download").forEach((link) => {
  link.addEventListener("click", (event) => {
    event.preventDefault();
    startDownload(link);
  });
});

// ==============================
// LOGOUT
// ==============================

logoutBtn?.addEventListener("click", async () => {
  if (!window.LapakAuth || !window.LapakAuth.isConfigured()) {
    notify("Supabase belum dikonfigurasi.");
    return;
  }

  logoutBtn.disabled = true;

  try {
    await window.LapakAuth.signOut();

    updateAccessUI(null);

    notify("Kamu sudah keluar dari akun.");
  } catch (error) {
    console.error("Logout error:", error);

    notify(
      error.message || "Tidak bisa keluar. Coba lagi."
    );
  } finally {
    logoutBtn.disabled = false;
  }
});

// ==============================
// AUTH INITIALIZATION
// ==============================

initializeAuth();

// ==============================
// REQUESTED DOWNLOAD AFTER LOGIN
// ==============================

const requestedDownload =
  new URLSearchParams(window.location.search).get("download");

if (requestedDownload) {
  const requestedLink = [
    ...document.querySelectorAll(".gated-download")
  ].find((link) => {
    return link.dataset.storagePath === requestedDownload;
  });

  if (requestedLink) {
    requestedLink.scrollIntoView({
      behavior: "smooth",
      block: "center"
    });

    setTimeout(() => {
      notify(
        "Login berhasil. Tekan Download file untuk melanjutkan."
      );
    }, 500);
  }

  // Remove download parameter from address bar
  history.replaceState(
    {},
    document.title,
    window.location.pathname + window.location.hash
  );
}

// ==============================
// SOCIAL MEDIA
// ==============================

document.querySelectorAll(".social-card").forEach((card) => {
  card.addEventListener("click", (event) => {
    if (card.getAttribute("href") === "#") {
      event.preventDefault();

      notify(
        "Tambahkan link akun sosial mediamu di index.html."
      );
    }
  });
});

// ==============================
// DONATION
// ==============================

document.getElementById("donateBtn")?.addEventListener(
  "click",
  (event) => {
    if (event.currentTarget.getAttribute("href") === "#") {
      event.preventDefault();

      notify("Tambahkan link donasi pilihanmu di index.html.");
    }
  }
);

// ==============================
// MOBILE MENU
// ==============================

document.getElementById("menuBtn")?.addEventListener(
  "click",
  () => {
    notify("Gunakan bagian halaman untuk menjelajah.");
  }
);
