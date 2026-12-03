/* Data asli dari Supabase untuk halaman admin. */
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const BTN = 'bg-[#EA580C] hover:bg-[#C2410C] text-white';
const INPUT = 'w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#EA580C]/20 focus:border-[#EA580C]';
const EVENT_TYPES = ['Pernikahan', 'Akad', 'Resepsi', 'Prewedding', 'Lamaran', 'Lainnya'];

const store = { albums: [], photos: {}, packages: [], testimonials: [], inquiries: [], projects: [], payments: [], settings: null, user: null };

async function q(promise) {
  const { data, error } = await promise;
  if (error) { console.error(error); showToast('Gagal: ' + error.message, 'warning'); return null; }
  return data;
}
async function loadStore() {
  const [s, a, p, t, i, pr, pay] = await Promise.all([
    q(db.from('site_settings').select('*').eq('id', 1).maybeSingle()),
    q(db.from('albums').select('*').order('sort').order('created_at', { ascending: false })),
    q(db.from('packages').select('*').order('sort')),
    q(db.from('testimonials').select('*').order('created_at', { ascending: false })),
    q(db.from('inquiries').select('*, packages(name)').order('created_at', { ascending: false })),
    q(db.from('projects').select('*, packages(name)').order('event_date', { ascending: true, nullsFirst: false })),
    q(db.from('payments').select('*').order('paid_at', { ascending: false })),
  ]);
  store.settings = s || {}; store.albums = a || []; store.packages = p || []; store.testimonials = t || []; store.inquiries = i || []; store.projects = pr || []; store.payments = pay || [];
}
async function reload(table) {
  const map = { albums: () => db.from('albums').select('*').order('sort').order('created_at', { ascending: false }), packages: () => db.from('packages').select('*').order('sort'), testimonials: () => db.from('testimonials').select('*').order('created_at', { ascending: false }), inquiries: () => db.from('inquiries').select('*, packages(name)').order('created_at', { ascending: false }), projects: () => db.from('projects').select('*, packages(name)').order('event_date', { ascending: true, nullsFirst: false }), payments: () => db.from('payments').select('*').order('paid_at', { ascending: false }) };
  store[table] = (await q(map[table]())) || store[table];
  renderApp();
}

/* Foto: kecilkan di HP sebelum diunggah (maks 1800px, JPEG) */
async function compressImage(file, max = 1800, quality = 0.82) {
  try {
    const bmp = await createImageBitmap(file);
    const r = Math.min(1, max / Math.max(bmp.width, bmp.height));
    const c = document.createElement('canvas'); c.width = Math.round(bmp.width * r); c.height = Math.round(bmp.height * r);
    c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
    return await new Promise((res) => c.toBlob((b) => res(b || file), 'image/jpeg', quality));
  } catch { return file; }
}
async function uploadPhoto(file, folder) {
  const blob = await compressImage(file);
  const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.jpg`;
  const { error } = await db.storage.from('portfolio').upload(path, blob, { contentType: 'image/jpeg', cacheControl: '31536000' });
  if (error) { showToast('Upload gagal: ' + error.message, 'warning'); return null; }
  return { path, url: db.storage.from('portfolio').getPublicUrl(path).data.publicUrl };
}
function pathFromUrl(url) { const m = String(url || '').split('/object/public/portfolio/')[1]; return m ? decodeURIComponent(m) : null; }

const paidOf = (pid) => store.payments.filter((x) => x.project_id === pid).reduce((s, x) => s + Number(x.amount), 0);
const PROJ_STATUS = {
  booking:  ['Booking',      'bg-amber-50 text-amber-700'],
  dp:       ['DP masuk',     'bg-sky-50 text-sky-700'],
  foto:     ['Hari H',       'bg-purple-50 text-purple-700'],
  editing:  ['Editing',      'bg-violet-50 text-violet-700'],
  cetak:    ['Cetak',        'bg-blue-50 text-blue-700'],
  siap:     ['Hasil siap',   'bg-teal-50 text-teal-700'],
  diterima: ['Diterima',     'bg-lime-50 text-lime-700'],
  selesai:  ['Selesai',      'bg-emerald-50 text-emerald-700'],
  batal:    ['Batal',        'bg-slate-100 text-slate-500'],
};
