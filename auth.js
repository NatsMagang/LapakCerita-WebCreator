(() => {
  const config = window.LAPAK_AUTH_CONFIG || {};
  const hasPlaceholders = !config.supabaseUrl ||
    !config.supabaseAnonKey ||
    config.supabaseUrl.includes("YOUR_PROJECT_ID") ||
    config.supabaseAnonKey.includes("YOUR_SUPABASE_ANON_KEY");

  const ready = Boolean(
    window.supabase &&
    typeof window.supabase.createClient === "function" &&
    !hasPlaceholders
  );

  const client = ready
    ? window.supabase.createClient(config.supabaseUrl, config.supabaseAnonKey)
    : null;

  function requireClient() {
    if (!client) {
      throw new Error("Login belum dikonfigurasi. Isi Project URL dan anon key di auth-config.js terlebih dahulu.");
    }
    return client;
  }

  async function getSession() {
    if (!client) return null;
    const { data, error } = await client.auth.getSession();
    if (error) throw error;
    return data.session;
  }

  async function signIn(email, password) {
    const { data, error } = await requireClient().auth.signInWithPassword({ email, password });
    if (error) throw error;
    return data;
  }

  async function signUp(email, password, displayName) {
    const redirectTo = new URL("index.html", window.location.href).href;
    const { data, error } = await requireClient().auth.signUp({
      email,
      password,
      options: {
        data: { display_name: displayName },
        emailRedirectTo: redirectTo
      }
    });
    if (error) throw error;
    return data;
  }

  async function signOut() {
    const { error } = await requireClient().auth.signOut();
    if (error) throw error;
  }

  function onAuthStateChange(callback) {
    if (!client) return null;
    return client.auth.onAuthStateChange(callback);
  }

  async function createDownloadUrl(storagePath) {
    const bucket = config.storageBucket || "lapak-downloads";
    const { data, error } = await requireClient()
      .storage.from(bucket).createSignedUrl(storagePath, 60);
    if (error) throw error;
    return data.signedUrl;
  }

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
