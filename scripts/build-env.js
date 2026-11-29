/*
 * Menulis js/config/env.js dari environment variable.
 * Dipakai Vercel (buildCommand) dan bisa dijalankan lokal: `npm run build`.
 */
const fs = require('fs');
const path = require('path');

const envFile = path.join(__dirname, '..', '.env');
if (fs.existsSync(envFile)) {
  for (const line of fs.readFileSync(envFile, 'utf8').split(/\r?\n/)) {
    const clean = line.trim();
    if (!clean || clean.startsWith('#')) continue;
    const m = clean.match(/^([A-Z0-9_]+)\s*=\s*(.*)$/);
    if (!m || m[1] in process.env) continue;
    let val = m[2].trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    } else {
      val = val.replace(/\s+#.*$/, '').trim();
    }
    process.env[m[1]] = val;
  }
}

const env = {
  SUPABASE_URL: (process.env.SUPABASE_URL || '').trim(),
  SUPABASE_ANON_KEY: (process.env.SUPABASE_ANON_KEY || '').trim()
};

if (env.SUPABASE_ANON_KEY.startsWith('sb_secret_')) {
  console.error('ERROR: Jangan gunakan secret key di SUPABASE_ANON_KEY!');
  process.exit(1);
}
try {
  const payload = env.SUPABASE_ANON_KEY.split('.')[1];
  if (payload && JSON.parse(Buffer.from(payload, 'base64url').toString()).role === 'service_role') {
    console.error('ERROR: Terdeteksi service_role key di SUPABASE_ANON_KEY!');
    process.exit(1);
  }
} catch {}

if (process.env.VERCEL && (!env.SUPABASE_URL || !env.SUPABASE_ANON_KEY)) {
  console.error('ERROR: SUPABASE_URL dan SUPABASE_ANON_KEY wajib diisi di Vercel.');
  process.exit(1);
}

const outPath = path.join(__dirname, '..', 'js', 'config', 'env.js');
fs.mkdirSync(path.dirname(outPath), { recursive: true });
const out = `/* Dibuat otomatis oleh scripts/build-env.js — jangan diedit. */\nwindow.MOREVOCA_ENV = ${JSON.stringify(env, null, 2)};\n`;
fs.writeFileSync(outPath, out);

const ready = Boolean(env.SUPABASE_URL && env.SUPABASE_ANON_KEY);
console.log(ready ? 'env.js dibuat dengan akun Supabase dari environment.' : 'env.js dibuat kosong (mode data contoh).');
