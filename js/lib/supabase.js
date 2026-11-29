/*
 * Koneksi Supabase. Memakai nilai dari js/config/env.js.
 * Bila URL/key kosong, aplikasi tetap jalan dengan data contoh (window.db = null).
 */
(function () {
  const env = window.MOREVOCA_ENV || {};
  const url = String(env.SUPABASE_URL || '').trim();
  const key = String(env.SUPABASE_ANON_KEY || '').trim();
  const hasSdk = typeof window.supabase?.createClient === 'function';

  window.db = null;
  if (url && key && hasSdk) {
    try {
      window.db = window.supabase.createClient(url, key);
    } catch (err) {
      console.error('[Supabase] Gagal inisialisasi client:', err.message);
    }
  } else if (!hasSdk) {
    console.warn('[Supabase] SDK belum termuat.');
  }
  window.dbReady = !!window.db;
})();
