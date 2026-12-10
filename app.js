/* SIAP Data — frontend. Tahap 1: login + area operator/kepala sekolah. */
const $ = s => document.querySelector(s), esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const ST = { 'Menunggu': ['s0', '⏱'], 'Dalam proses': ['s1', '⟳'], 'Disetujui': ['s2', '✓'], 'Ditolak': ['s3', '✕'] };
const pill = s => `<span class="pill ${ST[s][0]}">${ST[s][1]} ${s}</span>`;
const F = (n, l, p, o = {}) => ({ n, l, p, ...o }), KELAS = F('x', '', '');
const BASE = {
  rombel: { t: 'Perbaikan salah rombel', i: '👥', d: 'Pindahkan siswa yang tercatat di kelas yang keliru.', f: [F('nama_siswa', 'Nama siswa', 'Contoh: Ahmad Fauzi Pratama'), F('nisn', 'NISN', '10 digit angka', { len: 10 }), F('nik', 'NIK', '16 digit angka', { len: 16 }), F('ttl', 'Tempat & tanggal lahir', 'Contoh: Bandung, 14 Mei 2015'), F('nama_ibu', 'Nama ibu', ''), F('kelas_seharusnya', 'Kelas seharusnya', 'Contoh: Kelas 4B')], j: 'nama_siswa' },
  guru: { t: 'Perbaikan data guru', i: '🧑‍🏫', d: 'Mutasi, pengajuan NUPTK, atau perbaikan identitas.', f: [F('jenis_pengajuan', 'Jenis pengajuan', '', { opt: ['Mutasi', 'Pengajuan NUPTK', 'Perbaikan identitas'] }), F('nama_guru', 'Nama guru', ''), F('nuptk', 'NUPTK', ''), F('nip', 'NIP', 'Boleh dikosongkan', { opsi: 1 }), F('nik', 'NIK', '16 digit angka', { len: 16 })], j: 'nama_guru' },
  reset: { t: 'Reset akun Dapodik guru', i: '🔑', d: 'Minta reset akun Dapodik milik guru.', f: [F('nama_guru', 'Nama guru', ''), F('nuptk_nik', 'NUPTK atau NIK', ''), F('alasan', 'Alasan reset', '', { area: 1 })], j: 'nama_guru' },
  kode: { t: 'Kode registrasi sekolah', i: '🏫', d: 'Minta kode registrasi baru untuk instalasi Dapodik.', f: [F('npsn_sekolah', 'NPSN', '8 digit'), F('nama_operator', 'Nama operator', ''), F('alasan', 'Alasan permintaan', '', { area: 1 })], j: 'nama_operator' },
  pdbaru: { t: 'Peserta didik baru', i: '🎓', d: 'Pengajuan input siswa baru atau mutasi masuk.', f: [F('nama_siswa', 'Nama siswa', ''), F('nisn', 'NISN', '10 digit angka', { len: 10 }), F('nik', 'NIK', '16 digit angka', { len: 16 }), F('ttl', 'Tempat & tanggal lahir', ''), F('nama_ibu', 'Nama ibu', ''), F('kelas_tujuan', 'Kelas tujuan', 'Contoh: Kelas 1A')], j: 'nama_siswa' }
};
const CF0 = { fz: 100, fs: 40, lp: 100, lb: 'membulat', lk: 0, font: 'Plus Jakarta Sans', ic: { dash: '🏠', tabel: '📥', semua: '📥', kanban: '🗂', akun: '👥', set: '⚙️', set_logo: '🖼', set_font: '🔤', set_ikon: '🧩', set_menu: '🗂', set_aman: '🔒', ajukan: '📝', status: '📋' }, off: [], jenis: [], icimg: {}, jic: {}, jimg: {} };
const cfMerge = c => ({ ...CF0, ...(c || {}), ic: { ...CF0.ic, ...((c || {}).ic || {}) } });
let CF = (() => { try { return cfMerge(JSON.parse(localStorage.getItem('cf'))); } catch (e) { return cfMerge(); } })();
let MENU;
function buildMenu() { // menu bawaan + menu buatan admin; jenis tak dikenal tidak membuat error
  const m = { ...BASE }; (CF.jenis || []).forEach(j => m[j.id] = { t: j.t, i: j.i || '📄', d: j.d || '', j: j.f[0].n, f: j.f.map(x => F(x.n, x.l, '', { len: x.y === 'angka' ? x.len : undefined, num: x.y === 'angka', opt: x.y === 'pilihan' ? x.o : undefined, area: x.y === 'area', opsi: !x.w })) });
  Object.keys(m).forEach(k => { const e = (CF.jic || {})[k] || m[k].i, g = (CF.jimg || {})[k]; m[k] = { ...m[k], e, i: g ? `<img class="mi" src="${esc(g)}" alt="">` : esc(e) }; }); // e = emoji, i = HTML ikon (gambar bila ada)
  MENU = new Proxy(m, { get: (t, k) => (k in t || typeof k === 'symbol') ? t[k] : { t: String(k), i: '📄', e: '📄', d: '', f: [], j: 'id' } });
}
buildMenu();
const ico = (key, fb) => key && CF.icimg && CF.icimg[key] ? `<img class="mi" src="${esc(CF.icimg[key])}" alt="">` : esc(key && CF.ic[key] ? CF.ic[key] : fb);
const aktif = () => Object.keys(MENU).filter(k => !(CF.off || []).includes(k));
const FONT_LIST = ['Plus Jakarta Sans', 'Inter', 'Poppins', 'Nunito', 'Roboto', 'Montserrat', 'Lato', 'Open Sans', 'Source Sans 3', 'Merriweather'];
function applyFont() { const f = FONT_LIST.includes(CF.font) ? CF.font : 'Plus Jakarta Sans'; if (f !== 'Plus Jakarta Sans') { let l = document.getElementById('gf'); if (!l) { l = document.createElement('link'); l.id = 'gf'; l.rel = 'stylesheet'; document.head.appendChild(l); } l.href = 'https://fonts.googleapis.com/css2?family=' + f.replace(/ /g, '+') + ':wght@400;500;600;700&display=swap'; } document.documentElement.style.setProperty('--zm', (CF.fz || 100) / 100); document.documentElement.style.setProperty('--ff', `"${f}",system-ui,-apple-system,"Segoe UI",sans-serif`); }
function setCfg(r) { BR = { v: r.v, nama: r.nama, sub: r.sub, logo: r.logo }; CF = cfMerge(r.cfg); try { localStorage.setItem('br', JSON.stringify(BR)); localStorage.setItem('cf', JSON.stringify(CF)); } catch (e) {} buildMenu(); applyFont(); paintBrand(); }
let BR = (() => { try { return JSON.parse(localStorage.getItem('br')); } catch (e) { return null; } })() || { v: '', nama: 'SIAP Data', sub: 'Dinas Pendidikan', logo: '' };
const imgSrc = () => BR.logo ? `<img src="${esc(BR.logo)}" alt="">` : '🗂';
const brandMark = sz => { const px = Math.round(CF.fs * sz / 40); return `<span class="bm ${BR.logo ? 'has' : ''} ${CF.lk ? 'bd' : ''}" data-s="${sz}" style="width:${px}px;height:${px}px;font-size:${px / 2}px">${imgSrc()}</span>`; };
const brandName = () => `<span><b class="bn">${esc(BR.nama)}</b><small class="bs mu">${esc(BR.sub)}</small></span>`;
function paintBrand() {
  const st = document.documentElement.style; st.setProperty('--lbr', { lingkaran: '50%', persegi: '0', membulat: '12px' }[CF.lb] || '12px'); st.setProperty('--lp', CF.lp + '%');
  document.querySelectorAll('.bm').forEach(e => { const px = Math.round(CF.fs * (+e.dataset.s || 40) / 40); e.style.width = e.style.height = px + 'px'; e.style.fontSize = px / 2 + 'px'; e.classList.toggle('has', !!BR.logo); e.classList.toggle('bd', !!CF.lk); e.innerHTML = imgSrc(); });
  document.querySelectorAll('.bn').forEach(e => e.textContent = BR.nama); document.querySelectorAll('.bs').forEach(e => e.textContent = BR.sub);
  document.title = BR.nama; let l = document.querySelector('link[rel=icon]'); if (!l) { l = document.createElement('link'); l.rel = 'icon'; document.head.appendChild(l); } if (BR.logo) l.href = BR.logo;
}
async function loadBrand() { try { const r = await (await fetch(APP_CONFIG.GAS_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action: 'publik', data: { v: BR.v } }) })).json(); if (r.success && !r.same) { setCfg(r); if (!S ? pg() !== 'login' : view !== 'form') render(); } } catch (e) {} }
const FONTS = { 'Standar': '"Plus Jakarta Sans",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif', 'Mudah dibaca': 'Verdana,Tahoma,sans-serif', 'Klasik': 'Georgia,"Times New Roman",serif', 'Monospasi': 'ui-monospace,Consolas,monospace' }, ZOOMS = { 'Kecil': .9, 'Normal': 1, 'Besar': 1.15, 'Sangat besar': 1.3 };
function tampil(set) { let t = {}; try { t = JSON.parse(localStorage.getItem('tamp') || '{}'); } catch (e) {} if (set) { t = { ...t, ...set }; try { localStorage.setItem('tamp', JSON.stringify(t)); } catch (e) {} } const r = document.documentElement.style;  return t; }
tampil(); applyFont(); paintBrand();
const pwBox = (id, ph = '', ac = 'new-password') => `<div class="pw"><input id="${id}" type="password" placeholder="${esc(ph)}" autocomplete="${ac}"><button type="button" class="eye" data-e="${id}" aria-label="Tampilkan sandi">👁</button></div>`;
document.addEventListener('click', e => { const b = e.target.closest('.eye'); if (!b) return; const i = document.getElementById(b.dataset.e), s = i.type === 'password'; i.type = s ? 'text' : 'password'; b.textContent = s ? '🙈' : '👁'; b.setAttribute('aria-label', s ? 'Sembunyikan sandi' : 'Tampilkan sandi'); i.focus(); });
let S = JSON.parse(localStorage.getItem('sesi') || 'null'), view = 'home', DATA = null;

// ---- API: dedupe baca + SWR localStorage ----
const inflight = {};
async function api(action, data, tok = true) {
  const k = action === 'list' ? 'list' : null;
  if (k && inflight[k]) return inflight[k];
  const p = fetch(APP_CONFIG.GAS_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action, token: tok ? S?.token : undefined, data }) })
    .then(r => r.json()).then(r => { if (r.code === 'AUTH') { logout(); } return r; })
    .catch(() => ({ success: false, message: 'Tidak bisa terhubung ke server. Periksa koneksi internet.' }));
  if (k) { inflight[k] = p; p.finally(() => delete inflight[k]); }
  return p;
}
function toast(m, err) { const t = $('#toast'); t.textContent = m; t.className = 'show' + (err ? ' err' : ''); clearTimeout(t._t); t._t = setTimeout(() => t.className = '', 3200); }
async function muat(force) { // render dari cache lokal dulu, lalu segarkan di latar
  const c = JSON.parse(localStorage.getItem('data_' + S.me.username) || 'null');
  if (c && !DATA) { DATA = c; render(); }
  if (!c || force || Date.now() - (c.at || 0) > 20000) { const r = await api('list'); if (r.success) { DATA = { rows: r.data, at: Date.now() }; localStorage.setItem('data_' + S.me.username, JSON.stringify(DATA)); render(); } else if (!c) { toast(r.message, 1); } }
}
function toggleTema() { const t = document.documentElement.dataset.tema === 'light' ? 'dark' : 'light'; document.documentElement.dataset.tema = t; try { localStorage.setItem('tema', t); } catch (e) {} document.querySelector('meta[name=theme-color]').content = t === 'light' ? '#F4F7FB' : '#05070D'; const b = document.getElementById('tm'); if (b && b.classList.contains('ib')) b.textContent = t === 'light' ? '☀️' : '🌙'; }
const logout = () => { localStorage.removeItem('sesi'); S = null; DATA = null; render(); };

// ---- Tampilan ----
function render() {
  const a = $('#app');
  document.body.classList.toggle('pub', !S); document.body.classList.toggle('sh', !!S); if (!S || S.me.role !== 'admin') document.body.classList.remove('adm');
  if (!S) return a.innerHTML = pubView(), bindPub();
  if (S.me.role === 'admin') return adminRender(a);
  const ok = S.me.role === 'operator', P = { home: 'Beranda', form: 'Ajukan Baru', list: 'Status Pengajuan' }; if (view === 'form' && !ok) view = 'home';
  const o = { act: view, crumb: P[view], ic: ico({ home: 'dash', form: 'ajukan', list: 'status' }[view], '📋'), body: ({ home: homeView, form: formView, list: listView })[view](), nama: S.me.sekolah, peran: ok ? 'Operator' : 'Kepala Sekolah', help: S.me.role, rr: render, go: k => { view = k; render(); window.scrollTo(0, 0); },
    menu: [{ k: 'home', i: ico('dash', '🏠'), l: 'Beranda' }, { g: 'p', i: ico('tabel', '📋'), l: 'Pengajuan', kids: [...(ok ? [{ k: 'form', i: ico('ajukan', '📝'), l: 'Ajukan Baru' }] : []), { k: 'list', i: ico('status', '📋'), l: 'Status Pengajuan' }] }] };
  a.innerHTML = shell(o); shellBind(a, o); if (view === 'form') bindForm();
}
function loginView() {
  return `<div class="card lc"><div style="display:flex;justify-content:center;margin-bottom:8px">${brandMark(64)}</div><h1 style="text-align:center">Masuk</h1><p class="mu">Pengajuan data sekolah, tercatat dan terpantau.</p>
  <label for="u">Nama pengguna <span class="req">*</span></label><input id="u" autocomplete="username" autocapitalize="none">
  <label for="p">Kata sandi <span class="req">*</span></label>${pwBox('p', '', 'current-password')}
  <button class="btn" id="go">Masuk</button><p class="mu" style="text-align:center">Akun didaftarkan oleh Admin Dapodik Dinas Pendidikan.</p></div>`;
}
function bindLogin() {
  const go = async () => { const b = $('#go'); b.disabled = true; b.textContent = 'Memproses…'; const r = await api('login', { username: $('#u').value, password: $('#p').value }, false); b.disabled = false; b.textContent = 'Masuk';
    if (!r.success) return toast(r.message, 1); S = { token: r.token, me: r.me }; localStorage.setItem('sesi', JSON.stringify(S)); view = 'home'; render(); muat(true); };
  $('#tm').onclick = toggleTema; $('#go').onclick = go; ['u', 'p'].forEach(i => $('#' + i).addEventListener('keydown', e => { if (e.key === 'Enter') go(); }));
}
const nav = () => { const ok = S.me.role === 'operator'; return `<nav>${[['home', '🏠', 'Beranda'], ...(ok ? [['form', '📝', 'Ajukan']] : []), ['list', '📋', 'Pengajuan'], ['tema', '🌓', 'Tema'], ['out', '👤', 'Keluar']].map(([k, i, l]) => `<button data-v="${k}" class="${view === k ? 'on' : ''}"><div>${ico(k === 'home' ? 'dash' : k === 'list' ? 'tabel' : '', i)}</div>${l}</button>`).join('')}</nav>`; };
function bindNav() { document.querySelectorAll('nav button').forEach(b => b.onclick = () => { if (b.dataset.v === 'tema') return toggleTema(); if (b.dataset.v === 'out') return logout(); view = b.dataset.v; render(); }); }
const rows = () => DATA?.rows || [], skel = () => '<div class="sk"></div>'.repeat(4);
function homeView() {
  const ok = S.me.role === 'operator', r = rows().slice(0, 5);
  return `<p class="mu">${new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</p><h1>Selamat datang,<br>${esc(S.me.sekolah)}</h1>
  ${ok ? `<h2>Buat pengajuan baru</h2><div class="grid">${aktif().map(k => `<div class="card jc" data-k="${k}" tabindex="0"><div class="ic">${MENU[k].i}</div><div><b>${MENU[k].t}</b><span class="mu">${MENU[k].d}</span></div></div>`).join('')}</div>` : '<p class="mu">Akun kepala sekolah: hanya melihat pengajuan sekolah Anda.</p>'}
  <h2>Pengajuan terbaru</h2>${DATA ? (r.length ? r.map(item).join('') : '<p class="mu">Belum ada pengajuan.</p>') : skel()}`;
}
const item = o => `<div class="card"><div class="row"><span class="mono mu">${esc(o.id)}</span>${pill(o.status)}</div><b>${esc(o[MENU[o.jenis].j])}</b><div class="mu">${MENU[o.jenis].t} · ${new Date(o.tanggal).toLocaleDateString('id-ID')}</div>${o.catatan ? `<div class="mu" style="margin-top:6px;border-top:1px solid var(--bd);padding-top:6px">Catatan: ${esc(o.catatan)}</div>` : ''}</div>`;
function listView() {
  const f = window.fs || 'Semua', r = rows().filter(o => f === 'Semua' || o.status === f);
  return `<h1>Pengajuan Saya</h1><p class="mu">${esc(S.me.sekolah)} · ${rows().length} pengajuan tercatat</p>
  <div class="row" style="flex-wrap:wrap;justify-content:flex-start;margin:12px 0">${['Semua', ...Object.keys(ST)].map(s => `<button class="pill ${s === f ? 's1' : ''}" style="background:none;min-height:36px;cursor:pointer;color:${s === f ? '' : 'var(--t2)'}" data-s="${s}">${s}</button>`).join('')}</div>
  ${DATA ? (r.length ? r.map(item).join('') : '<p class="mu">Tidak ada pengajuan pada status ini.</p>') : skel()}`;
}
document.addEventListener('click', e => { const j = e.target.closest('.jc'), s = e.target.closest('[data-s]'); if (j) { window.jk = j.dataset.k; view = 'form'; render(); } if (s) { window.fs = s.dataset.s; render(); } });
function formView() {
  const k = aktif().includes(window.jk) ? window.jk : aktif()[0], M = MENU[k];
  return `<h1>${M.t}</h1><p class="mu">Satu halaman, langsung tercatat.</p><div class="card"><label>Jenis pengajuan</label><select id="jk">${aktif().map(x => `<option value="${x}" ${x === k ? 'selected' : ''}>${MENU[x].t}</option>`).join('')}</select>
  <label>Nama sekolah</label><input value="${esc(S.me.sekolah)} (NPSN ${esc(S.me.npsn)}) 🔒" disabled>
  ${M.f.map(f => `<label for="f_${f.n}">${f.l}${f.opsi ? '' : ' <span class="req">*</span>'}</label>${f.opt ? `<select id="f_${f.n}">${f.opt.map(o => `<option>${esc(o)}</option>`).join('')}</select>` : f.area ? `<textarea id="f_${f.n}"></textarea>` : `<input id="f_${f.n}" placeholder="${esc(f.p)}" ${f.len ? 'inputmode="numeric" maxlength="' + f.len + '"' : f.num ? 'inputmode="numeric"' : ''}>`}<div class="mu" id="e_${f.n}" style="color:var(--rd)"></div>`).join('')}
  <label>Berkas pendukung <span class="mu">(opsional: KK, SK, surat keterangan · PDF/JPG/PNG maks. 5 MB)</span></label><input id="fl" type="file" accept=".pdf,.jpg,.jpeg,.png" style="padding-top:10px">
  <div id="dup"></div><button class="btn" id="kirim">Kirim pengajuan</button></div>`;
}
function bindForm() {
  $('#jk').onchange = e => { window.jk = e.target.value; render(); };
  const k = aktif().includes(window.jk) ? window.jk : aktif()[0], M = MENU[k];
  $('#kirim').onclick = async (ev, lanjut) => {
    const isi = {}; let bad = false;
    M.f.forEach(f => { const v = $('#f_' + f.n).value.trim(); isi[f.n] = v; const er = !v && !f.opsi ? 'Wajib diisi.' : (f.len || f.num) && v && !new RegExp(f.len ? '^\\d{' + f.len + '}$' : '^\\d+$').test(v) ? (f.len ? `Harus ${f.len} digit angka.` : 'Hanya boleh angka.') : ''; $('#e_' + f.n).textContent = er; if (er) bad = true; });
    if (bad) return toast('Periksa kolom yang bertanda merah.', 1);
    const b = $('#kirim'); b.disabled = true; b.textContent = 'Mengirim…'; let file;
    const fl = $('#fl').files[0];
    if (fl) { if (fl.size > 5 * 1048576) { b.disabled = false; b.textContent = 'Kirim pengajuan'; return toast('Berkas lebih dari 5 MB.', 1); } file = { name: fl.name, mime: fl.type, b64: await new Promise(r => { const x = new FileReader(); x.onload = () => r(x.result.split(',')[1]); x.readAsDataURL(fl); }) }; }
    const r = await api('submit', { jenis: k, isi, file, lanjut });
    b.disabled = false; b.textContent = 'Kirim pengajuan';
    if (r.dup) { $('#dup').innerHTML = `<div class="warn">⚠ ${esc(r.message)}</div><button class="btn g" id="tetap">Tetap kirim</button>`; $('#tetap').onclick = e => $('#kirim').onclick(e, true); return; }
    if (!r.success) return toast(r.message, 1);
    toast(`Tercatat: ${r.id} · Menunggu`); view = 'list'; window.fs = 'Semua'; muat(true); render();
  };
}
addEventListener('hashchange', () => { if (!S) { render(); window.scrollTo(0, 0); } });
addEventListener('DOMContentLoaded', () => { render(); if (S) muat(); loadBrand(); });

// ---- Halaman depan (publik): Beranda, Tentang, Login ----
const pg = () => { const h = location.hash.slice(1); return h === 'tentang' || h === 'login' ? h : 'beranda'; };
function pubView() {
  const p = pg(), L = (k, t) => `<a href="#${k}" class="nl ${p === k ? 'on' : ''}">${t}</a>`;
  const bar = `<header class="pnav"><a href="#beranda" class="brand">${brandMark(40)}${brandName()}</a><div class="pl">${L('beranda', 'Beranda')}${L('tentang', 'Tentang')}<a href="#login" class="btn sm lk">Login</a><button class="btn g sm" id="tm" aria-label="Ganti tema">🌓</button></div></header>`;
  const foot = `<footer class="mu" style="text-align:center;margin-top:32px;padding:16px 0">© ${new Date().getFullYear()} ${esc(BR.nama)} · ${esc(BR.sub)}</footer>`;
  if (p === 'login') return bar + loginView() + foot;
  if (p === 'tentang') return bar + `<section class="hero hb"><h1>Tentang ${esc(BR.nama)}</h1><p class="mu big">${esc(BR.nama)} adalah tempat resmi bagi sekolah untuk mengirim pengajuan data kepada Admin Dapodik di Dinas Pendidikan. Pengajuan yang dulu masuk lewat chat dan mudah hilang kini tercatat rapi, punya status yang jelas, dan bisa dilacak kapan saja.</p></section>
  <h2>Siapa yang memakai</h2><div class="gd">${[['🧑‍💼', 'Operator sekolah', 'Mengisi pengajuan, termasuk pengajuan untuk guru, dan memantau statusnya di akun sekolah.'], ['🏫', 'Kepala sekolah', 'Melihat pengajuan di sekolahnya sendiri beserta statusnya.'], ['🛠', 'Admin Dapodik', 'Memeriksa pengajuan dari semua sekolah, mengubah status, dan menulis catatan.']].map(([i, t, d]) => `<div class="card fc"><div class="ic">${i}</div><div><b>${t}</b><div class="mu">${d}</div></div></div>`).join('')}</div>
  <h2>Keamanan data</h2><div class="card"><p style="margin:0">Aplikasi hanya dapat dibuka dengan akun yang didaftarkan oleh Admin Dapodik. Setiap pengguna hanya melihat data sesuai perannya, dan data pribadi seperti NIK dan NISN tidak terbuka untuk umum.</p></div>
  <h2>Belum punya akun?</h2><div class="card"><p style="margin:0 0 12px">Akun sekolah didaftarkan oleh Admin Dapodik Dinas Pendidikan. Silakan hubungi admin melalui jalur resmi dinas untuk meminta akun.</p><a href="#login" class="btn lk">Sudah punya akun? Login</a></div>` + foot;
  return bar + `<section class="hero hb"><span class="pill">${esc(BR.sub)}</span><h1>Pengajuan data sekolah, tercatat dan terpantau</h1><p class="mu big">Ajukan perbaikan data siswa dan guru, reset akun Dapodik, kode registrasi sekolah, dan peserta didik baru dalam satu tempat. Tidak lagi hilang di chat.</p><div class="row" style="justify-content:flex-start;gap:12px;flex-wrap:wrap"><a href="#login" class="btn lk">Masuk ke aplikasi</a><a href="#tentang" class="btn g lk">Tentang aplikasi</a></div></section>
  <h2>Yang bisa diajukan</h2><div class="gd">${aktif().map(k => `<div class="card fc"><div class="ic">${MENU[k].i}</div><div><b>${MENU[k].t}</b><div class="mu">${MENU[k].d}</div></div></div>`).join('')}</div>
  <h2>Cara kerjanya</h2><div class="gd">${[['1', 'Isi pengajuan', 'Operator sekolah masuk, memilih jenis pengajuan, mengisi form, dan melampirkan berkas bila perlu.'], ['2', 'Diperiksa admin', 'Admin Dapodik memeriksa pengajuan, lalu mengubah status dan menulis catatan.'], ['3', 'Pantau statusnya', 'Sekolah melihat hasilnya di akun masing-masing, tanpa perlu bertanya lewat chat.']].map(([n, t, d]) => `<div class="card"><span class="pill s1">${n}</span><div><b>${t}</b></div><div class="mu">${d}</div></div>`).join('')}</div>
  <div class="card"><div class="row" style="justify-content:flex-start;gap:8px;flex-wrap:wrap"><b>Status pengajuan:</b>${Object.keys(ST).map(pill).join('')}</div></div>` + foot;
}
function bindPub() { $('#tm').onclick = toggleTema; if (pg() === 'login') bindLogin(); }

// ---- Kerangka halaman ala Verval PTK: sidebar kiri, bilah atas, banner biru ----
let sbHide = false; const sbOpen = {};
const SHELL_RE = /^\s*(?:<p class="mu">([\s\S]*?)<\/p>)?\s*<h1[^>]*>([\s\S]*?)<\/h1>\s*(?:<p class="mu"[^>]*>([\s\S]*?)<\/p>)?/;
const temaIc = () => document.documentElement.dataset.tema === 'light' ? '☀️' : '🌙';
function shell(o) { // o: { menu, act, crumb, ic, body, nama, peran, help }  — judul banner diambil dari <h1> di awal isi halaman
  let t = o.crumb, sub = '', body = o.body; const m = SHELL_RE.exec(body);
  if (m) { t = m[2].replace(/<br\s*\/?>/gi, ' '); sub = m[3] || m[1] || ''; body = body.slice(m[0].length); }
  const it = (x, kid) => `<button class="si ${kid ? 'kid' : ''} ${o.act === x.k ? 'on' : ''}" data-go="${x.k}"><span class="sic">${x.i}</span>${x.l}${x.badge ? `<span class="bd">${x.badge}</span>` : ''}</button>`;
  const gr = x => { const on = x.kids.some(c => c.k === o.act), op = sbOpen[x.g] ?? true; return `<button class="si ${on ? 'on' : ''}" data-gr="${x.g}"><span class="sic">${x.i}</span>${x.l}${x.badge ? `<span class="bd">${x.badge}</span>` : ''}<span class="mu" style="${x.badge ? '' : 'margin-left:auto'}">${op ? '▴' : '▾'}</span></button>${op ? `<div class="kids">${x.kids.map(c => it(c, 1)).join('')}</div>` : ''}`; };
  const ini = esc(((o.nama || '?').trim()[0] || '?').toUpperCase());
  return `<div class="app"><aside class="sb ${sbHide ? 'hide' : ''}" id="sb"><div class="sbh brand">${brandMark(40)}${brandName()}</div><div class="sec">Ruang kerja</div>${o.menu.map(x => x.kids ? gr(x) : it(x)).join('')}
  <div class="sbf"><button class="card pd" id="pdn"><span class="sic">📖</span><span><b style="display:block;font-size:14px">Perlu panduan?</b><small class="mu">Pelajari alur layanan ${esc(BR.nama)}</small></span></button><p class="mu" style="font-size:11px;margin:12px 4px 0">${esc(BR.sub)}</p></div></aside><div class="ov" id="ov"></div>
  <div class="mn"><header class="top"><button class="ib" id="hb" aria-label="Buka atau tutup menu">☰</button><div class="crumb mu">${esc(BR.nama)} <span>›</span> <b style="color:var(--tx)">${esc(o.crumb)}</b></div><div class="grow"></div>
  <button class="ib" id="tm" aria-label="Ganti tema">${temaIc()}</button><button class="ghost" id="pdn2">❔ <span>Panduan</span></button>
  <div class="usr"><button class="usb" id="ub"><span class="av">${ini}</span><span class="un"><b>${esc(o.nama)}</b><small class="mu">${esc(o.peran)}</small></span><span class="mu">▾</span></button><div class="ud" id="ud"><button id="kl">↩ Keluar</button></div></div></header>
  <main class="ct"><section class="bn2"><span class="bi">${o.ic}</span><div><small>${esc(BR.nama)} · ${esc(o.crumb)}</small><h1>${t}</h1>${sub ? `<p>${sub}</p>` : ''}</div></section>${body}</main></div></div>`;
}
function shellBind(a, o) {
  a.querySelectorAll('[data-go]').forEach(b => b.onclick = () => o.go(b.dataset.go));
  a.querySelectorAll('[data-gr]').forEach(b => b.onclick = () => { const g = b.dataset.gr; sbOpen[g] = !(sbOpen[g] ?? true); o.rr(); });
  const sb = $('#sb'), ov = $('#ov'), mob = () => innerWidth <= 900;
  $('#hb').onclick = () => { if (mob()) { sb.classList.toggle('show'); ov.classList.toggle('show'); } else { sbHide = !sbHide; sb.classList.toggle('hide', sbHide); } };
  ov.onclick = () => { sb.classList.remove('show'); ov.classList.remove('show'); };
  $('#tm').onclick = toggleTema; $('#pdn').onclick = $('#pdn2').onclick = () => showPanduan(o.help);
  $('#ub').onclick = e => { e.stopPropagation(); $('#ud').classList.toggle('open'); };
  $('#kl').onclick = () => { document.body.classList.remove('adm'); logout(); };
}
document.addEventListener('click', e => { if (!e.target.closest('.usr')) { const d = $('#ud'); if (d) d.classList.remove('open'); } });
function showPanduan(role) {
  const T = { admin: ['Periksa pengajuan di Semua Pengajuan atau Papan Kanban.', 'Buka pengajuan, ubah statusnya, lalu tulis catatan untuk sekolah.', 'Kelola akun dan tampilan aplikasi di menu Pengaturan.'], operator: ['Buka Pengajuan → Ajukan Baru, lalu pilih jenis pengajuan.', 'Isi form dan lampirkan berkas bila diperlukan, lalu kirim.', 'Pantau hasilnya di Status Pengajuan.'], kepsek: ['Buka Pengajuan → Status Pengajuan.', 'Anda dapat melihat semua pengajuan di sekolah Anda beserta statusnya.'] }[role] || [];
  const d = document.createElement('div'); d.className = 'mdl'; d.innerHTML = `<div class="card"><h2 style="margin:0 0 8px">Panduan singkat</h2><ol style="padding-left:20px;margin:0">${T.map(x => `<li>${esc(x)}</li>`).join('')}</ol><button class="btn" id="mdx">Mengerti</button></div>`;
  d.onclick = e => { if (e.target === d || e.target.id === 'mdx') d.remove(); }; document.body.appendChild(d);
}
