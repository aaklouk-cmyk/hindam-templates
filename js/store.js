/* Orders. Uses the page's private database when the host offers one, else this browser only. */
(function (root) {
  const KEY = 'hindam.orders.v1';
  let db = null, assets = null, mem = [];
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return mem; } };
  const write = a => { mem = a; try { localStorage.setItem(KEY, JSON.stringify(a)); } catch { /* private mode: keep in memory */ } };
  const code = n => 'H-' + String(1000 + n);

  async function init() {
    if (!root.claude || !root.claude.use) return false;
    const soon = p => Promise.race([p, new Promise(r => setTimeout(() => r(null), 6000))]);
    try { db = await soon(root.claude.use('db')); assets = await soon(root.claude.use('assets')); } catch { db = null; }
    return !!db;
  }
  async function all() {
    if (db) try { const s = await db.collection('orders').get(); return s.docs.map(d => ({ ...d.data(), id: d.id })).sort((a, b) => b.at - a.at); } catch { /* fall through */ }
    return read().sort((a, b) => b.at - a.at);
  }
  // Customer photos: the host's private file store when there is one, else a small copy kept in this browser.
  const small = f => new Promise(ok => { const rd = new FileReader(); rd.onerror = () => ok(''); rd.onload = () => { const i = new Image(); i.onerror = () => ok(''); i.onload = () => { const k = Math.min(1, 900 / Math.max(i.width, i.height)), c = document.createElement('canvas'); c.width = Math.round(i.width * k); c.height = Math.round(i.height * k); c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); try { ok(c.toDataURL('image/jpeg', 0.8)); } catch { ok(''); } }; i.src = rd.result; }; rd.readAsDataURL(f); });
  async function keepFiles(files) {
    const out = [];
    for (const f of (files || []).slice(0, 5)) { let u = ''; if (db && assets) try { u = '/_blob/' + (await assets.upload(f)).id; } catch { u = ''; } if (!u && !db) u = await small(f); if (u) out.push(u); }
    return out;
  }
  async function add(o, blob, files) {
    const list = await all(), row = { ...o, code: code(list.length + 1), status: 'new', at: Date.now(), log: [], photos: await keepFiles(files) };
    const id = 'o' + row.at.toString(36);
    if (db) try {
      if (blob && assets) try { const a = await assets.upload(blob); row.preview = '/_blob/' + a.id; } catch { row.preview = ''; }
      await db.doc('orders/' + id).set(row); return { ...row, id };
    } catch { /* fall through to this browser */ }
    if (blob) row.preview = await new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result); f.onerror = () => r(''); f.readAsDataURL(blob); });
    write([...read(), { ...row, id }]); return { ...row, id };
  }
  async function patch(id, change) {
    if (db) try { await db.doc('orders/' + id).update(change); return; } catch { /* fall through */ }
    write(read().map(o => o.id === id ? { ...o, ...change } : o));
  }
  const api = { init, all, add, patch, keepFiles, shared: () => !!db };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Store = api;
})(typeof self !== 'undefined' ? self : this);
