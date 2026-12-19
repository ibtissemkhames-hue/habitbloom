/* HabitBloom — to-do logic. Pure functions over task records; no DOM.
   A task has an optional due date and a repeat rule. Each date it falls on is an "occurrence",
   completed independently in task.done[dateKey]; a task with no date uses the key "nd".
   Subtask ticks are kept per occurrence in task.subDone[occKey][subId]. */
window.HBT = (() => {
  const H = HB;
  const CATS = ['personal', 'work', 'study', 'home', 'health', 'other'];
  const PRIS = ['high', 'med', 'low'];
  const REPEATS = ['once', 'daily', 'weekly', 'monthly', 'custom'];
  const ND = 'nd';

  function norm(t) {
    const o = {
      name: '', desc: '', date: '', time: '', cat: 'personal', pri: 'med', repeat: 'once', days: [], reminder: '',
      subs: [], habit: '', done: {}, subDone: {}, order: 0, created: H.tk(), ...t
    };
    if (!CATS.includes(o.cat)) o.cat = 'other';
    if (!PRIS.includes(o.pri)) o.pri = 'med';
    if (!REPEATS.includes(o.repeat)) o.repeat = 'once';
    if (!o.date) o.repeat = 'once';
    o.subs = Array.isArray(o.subs) ? o.subs.filter(s => s && s.id && s.t) : [];
    o.days = Array.isArray(o.days) ? o.days.map(Number) : [];
    o.done = o.done || {}; o.subDone = o.subDone || {};
    return o;
  }

  /* does task t fall on date key k? */
  function occurs(t, k) {
    if (!t.date || k < t.date) return false;
    const d = H.parse(k), s = H.parse(t.date);
    switch (t.repeat) {
      case 'daily': return true;
      case 'weekly': return d.getDay() === s.getDay();
      case 'custom': return (t.days.length ? t.days : [s.getDay()]).includes(d.getDay());
      case 'monthly': {
        const last = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
        return d.getDate() === Math.min(s.getDate(), last);
      }
      default: return k === t.date;
    }
  }
  const isDone = (t, k) => !!t.done[k];
  /* next occurrence on or after key `from` (looks one year ahead) */
  function nextOcc(t, from) {
    if (!t.date) return null;
    if (t.repeat === 'once') return t.date >= from ? t.date : null;
    let d = H.parse(from < t.date ? t.date : from);
    for (let i = 0; i < 400; i++, d = H.add(d, 1)) { const k = H.key(d); if (occurs(t, k)) return k; }
    return null;
  }
  /* the occurrence a list or detail should act on by default */
  function focusKey(t, today) {
    if (!t.date) return ND;
    if (occurs(t, today)) return today;
    if (t.repeat === 'once') return t.date;
    return nextOcc(t, today) || t.date;
  }
  const overdue = (t, today) => t.repeat === 'once' && t.date && t.date < today && !t.done[t.date];
  function subProg(t, k) {
    const n = t.subs.length, sd = t.subDone[k] || {};
    return { n, d: t.subs.filter(s => sd[s.id]).length };
  }
  /* occurrences of all tasks on date k */
  const on = (tasks, k) => tasks.filter(t => occurs(t, k));
  function dayStats(tasks, k) {
    const l = on(tasks, k);
    return { n: l.length, d: l.filter(t => t.done[k]).length };
  }
  /* totals over a list of Date objects */
  function rangeStats(tasks, days) {
    let n = 0, d = 0;
    for (const day of days) { const k = H.key(day), r = dayStats(tasks, k); n += r.n; d += r.d; }
    return { n, d, rate: n ? d / n : null };
  }
  /* every completed occurrence, newest first */
  function completed(tasks) {
    const out = [];
    for (const t of tasks) for (const k of Object.keys(t.done)) if (t.done[k]) out.push({ t, k, at: t.done[k] });
    return out.sort((a, b) => (b.k === ND ? '9' : b.k).localeCompare(a.k === ND ? '9' : a.k) || (b.at > a.at ? 1 : -1));
  }
  const PRI_RANK = { high: 0, med: 1, low: 2 };
  const sorter = k => (a, b) => (!!a.done[k] - !!b.done[k]) || (PRI_RANK[a.pri] - PRI_RANK[b.pri]) ||
    ((a.time || '99') .localeCompare(b.time || '99')) || (a.order - b.order) || a.created.localeCompare(b.created);

  return { CATS, PRIS, REPEATS, ND, norm, occurs, isDone, nextOcc, focusKey, overdue, subProg, on, dayStats, rangeStats, completed, sorter };
})();
