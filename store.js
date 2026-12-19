/* HabitBloom — storage. Saves to the person's private space in the artifact database
   (data/users/<id>/lists/<collection>/<doc>) and falls back to this browser's storage. */
window.HBStore = (() => {
  const COLS = ['habits', 'challenges', 'journal', 'tasks', 'links', 'folders', 'programs', 'notes', 'goals', 'reviews', 'settings'];
  const S = { habits: {}, challenges: {}, journal: {}, tasks: {}, links: {}, folders: {}, programs: {}, notes: {}, goals: {}, reviews: {}, settings: {} };
  let api = null, onChange = () => {}, mode = 'loading';

  function local() {
    const K = 'habits-journal-v1';
    try { const d = JSON.parse(localStorage.getItem(K) || '{}'); for (const c of COLS) S[c] = d[c] || {}; } catch (e) {}
    const flush = () => { try { localStorage.setItem(K, JSON.stringify(S)); } catch (e) {} };
    return { save: flush, del: flush };
  }

  async function remote(db, uid) {
    const base = `data/users/${uid}/lists/`;
    const q = {};
    const chain = (p, fn) => q[p] = (q[p] || Promise.resolve()).then(fn).catch(e => { console.error(e); onChange('error'); });
    await new Promise((res, rej) => {
      let got = 0;
      const timer = setTimeout(() => rej(new Error('timeout')), 10000);
      for (const c of COLS) {
        let first = true;
        db.collection(base + c).onSnapshot(snap => {
          const o = {};
          snap.docs.forEach(d => { const v = d.data(); const id = v.id || d.id; o[id] = { ...v, id }; });
          S[c] = o;
          if (first) { first = false; if (++got === COLS.length) { clearTimeout(timer); res(); } }
          else onChange('remote');
        }, err => { clearTimeout(timer); rej(err); });
      }
    });
    return {
      save: (c, o) => chain(base + c + '/' + o.id, () => db.doc(base + c + '/' + o.id).set(JSON.parse(JSON.stringify(o)))),
      del: (c, id) => chain(base + c + '/' + id, () => db.doc(base + c + '/' + id).delete())
    };
  }

  async function init(cb) {
    onChange = cb;
    try {
      const use = window.claude?.use ? Promise.all([claude.use('db'), claude.use('user')]) : Promise.resolve([null, null]);
      const [db, user] = await Promise.race([use, new Promise(r => setTimeout(() => r([null, null]), 12000))]);
      if (db && user) { const uid = await user.id(); if (uid) { api = await remote(db, uid); mode = 'db'; } }
    } catch (e) { console.warn(e); }
    if (!api) { api = local(); mode = 'local'; }
    return mode;
  }

  const put = (c, o) => { S[c][o.id] = o; api.save(c, o); };
  const del = (c, id) => { delete S[c][id]; api.del(c, id); };
  const wipe = () => { for (const c of COLS) for (const id of Object.keys(S[c])) del(c, id); };
  return { S, COLS, init, put, del, wipe, get mode() { return mode; } };
})();
