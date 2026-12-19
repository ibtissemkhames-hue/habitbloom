/* HabitBloom — pure logic: dates, streaks, rates, challenge progress, insights.
   Nothing here touches the page; app.js renders what these functions return. */
window.HB = (() => {
  const pad = n => String(n).padStart(2, '0');
  const key = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const parse = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
  const add = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  const today = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
  const tk = () => key(today());
  const diff = (a, b) => Math.round((parse(b) - parse(a)) / 864e5); // days from key a to key b

  /* ---------- habits ---------- */
  const ALL = [0, 1, 2, 3, 4, 5, 6];
  function normHabit(h) {
    return {
      icon: 'sprout', color: '#36A88B', days: ALL, target: 1, unit: '', reminder: '',
      min: '', priority: false, hidden: false, order: 0, created: tk(), ...h,
      done: { ...(h.done || {}) }, rest: { ...(h.rest || {}) }
    };
  }
  const target = h => Math.max(1, +h.target || 1);
  const val = (h, k) => +h.done[k] || 0;
  const isDone = (h, k) => val(h, k) >= target(h);
  const sched = (h, d) => h.days.includes(d.getDay());
  const isRest = (h, d, k, hard) => !sched(h, d) || !!h.rest[k] || (!!hard[k] && !h.priority);

  /* day status for one habit: done | rest | miss | pending (today, not yet) | before (not created) */
  function status(h, d, hard = {}) {
    const k = key(d);
    if (k < h.created && !isDone(h, k)) return 'before';
    if (isDone(h, k)) return 'done';
    if (isRest(h, d, k, hard)) return 'rest';
    return k === tk() ? 'pending' : 'miss';
  }
  /* planned rest days and hard-day skips never break a streak */
  function curStreak(h, hard) {
    let d = today(), n = 0;
    for (let i = 0; i < 2000; i++, d = add(d, -1)) {
      const s = status(h, d, hard);
      if (s === 'before') break;
      if (s === 'done') n++; else if (s === 'miss') break;
    }
    return n;
  }
  function bestStreak(h, hard) {
    let best = 0, run = 0;
    const start = parse(firstDay(h)), end = today();
    for (let d = start; d <= end; d = add(d, 1)) {
      const s = status(h, d, hard);
      if (s === 'done') best = Math.max(best, ++run); else if (s === 'miss') run = 0;
    }
    return best;
  }
  const firstDay = h => Object.keys(h.done).reduce((a, k) => k < a ? k : a, h.created);
  /* completion rate over the last n days; today counts only once done */
  function rate(h, n, hard) {
    let k = 0, m = 0;
    for (let i = 0; i < n; i++) {
      const s = status(h, add(today(), -i), hard);
      if (s === 'done') k++; else if (s === 'miss') m++;
    }
    return k + m ? k / (k + m) : null;
  }
  const totalDone = h => Object.keys(h.done).filter(k => isDone(h, k)).length;
  /* all visible habits on one day: s = planned, n = done */
  function dayScore(habits, d, hard) {
    let s = 0, n = 0;
    for (const h of habits) {
      const st = status(h, d, hard);
      if (st === 'done') { s++; n++; } else if (st === 'miss' || st === 'pending') s++;
    }
    return { s, n };
  }

  /* ---------- challenges ---------- */
  function normChal(c) {
    c = { color: '#36A88B', status: 'active', pausedDays: 0, pausedAt: null, note: '', len: 30, start: tk(), ...c };
    const done = {};
    for (const k in c.done || {}) {
      if (!c.done[k]) continue;
      if (k.includes('-')) { const i = diff(c.start, k) + 1; if (i >= 1 && i <= c.len) done[i] = 1; } // v1 stored dates
      else if (+k >= 1 && +k <= c.len) done[k] = 1;
    }
    c.done = done;
    return c;
  }
  function chal(c) {
    const t = tk();
    const elapsed = c.pausedAt ? diff(c.start, c.pausedAt) + 1 : diff(c.start, t) + 1;
    const cur = Math.max(0, Math.min(c.len, elapsed - (c.pausedDays || 0)));
    const count = Object.keys(c.done).length;
    const extra = (c.pausedDays || 0) + (c.pausedAt ? Math.max(0, diff(c.pausedAt, t)) : 0);
    const end = key(add(parse(c.start), c.len - 1 + extra));
    let state;
    if (c.status === 'abandoned') state = 'abandoned';
    else if (c.status === 'done' || count >= c.len) state = 'done';
    else if (c.pausedAt) state = 'paused';
    else if (elapsed < 1) state = 'upcoming';
    else if (elapsed - (c.pausedDays || 0) > c.len) state = 'ended';
    else state = 'active';
    const group = state === 'paused' ? 'paused' : ['done', 'ended', 'abandoned'].includes(state) ? 'completed' : 'active';
    return { cur, count, remaining: Math.max(0, c.len - count), pct: count / c.len, end, state, group };
  }

  /* ---------- insights ---------- */
  function rangeDays(range) {
    const n = range === 'week' ? 7 : range === 'month' ? 30 : 365;
    return [...Array(n)].map((_, i) => add(today(), i - n + 1));
  }
  function overall(habits, days, hard) {
    let s = 0, n = 0;
    for (const d of days) { const r = dayScore(habits, d, hard); s += r.s; n += r.n; }
    return s ? n / s : null;
  }

  return { key, parse, add, today, tk, diff, normHabit, target, val, isDone, sched, isRest, status,
    curStreak, bestStreak, rate, totalDone, dayScore, normChal, chal, rangeDays, overall };
})();
