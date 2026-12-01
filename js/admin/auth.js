/* Login admin (Supabase Auth). Ubah ALLOW_REGISTER ke false setelah akun admin dibuat. */
const ALLOW_REGISTER = false;
let AUTH_MODE = 'login';
let authListenerBound = false;

function gateHtml(msg, isSuccess = false, prefillEmail = '') {
  const reg = ALLOW_REGISTER && AUTH_MODE === 'register';
  const safeEmail = esc(prefillEmail).replace(/"/g, '&quot;');
  const alertCls = isSuccess
    ? 'text-emerald-700 bg-emerald-50'
    : 'text-rose-600 bg-rose-50';

  return `<div class="min-h-screen flex items-center justify-center p-5 bg-[#F5F7FB]">
    <form onsubmit="submitAuth(event)" class="w-full max-w-sm bg-white rounded-3xl shadow-card border border-slate-100 p-7 space-y-4">
      <img src="assets/brand/logo-black.png" alt="Morevoca" class="h-6 w-auto">
      <div>
        <h1 class="text-xl font-extrabold text-slate-900">${reg ? 'Daftar admin' : 'Masuk admin'}</h1>
        <p class="text-xs text-slate-500 mt-1">${reg ? 'Akun pertama otomatis jadi admin.' : 'Khusus pemilik studio.'}</p>
      </div>
      ${msg ? `<p class="text-xs font-semibold ${alertCls} rounded-xl p-3">${esc(msg)}</p>` : ''}
      <input name="email" type="email" required autocomplete="email" value="${safeEmail}" placeholder="Email" class="${INPUT}">
      <input name="password" type="password" required minlength="6" autocomplete="${reg ? 'new-password' : 'current-password'}" placeholder="Kata sandi (min. 6 karakter)" class="${INPUT}">
      <button type="submit" class="w-full py-3 rounded-xl ${BTN} text-sm font-bold">${reg ? 'Daftar' : 'Masuk'}</button>
      ${ALLOW_REGISTER ? `<button type="button" onclick="AUTH_MODE='${reg ? 'login' : 'register'}';showGate()" class="w-full text-xs font-semibold text-[#DB2777]">${reg ? 'Sudah punya akun? Masuk' : 'Belum punya akun? Daftar'}</button>` : ''}
    </form>
  </div>`;
}

function showGate(msg, isSuccess = false, prefillEmail = '') {
  let g = document.getElementById('authGate');
  if (!g) {
    g = document.createElement('div');
    g.id = 'authGate';
    g.className = 'fixed inset-0 z-[100] overflow-y-auto bg-[#F5F7FB]';
    document.body.appendChild(g);
  }
  g.innerHTML = gateHtml(msg, isSuccess, prefillEmail);
}

function hideGate() {
  document.getElementById('authGate')?.remove();
}

async function submitAuth(e) {
  e.preventDefault();
  const f = e.target;
  const email = f.email.value.trim();
  const password = f.password.value;

  if (!window.db) {
    return showGate('Supabase belum dikonfigurasi (SUPABASE_URL / SUPABASE_ANON_KEY).', false, email);
  }

  const btn = f.querySelector('button[type=submit]');
  btn.disabled = true;
  btn.textContent = 'Memproses…';

  try {
    if (ALLOW_REGISTER && AUTH_MODE === 'register') {
      const { data, error } = await db.auth.signUp({ email, password });
      if (error) return showGate(error.message, false, email);
      if (!data.session) {
        AUTH_MODE = 'login';
        return showGate('Pendaftaran berhasil. Buka email untuk konfirmasi, lalu masuk.', true, email);
      }
    } else {
      const { error } = await db.auth.signInWithPassword({ email, password });
      if (error) {
        const errText = error.message.includes('Invalid') ? 'Email atau kata sandi salah.' : error.message;
        return showGate(errText, false, email);
      }
    }
    await bootAdmin();
  } catch (err) {
    showGate('Koneksi bermasalah. Periksa internet lalu coba lagi.', false, email);
  }
}

async function logout() {
  store.user = null;
  if (window.db) {
    await db.auth.signOut().catch(() => {});
  }
  location.reload();
}

async function bootAdmin() {
  if (!window.db) {
    showGate('Supabase belum dikonfigurasi (SUPABASE_URL / SUPABASE_ANON_KEY).');
    return;
  }

  if (!authListenerBound) {
    authListenerBound = true;
    db.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_OUT' && store.user) {
        store.user = null;
        showGate('Sesi berakhir, silakan masuk kembali.');
      }
    });
  }

  try {
    const { data: { user }, error: userErr } = await db.auth.getUser();
    if (userErr || !user) {
      showGate();
      return;
    }

    const { data: isAdmin, error: rpcErr } = await db.rpc('is_admin');
    if (rpcErr) {
      showGate('Gagal memverifikasi akses admin. Periksa koneksi internet lalu muat ulang.');
      return;
    }
    if (!isAdmin) {
      await db.auth.signOut().catch(() => {});
      AUTH_MODE = 'login';
      showGate('Akun ini bukan admin. Admin sudah terdaftar.');
      return;
    }

    store.user = user;
    document.querySelectorAll('[data-user-email]').forEach((el) => (el.textContent = user.email));
    document.querySelectorAll('[data-user-name]').forEach((el) => (el.textContent = user.email.split('@')[0]));

    await loadStore();
    hideGate();
    appState.activeTab = 'dashboard';
    document.getElementById('pageTitle').textContent = NAV_ITEMS[0].label;
    renderApp();
  } catch (err) {
    console.error('[Auth] Gagal memuat admin:', err);
    showGate('Gagal memuat data admin. Coba muat ulang halaman.');
  }
}
