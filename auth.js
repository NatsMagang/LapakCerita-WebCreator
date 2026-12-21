
(() => {
  "use strict";

  const config = window.LAPAK_AUTH_CONFIG || {};

  const hasPlaceholders =
    !config.supabaseUrl ||
    !config.supabaseAnonKey ||
    config.supabaseUrl.includes("YOUR_PROJECT_ID") ||
    config.supabaseAnonKey.includes("YOUR_SUPABASE_ANON_KEY");

  const ready = Boolean(
    window.supabase &&
    typeof window.supabase.createClient === "function" &&
    !hasPlaceholders
  );

  const client = ready
    ? window.supabase.createClient(
        config.supabaseUrl,
        config.supabaseAnonKey,
        {
          auth: {
            persistSession: true,
            autoRefreshToken: true,
            detectSessionInUrl: true
          }
        }
      )
    : null;

  function requireClient() {
    if (!client) {
      throw new Error(
        "Supabase belum dikonfigurasi. Periksa auth-config.js."
      );
    }

    return client;
  }

  // GET CURRENT SESSION
  async function getSession() {
    const supabaseClient = requireClient();

    const { data, error } =
      await supabaseClient.auth.getSession();

    if (error) throw error;

    return data.session;
  }

  // LOGIN
  async function signIn(email, password) {
    const { data, error } =
      await requireClient().auth.signInWithPassword({
        email: email.trim(),
        password
      });

    if (error) throw error;

    return data;
  }

  // REGISTER
  async function signUp(email, password, displayName) {
    const redirectTo =
      new URL("index.html", window.location.href).href;

    const { data, error } =
      await requireClient().auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            display_name: displayName.trim()
          },
          emailRedirectTo: redirectTo
        }
      });

    if (error) throw error;

    return data;
  }

  // LOGOUT
  async function signOut() {
    const { error } =
      await requireClient().auth.signOut();

    if (error) throw error;
  }

  // AUTH STATE LISTENER
  function onAuthStateChange(callback) {
    if (!client) return null;

    return client.auth.onAuthStateChange(callback);
  }

  // CREATE PRIVATE DOWNLOAD URL
  async function createDownloadUrl(storagePath, fileName) {
    const bucket =
      config.storageBucket || "lapak-downloads";

    if (!storagePath || typeof storagePath !== "string") {
      throw new Error("Lokasi file tidak valid.");
    }

    const { data, error } = await requireClient()
      .storage
      .from(bucket)
      .createSignedUrl(storagePath, 60, {
        download: fileName || true
      });

    if (error) throw error;

    if (!data || !data.signedUrl) {
      throw new Error("Signed URL tidak berhasil dibuat.");
    }

    return data.signedUrl;
  }

  // PUBLIC API
  window.LapakAuth = {
    isConfigured: () => Boolean(client),
    getSession,
    signIn,
    signUp,
    signOut,
    onAuthStateChange,
    createDownloadUrl
  };
})();
