/* SIAP Data — layar Admin (dashboard, tabel, kanban, detail, akun). Memakai helper dari app.js */
let icBaru = {}, jBaru = {}, imp = null; // ikon gambar tertunda & proses impor akun
let kol = [], mdef = {}; // pembuat menu pengajuan
let logoBaru; // undefined = logo tidak diubah, '' = hapus logo
sbOpen.s = false; // grup Pengaturan tertutup sampai dibuka
let av = 'dash', q = '', fst = 'Semua', fjn = 'Semua', AK = null, sel = null, pre = null;
const STS = Object.keys(ST), when = t => { const m = (Date.now() - new Date(t)) / 6e4; return m < 60 ? Math.max(1, m | 0) + ' mnt lalu' : m < 1440 ? (m / 60 | 0) + ' jam lalu' : (m / 1440 | 0) + ' hari lalu'; };
const cnt = s => rows().filter(o => o.status === s).length;

function adminRender(a) {
  document.body.classList.add('adm');
  const body = av.startsWith('set_') ? setV(av) : { dash: dashV, tabel: tabelV, kanban: kanbanV, akun: akunV }[av](), P = { dash: 'Beranda', tabel: 'Semua Pengajuan', kanban: 'Papan Kanban', akun: 'Kelola Akun', set_logo: 'Logo & Identitas', set_font: 'Font & Tampilan', set_ikon: 'Ikon Menu', set_menu: 'Menu Pengajuan', set_aman: 'Keamanan' };
  const o = { act: av, crumb: P[av], ic: ico({ tabel: 'semua' }[av] || av, '📌'), body, nama: 'Admin Dapodik', peran: 'Admin', help: 'admin', rr: () => adminRender(a), go: k => { av = k; if (k.startsWith('set_')) sbOpen.s = true; if (k === 'akun' && !AK) loadAk(); adminRender(a); window.scrollTo(0, 0); },
    menu: [{ k: 'dash', i: ico('dash', '🏠'), l: 'Beranda' }, { g: 'p', i: ico('tabel', '📥'), l: 'Pengajuan', badge: cnt('Menunggu') || '', kids: [{ k: 'tabel', i: ico('semua', '📥'), l: 'Semua Pengajuan' }, { k: 'kanban', i: ico('kanban', '🗂'), l: 'Papan Kanban' }] }, { k: 'akun', i: ico('akun', '👥'), l: 'Kelola Akun' }, { g: 's', i: ico('set', '⚙️'), l: 'Pengaturan', kids: [{ k: 'set_logo', i: ico('set_logo', '🖼'), l: 'Logo & Identitas' }, { k: 'set_font', i: ico('set_font', '🔤'), l: 'Font & Tampilan' }, { k: 'set_ikon', i: ico('set_ikon', '🧩'), l: 'Ikon Menu' }, { k: 'set_menu', i: ico('set_menu', '🗂'), l: 'Menu Pengajuan' }, { k: 'set_aman', i: ico('set_aman', '🔒'), l: 'Keamanan' }] }] };
  a.innerHTML = shell(o) + '<div class="dr" id="dr"></div>'; shellBind(a, o);
  if (av === 'tabel') bindTabel(); if (av === 'kanban') bindKanban(); if (av === 'akun') bindAkun(); if (av.startsWith('set_')) bindSet(); if (sel) openDr(sel, pre);
}
const skA = () => '<div class="sk"></div>'.repeat(3);

// ---- Beranda ----
function dashV() {
  if (!DATA) return skA(); const r = rows(), n = {};
  STS.forEach(s => n[s] = cnt(s));
  const hari = [...Array(7)].map((_, i) => { const d = new Date(Date.now() - (6 - i) * 864e5), k = d.toISOString().slice(0, 10); return [d.toLocaleDateString('id-ID', { weekday: 'short' }), r.filter(o => o.tanggal.slice(0, 10) === k).length]; });
  const mx = Math.max(1, ...hari.map(h => h[1])), pts = hari.map((h, i) => [20 + i * 90, 150 - h[1] / mx * 120]);
  const ln = pts.map(p => p.join(',')).join(' '), jn = Object.keys(MENU).map(k => [MENU[k].t, r.filter(o => o.jenis === k).length]), jm = Math.max(1, ...jn.map(x => x[1]));
  return `<p class="mu">${new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</p><h1>Selamat datang, Admin Dapodik</h1>
  <div class="cards4">${STS.map(s => `<div class="card"><span class="pill ${ST[s][0]}">${ST[s][1]} ${s}</span><b>${n[s]}</b><span class="mu">${s === 'Menunggu' ? 'Perlu diperiksa' : 'pengajuan'}</span></div>`).join('')}</div>
  <div class="two"><div class="card"><div class="row"><div><h2 style="margin:0">Pengajuan masuk</h2><span class="mu">7 hari terakhir · total ${r.length}</span></div></div>
    <svg viewBox="0 0 560 190" style="width:100%"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2F7BFF" stop-opacity=".4"/><stop offset="1" stop-color="#2F7BFF" stop-opacity="0"/></linearGradient></defs>
    <polygon points="${ln} ${pts[6][0]},150 ${pts[0][0]},150" fill="url(#g)"/><polyline points="${ln}" fill="none" stroke="#2F7BFF" stroke-width="3" stroke-linejoin="round" stroke-dasharray="1200" stroke-dashoffset="1200"><animate attributeName="stroke-dashoffset" to="0" dur=".9s" fill="freeze"/></polyline>
    ${pts.map((p, i) => `<circle cx="${p[0]}" cy="${p[1]}" r="4" fill="#2F7BFF"><title>${hari[i][0]}: ${hari[i][1]}</title></circle><text x="${p[0]}" y="176" style="fill:var(--t2)" font-size="12" text-anchor="middle">${hari[i][0]}</text>`).join('')}</svg></div>
  <div class="card"><h2 style="margin:0 0 8px">Perlu tindakan</h2>${r.filter(o => o.status === 'Menunggu').slice(-5).reverse().map(o => `<div class="row" style="border-bottom:1px solid var(--bd);padding:8px 0;cursor:pointer" data-o="${o.id}"><div><span class="mono mu">${o.id}</span><br><b>${esc(o.sekolah)}</b><div class="mu">${MENU[o.jenis].t}</div></div><span class="mu">${when(o.tanggal)}</span></div>`).join('') || '<p class="mu">Semua sudah diproses 🎉</p>'}</div></div>
  <div class="card"><h2 style="margin:0 0 8px">Pengajuan per jenis</h2>${jn.map(([t, c]) => `<div class="row"><span>${t}</span><b>${c}</b></div><div class="bar"><i style="width:${c / jm * 100}%"></i></div>`).join('')}</div>`;
}

// ---- Tabel ----
function tabelV() {
  if (!DATA) return skA();
  const r = rows().filter(o => (fst === 'Semua' || o.status === fst) && (fjn === 'Semua' || o.jenis === fjn) && (!q || [o.sekolah, o[MENU[o.jenis].j], o.nisn, o.nik, o.nuptk, o.id].join(' ').toLowerCase().includes(q)));
  return `<h1>Pengajuan</h1><p class="mu">Kelola dan proses pengajuan dari ${new Set(rows().map(o => o.npsn)).size} sekolah</p>
  <div class="row" style="gap:8px;flex-wrap:wrap"><input id="q" placeholder="Cari sekolah, nama, NISN, NIK, NUPTK…" value="${esc(q)}" style="flex:1;min-width:200px"><select id="fj" style="width:auto"><option>Semua</option>${Object.keys(MENU).map(k => `<option value="${k}" ${fjn === k ? 'selected' : ''}>${MENU[k].t}</option>`).join('')}</select></div>
  <div class="chips">${['Semua', ...STS].map(s => `<button class="pill ${s === fst ? 's1' : ''}" data-fs="${s}" style="${s === fst ? '' : 'color:var(--t2)'}">${s} (${s === 'Semua' ? rows().length : cnt(s)})</button>`).join('')}</div>
  <div class="card tw"><table><thead><tr><th>ID</th><th>Sekolah</th><th>Subjek</th><th>Jenis</th><th>Tanggal</th><th>Status</th></tr></thead><tbody>${r.slice(0, 100).map(o => `<tr data-o="${o.id}"><td class="mono">${o.id}</td><td>${esc(o.sekolah)}</td><td>${esc(o[MENU[o.jenis].j])}</td><td class="mu">${MENU[o.jenis].t}</td><td class="mu">${when(o.tanggal)}</td><td>${pill(o.status)}</td></tr>`).join('') || '<tr><td colspan="6" class="mu">Tidak ada pengajuan yang cocok.</td></tr>'}</tbody></table><p class="mu">Menampilkan ${Math.min(100, r.length)} dari ${r.length} pengajuan</p></div>`;
}
function bindTabel() {
  const rr = () => adminRender($('#app')); $('#q').oninput = e => { q = e.target.value.toLowerCase(); clearTimeout(window._qt); window._qt = setTimeout(() => { rr(); const i = $('#q'); i.focus(); i.setSelectionRange(99, 99); }, 250); };
  $('#fj').onchange = e => { fjn = e.target.value; rr(); }; document.querySelectorAll('[data-fs]').forEach(b => b.onclick = () => { fst = b.dataset.fs; rr(); });
}

// ---- Kanban ----
function kanbanV() {
  if (!DATA) return skA();
  return `<h1>Papan Kanban</h1><p class="mu">Geser kartu antar kolom atau tekan Ubah status</p><div class="kan">${STS.map(s => { const c = rows().filter(o => o.status === s).slice(0, 30);
    return `<div class="col" data-col="${s}"><div class="row"><b>${pill(s)}</b><span class="mu">${cnt(s)}</span></div><div style="margin-top:10px">${c.map(o => `<div class="kc" draggable="true" data-o="${o.id}"><div class="row"><span class="mono mu">${o.id}</span><span class="mu">${when(o.tanggal)}</span></div><b>${esc(o[MENU[o.jenis].j])}</b><div class="mu">${esc(o.sekolah)}</div><div class="row" style="margin-top:6px"><span class="mu">${MENU[o.jenis].t}</span><button class="btn g sm" data-u="${o.id}">⇄ Ubah</button></div></div>`).join('') || '<p class="mu" style="text-align:center;padding:40px 0">Tarik kartu ke sini</p>'}</div></div>`; }).join('')}</div>`;
}
function bindKanban() {
  document.querySelectorAll('.kc').forEach(k => k.ondragstart = e => e.dataTransfer.setData('t', k.dataset.o));
  document.querySelectorAll('.col').forEach(c => { c.ondragover = e => { e.preventDefault(); c.classList.add('ov'); }; c.ondragleave = () => c.classList.remove('ov');
    c.ondrop = e => { e.preventDefault(); c.classList.remove('ov'); const id = e.dataTransfer.getData('t'), o = rows().find(x => x.id === id); if (!o || o.status === c.dataset.col) return; if (c.dataset.col === 'Ditolak') return openDr(id, 'Ditolak'); simpan(id, c.dataset.col, o.catatan); }; });
  document.querySelectorAll('[data-u]').forEach(b => b.onclick = e => { e.stopPropagation(); openDr(b.dataset.u); });
}

// ---- Detail + simpan (optimistik) ----
document.addEventListener('click', e => { const o = e.target.closest('[data-o]'); if (o && document.body.classList.contains('adm') && !e.target.closest('[data-u]')) openDr(o.dataset.o); });
function openDr(id, st) {
  const o = rows().find(x => x.id === id); if (!o) return; sel = id; pre = st; const M = MENU[o.jenis], cur = st || o.status, dr = $('#dr');
  dr.innerHTML = `<div class="row"><span class="mono mu">${o.id}</span><button class="btn g sm" id="x">✕</button></div><h2 style="margin:8px 0 0">${esc(o[M.j])}</h2><p class="mu">${esc(o.sekolah)} · NPSN ${esc(o.npsn)} · ${M.t}</p>
  <div class="card">${Object.keys(o).filter(k => !['jenis', 'id', 'tanggal', 'npsn', 'sekolah', 'file_url', 'status', 'catatan', 'diperbarui'].includes(k) && o[k]).map(k => `<div class="row"><span class="mu">${k.replace(/_/g, ' ')}</span><span class="mono">${esc(o[k])}</span></div>`).join('')}</div>
  ${o.file_url ? `<a class="btn g" style="display:block;text-align:center;text-decoration:none;line-height:48px" href="${esc(o.file_url)}" target="_blank" rel="noopener">📎 Buka berkas pendukung</a>` : '<p class="mu">Tidak ada berkas pendukung.</p>'}
  <label>Ubah status</label><div class="seg" id="sg">${STS.map(s => `<button data-st="${s}" class="${s === cur ? 'on' : ''}">${ST[s][1]} ${s}</button>`).join('')}</div>
  <label>Catatan untuk sekolah ${cur === 'Ditolak' ? '<span class="req">* wajib</span>' : ''}</label><textarea id="ct" placeholder="Tulis catatan atau alasan penolakan…">${esc(o.catatan)}</textarea>
  <button class="btn" id="sv">Simpan</button><p class="mu" style="margin-top:14px">Diperbarui ${when(o.diperbarui)}</p>`;
  dr.classList.add('open'); let ns = cur;
  $('#x').onclick = () => { sel = pre = null; dr.classList.remove('open'); };
  $('#sg').onclick = e => { const b = e.target.closest('button'); if (!b) return; ns = b.dataset.st; document.querySelectorAll('#sg button').forEach(x => x.classList.toggle('on', x === b)); };
  $('#sv').onclick = () => { if (ns === 'Ditolak' && !$('#ct').value.trim()) return toast('Isi catatan alasan penolakan.', 1); simpan(id, ns, $('#ct').value); sel = pre = null; dr.classList.remove('open'); };
}
async function simpan(id, status, catatan) {
  const o = rows().find(x => x.id === id), lama = { status: o.status, catatan: o.catatan };
  o.status = status; o.catatan = catatan || ''; o.diperbarui = new Date().toISOString(); localStorage.setItem('data_' + S.me.username, JSON.stringify(DATA)); adminRender($('#app'));
  const r = await api('setStatus', { id, status, catatan });
  if (!r.success) { Object.assign(o, lama); adminRender($('#app')); return toast(r.message, 1); } toast('Status ' + id + ' → ' + status);
}

// ---- Akun ----
let rs = null, hs = null, amsg = '';
const TPL = 'sep=;\r\nusername;npsn;sekolah;peran;sandi\r\ncontoh.operator;20219384;SDN 01 Contoh;operator;\r\ncontoh.kepsek;20219384;SDN 01 Contoh;kepsek;Sandi1234\r\n';
function unduh(nama, teks) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\uFEFF' + teks], { type: 'text/csv;charset=utf-8' })); a.download = nama; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); }
function csvParse(t) { // mendukung pemisah ; , atau tab, tanda kutip, BOM, dan baris "sep=;" dari Excel
  const L = t.replace(/^\uFEFF/, '').split(/\r?\n/); let s = 0; while (s < L.length && /^sep=/i.test(L[s])) s++;
  const b = L.slice(s).join('\n'), h = b.split('\n')[0] || '', n = c => h.split(c).length - 1, dl = n(';') >= n(',') && n(';') >= n('\t') ? ';' : n(',') >= n('\t') ? ',' : '\t';
  const R = []; let r = [], f = '', q = false;
  for (let i = 0; i < b.length; i++) { const c = b[i];
    if (q) { if (c === '"') { if (b[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; }
    else if (c === '"') q = true; else if (c === dl) { r.push(f); f = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && b[i + 1] === '\n') i++; r.push(f); f = ''; R.push(r); r = []; } else f += c; }
  if (f || r.length) { r.push(f); R.push(r); }
  return R.filter(x => x.some(y => String(y).trim()));
}
function impBaca(teks) {
  const R = csvParse(teks); if (R.length < 2) throw new Error('Berkas kosong atau tidak ada baris data.');
  const H = R[0].map(x => String(x).trim().toLowerCase().replace(/[^a-z]/g, '')), col = (...n) => H.findIndex(h => n.includes(h));
  const iu = col('username', 'namapengguna', 'user'), inp = col('npsn'), isk = col('sekolah', 'namasekolah'), ir = col('peran', 'role'), ip = col('sandi', 'password', 'katasandi');
  if (iu < 0 || inp < 0 || isk < 0) throw new Error('Kolom username, npsn, dan sekolah wajib ada. Gunakan format dari tombol "Unduh format".');
  const seen = {}, ada = new Set((AK || []).map(a => a.username.toLowerCase()));
  const rows = R.slice(1, 1001).map((r, n) => ({ u: (r[iu] || '').trim(), n: (r[inp] || '').replace(/\s/g, ''), s: (r[isk] || '').trim(), r: ir >= 0 ? (r[ir] || '').trim() : '', p: ip >= 0 ? (r[ip] || '').trim() : '', no: n + 2 })).filter(o => !/^contoh/i.test(o.u));
  rows.forEach(o => { const lo = o.u.toLowerCase(); o.e = !/^[A-Za-z0-9._-]{3,40}$/.test(o.u) ? 'Nama pengguna tidak valid' : !/^\d{5,12}$/.test(o.n) ? 'NPSN harus angka' : o.s.length < 3 ? 'Nama sekolah kosong' : (o.r && !/^(operator|kepsek|kepala ?sekolah)$/i.test(o.r)) ? 'Peran harus operator/kepsek' : (o.p && !(o.p.length >= 8 && /\d/.test(o.p) && /[A-Za-z]/.test(o.p))) ? 'Sandi min. 8 karakter, huruf & angka' : seen[lo] ? 'Duplikat di berkas' : ada.has(lo) ? 'Sudah terdaftar' : ''; seen[lo] = 1; });
  if (!rows.length) throw new Error('Tidak ada baris data (baris contoh dilewati).');
  return rows;
}
function impView() {
  if (!imp) return '';
  if (imp.err) return `<div class="warn">⚠ ${esc(imp.err)}</div>`;
  if (imp.jalan) return `<p class="mu" id="impp" style="margin-top:12px">Memproses…</p>`;
  if (imp.hasil) { const ok = imp.hasil.filter(h => h.ok), gl = imp.hasil.filter(h => !h.ok);
    return `<div class="card" style="margin-top:12px"><b>Selesai: ${ok.length} akun berhasil dibuat${gl.length ? `, ${gl.length} gagal` : ''}.</b>${gl.length ? `<div class="mu" style="margin-top:6px">${gl.slice(0, 10).map(h => esc(h.u) + ': ' + esc(h.m)).join('<br>')}</div>` : ''}<div class="warn">Sandi yang dibuat otomatis hanya tampil sekali. Unduh daftarnya sekarang dan simpan dengan aman.</div><div class="row" style="gap:8px;justify-content:flex-start;margin-top:8px;flex-wrap:wrap"><button class="btn sm" id="iun">⬇ Unduh daftar akun & sandi</button><button class="btn g sm" id="itu">Tutup</button></div></div>`; }
  const v = imp.rows.filter(r => !r.e), x = imp.rows.length - v.length;
  return `<div style="margin-top:12px"><b>${imp.rows.length} baris dibaca: <span style="color:var(--gr)">${v.length} siap</span>${x ? `, <span style="color:var(--rd)">${x} bermasalah (dilewati)</span>` : ''}</b>
  <div class="tw" style="max-height:320px;overflow:auto"><table><thead><tr><th>Baris</th><th>Username</th><th>NPSN</th><th>Sekolah</th><th>Peran</th><th>Sandi</th><th>Status</th></tr></thead><tbody>${imp.rows.slice(0, 150).map(o => `<tr style="cursor:default"><td class="mono">${o.no}</td><td class="mono">${esc(o.u)}</td><td class="mono">${esc(o.n)}</td><td>${esc(o.s)}</td><td>${/kepala|kepsek/i.test(o.r) ? 'Kepala sekolah' : 'Operator'}</td><td class="mu">${o.p ? 'sesuai berkas' : 'acak'}</td><td>${o.e ? `<span style="color:var(--rd)">✕ ${esc(o.e)}</span>` : '<span style="color:var(--gr)">✓ siap</span>'}</td></tr>`).join('')}</tbody></table></div>
  <div class="row" style="gap:8px;justify-content:flex-start;margin-top:10px;flex-wrap:wrap"><button class="btn sm" id="iok" ${v.length ? '' : 'disabled'}>Impor ${v.length} akun</button><button class="btn g sm" id="iba">Batal</button></div></div>`;
}
async function impJalan() {
  const valid = imp.rows.filter(r => !r.e); imp = { jalan: true, info: valid, hasil: [] }; adminRender($('#app'));
  const bag = []; for (let i = 0; i < valid.length; i += 15) bag.push(valid.slice(i, i + 15)); let idx = 0, sel = 0; const hasil = [];
  const kerja = async () => { while (idx < bag.length) { const b = bag[idx++], r = await api('akunImpor', { baris: b.map(x => ({ u: x.u, n: x.n, s: x.s, r: x.r, p: x.p })) });
    if (r.success) hasil.push(...r.hasil); else b.forEach(x => hasil.push({ u: x.u, ok: false, m: r.message })); sel += b.length; const p = $('#impp'); if (p) p.textContent = `Memproses ${sel} dari ${valid.length} akun…`; } };
  await Promise.all([kerja(), kerja(), kerja()]);
  imp = { info: valid, hasil }; await loadAk(); adminRender($('#app')); toast('Impor selesai.');
}
function impUnduh() {
  const cell = v => { let s = String(v ?? ''); if (/^[=+\-@]/.test(s)) s = "'" + s; return '"' + s.replace(/"/g, '""') + '"'; }, info = {}; imp.info.forEach(r => info[r.u] = r);
  const L = ['username;npsn;sekolah;peran;sandi']; imp.hasil.filter(h => h.ok).forEach(h => { const i = info[h.u] || {}; L.push([h.u, i.n, i.s, h.r, h.gen ? h.sandi : '(sesuai berkas)'].map(cell).join(';')); });
  unduh('daftar-akun-dan-sandi.csv', 'sep=;\r\n' + L.join('\r\n'));
}
async function loadAk() { const r = await api('akunList'); if (r.success) { AK = r.data; adminRender($('#app')); } else toast(r.message, 1); }
function akunV() {
  return `<h1>Kelola Akun</h1><p class="mu">${AK ? AK.length : '…'} akun operator & kepala sekolah</p>
  <div class="card"><div class="row" style="gap:8px;flex-wrap:wrap"><input id="au" placeholder="Nama pengguna" style="flex:1;min-width:140px"><input id="an" placeholder="NPSN" style="flex:1;min-width:100px" inputmode="numeric"><input id="as" placeholder="Nama sekolah" style="flex:2;min-width:160px"><select id="ar" style="width:auto"><option value="operator">Operator</option><option value="kepsek">Kepala sekolah</option></select><div style="flex:2;min-width:200px">${pwBox('ap', 'Sandi (kosongkan = acak)')}</div><button class="btn sm" id="at">+ Tambah akun</button></div><div id="am">${amsg}</div></div>
  <div class="card"><h2 style="margin:0 0 4px">Impor akun operator sekaligus</h2><p class="mu" style="margin-top:0">1) Unduh format · 2) isi di Excel atau Google Sheets, simpan sebagai CSV · 3) unggah di sini. Baris contoh dilewati otomatis.</p>
  <div class="row" style="justify-content:flex-start;gap:8px;flex-wrap:wrap"><button class="btn g sm" id="ifm">⬇ Unduh format (CSV)</button><input type="file" id="iff" accept=".csv,.txt,text/csv" style="flex:1;min-width:200px;padding-top:10px"></div><div id="imv">${impView()}</div></div>
  ${rs ? `<div class="card"><b>Reset sandi: ${esc(rs)}</b><div class="row" style="gap:8px;flex-wrap:wrap;margin-top:8px"><div style="flex:1;min-width:200px">${pwBox('rp', 'Ketik sandi baru (kosongkan = acak)')}</div><button class="btn sm" id="rok">Simpan sandi</button><button class="btn g sm" id="rx">Batal</button></div><p class="mu">Minimal 8 karakter, berisi huruf dan angka.</p></div>` : ''}
  ${hs ? `<div class="card" style="border-color:var(--rd)"><b>Hapus akun ${esc(hs)}?</b><p class="mu">Akun ini tidak bisa masuk lagi. Pengajuan yang sudah dikirim sekolahnya tetap tersimpan. Tindakan ini tidak bisa dibatalkan.</p><div class="row" style="gap:8px;justify-content:flex-start"><button class="btn sm" id="hok" style="background:var(--rd);width:auto">Ya, hapus akun</button><button class="btn g sm" id="hx">Batal</button></div></div>` : ''}
  <div class="card tw">${AK ? `<table><thead><tr><th>Sekolah</th><th>NPSN</th><th>Peran</th><th>Status</th><th></th></tr></thead><tbody>${AK.map(a => `<tr style="cursor:default"><td>${esc(a.sekolah)}<div class="mu mono">${esc(a.username)}</div></td><td class="mono">${esc(a.npsn)}</td><td>${a.role === 'kepsek' ? 'Kepala sekolah' : 'Operator'}</td><td><button class="pill ${a.aktif ? 's2' : ''}" style="background:none;cursor:pointer;min-height:32px" data-t="${esc(a.username)}">${a.aktif ? '● Aktif' : '⊘ Nonaktif'}</button></td><td style="white-space:nowrap"><button class="btn g sm" data-r="${esc(a.username)}">↻ Reset sandi</button> <button class="btn g sm" data-h="${esc(a.username)}" style="color:var(--rd)">🗑 Hapus</button></td></tr>`).join('') || '<tr><td colspan="5" class="mu">Belum ada akun.</td></tr>'}</tbody></table>` : skA()}</div>`;
}
function bindAkun() {
  $('#ifm').onclick = () => unduh('format-impor-akun.csv', TPL);
  $('#iff').onchange = async e => { const f = e.target.files[0]; if (!f) return; try { imp = { rows: impBaca(await f.text()) }; } catch (x) { imp = { err: x.message }; } adminRender($('#app')); };
  [['iba', () => { imp = null; adminRender($('#app')); }], ['itu', () => { imp = null; adminRender($('#app')); }], ['iun', impUnduh], ['iok', impJalan]].forEach(([id, fn]) => { const el = $('#' + id); if (el) el.onclick = fn; });
  $('#at').onclick = async () => { const r = await api('akunTambah', { username: $('#au').value.trim(), npsn: $('#an').value.trim(), sekolah: $('#as').value.trim(), role: $('#ar').value, sandi: $('#ap').value }); if (!r.success) return toast(r.message, 1); amsg = `<div class="warn">${esc(r.message)} Sandi: <b class="mono">${esc(r.sandi)}</b></div>`; loadAk(); };
  document.querySelectorAll('[data-t]').forEach(b => b.onclick = async () => { const a = AK.find(x => x.username === b.dataset.t); a.aktif = !a.aktif; adminRender($('#app')); const r = await api('akunUbah', { username: a.username, aktif: a.aktif }); if (!r.success) { a.aktif = !a.aktif; adminRender($('#app')); toast(r.message, 1); } });
  document.querySelectorAll('[data-r]').forEach(b => b.onclick = () => { rs = b.dataset.r; hs = null; amsg = ''; adminRender($('#app')); const i = $('#rp'); if (i) i.focus(); });
  document.querySelectorAll('[data-h]').forEach(b => b.onclick = () => { hs = b.dataset.h; rs = null; amsg = ''; adminRender($('#app')); });
  if (hs) { $('#hx').onclick = () => { hs = null; adminRender($('#app')); };
    $('#hok').onclick = async () => { const u = hs, bak = AK; AK = AK.filter(x => x.username !== u); hs = null; adminRender($('#app')); const r = await api('akunHapus', { username: u }); if (!r.success) { AK = bak; adminRender($('#app')); toast(r.message, 1); } else toast('Akun ' + u + ' dihapus.'); }; }
  if (rs) { $('#rx').onclick = () => { rs = null; adminRender($('#app')); };
    $('#rok').onclick = async () => { const r = await api('akunUbah', { username: rs, resetSandi: true, sandiBaru: $('#rp').value }); if (!r.success) return toast(r.message, 1); amsg = `<div class="warn">${esc(rs)} — ${esc(r.message)} Sandi: <b class="mono">${esc(r.sandi)}</b></div>`; rs = null; adminRender($('#app')); }; }
}

// ---- Pengaturan ----
const ICN = [['dash', 'Beranda'], ['tabel', 'Pengajuan (grup)'], ['semua', 'Semua Pengajuan'], ['kanban', 'Papan Kanban'], ['akun', 'Kelola Akun'], ['set', 'Pengaturan (grup)'], ['set_logo', 'Logo & Identitas'], ['set_font', 'Font & Tampilan'], ['set_ikon', 'Ikon Menu'], ['set_menu', 'Menu Pengajuan'], ['set_aman', 'Keamanan'], ['ajukan', 'Ajukan Baru (operator)'], ['status', 'Status Pengajuan (operator)']];
const EMO = `<datalist id="emo">${['🏠', '📥', '🗂', '👥', '⚙️', '📋', '📊', '🔔', '🏫', '📁', '📝', '🔑', '🧾', '📌', '⭐', '🎓', '📣', '🛠'].map(e => `<option value="${e}">`).join('')}</datalist>`;
function setV(sec) {
  const tm = document.documentElement.dataset.tema, lg = logoBaru === undefined ? BR.logo : logoBaru;
  const S_ = {
    set_logo: () => `<h1>Logo & Identitas</h1><p class="mu">Ganti logo, nama aplikasi, dan bentuk bingkai logo</p>
  <div class="card"><div class="row" style="justify-content:flex-start;gap:16px;flex-wrap:wrap"><span class="pv ${lg ? 'has' : ''} ${CF.lk ? 'bd' : ''}" id="lgp" style="width:72px;height:72px;font-size:34px">${lg ? `<img src="${esc(lg)}" alt="">` : '🗂'}</span>
  <div style="flex:1;min-width:220px"><input id="lgf" type="file" accept="image/png,image/jpeg,image/webp" style="padding-top:10px"><button class="btn g sm" id="lgx" style="margin-top:8px">Hapus logo</button><p class="mu" style="margin:8px 0 0">PNG, JPG, atau WebP. Otomatis diperkecil.</p></div></div>
  <label>Nama aplikasi</label><input id="bnm" maxlength="40" value="${esc(BR.nama)}"><label>Subjudul</label><input id="bsb" maxlength="60" value="${esc(BR.sub)}">
  <label>Ukuran bingkai logo: <b id="fsv">${CF.fs}</b> px</label><input type="range" id="fs" min="28" max="96" value="${CF.fs}">
  <label>Ukuran logo di dalam bingkai: <b id="lpv">${CF.lp}</b>%</label><input type="range" id="lp" min="40" max="100" value="${CF.lp}">
  <label>Bentuk bingkai</label><select id="lb">${[['membulat', 'Sudut membulat'], ['lingkaran', 'Lingkaran'], ['persegi', 'Persegi']].map(([v, t]) => `<option value="${v}" ${CF.lb === v ? 'selected' : ''}>${t}</option>`).join('')}</select>
  <label style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="lk" ${CF.lk ? 'checked' : ''}> Beri garis tepi pada bingkai</label>
  <button class="btn" id="bsv">Simpan logo & identitas</button></div>`,
    set_font: () => `<h1>Font & Tampilan</h1><p class="mu">Jenis dan ukuran font berlaku untuk semua pengguna aplikasi</p>
  <div class="card"><label>Tema (hanya di perangkat ini)</label><div class="seg" id="sgt"><button data-th="light" class="${tm === 'light' ? 'on' : ''}">☀️ Terang</button><button data-th="dark" class="${tm !== 'light' ? 'on' : ''}">🌙 Gelap</button></div>
  <label>Jenis font</label><select id="fnt">${FONT_LIST.map(f => `<option ${CF.font === f ? 'selected' : ''}>${f}</option>`).join('')}</select>
  <label>Ukuran font aplikasi: <b id="fzv">${CF.fz}</b>%</label><input type="range" id="fz" min="80" max="160" step="5" value="${CF.fz}">
  <div class="card" style="margin:12px 0 0"><b>Contoh tampilan</b><p style="margin:6px 0 0">Pengajuan perbaikan data siswa SDN 01 Sukamaju, NISN 0094827163.</p></div>
  <button class="btn" id="fnv">Simpan font & ukuran</button></div>`,
    set_ikon: () => `<h1>Ikon Menu</h1><p class="mu">Ganti ikon semua menu di sidebar: ketik emoji, atau unggah gambar sendiri</p>
  <div class="card"><div class="g2">${ICN.map(([k, l]) => `<div class="card" style="padding:10px;margin:0"><span class="mu">${l}</span><div class="row" style="justify-content:flex-start;gap:8px;margin:6px 0"><span class="mi-pv" id="icp_${k}">${icPrev(k)}</span><input data-ic="${k}" value="${esc(CF.ic[k])}" maxlength="8" list="emo"></div><input type="file" data-icf="${k}" accept="image/png,image/jpeg,image/webp" style="padding-top:10px;height:44px;font-size:12px"><button class="btn g sm" data-icx="${k}" style="margin-top:6px">Hapus gambar</button></div>`).join('')}</div>${EMO}
  <button class="btn" id="isv">Simpan ikon</button></div>`,
    set_menu: () => `<h1>Menu Pengajuan</h1><p class="mu">Aktifkan, nonaktifkan, atau tambah menu pengajuan baru dengan kolom sendiri</p>
  <div class="card">${Object.keys(MENU).map(k => { const off = (CF.off || []).includes(k); return `<div class="row" style="padding:8px 0;border-bottom:1px solid var(--bd)"><span style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><span class="mi-pv" id="jp_${k}">${jPrev(k)}</span><input data-ji="${k}" value="${esc(MENU[k].e)}" maxlength="8" list="emo" aria-label="Ikon emoji" style="width:64px;height:40px;text-align:center;padding:0"><label class="btn g sm" style="margin:0;cursor:pointer">⬆ Unggah<input type="file" data-jf="${k}" accept="image/png,image/jpeg,image/webp" style="display:none"></label><button class="btn g sm" data-jx="${k}">Hapus gambar</button><b style="font-weight:600">${esc(MENU[k].t)}</b>${BASE[k] ? '' : ' <span class="mu">(baru)</span>'}</span><button class="pill ${off ? '' : 's2'}" style="background:none;cursor:pointer;min-height:32px" data-mt="${k}">${off ? '⊘ Nonaktif' : '● Aktif'}</button></div>`; }).join('')}
  <p class="mu" style="margin:12px 0 0">Ikon tiap menu: ketik emoji atau unggah gambar sendiri (PNG, JPG, WebP).</p><button class="btn" id="jsv">Simpan ikon menu pengajuan</button><button class="btn g" id="mtb">+ Tambah menu pengajuan</button><div id="mtf"></div>${EMO}</div>`,
    set_aman: () => `<h1>Keamanan</h1><p class="mu">Ganti sandi akun admin</p>
  <div class="card"><label>Sandi saat ini</label>${pwBox('pl', '', 'current-password')}<label>Sandi baru</label>${pwBox('pb', 'Minimal 8 karakter, huruf dan angka')}<label>Ulangi sandi baru</label>${pwBox('pu')}<button class="btn" id="psv">Simpan sandi baru</button></div>`
  };
  return (S_[sec] || S_.set_logo)();
}
function builder() {
  const T = [['teks', 'Teks'], ['angka', 'Angka'], ['pilihan', 'Pilihan'], ['area', 'Teks panjang']];
  $('#mtf').innerHTML = `<div class="card" style="margin-top:12px"><label>Nama menu <span class="req">*</span></label><input data-m="t" maxlength="40" placeholder="Contoh: Pengajuan Cuti" value="${esc(mdef.t)}"><label>Deskripsi singkat</label><input data-m="d" maxlength="100" value="${esc(mdef.d)}"><label>Ikon</label><input data-m="i" maxlength="8" list="emo" value="${esc(mdef.i)}" style="width:120px"><label>Kolom isian</label>
  ${kol.map((x, i) => `<div class="card" style="padding:10px"><div class="row" style="gap:8px;flex-wrap:wrap"><input data-k="${i}" data-p="l" placeholder="Nama kolom" value="${esc(x.l)}" style="flex:2;min-width:140px"><select data-k="${i}" data-p="y" style="flex:1;min-width:120px">${T.map(([v, t]) => `<option value="${v}" ${x.y === v ? 'selected' : ''}>${t}</option>`).join('')}</select><label style="margin:0;display:flex;gap:6px;align-items:center"><input type="checkbox" data-k="${i}" data-p="w" ${x.w ? 'checked' : ''}> Wajib</label><button class="btn g sm" data-kx="${i}" aria-label="Hapus kolom">✕</button></div>${x.y === 'angka' ? `<input data-k="${i}" data-p="len" placeholder="Jumlah digit (kosongkan = bebas)" value="${esc(x.len)}" inputmode="numeric" style="margin-top:8px">` : x.y === 'pilihan' ? `<input data-k="${i}" data-p="o" placeholder="Opsi, pisahkan dengan koma: Ya, Tidak" value="${esc(x.o)}" style="margin-top:8px">` : ''}</div>`).join('')}
  <div class="row" style="gap:8px;justify-content:flex-start;flex-wrap:wrap"><button class="btn g sm" id="mk">+ Tambah kolom</button><button class="btn sm" id="ms">Simpan menu baru</button><button class="btn g sm" id="mb">Batal</button></div></div>`;
}
function jPrev(k, emo) { const v = jBaru[k] !== undefined ? jBaru[k] : (CF.jimg || {})[k]; return v ? `<img src="${esc(v)}" alt="">` : esc(emo !== undefined ? emo : MENU[k].e); }
function icPrev(k) { const v = icBaru[k] !== undefined ? icBaru[k] : (CF.icimg || {})[k]; return v ? `<img src="${esc(v)}" alt="">` : esc(CF.ic[k]); }
function kecil(file, ukuran = [192, 160, 128, 96, 64], batas = 45000) { // perkecil logo & ubah ke WebP/PNG agar muat di penyimpanan (≤ 45 KB)
  return new Promise((ok, no) => { const im = new Image(), u = URL.createObjectURL(file);
    im.onload = () => { URL.revokeObjectURL(u); for (const m of ukuran) for (const q of [.9, .75]) { const k = Math.min(1, m / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(im.width * k)); c.height = Math.max(1, Math.round(im.height * k)); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); const x = c.toDataURL('image/webp', q); if (x.length <= batas) return ok(x); } no(); };
    im.onerror = no; im.src = u; });
}
function pvLogo() { const l = logoBaru === undefined ? BR.logo : logoBaru, p = $('#lgp'); p.classList.toggle('has', !!l); p.innerHTML = l ? `<img src="${esc(l)}" alt="">` : '🗂'; }
function bindSet() {
  const $ = s => document.querySelector(s) || {}; // elemen yang tidak ada di bagian ini diabaikan
  const rr = () => adminRender($('#app'));
  $('#lgf').onchange = async e => { const f = e.target.files[0]; if (!f) return; try { logoBaru = await kecil(f); pvLogo(); toast('Logo siap. Klik Simpan identitas.'); } catch (x) { toast('Gambar tidak bisa diproses. Coba berkas lain.', 1); } };
  $('#lgx').onclick = () => { logoBaru = ''; pvLogo(); };
  document.querySelectorAll('[data-icf]').forEach(i => i.onchange = async e => { const f = e.target.files[0], k = i.dataset.icf; if (!f) return; try { icBaru[k] = await kecil(f, [64, 48, 32], 8000); $('#icp_' + k).innerHTML = icPrev(k); toast('Gambar ikon siap. Klik Simpan.'); } catch (x) { toast('Gambar tidak bisa diproses. Coba berkas lain.', 1); } });
  document.querySelectorAll('[data-icx]').forEach(b => b.onclick = () => { icBaru[b.dataset.icx] = ''; $('#icp_' + b.dataset.icx).innerHTML = icPrev(b.dataset.icx); });
  document.querySelectorAll('[data-ic]').forEach(i => i.oninput = () => { CF.ic[i.dataset.ic] = i.value; $('#icp_' + i.dataset.ic).innerHTML = icPrev(i.dataset.ic); });
  const lv = (id, key, out) => $('#' + id).oninput = e => { CF[key] = +e.target.value; $('#' + out).textContent = CF[key]; paintBrand(); };
  lv('fs', 'fs', 'fsv'); lv('lp', 'lp', 'lpv');
  $('#lb').onchange = e => { CF.lb = e.target.value; paintBrand(); };
  $('#lk').onchange = e => { CF.lk = e.target.checked ? 1 : 0; paintBrand(); };
  $('#fnt').onchange = e => { CF.font = e.target.value; applyFont(); };
  $('#bsv').onclick = async () => { const b = $('#bsv'); b.disabled = true; const body = { nama: $('#bnm').value, sub: $('#bsb').value, fs: CF.fs, lp: CF.lp, lb: CF.lb, lk: CF.lk }; if (logoBaru !== undefined) body.logo = logoBaru; const r = await api('pengSimpan', body); b.disabled = false; if (!r.success) return toast(r.message, 1); logoBaru = undefined; setCfg(r); adminRender($('#app')); toast('Logo & identitas disimpan.'); };
  $('#fz').oninput = e => { CF.fz = +e.target.value; $('#fzv').textContent = CF.fz; applyFont(); };
  $('#fnv').onclick = async () => { const r = await api('pengSimpan', { font: CF.font, fz: CF.fz }); if (!r.success) return toast(r.message, 1); setCfg(r); adminRender($('#app')); toast('Font & ukuran disimpan.'); };
  $('#isv').onclick = async () => { const ic = {}; document.querySelectorAll('[data-ic]').forEach(i => ic[i.dataset.ic] = i.value); const r = await api('pengSimpan', { ic, icimg: icBaru }); if (!r.success) return toast(r.message, 1); icBaru = {}; setCfg(r); adminRender($('#app')); toast('Ikon menu disimpan.'); };
  document.querySelectorAll('[data-mt]').forEach(b => b.onclick = async () => { const id = b.dataset.mt, off = CF.off || (CF.off = []), i = off.indexOf(id); if (i >= 0) off.splice(i, 1); else off.push(id); adminRender($('#app')); const r = await api('jenisSimpan', { op: 'toggle', id }); if (!r.success) { const j = off.indexOf(id); if (j >= 0) off.splice(j, 1); else off.push(id); adminRender($('#app')); return toast(r.message, 1); } setCfg(r); });
  document.querySelectorAll('[data-jf]').forEach(i => i.onchange = async e => { const f = e.target.files[0], k = i.dataset.jf; if (!f) return; try { jBaru[k] = await kecil(f, [64, 48, 32], 8000); $('#jp_' + k).innerHTML = jPrev(k); toast('Gambar ikon siap. Klik Simpan ikon menu pengajuan.'); } catch (x) { toast('Gambar tidak bisa diproses. Coba berkas lain.', 1); } });
  document.querySelectorAll('[data-jx]').forEach(b => b.onclick = () => { const k = b.dataset.jx; jBaru[k] = ''; $('#jp_' + k).innerHTML = jPrev(k, document.querySelector('[data-ji="' + k + '"]').value); });
  document.querySelectorAll('[data-ji]').forEach(i => i.oninput = () => { $('#jp_' + i.dataset.ji).innerHTML = jPrev(i.dataset.ji, i.value); });
  $('#jsv').onclick = async () => { const m = {}; document.querySelectorAll('[data-ji]').forEach(i => m[i.dataset.ji] = i.value); const r = await api('jenisSimpan', { op: 'ikon', m, img: jBaru }); if (!r.success) return toast(r.message, 1); jBaru = {}; setCfg(r); adminRender($('#app')); toast('Ikon menu pengajuan disimpan.'); };
  $('#mtb').onclick = () => { mdef = { t: '', d: '', i: '📄' }; kol = [{ l: '', y: 'teks', w: true, len: '', o: '' }]; builder(); };
  const mf = $('#mtf');
  mf.oninput = e => { const t = e.target; if (t.dataset.m) mdef[t.dataset.m] = t.value; else if (t.dataset.k !== undefined) { kol[+t.dataset.k][t.dataset.p] = t.type === 'checkbox' ? t.checked : t.value; if (t.dataset.p === 'y') builder(); } };
  mf.onclick = async e => { const t = e.target.closest('button'); if (!t) return; if (t.id === 'mk') { kol.push({ l: '', y: 'teks', w: true, len: '', o: '' }); builder(); } else if (t.dataset.kx !== undefined) { kol.splice(+t.dataset.kx, 1); builder(); } else if (t.id === 'mb') { mf.innerHTML = ''; } else if (t.id === 'ms') { t.disabled = true; const r = await api('jenisSimpan', { op: 'tambah', t: mdef.t, d: mdef.d, i: mdef.i, f: kol }); t.disabled = false; if (!r.success) return toast(r.message, 1); setCfg(r); adminRender($('#app')); toast('Menu pengajuan baru ditambahkan.'); } };
  $('#sgt').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (document.documentElement.dataset.tema !== b.dataset.th) toggleTema(); rr(); };
  $('#psv').onclick = async () => { if ($('#pb').value !== $('#pu').value) return toast('Ulangi sandi tidak sama.', 1); const r = await api('sandiSaya', { lama: $('#pl').value, baru: $('#pb').value }); if (!r.success) return toast(r.message, 1); toast('Sandi berhasil diganti.'); ['pl', 'pb', 'pu'].forEach(i => $('#' + i).value = ''); };
}
// Muat data admin & prefetch daftar akun saat senggang (tanpa menunda tampilan)
if (S && S.me.role === 'admin') (window.requestIdleCallback || setTimeout)(() => { if (!AK) loadAk(); });
