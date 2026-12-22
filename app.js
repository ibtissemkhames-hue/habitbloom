/* HabitBloom — interface. Views (Today, Challenges, Journal, Insights, Settings) render into #view;
   sub-screens (forms, details, calendar, celebration) into #screen-root; onboarding into #onb-root. */
{
const H = HB, I = I18N, St = HBStore, S = St.S;
const L = (a, e) => I.L(a, e);
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ic = (n, c = '') => `<svg class="i ${c}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n] || ICONS.sprout}</svg>`;
const emo = (e, style = '') => `<span class="emo" aria-hidden="true"${style ? ` style="${style}"` : ''}>${e}</span>`;
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const pct = x => x == null ? '–' : Math.round(x * 100) + '%';
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const COLORS = ['#2A7F86', '#3E9B63', '#F4A04A', '#EE6F61', '#A780C8', '#5B9BD5', '#E9B949', '#E77FA6'];
const EMOJI = { sprout: '🌱', 'book-open': '📖', quran: '📗', mosque: '🕌', beads: '📿', charity: '💝', 'glass-water': '💧', dumbbell: '🏋️', flower2: '🪷', 'hand-heart': '🤲', languages: '🗣️', moon: '🌙', 'pen-line': '✍️', footprints: '🚶', bike: '🚴', apple: '🍎', coffee: '☕', music: '🎵', brain: '🧠', sun: '☀️', bed: '🛏️', smartphone: '📵', heart: '❤️', leaf: '🌿', droplets: '💦', star: '⭐', target: '🎯', feather: '🪶' };
const ICON_SET = Object.keys(EMOJI);
const ARTS = ['cupcake', 'books', 'mug', 'openbook', 'flower-l', 'trophy'];
const ROUTES = ['today', 'goals', 'habits', 'challenges', 'todo', 'journal', 'insights', 'settings', 'library', 'programs'];
const art = (n, cls = 'art', st = '') => `<img class="${cls}" src="img/${ARTS.includes(n) || ['vase', 'logo', 'woman', 'flowers-c1', 'flowers-c2', 'leaves'].includes(n) ? n : 'cupcake'}.webp" alt="" ${st ? `style="${st}"` : ''}>`;
const chev = () => `<span class="flip">${ic('chevron-right')}</span>`;
const arrow = () => `<span class="flip" style="display:inline-flex">${ic('chevron-right', 'sm')}</span>`;

let ready = false, dragging = null;
const ui = { route: 'today', screen: null, reorder: false, ctab: 'active', itab: 'overview', jq: '', jmonth: '', jmood: 0,
  range: 'month', unlocked: false, onb: null, cheered: '', ttab: 'today', treorder: false, tip: null, tcheered: '', lf: '', ls: 'later', lt: 'all', lq: '', lplay: null, lTypeTouched: false, pid: null, pidNext: null, pday: null, pweek: 0, pk: 'all', pview: null };

/* ================= data ================= */
const prefs = () => S.settings.prefs || {};
const setPrefs = p => St.put('settings', { ...prefs(), ...p, id: 'prefs' });
const hard = () => prefs().hard || {};
const allHabits = () => Object.values(S.habits).map(H.normHabit).sort((a, b) => (a.order - b.order) || a.created.localeCompare(b.created));
const habits = () => allHabits().filter(h => !h.hidden);
const chals = () => Object.values(S.challenges).map(H.normChal);
const entries = () => Object.values(S.journal).filter(e => e && e.date).sort((a, b) => b.date.localeCompare(a.date));
const getH = id => S.habits[id] && H.normHabit(S.habits[id]);
const getC = id => S.challenges[id] && H.normChal(S.challenges[id]);
const isEmpty = () => !Object.keys(S.habits).length && !Object.keys(S.challenges).length && !Object.keys(S.journal).length && !Object.keys(S.tasks || {}).length && !Object.keys(S.links || {}).length && !Object.keys(S.programs || {}).length && !Object.keys(S.notes || {}).length && !Object.keys(S.goals || {}).length;
const moodOf = v => I.MOODS.find(m => m.v === +v);
const T = HBT;
const tasks = () => Object.values(S.tasks || {}).map(T.norm);
const getT = id => S.tasks?.[id] && T.norm(S.tasks[id]);
const CAT = () => ({
  personal: { ic: 'user', c: '#D9688F', bg: '#FBE3EC', n: L('شخصي', 'Personal') },
  work: { ic: 'briefcase', c: '#4F86C2', bg: '#E1ECF8', n: L('عمل', 'Work') },
  study: { ic: 'graduation-cap', c: '#8E6CC0', bg: '#EEE6F7', n: L('دراسة', 'Study') },
  home: { ic: 'house', c: '#D98A3D', bg: '#FCEBD9', n: L('البيت', 'Home') },
  health: { ic: 'heart-pulse', c: '#2F9572', bg: '#DCF0E5', n: L('صحة', 'Health') },
  other: { ic: 'tag', c: '#6F8A86', bg: '#E8EFEE', n: L('أخرى', 'Other') }
});
const PRI = () => ({
  high: { c: '#E0644B', n: L('عالية', 'High'), l: L('أولوية عالية', 'High priority') },
  med: { c: '#E3A73F', n: L('متوسطة', 'Medium'), l: L('أولوية متوسطة', 'Medium priority') },
  low: { c: '#72B898', n: L('منخفضة', 'Low'), l: L('أولوية منخفضة', 'Low priority') }
});
const REP = () => ({ once: L('مرة واحدة', 'Once'), daily: L('يومياً', 'Daily'), weekly: L('أسبوعياً', 'Weekly'), monthly: L('شهرياً', 'Monthly'), custom: L('أيام محددة', 'Custom') });
const pct1 = x => x == null ? '–' : (Math.round(x * 1000) / 10) + '%';
function dlabel(k) {
  if (!k || k === T.ND) return L('بدون تاريخ', 'No date');
  const d = H.diff(H.tk(), k);
  return d === 0 ? L('اليوم', 'Today') : d === 1 ? L('غداً', 'Tomorrow') : d === -1 ? L('أمس', 'Yesterday') : I.short(H.parse(k));
}
function taskNums(k = H.tk()) {
  const l = T.on(tasks(), k), d = l.filter(t => t.done[k]).length;
  return { l, n: l.length, d, p: l.length ? d / l.length : null };
}

const HICON = { sprout: 'sprout', 'book-open': 'book', quran: 'quran', mosque: 'mosque', beads: 'beads', charity: 'charity', 'glass-water': 'water', dumbbell: 'dumbbell', flower2: 'lotus', 'hand-heart': 'pray', languages: 'talk', moon: 'moon', 'pen-line': 'pen', footprints: 'shoe', bike: 'bike', apple: 'apple', coffee: 'coffee', music: 'music', brain: 'brain', sun: 'sun', bed: 'bed', smartphone: 'phone', heart: 'heart', leaf: 'leaf', droplets: 'drops', star: 'star', target: 'target', feather: 'feather' };
const hIn = n => HICON[n] ? `<img class="ici" src="img/ic/${HICON[n]}.webp" alt="">` : (EMOJI[n] || '🌱');
const hEmoji = h => hIn(h.icon);
function save(c, o) { St.put(c, o); render(); }
function remove(c, id, msg) {
  const o = S[c][id]; if (!o) return;
  St.del(c, id);
  if (ui.screen?.arg === id) closeScreen();
  render(true);
  toast(msg, () => { St.put(c, o); render(true); });
}
const freqText = h => h.days.length === 7 ? L('كل يوم', 'Every day') : I.weekOrder().filter(i => h.days.includes(i)).map(i => I.wd(i)).join(L('، ', ', '));
const greet = () => { const h = new Date().getHours(); return h < 12 ? L('صباح الخير', 'Good morning') : h < 18 ? L('طاب يومك', 'Good afternoon') : L('مساء الخير', 'Good evening'); };
const daysWord = n => L(n >= 3 && n <= 10 ? 'أيام' : 'يوماً', n === 1 ? 'day' : 'days');

/* ================= pieces ================= */
const ring = (p, cls = '', inner = '') => `<span class="ring ${cls}" style="--p:${Math.max(0, Math.min(1, p || 0)) * 100}%"><span class="trk"></span><span class="arc"></span><span class="in">${inner}</span></span>`;
const bar = (title, left = '<span></span>', right = '<span></span>') => `<div class="bar">${left}<h1>${title}</h1>${right}</div>`;
const backBtn = () => `<button class="ibtn flip" data-act="close" aria-label="${L('رجوع', 'Back')}">${ic('chevron-left')}</button>`;
const RIBBON = t => `<svg class="ribbon" viewBox="0 0 360 84" role="img" aria-label="${esc(t)}"><path d="M8 32 42 24v40L8 72l14-20z" fill="#C9603F"/><path d="M352 32 318 24v40l34 8-14-20z" fill="#C9603F"/><path d="M34 20Q180 0 326 20v40Q180 40 34 60z" fill="#EE8A5C"/><path d="M34 20Q180 0 326 20v6Q180 6 34 26z" fill="#fff" opacity=".18"/><text x="180" y="46" text-anchor="middle" font-size="25" font-weight="700" fill="#fff" font-family="Poppins,Tajawal,sans-serif" direction="${I.lang === 'ar' ? 'rtl' : 'ltr'}">${esc(t)}</text></svg>`;

/* ================= shell ================= */
const PLAN_ROUTES = ['habits', 'challenges', 'programs'];
function renderTabs() {
  if (PLAN_ROUTES.includes(ui.route)) ui.plast = ui.route;
  const tb = [['today', 'house', L('اليوم', 'Today')], ['goals', 'target', L('أهدافي', 'Goals')], [ui.plast || 'habits', 'list-checks', L('خططي', 'My plans'), 'plans'], ['journal', 'notebook-pen', L('يومياتي', 'Journal')], ['insights', 'chart-column', L('تقدّمي', 'Progress')]];
  const cur = PLAN_ROUTES.includes(ui.route) ? 'plans' : ['library', 'todo', 'settings'].includes(ui.route) ? 'today' : ui.route;
  $('#tabs').innerHTML = tb.map(t => `<a href="#${t[0]}" ${cur === (t[3] || t[0]) ? 'aria-current="page"' : ''}><span class="ic">${ic(t[1])}</span><span>${t[2]}</span></a>`).join('');
  document.body.dataset.route = ui.route;
}
const planSeg = () => `<nav class="pseg" aria-label="${L('خططي', 'My plans')}">${[['habits', 'sprout', L('العادات', 'Habits')], ['challenges', 'trophy', L('التحديات', 'Challenges')], ['programs', 'calendar-days', L('البرامج', 'Plans')]].map(([r, i, l]) => `<a href="#${r}" ${ui.route === r ? 'aria-current="page"' : ''}>${ic(i, 'sm')}<span>${l}</span></a>`).join('')}</nav>`;
function render(full) {
  if (!ready || dragging) return;
  document.documentElement.dataset.hand = prefs().hand || 'marhey';
  renderTabs();
  if (!full && ui.route === 'journal' && $('#jt-form')) { $('#jhist').innerHTML = jHistory(); }
  else {
    const a = document.activeElement, aid = a && a.id && $('#view').contains(a) ? a.id : null;
    let sel = null; try { if (aid && a.selectionStart != null) sel = [a.selectionStart, a.selectionEnd]; } catch (e) {}
    let html = VIEWS[ui.route]();
    if (PLAN_ROUTES.includes(ui.route) && !(ui.route === 'programs' && ui.pid)) html = html.replace(/(<div class="bar">[\s\S]*?<\/div>)/, '$1' + planSeg());
    $('#view').innerHTML = html;
    AFTER[ui.route]?.();
    if (aid) { const n = document.getElementById(aid); if (n) { n.focus(); try { sel && n.setSelectionRange(...sel); } catch (e) {} } }
  }
  if (ui.screen && SCREENS[ui.screen.type]?.live) drawScreen(false);
}
function route() {
  const h = location.hash.slice(1);
  const was = ui.route;
  ui.route = ROUTES.includes(h) ? h : 'today';
  if (ui.route === 'library' && was !== 'library') { ui.lf = ''; ui.lq = ''; }
  if (ui.route === 'programs' && was !== 'programs') { ui.pid = ui.pidNext || null; ui.pidNext = null; ui.pweek = 0; ui.pday = null; }
  if (ui.screen) closeScreen();
  render(true);
  scrollTo(0, 0);
}

/* ================= HOME DASHBOARD ================= */
function todayNums() {
  const t = H.today(), k = H.tk(), hs = habits(), hd = hard();
  const planned = hs.filter(h => !H.isRest(h, t, k, hd) || H.isDone(h, k));
  const doneN = planned.filter(h => H.isDone(h, k)).length;
  return { t, k, hs, hd, planned, doneN, p: planned.length ? doneN / planned.length : 0 };
}
function dueReminders() {
  const n = new Date(), hm = `${String(n.getHours()).padStart(2, '0')}:${String(n.getMinutes()).padStart(2, '0')}`, k = H.tk();
  const hs = habits().filter(h => h.reminder && h.reminder <= hm && H.status(h, H.today(), hard()) === 'pending');
  const ts = T.on(tasks(), k).filter(t => !t.done[k] && (t.reminder || t.time) && (t.reminder || t.time) <= hm);
  const ps = todayProgItems().filter(x => !x.done && x.it.time && x.it.time <= hm).map(x => ({ name: x.it.t }));
  return [...hs, ...ts, ...ps];
}
function vToday() {
  const { t, k, hs, hd, planned, doneN } = todayNums(), pr = prefs(), tn = taskNums(k), hid = new Set(pr.hideHome || []);
  const due = dueReminders(), waiting = links().filter(l => l.status !== 'done').length;
  const head = `<section class="dhead slim">
   <div class="brandrow">${art('logo', 'blogo')}<div class="bname"><b class="brand">HabitBloom</b><span dir="ltr">Small steps. Big changes. ${emo('✨')}</span></div>
    <div class="acts"><button class="ibtn" data-act="bell" aria-label="${L('التذكيرات', 'Reminders')}">${ic('bell')}${due.length ? '<i class="dot-n"></i>' : ''}</button><button class="ibtn" data-go="settings" aria-label="${L('الإعدادات', 'Settings')}">${ic('settings')}</button></div></div>
   <div class="greet"><div><h1>${greet()}${pr.name ? L('، ', ', ') + '<bdi>' + esc(pr.name) + '</bdi>' : ''}${L('!', '!')} ${emo('💕')}</h1><p class="hdate">${ic('calendar', 'sm')}<span>${esc(I.full(t))}</span></p></div>${art('vase', 'art vase')}</div><div class="qacts"><a class="libchip" href="#library">${ic('headphones', 'sm')}<span>${L('مكتبتي', 'My library')}</span>${waiting ? `<em>${L(`${waiting} تنتظرك`, `${waiting} waiting`)}</em>` : `<em>${L('بودكاست وفيديوهات', 'podcasts & videos')}</em>`}</a><button class="libchip notechip" data-act="nadd">${ic('sticky-note', 'sm')}<span>${L('ملاحظة سريعة', 'Quick note')}</span></button></div></section>`;
  const remind = due.length ? `<div class="remind">${emo('🔔')}<span>${L('حان وقت:', 'Time for:')} <b>${due.map(x => esc(x.name)).join(L('، ', ', '))}</b></span></div>` : '';
  /* everything due today */
  const pitems = todayProgItems(), pd = pitems.filter(x => x.done).length;
  const od = tasks().filter(x => T.overdue(x, k)).map(x => ({ t: x, k: x.date }));
  const top = [...od, ...tn.l.sort(T.sorter(k)).map(x => ({ t: x, k }))];
  const cact0 = chals().map(c => ({ c, x: H.chal(c) })).filter(o => o.x.state === 'active');
  const parts = [['habits', doneN, planned.length], ['plan', pd, pitems.length], ['chal', cact0.filter(o => o.c.done[o.x.cur]).length, cact0.length], ['tasks', tn.d, tn.n]].filter(x => !hid.has(x[0]));
  const D = parts.reduce((a, x) => a + x[1], 0), N = parts.reduce((a, x) => a + x[2], 0), P = N ? D / N : 0;
  const nothing = !allHabits().length && !progs().length && !tasks().length && !chals().length;
  const prog = nothing ? '' : `<div class="card tprogc">${ring(P, 'm all', N ? `<b>${Math.round(P * 100)}%</b>` : ic('sprout'))}<div class="tpt"><h2>${N && D === N ? L('أنجزت كل شيء اليوم!', 'All done today!') + ' ' + emo('🎉') : L('تقدّم اليوم', "Today's progress")}</h2><span class="muted small">${N ? L(`${D} من ${N} منجزة`, `${D} of ${N} done`) : L('لا شيء مخطط لليوم', 'Nothing planned today')}</span>
   <div class="tmc">${parts.filter(x => x[2]).map(([key, d, n]) => `<span>${ic({ habits: 'sprout', plan: 'calendar-days', chal: 'trophy', tasks: 'square-check-big' }[key], 'sm')}<b>${d}/${n}</b>${{ habits: L('عادات', 'habits'), plan: L('برامج', 'plans'), chal: L('تحديات', 'challenges'), tasks: L('مهام', 'tasks') }[key]}</span>`).join('')}</div></div></div>`;
  const f = pr.focus && pr.focus.k === k ? pr.focus : null, fi = f ? focusInfo(f, k) : null;
  const focus = `<div class="card focus"><h3>${emo('⭐')} ${L('أولوية اليوم', "Today's priority")}</h3>
   ${fi ? `<div class="fbox ${fi.done ? 'done' : ''}"><span class="ft">${ic('target', 'sm')}<span>${esc(fi.name)}${fi.sub ? `<small>${esc(fi.sub)}</small>` : ''}</span></span><button class="fgo" ${fi.attrs} aria-pressed="${fi.done}" aria-label="${fi.done ? L('تراجع', 'Undo') : L('تمّت', 'Done')}">${ic(fi.done ? 'check' : 'arrow-right')}</button></div>
   <button class="linkb" data-act="focus">${ic('pencil', 'sm')}${L('غيّر الأولوية', 'Change')}</button>`
   : `<button class="fbox empty" data-act="focus"><span class="ft"><img class="fart" src="img/ic/target.webp" alt=""><span>${L('اختر أهم شيء اليوم', 'Pick the one thing that matters')}<small>${L('سأقترح عليك من مهامك وعاداتك وبرامجك وتحدياتك', 'I’ll suggest from your tasks, habits, plans and challenges')}</small></span></span><span class="fgo">${ic('plus')}</span></button>`}</div>`;
  /* challenges running today */
  const cact = chals().map(c => ({ c, x: H.chal(c) })).filter(o => o.x.state === 'active'), cd = cact.filter(o => o.c.done[o.x.cur]).length;
  const sec = (key, icon, title, d, n, link, body, extra = '') => hid.has(key) ? '' : `<details class="card tsec" data-sec="${key}" ${ui.fold?.[key] ? '' : 'open'}><summary><span class="tsh">${icon}<b>${title}</b>${n ? `<em class="${d === n ? 'ok' : ''}">${d}/${n}</em>` : ''}</span><span class="tsm">${ic('chevron-down', 'sm')}</span></summary><div class="tsb">${body}<div class="tsf">${extra || '<span></span>'}${link}</div></div></details>`;
  const more = (href, l) => `<a class="more" href="${href}">${l} ${arrow()}</a>`;
  let body = '';
  if (nothing) body = `<div class="card welcome">${art('mug', 'art')}<h2>${L('لنبدأ يومك الأول', "Let's start your first day")}</h2><p class="small muted">${L('كل ما عليك اليوم يظهر هنا في قائمة واحدة: عاداتك، وورد برامجك، ومهامك.', 'Everything for today shows up here in one list: habits, plan items and tasks.')}</p>
   <div class="wbtns"><button class="btn sm" data-act="hadd">${ic('sprout', 'sm')}${L('أضف عادة', 'Add a habit')}</button><button class="btn soft sm" data-act="padd">${ic('calendar-days', 'sm')}${L('أنشئ برنامجاً', 'Create a plan')}</button><button class="btn soft sm" data-act="tadd">${ic('check', 'sm')}${L('أضف مهمة', 'Add a task')}</button></div></div>`;
  else {
    body += sec('habits', ic('sprout'), L('العادات', 'Habits'), doneN, planned.length, more('#habits', L('كل العادات', 'All habits')),
      planned.length ? `<div class="hmini">${planned.map(h => hRow(h, t, k, hd)).join('')}</div>` : `<div class="hempty"><img src="img/ic/sprout.webp" alt=""><p>${allHabits().length ? L('لا عادات مجدولة اليوم. يوم راحة!', 'No habits scheduled today. Rest day!') + ' ' + emo('🌿') : L('لا عادات مضافة بعد', 'No habits added yet')}</p></div>`,
      `<button class="btn soft sm addt" data-act="hadd">${ic('plus', 'sm')}${L('أضف عادة', 'Add a habit')}</button>`);
    body += progs().length ? sec('plan', ic('calendar-days'), L('البرامج', 'Plans'), pd, pitems.length, more('#programs', L('كل البرامج', 'All plans')),
      pitems.length ? `<div class="plist">${pitems.map(x => pItemRow(x.p, x.it, x.k, { home: 1 })).join('')}</div>` : `<p class="muted small">${L('لا شيء في برامجك اليوم.', 'Nothing in your plans today.')}</p>`) : '';
    body += cact.length ? sec('chal', ic('trophy'), L('التحديات', 'Challenges'), cd, cact.length, more('#challenges', L('كل التحديات', 'All challenges')),
      `<div class="cmini">${cact.map(({ c, x }) => { const on = !!c.done[x.cur]; return `<div class="cm ${on ? 'done' : ''}"><span class="cmi">${art(c.art || 'cupcake', '')}</span><button class="cmn" data-act="cdetail" data-id="${esc(c.id)}"><b>${esc(c.name)}</b><small>${L(`اليوم ${x.cur} من ${c.len}`, `Day ${x.cur} of ${c.len}`)} · ${Math.round(x.pct * 100)}%</small></button><button class="tchk ${on ? 'on' : ''}" data-act="cday" data-id="${esc(c.id)}" data-i="${x.cur}" aria-pressed="${on}" aria-label="${esc(c.name)}">${on ? ic('check') : ''}</button></div>`; }).join('')}</div>`) : '';
    body += sec('tasks', ic('square-check-big'), L('المهام', 'Tasks'), tn.d, tn.n, more('#todo', L('كل المهام', 'All tasks')),
      top.length ? `<div class="tmini">${top.map(o => tMini(o.t, o.k)).join('')}</div>` : `<p class="muted small">${L('لا مهام لليوم.', 'No tasks for today.')}</p>`, `<button class="btn soft sm addt" data-act="tadd">${ic('plus', 'sm')}${L('أضف مهمة', 'Add task')}</button>`);
  }
  const je = S.journal[k], jdone = je && !je.draft;
  const jline = hid.has('journal') ? '' : `<a class="card jline ${jdone ? 'done' : ''}" href="#journal">${emo(jdone ? '📔' : '✍️')}<span><b>${jdone ? L('كتبت يومياتك اليوم', 'You wrote today’s entry') : L('كيف كان يومك؟', 'How was your day?')}</b><small>${jdone ? L('افتحها لتضيف أو تعدّل', 'Open it to add or edit') : L('اكتب سطراً أو سجّل بصوتك', 'Write a line or record your voice')}</small></span>${arrow()}</a>`;
  const nd = hid.has('note') ? null : noteOfDay(k);
  const ncard = nd ? `<div class="card nday"><div class="spread"><h3>${ic('sticky-note', 'sm')} ${L('ملاحظة لك', 'A note for you')}</h3>${notes().length > 1 ? `<button class="ibtn" data-act="nshuffle" aria-label="${L('ملاحظة أخرى', 'Another note')}">${ic('shuffle', 'sm')}</button>` : ''}</div>${noteCard(nd)}<a class="more" href="#library" data-act="lsec" data-v="notes">${L('كل ملاحظاتي', 'All my notes')} ${arrow()}</a></div>` : '';
  const ag = hid.has('goals') ? [] : activeGoals();
  const gstrip = ag.length ? `<div class="gstrip-h"><h3>${emo('🎯')} ${L('أهدافي', 'My goals')}</h3><a class="more" href="#goals">${L('الكل', 'All')} ${arrow()}</a></div><div class="gstrip">${ag.map(g => { const tr = gTrack(g), tm = gTime(g); return `<button class="gchip" data-act="gdetail" data-id="${esc(g.id)}" style="--gc:${(GCATS()[g.cat] || GCATS().self).c};--gb:${(GCATS()[g.cat] || GCATS().self).bg}">${gRing(g, 's')}<span><b><span class="emo">${esc(g.emoji)}</span> ${esc(g.name)}</b><small>${tm ? (tm.left >= 0 ? L(`بقي ${tm.left} ${daysWord(tm.left)}`, `${tm.left} ${daysWord(tm.left)} left`) : L('انتهى الموعد', 'Past due')) : L('بلا موعد', 'No deadline')}</small>${tr ? `<em class="gtr ${tr.c}">${esc(tr.t)}</em>` : ''}</span></button>`; }).join('')}</div>`
    + (reviewDue() ? `<button class="card grevp" data-act="grev">${emo('📝')}<span><b>${L('مراجعة الأسبوع', 'Weekly review')}</b><small>${L('دقيقتان: ما الذي قرّبك من أهدافك؟', 'Two minutes: what moved you closer?')}</small></span>${arrow()}</button>` : '') : '';
  return head + remind + gstrip + prog + (hid.has('focus') || nothing ? '' : focus) + body + jline + ncard + `<button class="linkb homecust" data-go="settings">${ic('settings', 'sm')}${L('خصّص الصفحة الرئيسية', 'Customize Home')}</button>` + localNote();
}
function hRow(h, t, k, hd) {
  const v = H.val(h, k), tg = H.target(h), done = H.isDone(h, k);
  const dots = [...Array(6)].map((_, i) => { const d = H.add(t, i - 6), s = H.status(h, d, hd); return `<i class="${s}" title="${esc(I.long(d))}"></i>`; }).join('');
  return `<div class="hr" style="--c:${esc(h.color)}"><span class="hic emo">${hEmoji(h)}</span><button class="hn" data-act="hdetail" data-id="${esc(h.id)}">${esc(h.name)}${tg > 1 ? `<small>${Math.min(v, tg)}/${tg} ${esc(h.unit)}</small>` : ''}</button><span class="hd">${dots}</span>
   <button class="chk sm ${done ? 'done' : ''}" data-act="check" data-id="${esc(h.id)}" aria-pressed="${done}" aria-label="${esc(h.name)}">${done ? ic('check', 'ok') : !done && v > 0 && tg > 1 ? `<span class="c">${v}</span>` : ''}</button></div>`;
}
function tMini(t, k) {
  const c = CAT()[t.cat], done = !!t.done[k], late = k < H.tk();
  return `<div class="tm ${done ? 'done' : ''}"><button class="tchk ${done ? 'on' : ''}" data-act="tchk" data-id="${esc(t.id)}" data-k="${k}" aria-pressed="${done}" aria-label="${esc(t.name)}">${done ? ic('check') : ''}</button>
   <button class="tn" data-act="tdetail" data-id="${esc(t.id)}" data-k="${k}">${esc(t.name)}</button><span class="cb" style="--c:${c.c};--cb:${c.bg}">${esc(c.n)}</span>
   ${late ? `<span class="tt late">${ic('circle-alert', 'sm')}${esc(dlabel(k))}</span>` : t.time ? `<span class="tt">${ic('clock', 'sm')}${esc(t.time)}</span>` : '<span></span>'}</div>`;
}

/* ================= HABITS (full list) ================= */
function vHabits() {
  const { t, k, hs, hd, planned, doneN } = todayNums(), isHard = !!hd[k];
  const head = bar(`${L('عاداتي', 'My habits')} ${emo('🌱')}`, `<button class="ibtn" data-act="hadd" aria-label="${L('عادة جديدة', 'New habit')}">${ic('plus')}</button>`, `<button class="ibtn" data-act="cal" aria-label="${L('التقويم', 'Calendar')}">${ic('calendar-days')}</button>`);
  if (!allHabits().length) return head + `<div class="card empty">${art('mug')}<h2>${L('ابدأ بعادة واحدة صغيرة', 'Start with one small habit')}</h2><p>${L('العادات الكبيرة تبدأ صغيرة. أضف عادة، واضغط دائرتها كل يوم تنجزها فيه.', 'Big habits start small. Add one and tap its circle each day you do it.')}</p><button class="btn" data-act="hadd">${ic('plus', 'sm')}${L('أضف أول عادة', 'Add your first habit')}</button></div>`;
  const pri = hs.filter(h => h.priority);
  const hardCard = `<div class="card hard ${isHard ? 'on' : ''}">${emo('🌿')}<div class="tx"><b>${L('اليوم أحتاج الحد الأدنى فقط', 'Today, I just need the minimum')}</b><span>${isHard ? (pri.length ? L('تبقى عادات الأولوية فقط، والباقي لا يكسر سلسلتك.', 'Only priority habits count today; the rest won\'t break streaks.') : L('لم تحدّد عادة أولوية بعد: افتح عادة وفعّل «أولوية في اليوم الصعب».', 'No priority habit yet: edit one and turn on "Priority on hard days".')) : L('يوم ثقيل؟ حافظ على الاستمرارية بأقل جهد.', 'Heavy day? Keep the thread going with less.')}</span></div><button class="switch" role="switch" aria-checked="${isHard}" data-act="hard" aria-label="${L('وضع اليوم الصعب', 'Hard day mode')}"></button></div>`;
  const list = hs.map(h => ({ h, st: H.status(h, t, hd) }));
  if (!ui.reorder) list.sort((a, b) => (a.st === 'rest') - (b.st === 'rest'));
  const hidden = allHabits().length - hs.length;
  return head + `<div class="quote"><p>“${esc(I.pick(I.QUOTES, t))}” ${emo('❤️')}</p></div>
  <div class="sect"><h2>${emo('☀️')} ${L('عادات اليوم', "Today's habits")}</h2><div class="row"><span class="cnt">${doneN} / ${planned.length}</span><button class="ibtn" data-act="reorder" aria-pressed="${ui.reorder}" aria-label="${L('إعادة الترتيب', 'Reorder')}" style="${ui.reorder ? 'background:#fff' : ''}">${ic('grip-vertical')}</button></div></div>
  ${ui.reorder ? `<p class="small muted">${L('اسحب المقبض لتغيير الترتيب، أو استخدم أسهم لوحة المفاتيح.', 'Drag the handle to reorder, or use arrow keys.')}</p>` : ''}
  <div class="hlist" id="hlist">${list.map(o => habitCard(o.h, t, k, hd, isHard)).join('')}</div>
  <div class="addrow"><button class="btn sm" data-act="hadd">${ic('plus', 'sm')}${L('عادة جديدة', 'New habit')}</button>${hidden ? `<button class="btn soft sm" data-act="hiddenlist">${ic('eye-off', 'sm')}${L(`مخفية (${hidden})`, `Hidden (${hidden})`)}</button>` : ''}</div>
  ${hardCard}${localNote()}`;
}
const localNote = () => St.mode === 'local' ? `<p class="small muted" style="text-align:center">${window.claude ? L('تُحفظ بياناتك في هذا المتصفح فقط. افتح التطبيق وأنت مسجّل الدخول لحفظها في حسابك.', 'Saved in this browser only. Open the app signed in to keep it in your account.') : L('بياناتك محفوظة على هذا الجهاز فقط. خذ نسخة احتياطية من الإعدادات بين حين وآخر.', 'Your data is saved on this device only. Make a backup from Settings now and then.')}</p>` : '';
const stLabel = s => ({ done: L('منجز', 'done'), rest: L('راحة', 'rest'), miss: L('لم يُنجز', 'missed'), pending: L('اليوم', 'today'), before: '', future: '' }[s] || '');
function dotBtn(h, d, hd) {
  const dk = H.key(d), s = H.status(h, d, hd);
  return `<button class="dot ${s}" data-act="dot" data-id="${esc(h.id)}" data-k="${dk}" aria-label="${esc(I.long(d))}: ${stLabel(s)}" title="${esc(I.long(d))}" ${s === 'before' ? 'disabled' : ''}>${s === 'done' ? ic('check') : ''}</button>`;
}
function habitCard(h, t, k, hd, isHard) {
  const st = H.status(h, t, hd), v = H.val(h, k), tg = H.target(h), done = st === 'done', s = H.curStreak(h, hd);
  const meta = [
    s ? `<span class="fl">${emo('🔥')} ${s}</span>` : '',
    tg > 1 ? `<span>${Math.min(v, tg)}/${tg} ${esc(h.unit)}</span>` : '',
    st === 'rest' ? `<span>${hd[k] && H.sched(h, t) && !h.rest[k] ? L('مؤجّلة اليوم', 'Skipped today') : L('يوم راحة', 'Rest day')}</span>` : '',
    isHard && h.priority ? `<span class="badge l">${L('الحد الأدنى', 'Minimum')}${h.min ? ': ' + esc(h.min) : ''}</span>` : '',
    h.reminder && !done && st !== 'rest' ? `<span>${emo('⏰')} ${esc(h.reminder)}</span>` : ''
  ].filter(Boolean).join('');
  const week = [...Array(7)].map((_, i) => dotBtn(h, H.add(t, i - 6), hd)).join('');
  const right = ui.reorder
    ? `<span class="grip" data-grip tabindex="0" role="button" aria-label="${L('اسحب لإعادة ترتيب', 'Drag to reorder')} ${esc(h.name)}">${ic('grip-vertical')}</span>`
    : `<button class="chk ${done ? 'done' : ''}" data-act="check" data-id="${esc(h.id)}" aria-pressed="${done}" aria-label="${esc(h.name)}${tg > 1 ? ` ${v}/${tg}` : ''}">${!done && v > 0 && tg > 1 ? `<svg class="ar" viewBox="0 0 46 46"><circle cx="23" cy="23" r="20" fill="none" stroke="#2E8B65" stroke-width="3.5" stroke-linecap="round" stroke-dasharray="125.7" stroke-dashoffset="${125.7 * (1 - v / tg)}"/></svg><span class="c">${v}/${tg}</span>` : done ? ic('check', 'ok') : ''}</button>`;
  return `<article class="habit ${st === 'rest' && !done ? 'dim' : ''}" data-hid="${esc(h.id)}" style="--c:${esc(h.color)}"><span class="hic emo">${hEmoji(h)}</span><button class="hbody" data-act="hdetail" data-id="${esc(h.id)}"><b>${esc(h.name)}</b>${meta ? `<span class="meta">${meta}</span>` : ''}</button>${right}<div class="week">${week}</div></article>`;
}

/* ================= TO-DO ================= */
const TIPS = () => [
  L('قسّم المهمة الكبيرة إلى خطوات صغيرة.', 'Break big tasks into small steps.'),
  L('ابدأ بأصعب مهمة حين تكون طاقتك في أعلاها.', 'Do the hardest task when your energy is highest.'),
  L('اختر أولوية واحدة لليوم، والباقي إضافة.', 'Pick one priority for today; the rest is a bonus.'),
  L('مهمة تأخذ دقيقتين؟ أنجزها الآن.', 'A two-minute task? Do it now.'),
  L('اربط مهامك بعاداتك لتبقى قريبة من أهدافك.', 'Link tasks to your habits to stay close to your goals.'),
  L('خفّف قائمتك: ثلاث مهام منجزة أفضل من عشر مؤجلة.', 'Keep it light: three done beats ten postponed.')
];
function todoLists() {
  const k = H.tk(), ts = tasks(), tom = H.key(H.add(H.today(), 1));
  const od = ts.filter(t => T.overdue(t, k)).sort((a, b) => a.date.localeCompare(b.date));
  const td = T.on(ts, k).sort(T.sorter(k));
  const nd = ts.filter(t => !t.date).sort(T.sorter(T.ND));
  const up = ts.map(t => ({ t, k: T.nextOcc(t, tom) })).filter(o => o.k && !o.t.done[o.k]).sort((a, b) => a.k.localeCompare(b.k) || T.sorter(a.k)(a.t, b.t));
  const comp = T.completed(ts);
  return { k, ts, od, td, nd, up, comp, todayN: od.length + td.filter(t => !t.done[k]).length + nd.filter(t => !t.done[T.ND]).length };
}
function vTodo() {
  const { k, ts, od, td, nd, up, comp, todayN } = todoLists(), tn = taskNums(k);
  const head = `<a class="linkb tback" href="#today">${ic('chevron-right', 'sm')}${L('الرئيسية', 'Home')}</a><section class="thead"><div class="th1"><span class="tbadge">${ic('check')}</span><div><h1>${L('قائمة المهام', 'To-Do List')}</h1><p>${L('نظّم مهامك وأنجزها بهدوء!', 'Organize your tasks and get things done!')} ${emo('🤍')}</p></div>${art('mug', 'art tart')}</div>
   <div class="tprog"><div class="spread"><span><b>${tn.d} / ${tn.n}</b> ${L('مهام اليوم منجزة', "of today's tasks done")}</span><b>${tn.n ? pct1(tn.p) : ''}</b></div><span class="prog c"><i style="width:${(tn.p || 0) * 100}%"></i></span></div></section>
   <form class="qadd" id="tqform" autocomplete="off"><input type="text" id="tq-text" maxlength="120" placeholder="${L('أضف مهمة جديدة…', 'Add a new task…')}" aria-label="${L('مهمة جديدة', 'New task')}"><button type="button" class="micq mic" data-act="mic" data-p="tq" aria-pressed="false" aria-label="${L('أضف بصوتك', 'Add by voice')}">${ic('mic')}</button><button type="submit" class="qsend" aria-label="${L('أضف', 'Add')}">${ic('send')}</button></form><p class="vlive" id="tq-live" aria-live="polite"></p><button class="linkb tmore" data-act="tadd">${ic('plus', 'sm')}${L('مهمة مفصّلة: تاريخ، تذكير، خطوات', 'Detailed task: date, reminder, steps')}</button>`;
  const tabs = [['today', L('اليوم', 'Today'), ic('sun', 'sm'), todayN], ['upcoming', L('القادمة', 'Upcoming'), ic('calendar', 'sm'), up.length], ['all', L('الكل', 'All'), ic('list', 'sm'), ts.length], ['completed', L('المنجزة', 'Completed'), ic('check', 'sm'), comp.length]];
  const pills = `<div class="tpills">${tabs.map(([v, l, i, n]) => `<button data-act="ttab" data-v="${v}" aria-pressed="${ui.ttab === v}">${i}<span>${l}</span>${n ? `<em>${n}</em>` : ''}</button>`).join('')}</div>`;
  let body = '';
  const grp = (title, rows, cls = '') => rows.length ? `<h3 class="tg ${cls}">${title}</h3><div class="tlist">${rows.join('')}</div>` : '';
  if (!ts.length) body = `<div class="card empty">${art('books')}<h2>${L('قائمتك فارغة', 'Your list is empty')}</h2><p>${L('اكتب مهمتك في الخانة أعلاه واضغط إرسال، أو أضف مهمة مفصّلة بخطوات وتذكير.', 'Type a task above and press send, or add a detailed one with steps and a reminder.')}</p><button class="btn" data-act="tadd">${ic('plus', 'sm')}${L('مهمة جديدة', 'New task')}</button></div>`;
  else if (ui.ttab === 'today') {
    body = grp(`${ic('circle-alert', 'sm')}${L('متأخرة', 'Overdue')}`, od.map(t => taskRow(t, t.date)), 'late') + grp(`${ic('sun', 'sm')}${L('اليوم', 'Today')} · ${esc(I.long(H.today()))}`, td.map(t => taskRow(t, k))) + grp(`${ic('list', 'sm')}${L('في أي وقت', 'Anytime')}`, nd.map(t => taskRow(t, T.ND)));
    if (!od.length && !td.length && !nd.length) body = `<div class="card empty">${emo('🌤️', 'font-size:44px')}<p>${L('لا مهام لليوم. أضف واحدة أو استمتع بيومك!', 'Nothing due today. Add one or enjoy your day!')}</p></div>`;
  } else if (ui.ttab === 'upcoming') {
    const by = {}; up.forEach(o => (by[o.k] = by[o.k] || []).push(taskRow(o.t, o.k)));
    body = Object.keys(by).map(d => grp(`${ic('calendar', 'sm')}${esc(dlabel(d))}${H.diff(H.tk(), d) > 1 ? ` · ${esc(I.wd(H.parse(d).getDay()))}` : ''}`, by[d])).join('') || `<div class="card empty"><p>${L('لا مهام قادمة.', 'Nothing coming up.')}</p></div>`;
  } else if (ui.ttab === 'all') {
    const list = ts.sort((a, b) => (a.order - b.order) || a.created.localeCompare(b.created));
    body = `<div class="spread"><span class="small muted">${L(`${ts.length} مهمة`, `${ts.length} tasks`)}</span><button class="btn soft sm" data-act="treorder" aria-pressed="${ui.treorder}">${ic('arrow-up-down', 'sm')}${ui.treorder ? L('تم', 'Done') : L('إعادة الترتيب', 'Reorder')}</button></div>
     ${ui.treorder ? `<p class="small muted">${L('اسحب المقبض لتغيير الترتيب، أو استخدم أسهم لوحة المفاتيح.', 'Drag the handle to reorder, or use arrow keys.')}</p>` : ''}<div class="tlist" id="tlist">${list.map(t => taskRow(t, T.focusKey(t, k), { grip: ui.treorder })).join('')}</div>`;
  } else {
    const by = {}; comp.forEach(o => (by[o.k] = by[o.k] || []).push(taskRow(o.t, o.k)));
    body = Object.keys(by).map(d => grp(`${ic('check', 'sm')}${esc(dlabel(d))}`, by[d])).join('') || `<div class="card empty"><p>${L('ستظهر هنا مهامك المنجزة.', 'Your finished tasks will show here.')}</p></div>`;
  }
  const tips = TIPS(), ti = (ui.tip ?? new Date().getDate()) % tips.length;
  const tip = `<div class="card tip">${ic('lightbulb')}<div><b>${L('نصيحة سريعة', 'Quick tip')}</b><span>${esc(tips[ti])} ${emo('💗')}</span></div><button class="btn soft sm" data-act="tip">${L('نصيحة أخرى', 'Next tip')}</button></div>`;
  return head + pills + body + (ts.length ? tip : '') + localNote();
}
function taskRow(t, k, o = {}) {
  const c = CAT()[t.cat], p = PRI()[t.pri], done = !!t.done[k], late = T.overdue(t, H.tk()) && k === t.date, sp = T.subProg(t, k), hb = t.habit && getH(t.habit);
  const sub = t.desc ? esc(t.desc.split('\n')[0].slice(0, 70)) : sp.n ? `${ic('list-checks', 'sm')}${sp.d}/${sp.n} ${L('خطوات', 'steps')}` : '';
  const chips = [
    t.pri === 'high' ? `<span class="chp pri">${ic('flag', 'sm')}${esc(p.n)}</span>` : '',
    hb ? `<span class="chp hab">${ic('link', 'sm')}${esc(hb.name)}</span>` : '',
    t.repeat !== 'once' ? `<span class="chp rep">${ic('repeat', 'sm')}${esc(REP()[t.repeat])}</span>` : '',
    `<span class="chp ${late ? 'late' : ''}">${ic(k === T.ND ? 'list' : 'calendar', 'sm')}${esc(dlabel(k))}${t.time && k !== T.ND ? ' · ' + esc(t.time) : ''}</span>`,
    sp.n && t.desc ? `<span class="chp">${ic('list-checks', 'sm')}${sp.d}/${sp.n}</span>` : ''
  ].join('');
  return `<article class="task ${done ? 'done' : ''}" data-tid="${esc(t.id)}" style="--c:${c.c};--cb:${c.bg};--pc:${p.c}">
   <button class="tchk ${done ? 'on' : ''}" data-act="tchk" data-id="${esc(t.id)}" data-k="${k}" aria-pressed="${done}" aria-label="${esc(t.name)}">${done ? ic('check') : ''}</button>
   <span class="tic" title="${esc(c.n)}">${ic(c.ic)}</span>
   <button class="tbody" data-act="tdetail" data-id="${esc(t.id)}" data-k="${k}"><b>${esc(t.name)}</b>${sub ? `<span class="tsub">${sub}</span>` : ''}<span class="tchips">${chips}</span></button>
   ${o.grip ? `<span class="grip" data-grip tabindex="0" role="button" aria-label="${L('اسحب لإعادة ترتيب', 'Drag to reorder')} ${esc(t.name)}">${ic('grip-vertical')}</span>` : `<button class="ibtn tdel" data-act="tdel" data-id="${esc(t.id)}" aria-label="${L('حذف', 'Delete')} ${esc(t.name)}">${ic('trash2', 'sm')}</button>`}</article>`;
}

/* ================= LIBRARY (watch & listen later) ================= */
const FICONS = ['mosque', 'quran', 'beads', 'pray', 'sprout', 'brain', 'book', 'star', 'heart', 'moon', 'music', 'talk', 'target', 'lotus', 'coffee', 'feather', 'leaf', 'sun'];
const FCOLS = ['#B8D8C5', '#F5C6A5', '#D9C8EA', '#A9D5D2', '#F4DAD8', '#E8C879'];
const fIc = n => `<img class="ici" src="img/ic/${FICONS.includes(n) ? n : 'book'}.webp" alt="">`;
const LTYPES = () => ({
  video: { ic: 'video', n: L('فيديو', 'Video'), go: L('شاهد', 'Watch'), c: '#D9573F', bg: '#FDE3DC' },
  podcast: { ic: 'headphones', n: L('بودكاست', 'Podcast'), go: L('استمع', 'Listen'), c: '#8E6CC0', bg: '#EEE6F7' },
  book: { ic: 'book-open', n: L('كتاب PDF', 'PDF book'), go: L('اقرأ', 'Read'), c: '#B7791F', bg: '#FBEFD5' },
  article: { ic: 'file-text', n: L('مقال', 'Article'), go: L('اقرأ', 'Read'), c: '#2F9572', bg: '#DCF0E5' },
  other: { ic: 'link', n: L('رابط', 'Link'), go: L('افتح', 'Open'), c: '#4F86C2', bg: '#E1ECF8' }
});
const LN = o => ({ url: '', title: '', note: '', folder: '', type: 'other', yt: '', host: '', status: 'later', fav: false, added: 0, doneAt: 0, ...o });
const links = () => Object.values(S.links || {}).filter(l => l && l.url).map(LN);
/* PDF files: artifact → assets capability; installed app → IndexedDB on this device */
const isFile = l => !!l?.file;
const fsize = b => b >= 1048576 ? (b / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(b / 1024)) + ' KB';
const LIDB = {
  db: null,
  open() { return this.db || (this.db = new Promise((ok, no) => { const r = indexedDB.open('hb-files', 1); r.onupgradeneeded = () => r.result.createObjectStore('f'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); })); },
  async run(m, ...a) { const d = await this.open(); return new Promise((ok, no) => { const t = d.transaction('f', m === 'get' ? 'readonly' : 'readwrite'), q = t.objectStore('f')[m](...a); q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); }); }
};
let assetsNs;
const getAssets = async () => { if (assetsNs === undefined) { try { assetsNs = window.claude?.use ? await claude.use('assets') : null; } catch (e) { assetsNs = null; } } return assetsNs; };
async function saveFile(id, file) {
  if (window.claude) {
    const a = await getAssets(); if (!a) throw new Error('noassets');
    const r = await a.upload(file); return { src: 'asset', aid: r.id, url: '/_blob/' + r.id };
  }
  await LIDB.run('put', file, id); return { src: 'local', url: 'file:' + id };
}
async function dropFile(l) {
  try { if (l.file?.src === 'asset') { const a = await getAssets(); await a?.delete(l.file.aid); } else if (l.file?.src === 'local') await LIDB.run('delete', l.id); } catch (e) { }
}
/* link attributes: real href for links and uploaded files; a click handler for files kept on the device */
const lHref = l => l.file?.src === 'local' ? `href="#" data-act="lfopen" data-id="${esc(l.id)}"` : `href="${esc(l.url)}" target="_blank" rel="noopener noreferrer"`;
const folders = () => Object.values(S.folders || {}).filter(f => f && f.name).sort((a, b) => (a.order - b.order) || (a.created || 0) - (b.created || 0));
const getL = id => S.links?.[id] && LN(S.links[id]);
const getF = id => (id && S.folders?.[id]) || null;
function parseLink(raw) {
  const m = String(raw || '').match(/https?:\/\/[^\s<>"']+/i) || String(raw || '').match(/(?:^|\s)((?:www\.|m\.)?(?:youtube\.com|youtu\.be)\/[^\s<>"']+)/i);
  if (!m) return null;
  let u; try { u = new URL((m[1] || m[0]).trim().replace(/[).,;!?،]+$/, '').replace(/^(?!https?:)/i, 'https://')); } catch (e) { return null; }
  if (!/^https?:$/.test(u.protocol)) return null;
  const host = u.hostname.replace(/^(www|m)\./, ''), hp = host + u.pathname;
  let yt = '';
  if (host === 'youtu.be') yt = u.pathname.slice(1).split('/')[0];
  else if (/(^|\.)youtube(-nocookie)?\.com$/.test(host)) yt = u.searchParams.get('v') || (u.pathname.match(/^\/(?:shorts|live|embed|v)\/([\w-]+)/) || [])[1] || '';
  if (!/^[\w-]{6,20}$/.test(yt)) yt = '';
  const pod = /podcasts\.apple\.com|open\.spotify\.com\/(episode|show)|podcasts\.google\.com|anchor\.fm|soundcloud\.com|castbox\.fm|podbean\.com|overcast\.fm|pca\.st|deezer\.com\/.*(episode|show)|youtube\.com\/podcast|podcast/i.test(hp);
  const vid = yt || /youtube\.com|vimeo\.com|dailymotion\.com|tiktok\.com|facebook\.com\/.*(videos|watch)|fb\.watch|instagram\.com\/(reel|tv)/i.test(hp);
  return { url: u.href, host, yt, type: pod ? 'podcast' : vid ? 'video' : 'other' };
}
const srcName = h => h === 'PDF' ? 'PDF' : srcName0(h);
const srcName0 = h => /youtu/.test(h) ? 'YouTube' : /spotify/.test(h) ? 'Spotify' : /podcasts\.apple/.test(h) ? 'Apple Podcasts' : /podcasts\.google/.test(h) ? 'Google Podcasts' : /soundcloud/.test(h) ? 'SoundCloud' : /castbox/.test(h) ? 'Castbox' : /anchor\.fm/.test(h) ? 'Anchor' : /vimeo/.test(h) ? 'Vimeo' : /instagram/.test(h) ? 'Instagram' : /facebook|fb\.watch/.test(h) ? 'Facebook' : /tiktok/.test(h) ? 'TikTok' : h;
const lTitle = l => l.title || (l.file ? l.file.name : l.yt ? L('فيديو يوتيوب', 'YouTube video') : srcName(l.host));
async function fetchTitle(url, yt) {
  if (window.claude) return '';
  const tryOne = async u => { const c = new AbortController(), tm = setTimeout(() => c.abort(), 6000); try { const r = await fetch(u, { signal: c.signal }); if (!r.ok) return ''; const j = await r.json(); return String(j.title || '').slice(0, 200); } catch (e) { return ''; } finally { clearTimeout(tm); } };
  return (yt && await tryOne('https://www.youtube.com/oembed?format=json&url=' + encodeURIComponent(url))) || await tryOne('https://noembed.com/embed?url=' + encodeURIComponent(url));
}
const thumb = (l, cls = 'lth') => {
  const ty = LTYPES()[l.type] || LTYPES().other;
  return `<span class="${cls}" style="--c:${ty.c};--cb:${ty.bg}">${ic(ty.ic)}${l.yt ? `<img src="https://i.ytimg.com/vi/${esc(l.yt)}/${cls === 'lth' ? 'mqdefault' : 'hqdefault'}.jpg" alt="" loading="lazy" referrerpolicy="no-referrer">` : ''}${l.yt ? `<i class="lplay">${ic('play', 'sm')}</i>` : ''}</span>`;
};
const inFolder = (l, f) => f === '' ? true : f === '_none' ? !getF(l.folder) : l.folder === f;
function linkRow(l, showFolder) {
  const f = getF(l.folder), ty = LTYPES()[l.type] || LTYPES().other, done = l.status === 'done';
  return `<article class="lnk ${done ? 'done' : ''}" data-lid="${esc(l.id)}">
   <a class="lopen" ${lHref(l)} aria-label="${esc(ty.go)}: ${esc(lTitle(l))}">${thumb(l)}</a>
   <button class="lbody" data-act="ldetail" data-id="${esc(l.id)}"><b>${esc(lTitle(l))}</b>${l.note ? `<span class="lnote">${esc(l.note)}</span>` : ''}
    <span class="tchips"><span class="chp" style="color:${ty.c};background:${ty.bg}">${ic(ty.ic, 'sm')}${esc(ty.n)}</span>${showFolder && f ? `<span class="chp">${ic('folder', 'sm')}${esc(f.name)}</span>` : ''}<span class="chp">${isFile(l) ? esc(fsize(l.file.size || 0)) : esc(srcName(l.host))}</span></span></button>
   <div class="lacts"><button class="ibtn lfav ${l.fav ? 'on' : ''}" data-act="lfav" data-id="${esc(l.id)}" aria-pressed="${l.fav}" aria-label="${L('المفضلة', 'Favourite')}">${ic('star', 'sm')}</button>
    <button class="tchk ${done ? 'on' : ''}" data-act="ldone" data-id="${esc(l.id)}" aria-pressed="${done}" aria-label="${done ? L('أعدها إلى القائمة', 'Back to the list') : L('أنهيتها', 'Finished')}">${done ? ic('check') : ''}</button></div></article>`;
}
function libList(ls, showFolder) {
  const st = ui.ls, ty = ui.lt, q = ui.lq.trim().toLowerCase();
  let l = q ? ls.slice() : ls.filter(x => st === 'done' ? x.status === 'done' : st === 'fav' ? x.fav : x.status !== 'done');
  if (ty !== 'all') l = l.filter(x => ty === 'other' ? (x.type === 'other' || x.type === 'article') : x.type === ty);
  if (q) l = l.filter(x => (x.title + ' ' + x.note + ' ' + x.host + ' ' + (getF(x.folder)?.name || '')).toLowerCase().includes(q));
  l.sort((a, b) => st === 'done' ? b.doneAt - a.doneAt : b.added - a.added);
  const later = ls.filter(x => x.status !== 'done');
  const pills = `<div class="tpills">${[['later', L('لاحقاً', 'Later'), 'bookmark', later.length], ['done', L('أنهيتها', 'Finished'), 'check', ls.length - later.length], ['fav', L('المفضلة', 'Favourites'), 'star', ls.filter(x => x.fav).length]].map(([v, t, i, n]) => `<button data-act="ls" data-v="${v}" aria-pressed="${st === v}">${ic(i, 'sm')}<span>${t}</span>${n ? `<em>${n}</em>` : ''}</button>`).join('')}</div>
   <div class="ltools"><label class="lsearch">${ic('search', 'sm')}<input type="search" id="lq" value="${esc(ui.lq)}" placeholder="${L('ابحث في مكتبتك…', 'Search your library…')}" aria-label="${L('بحث', 'Search')}"></label>
   <div class="ltype">${[['all', L('الكل', 'All'), 'library'], ['video', L('فيديو', 'Video'), 'video'], ['podcast', L('بودكاست', 'Podcast'), 'headphones'], ['book', L('كتب PDF', 'PDF books'), 'book-open'], ['other', L('أخرى', 'Other'), 'link']].map(([v, t, i]) => `<button data-act="lt" data-v="${v}" aria-pressed="${ty === v}" aria-label="${t}" title="${t}">${ic(i, 'sm')}</button>`).join('')}</div></div>`;
  const body = l.length ? `<div class="llist">${l.map(x => linkRow(x, showFolder)).join('')}</div>`
    : `<div class="card empty slim"><p>${q || ty !== 'all' ? L('لا شيء يطابق بحثك.', 'Nothing matches.') : st === 'done' ? L('ما تنهيه من فيديوهات وحلقات يظهر هنا.', 'Videos and episodes you finish show up here.') : st === 'fav' ? L('اضغط النجمة على أي رابط لتجده هنا.', 'Tap the star on any link to keep it here.') : L('لا شيء ينتظرك هنا. الصق رابطاً في الخانة أعلاه.', 'Nothing waiting here. Paste a link above.')}</p></div>`;
  return pills + body;
}
const lpdfBtn = () => `<label class="btn soft sm lpdf">${ic('book-open', 'sm')}<span>${L('أضف كتاباً أو ملف PDF', 'Add a book or PDF file')}</span><input type="file" id="l-file" accept="application/pdf,.pdf" hidden></label>`;
const lqForm = () => `<form class="qadd ladd" id="lqform" autocomplete="off" novalidate><span class="qplus" aria-hidden="true">${ic('link')}</span><input type="text" id="lq-url" inputmode="url" maxlength="2000" placeholder="${L('الصق رابط يوتيوب أو بودكاست…', 'Paste a YouTube or podcast link…')}" aria-label="${L('رابط جديد', 'New link')}">${!window.claude && navigator.clipboard?.readText ? `<button type="button" class="lpbtn" data-act="lpaste" aria-label="${L('لصق', 'Paste')}">${ic('clipboard-paste')}</button>` : ''}<button type="submit" class="qsend" aria-label="${L('أضف', 'Add')}">${ic('plus')}</button></form>` + lpdfBtn();
function vLibrary() {
  const ls = links(), fs = folders(), f = ui.lf && ui.lf !== '_none' ? getF(ui.lf) : null;
  if (ui.lf && ui.lf !== '_none' && !f) ui.lf = '';
  if (ui.lf) {
    const mine = ls.filter(x => inFolder(x, ui.lf)), col = f?.color || '#E8EFEE';
    return `<section class="fhead" style="--fc:${esc(col)}"><div class="bar"><button class="ibtn flip" data-act="lf" data-v="" aria-label="${L('رجوع', 'Back')}">${ic('chevron-left')}</button><h1>${f ? esc(f.name) : L('بدون ملف', 'Unfiled')}</h1>${f ? `<button class="ibtn" data-act="fedit" data-id="${esc(f.id)}" aria-label="${L('تعديل الملف', 'Edit folder')}">${ic('pencil')}</button>` : '<span></span>'}</div>
     <div class="fbig"><span class="fic">${f ? fIc(f.icon) : ic('folder')}</span><span>${L(`${mine.filter(x => x.status !== 'done').length} تنتظرك · ${mine.filter(x => x.status === 'done').length} أنهيتها`, `${mine.filter(x => x.status !== 'done').length} waiting · ${mine.filter(x => x.status === 'done').length} finished`)}</span></div></section>
     ${lqForm()}${libList(mine, false)}${localNote()}`;
  }
  const later = ls.filter(x => x.status !== 'done'), nN = notes().length;
  const seg = `<nav class="pseg lseg" aria-label="${L('مكتبتي', 'My library')}">${[['links', 'library', L('روابط وكتب', 'Links & books'), ls.length], ['notes', 'sticky-note', L('ملاحظاتي', 'My notes'), nN]].map(([v, i, t, n]) => `<a href="#library" data-act="lsec" data-v="${v}" ${(ui.lsec || 'links') === v ? 'aria-current="page"' : ''}>${ic(i, 'sm')}<span>${t}</span>${n ? `<em>${n}</em>` : ''}</a>`).join('')}</nav>`;
  const head = `<section class="lhead"><div class="lh1"><a class="ibtn flip" href="#today" aria-label="${L('رجوع', 'Back')}">${ic('chevron-left')}</a><div><h1>${L('مكتبتي', 'My library')}</h1><p>${L('فيديوهات وبودكاست وكتب تنتظرك', 'Videos, podcasts and books saved for later')}</p></div>${art('openbook', 'art lart')}</div>
   <div class="lstat"><span>${ic('video', 'sm')}<b>${later.filter(x => x.type === 'video').length}</b>${L('للمشاهدة', 'to watch')}</span><span>${ic('headphones', 'sm')}<b>${later.filter(x => x.type === 'podcast').length}</b>${L('للاستماع', 'to listen')}</span><span>${ic('book-open', 'sm')}<b>${later.filter(x => x.type === 'book').length}</b>${L('للقراءة', 'to read')}</span><span>${ic('check', 'sm')}<b>${ls.length - later.length}</b>${L('أنهيتها', 'finished')}</span></div></section>`;
  if (ui.lsec === 'notes') return head + seg + notesWall() + localNote();
  const unf = ls.filter(x => !getF(x.folder)).length;
  const tiles = fs.map(x => { const n = ls.filter(l => l.folder === x.id), w = n.filter(l => l.status !== 'done').length; return `<button class="ftile" data-act="lf" data-v="${esc(x.id)}" style="--fc:${esc(x.color || FCOLS[0])}"><span class="fic">${fIc(x.icon)}</span><b>${esc(x.name)}</b><span>${w ? L(`${w} تنتظرك`, `${w} waiting`) : n.length ? L('أنهيت كل شيء', 'All finished') : L('فارغ', 'Empty')}</span></button>`; }).join('')
    + (unf ? `<button class="ftile none" data-act="lf" data-v="_none"><span class="fic">${ic('folder')}</span><b>${L('بدون ملف', 'Unfiled')}</b><span>${unf}</span></button>` : '')
    + `<button class="ftile add" data-act="fadd"><span class="fic">${ic('folder-plus')}</span><b>${L('ملف جديد', 'New folder')}</b></button>`;
  const starter = !fs.length && !ls.length ? `<div class="card lempty">${art('mug', 'art')}<div><h2>${L('مكان واحد لما تريد مشاهدته وسماعه', 'One place for what you want to watch and hear')}</h2><p class="small muted">${L('رتّب روابط يوتيوب والبودكاست وكتب PDF في ملفات: دينية، تطوير الذات، تعلّم… ثم افتحها متى وجدت وقتاً.', 'Sort YouTube and podcast links into folders: faith, self-growth, learning… then open them when you have time.')}</p></div><button class="btn" data-act="fstarter">${ic('folder-plus', 'sm')}${L('أنشئ الملفات المقترحة', 'Create suggested folders')}</button></div>` : '';
  return head + seg + lqForm() + starter + `<div class="sect lsect"><h2>${ic('folder')}${L('ملفاتي', 'My folders')}</h2></div><div class="fgrid">${tiles}</div>`
    + (ls.length ? `<div class="sect lsect"><h2>${ic('bookmark')}${L('كل الروابط', 'All links')}</h2></div>` + libList(ls, true) : '') + localNote();
}
function libCard() {
  const ls = links(), later = ls.filter(x => x.status !== 'done').sort((a, b) => b.added - a.added);
  const body = later.length ? `<div class="llist lhome">${later.slice(0, 2).map(l => `<a class="lmini" ${lHref(l)}>${thumb(l)}<span><b>${esc(lTitle(l))}</b><small>${esc((getF(l.folder)?.name ? getF(l.folder).name + ' · ' : '') + srcName(l.host))}</small></span></a>`).join('')}</div>`
    : `<p class="small muted">${ls.length ? L('أنهيت كل ما في قائمتك! أضف شيئاً جديداً.', 'You finished your whole list! Add something new.') : L('احفظ هنا فيديوهات يوتيوب وحلقات البودكاست لتشاهدها لاحقاً، مرتّبة في ملفات.', 'Save YouTube videos and podcast episodes here for later, sorted into folders.')}</p>`;
  return `<div class="card dsec lib"><div class="spread"><h2>${ic('bookmark')}${L('مكتبتي', 'My library')}</h2><a class="more" href="#library">${L('افتح', 'Open')} ${arrow()}</a></div>
   ${later.length ? `<p class="small muted">${L(`${later.filter(x => x.type === 'video').length} للمشاهدة · ${later.filter(x => x.type === 'podcast').length} للاستماع`, `${later.filter(x => x.type === 'video').length} to watch · ${later.filter(x => x.type === 'podcast').length} to listen`)}</p>` : ''}${body}
   <button class="btn soft sm addt" data-act="ladd">${ic('plus', 'sm')}${L('أضف رابطاً', 'Add a link')}</button></div>`;
}
/* screens */
function sLForm(id, extra) {
  const l = id ? getL(id) : null, p = l || LN({ ...(extra || {}) }), fs = folders(), tys = LTYPES();
  const fsel = p.folder && getF(p.folder) ? p.folder : '';
  const fl = isFile(p);
  return sbar(fl ? (l ? L('تعديل الكتاب', 'Edit book') : L('كتاب جديد', 'New book')) : l ? L('تعديل الرابط', 'Edit link') : L('رابط جديد', 'New link')) + `<form class="form" id="lform" data-id="${l ? esc(l.id) : ''}" data-file="${fl ? 1 : ''}" novalidate>
  ${fl ? `<div class="lfile">${ic('book-open')}<span><b dir="auto">${esc(p.file.name)}</b><small>PDF · ${esc(fsize(p.file.size || 0))}${p.file.src === 'local' ? ' · ' + L('محفوظ على هذا الجهاز', 'kept on this device') : ''}</small></span></div>`
    : `<div class="lprev" id="l-prev">${p.url ? thumb(p, 'lth big') : ''}</div>
  <label class="field"><span>${L('الرابط', 'Link')} <em class="req">*</em></span><input type="text" id="l-url" inputmode="url" maxlength="2000" dir="ltr" value="${esc(p.url)}" placeholder="https://youtu.be/…"></label>`}
  <label class="field"><span>${L('العنوان', 'Title')}</span><input type="text" id="l-title" maxlength="200" value="${esc(p.title)}" placeholder="${fl ? L('مثلاً: كتاب العادات الذرية', 'e.g. Atomic Habits') : L('مثلاً: درس عن الصبر', 'e.g. A talk on patience')}"><span class="small muted" id="l-tstat" aria-live="polite"></span></label>
  <div class="field"><span>${L('النوع', 'Type')}</span><div class="cats">${Object.keys(tys).map(t => `<label><input type="radio" name="ltype" value="${t}" ${p.type === t ? 'checked' : ''}><span style="--c:${tys[t].c};--cb:${tys[t].bg}">${ic(tys[t].ic, 'sm')}${esc(tys[t].n)}</span></label>`).join('')}</div></div>
  <div class="field"><span>${L('الملف', 'Folder')}</span><div class="cats fpick"><label><input type="radio" name="lfold" value="" ${!fsel ? 'checked' : ''}><span>${ic('folder', 'sm')}${L('بدون ملف', 'Unfiled')}</span></label>${fs.map(f => `<label><input type="radio" name="lfold" value="${esc(f.id)}" ${fsel === f.id ? 'checked' : ''}><span style="--cb:${esc(f.color)};--c:var(--deep)">${fIc(f.icon)}${esc(f.name)}</span></label>`).join('')}</div>
   <input type="text" id="l-newf" maxlength="40" placeholder="${L('أو اكتب اسم ملف جديد…', 'Or type a new folder name…')}" aria-label="${L('ملف جديد', 'New folder')}"></div>
  <label class="field"><span>${L('ملاحظة', 'Note')} <small class="muted">${L('(اختياري)', '(optional)')}</small></span><textarea id="l-note" maxlength="500" style="min-height:70px" placeholder="${fl ? L('لماذا أريد قراءته؟ إلى أي صفحة وصلت؟', 'Why read it? Which page am I on?') : L('لماذا أريد مشاهدته؟ من أرسله لي؟', 'Why do I want to watch it? Who shared it?')}">${esc(p.note)}</textarea></label>
  <label class="optrow swl"><span>${ic('star')}</span><span><b>${L('في المفضلة', 'Favourite')}</b></span><input type="checkbox" id="l-fav" ${p.fav ? 'checked' : ''}><span class="switch"></span></label>
  <button class="btn" type="submit">${ic('check', 'sm')}${l ? L('حفظ التغييرات', 'Save changes') : L('احفظ في المكتبة', 'Save to library')}</button>
  ${l ? `<button type="button" class="btn danger" data-act="ldel" data-id="${esc(l.id)}">${ic('trash2', 'sm')}${fl ? L('حذف الكتاب', 'Delete book') : L('حذف الرابط', 'Delete link')}</button>` : ''}</form>`;
}
function sLDetail(id) {
  const l = getL(id); if (!l) return null;
  const ty = LTYPES()[l.type] || LTYPES().other, f = getF(l.folder), done = l.status === 'done';
  const embed = !window.claude && l.yt && navigator.onLine !== false, fl = isFile(l);
  return sbar(esc(ty.n), `<button class="ibtn" data-act="ledit" data-id="${esc(l.id)}" aria-label="${L('تعديل', 'Edit')}">${ic('pencil')}</button>`) + `
  ${embed && ui.lplay === l.id ? `<div class="lembed"><iframe src="https://www.youtube-nocookie.com/embed/${esc(l.yt)}?autoplay=1&rel=0" title="${esc(lTitle(l))}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></div>`
    : embed ? `<button class="lhero" data-act="lplay" data-id="${esc(l.id)}" aria-label="${L('شاهد هنا', 'Play here')}">${thumb(l, 'lth big')}</button>` : `<a class="lhero" ${lHref(l)}>${thumb(l, 'lth big')}</a>`}
  <div class="card ldh"><h2 class="${done ? 'strike' : ''}">${esc(lTitle(l))}</h2>
   <div class="tchips"><span class="chp" style="color:${ty.c};background:${ty.bg}">${ic(ty.ic, 'sm')}${esc(ty.n)}</span><span class="chp">${fl ? 'PDF · ' + esc(fsize(l.file.size || 0)) : esc(srcName(l.host))}</span>${l.added ? `<span class="chp">${ic('calendar', 'sm')}${esc(I.short(new Date(l.added)))}</span>` : ''}${done && l.doneAt ? `<span class="chp hab">${ic('check', 'sm')}${esc(I.short(new Date(l.doneAt)))}</span>` : ''}</div>
   ${l.note ? `<p class="prose small hand">${esc(l.note)}</p>` : ''}${fl ? `<p class="lurl" dir="auto">${esc(l.file.name)}</p>` : `<p class="lurl" dir="ltr">${esc(l.url)}</p>`}</div>
  <a class="btn block" ${lHref(l)}>${ic(fl ? 'book-open' : 'external-link', 'sm')}${esc(ty.go)} ${l.yt ? L('على يوتيوب', 'on YouTube') : ''}</a>
  <div class="two"><button class="btn ${done ? 'line' : 'soft'}" data-act="ldone" data-id="${esc(l.id)}" aria-pressed="${done}">${ic(done ? 'undo2' : 'check', 'sm')}${done ? L('أعدها لقائمتي', 'Back to my list') : L('أنهيتها', 'Finished')}</button>
   <button class="btn soft" data-act="lfav" data-id="${esc(l.id)}" aria-pressed="${l.fav}">${ic('star', 'sm')}${l.fav ? L('في المفضلة', 'Favourite') : L('أضف للمفضلة', 'Favourite it')}</button></div>
  <div class="card lnotes"><div class="spread"><h3>${ic('sticky-note', 'sm')} ${L('ملاحظاتي منه', 'My notes from it')}</h3><button class="btn soft sm" data-act="nadd" data-src="${esc(l.id)}">${ic('plus', 'sm')}${L('ملاحظة', 'Note')}</button></div>
   ${notes().filter(n => n.src === l.id).length ? `<div class="nwall sm">${notes().filter(n => n.src === l.id).map(n => noteCard(n)).join('')}</div>` : `<p class="small muted">${L('دوّن ما استفدته منه لتعود إليه لاحقاً.', 'Jot down what you took from it to come back to later.')}</p>`}</div>
  <div class="card" style="display:grid;gap:10px"><h3>${ic('folder-input', 'sm')} ${L('انقل إلى ملف', 'Move to folder')}</h3>
   <div class="pills wrap">${[{ id: '', name: L('بدون ملف', 'Unfiled') }, ...folders()].map(x => `<button data-act="lmove" data-id="${esc(l.id)}" data-f="${esc(x.id)}" aria-pressed="${(f?.id || '') === x.id}">${x.icon ? fIc(x.icon) : ''}${esc(x.name)}</button>`).join('')}</div></div>
  ${fl ? `<button class="btn danger" data-act="ldel" data-id="${esc(l.id)}">${ic('trash2', 'sm')}${L('حذف الكتاب', 'Delete book')}</button>${l.file.src === 'local' ? `<p class="small muted" style="text-align:center">${L('هذا الملف محفوظ على هذا الجهاز فقط، ولا تشمله النسخة الاحتياطية.', 'This file is kept on this device only and is not part of backups.')}</p>` : ''}`
    : `<div class="two"><button class="btn soft" data-act="lcopy" data-id="${esc(l.id)}">${ic('copy', 'sm')}${L('انسخ الرابط', 'Copy link')}</button><button class="btn danger" data-act="ldel" data-id="${esc(l.id)}">${ic('trash2', 'sm')}${L('حذف', 'Delete')}</button></div>`}`;
}
function sFForm(id) {
  const f = id ? getF(id) : null, v = f || { name: '', icon: FICONS[folders().length % FICONS.length], color: FCOLS[folders().length % FCOLS.length] };
  return sbar(f ? L('تعديل الملف', 'Edit folder') : L('ملف جديد', 'New folder')) + `<form class="form" id="fdform" data-id="${f ? esc(f.id) : ''}" novalidate>
  <label class="field"><span>${L('اسم الملف', 'Folder name')} <em class="req">*</em></span><input type="text" id="fd-name" maxlength="40" value="${esc(v.name)}" placeholder="${L('مثلاً: دروس دينية', 'e.g. Faith talks')}"></label>
  <div class="field"><span>${L('أيقونة', 'Icon')}</span><div class="opts icopt fics">${FICONS.map(n => `<label><input type="radio" name="fdicon" value="${n}" ${v.icon === n ? 'checked' : ''} aria-label="${n}"><span class="emo">${fIc(n)}</span></label>`).join('')}</div></div>
  <div class="field"><span>${L('اللون', 'Colour')}</span><div class="opts colopt">${FCOLS.map((c, i) => `<label><input type="radio" name="fdcol" value="${c}" ${v.color === c ? 'checked' : ''} aria-label="${L('لون', 'Colour')} ${i + 1}"><span style="--c:${c}"></span></label>`).join('')}</div></div>
  <button class="btn" type="submit">${ic('check', 'sm')}${f ? L('حفظ', 'Save') : L('أنشئ الملف', 'Create folder')}</button>
  ${f ? `<button type="button" class="btn danger" data-act="fdel" data-id="${esc(f.id)}">${ic('trash2', 'sm')}${L('حذف الملف', 'Delete folder')}</button>` : ''}</form>`;
}
function newFolder(name, icon, color) {
  const o = { id: uid(), name: name.slice(0, 40), icon: icon || FICONS[folders().length % FICONS.length], color: color || FCOLS[folders().length % FCOLS.length], order: folders().length, created: Date.now() };
  St.put('folders', o); return o;
}
function lPreview() {
  const p = parseLink($('#l-url')?.value), box = $('#l-prev'); if (!box) return p;
  box.innerHTML = p ? thumb(LN({ ...p, type: document.querySelector('[name=ltype]:checked')?.value || p.type }), 'lth big') : '';
  return p;
}
let lTimer = 0, lLast = '';
function lUrlInput(force) {
  const p = lPreview(); if (!p) return;
  if (!ui.screen?.arg || force) { const r = document.querySelector(`[name=ltype][value=${p.type}]`); if (r && (force || !ui.lTypeTouched)) { r.checked = true; lPreview(); } }
  const tt = $('#l-title'); if (!tt || tt.value.trim() || p.url === lLast || window.claude) return;
  clearTimeout(lTimer);
  lTimer = setTimeout(async () => {
    lLast = p.url; const st = $('#l-tstat'); if (st) st.textContent = L('أبحث عن العنوان…', 'Looking up the title…');
    const t = await fetchTitle(p.url, p.yt), t2 = $('#l-title'), st2 = $('#l-tstat');
    if (t && t2 && !t2.value.trim() && parseLink($('#l-url')?.value)?.url === p.url) t2.value = t;
    if (st2) st2.textContent = t ? '' : L('لم أجد العنوان. اكتبه بنفسك.', "Couldn't find the title. Type it yourself.");
  }, 350);
}
function openLinkForm(raw, title) {
  const p = parseLink(raw);
  if (!p) { toast(L('هذا لا يبدو رابطاً. انسخ رابط الفيديو أو الحلقة والصقه.', "That doesn't look like a link. Copy the video or episode link and paste it.")); return false; }
  const dup = links().find(l => l.url === p.url || (p.yt && l.yt === p.yt));
  if (dup) { openScreen('ldetail', dup.id); toast(L('هذا الرابط محفوظ من قبل', 'This link is already saved')); return true; }
  ui.lTypeTouched = false; lLast = '';
  openScreen('lform', null, { ...p, title: (title || '').replace(/^Watch\s+"?|"?\s+on YouTube\s*$/gi, '').trim().slice(0, 200), folder: ui.route === 'library' && ui.lf && ui.lf !== '_none' ? ui.lf : '' });
  lUrlInput(true);
  return true;
}

/* ================= GOALS (yearly & long-term) ================= */
const GEMO = ['🎯', '🩺', '📚', '🎓', '💼', '💰', '🚗', '🏠', '✈️', '🇨🇦', '🗣️', '💪', '🕌', '📖', '🌱', '⭐'];
const GCATS = () => ({
  study: { n: L('دراسة ومهنة', 'Study & career'), c: '#4F86C2', bg: '#E1ECF8' },
  money: { n: L('مال', 'Money'), c: '#2F9572', bg: '#DCF0E5' },
  travel: { n: L('هجرة وسفر', 'Migration & travel'), c: '#D9573F', bg: '#FDE3DC' },
  health: { n: L('صحة', 'Health'), c: '#C2577A', bg: '#F9E1EA' },
  faith: { n: L('روحانية', 'Faith'), c: '#8E6CC0', bg: '#EEE6F7' },
  self: { n: L('تطوير الذات', 'Self-growth'), c: '#B7791F', bg: '#FBEFD5' }
});
const GN = g => ({ name: '', emoji: '🎯', cat: 'self', why: '', start: H.tk(), deadline: '', mode: 'steps', steps: [], docs: [], target: 0, unit: '', log: [], status: 'active', doneAt: 0, order: 0, created: 0, ...g });
const goals = () => Object.values(S.goals || {}).filter(g => g && g.name).map(GN).sort((a, b) => (a.order - b.order) || (a.created - b.created));
const activeGoals = () => goals().filter(g => g.status === 'active');
const getG = id => S.goals?.[id] ? GN(S.goals[id]) : null;
const addMonths = (k, m) => { const d = H.parse(k); const day = d.getDate(); d.setDate(1); d.setMonth(d.getMonth() + m); d.setDate(Math.min(day, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate())); return H.key(d); };
const nfmt = n => (Math.round(n * 100) / 100).toLocaleString('en-US');
const gSaved = g => (g.log || []).reduce((a, x) => a + (+x.a || 0), 0);
function gProg(g) {
  if (g.status === 'done') return 1;
  if (g.mode === 'num') return g.target > 0 ? Math.max(0, Math.min(1, gSaved(g) / g.target)) : 0;
  const n = g.steps.length + g.docs.length; if (!n) return 0;
  return (g.steps.filter(s => s.done).length + g.docs.reduce((a, d) => a + (d.st || 0) / 2, 0)) / n;
}
function gTime(g) {
  if (!g.deadline) return null;
  const k = H.tk(), total = Math.max(1, H.diff(g.start, g.deadline)), el = Math.max(0, H.diff(g.start, k));
  return { left: H.diff(k, g.deadline), pct: Math.min(1, el / total) };
}
function gTrack(g) {
  if (g.status === 'done') return { c: 'done', t: L('تحقّق', 'Achieved') + ' 🏆' };
  const tm = gTime(g); if (!tm) return null;
  if (tm.left < 0) return { c: 'late', t: L('انتهى الموعد', 'Past deadline') };
  const d = gProg(g) - tm.pct;
  return d >= -.05 ? { c: 'ok', t: L('على المسار', 'On track') } : d >= -.15 ? { c: 'slight', t: L('متأخر قليلاً', 'Slightly behind') } : { c: 'late', t: L('يحتاج دفعة', 'Needs a push') };
}
const gLeft = g => { const tm = gTime(g); if (!tm) return L('بلا موعد محدد', 'No deadline'); if (tm.left < 0) return L('انتهى الموعد', 'Deadline passed'); if (tm.left === 0) return L('اليوم هو الموعد!', 'Due today!'); const m = Math.round(tm.left / 30.44); return tm.left > 60 ? L(`بقي ${tm.left} يوماً (≈ ${m} شهراً)`, `${tm.left} days left (≈ ${m} months)`) : L(`بقي ${tm.left} ${daysWord(tm.left)}`, `${tm.left} ${daysWord(tm.left)} left`); };
const gNext = g => g.steps.find(s => !s.done) || null;
function gMonthly(g) { const tm = gTime(g), rem = Math.max(0, g.target - gSaved(g)); if (!tm || tm.left <= 0 || !rem) return 0; return rem / Math.max(1, tm.left / 30.44); }
/* what serves the goal: items carry goal = id */
const gItems = g => ({ h: allHabits().filter(x => x.goal === g.id), c: chals().filter(x => x.goal === g.id), p: progs().filter(x => x.goal === g.id), t: tasks().filter(x => x.goal === g.id) });
function gWeekActs(g) {
  const it = gItems(g), since = H.key(H.add(H.today(), -6)); let n = 0;
  it.h.forEach(h => Object.keys(h.done || {}).forEach(k => { if (k >= since && H.isDone(h, k)) n++; }));
  it.p.forEach(p => Object.keys(p.done || {}).forEach(k => { if (k >= since) n += Object.values(p.done[k] || {}).filter(Boolean).length; }));
  it.t.forEach(t => Object.keys(t.done || {}).forEach(k => { if (k >= since && t.done[k]) n++; }));
  it.c.forEach(c => Object.keys(c.done || {}).forEach(i => { if (c.done[i] && H.key(H.add(H.parse(c.start), +i - 1)) >= since) n++; }));
  return n;
}
const gRing = (g, cls = 'xs') => ring(gProg(g), cls + ' gr', `<b>${Math.round(gProg(g) * 100)}%</b>`);
function gCard(g) {
  const cat = GCATS()[g.cat] || GCATS().self, tr = gTrack(g), nx = g.mode === 'steps' ? gNext(g) : null, mo = g.mode === 'num' ? gMonthly(g) : 0;
  return `<button class="gcard ${g.status}" data-act="gdetail" data-id="${esc(g.id)}" style="--gc:${cat.c};--gb:${cat.bg}">
   <span class="gem emo">${esc(g.emoji)}</span><span class="gmain"><b>${esc(g.name)}</b><small>${esc(cat.n)} · ${esc(g.status === 'done' && g.doneAt ? I.short(new Date(g.doneAt)) : gLeft(g))}</small>
    <span class="gbar"><i style="width:${Math.round(gProg(g) * 100)}%"></i></span>
    <span class="gmeta">${tr ? `<em class="gtr ${tr.c}">${esc(tr.t)}</em>` : ''}${g.status === 'active' ? nx ? `<span class="gnx">${ic('flag', 'sm')}${esc(nx.t)}</span>` : g.mode === 'num' ? `<span class="gnx">${ic('target', 'sm')}${esc(nfmt(gSaved(g)))} / ${esc(nfmt(g.target))} ${esc(g.unit)}${mo ? ' · ' + L(`≈ ${nfmt(Math.ceil(mo))} شهرياً`, `≈ ${nfmt(Math.ceil(mo))}/month`) : ''}</span>` : '' : ''}</span></span>
   <span class="gpct">${Math.round(gProg(g) * 100)}%</span></button>`;
}
/* weekly review: one per week, id = first day of the week */
const weekStart = (d = H.today()) => { const f = I.weekOrder()[0]; let x = new Date(d); while (x.getDay() !== f) x = H.add(x, -1); return H.key(x); };
const curReview = () => S.reviews?.[weekStart()] || null;
const reviewDue = () => { const wo = I.weekOrder(), dw = new Date().getDay(); return (dw === wo[6] || dw === wo[5]) && !curReview(); };
function vGoals() {
  const all = goals(), act = all.filter(g => g.status === 'active'), paused = all.filter(g => g.status === 'paused'), won = all.filter(g => g.status === 'done').sort((a, b) => b.doneAt - a.doneAt);
  const head = bar(`${L('أهدافي', 'My goals')} ${emo('🎯')}`, `<button class="ibtn" data-act="gadd" aria-label="${L('هدف جديد', 'New goal')}">${ic('plus')}</button>`, '<span></span>');
  if (!all.length) return head + `<div class="card gintro">${art('trophy', 'art')}<h2>${L('إلى أين تريد أن تصل؟', 'Where do you want to get to?')}</h2>
   <p class="small muted">${L('الأهداف هي «لماذا» كل ما تفعله: العادات والبرامج والمهام تخدمها. ابدأ بهدف واحد كبير لهذه السنة أو للسنتين القادمتين.', 'Goals are the “why” behind everything: habits, plans and tasks serve them. Start with one big goal for this year or the next two.')}</p>
   <div class="gtpls">${gTpls().map(t => `<button class="gtpl" data-act="gadd" data-tpl="${t.k}"><span class="emo">${t.emoji}</span><b>${esc(t.label)}</b><small>${esc(t.hint)}</small></button>`).join('')}</div></div>`;
  const rv = curReview(), rcard = act.length ? `<div class="card grev ${rv ? 'done' : reviewDue() ? 'due' : ''}"><div class="spread"><h3>${ic('notebook-pen', 'sm')} ${L('مراجعة الأسبوع', 'Weekly review')}</h3><button class="btn ${rv ? 'soft' : ''} sm" data-act="grev">${rv ? L('عدّلها', 'Edit') : L('اكتبها', 'Write it')}</button></div>
   ${rv ? `<p class="hand small">${esc(rv.a || '')}</p>${rv.b ? `<p class="small"><b>${L('خطوة الأسبوع القادم:', 'Next week’s step:')}</b> ${esc(rv.b)}</p>` : ''}` : `<p class="small muted">${L('دقيقتان في آخر الأسبوع: ما الذي قرّبك من أهدافك؟ وما خطوتك القادمة؟', 'Two minutes at the end of the week: what moved you closer? What’s your next step?')}</p>`}</div>` : '';
  const warn = act.length > 5 ? `<p class="small muted gwarn">${ic('circle-alert', 'sm')}${L('لديك أكثر من 5 أهداف نشطة. التركيز على عدد أقل يزيد فرص النجاح، فكّر في إيقاف بعضها مؤقتاً.', 'You have more than 5 active goals. Fewer goals means more focus; consider pausing some.')}</p>` : '';
  return head + `<p class="gsum muted small">${L(`${act.length} أهداف نشطة${won.length ? ` · ${won.length} حقّقتها 🏆` : ''}`, `${act.length} active${won.length ? ` · ${won.length} achieved 🏆` : ''}`)}</p>`
    + `<div class="glist">${act.map(gCard).join('') || `<div class="card empty slim"><p>${L('لا أهداف نشطة الآن.', 'No active goals right now.')}</p></div>`}</div>` + warn
    + `<button class="btn soft block" data-act="gadd">${ic('plus', 'sm')}${L('هدف جديد', 'New goal')}</button>` + rcard
    + (paused.length ? `<details class="card gsec"><summary>${ic('pause', 'sm')}${L(`متوقفة مؤقتاً (${paused.length})`, `Paused (${paused.length})`)}</summary><div class="glist">${paused.map(gCard).join('')}</div></details>` : '')
    + (won.length ? `<details class="card gsec" open><summary>${ic('trophy', 'sm')}${L(`أهداف حقّقتها (${won.length})`, `Achieved (${won.length})`)}</summary><div class="glist">${won.map(gCard).join('')}</div></details>` : '');
}
function gTpls() {
  const k = H.tk();
  return [
    { k: 'exam', emoji: '🩺', cat: 'study', label: L('اجتياز امتحان', 'Pass an exam'), hint: L('مراحل + برنامج دراسة', 'Steps + a study plan'), name: L('اجتياز امتحان ', 'Pass the exam '), deadline: addMonths(k, 12), mode: 'steps',
      steps: [L('جمع المراجع وتنظيم برنامج الدراسة', 'Gather resources and set a study plan'), L('إنهاء المراجعة الأولى لكل المواد', 'Finish the first pass of every subject'), L('امتحان تجريبي أول', 'First mock exam'), L('مراجعة ثانية ونقاط الضعف', 'Second pass and weak points'), L('امتحانات تجريبية أخيرة', 'Final mock exams'), L('يوم الامتحان', 'Exam day')] },
    { k: 'save', emoji: '🚗', cat: 'money', label: L('ادّخار لشراء شيء', 'Save up for something'), hint: L('مبلغ ومدة، وأحسب لك الشهري', 'An amount and a date: I work out the monthly'), name: L('شراء سيارة', 'Buy a car'), deadline: addMonths(k, 24), mode: 'num', unit: L('دج', 'DZD') },
    { k: 'move', emoji: '✈️', cat: 'travel', label: L('امتحان لغة وملف هجرة', 'Language test & migration file'), hint: L('مراحل + قائمة وثائق', 'Steps + a documents checklist'), name: L('TCF كندا وملف الهجرة', 'TCF Canada and migration file'), deadline: addMonths(k, 12), mode: 'steps',
      steps: [L('التسجيل في الامتحان', 'Register for the test'), L('تحديد مستواي الحالي', 'Check my current level'), L('التحضير لفهم الشفهي', 'Prepare listening'), L('التحضير لفهم المكتوب', 'Prepare reading'), L('التحضير للتعبير الكتابي', 'Prepare writing'), L('التحضير للتعبير الشفهي', 'Prepare speaking'), L('امتحانات تجريبية', 'Mock tests'), L('يوم الامتحان', 'Test day')],
      docs: [L('جواز السفر', 'Passport'), L('شهادة الميلاد', 'Birth certificate'), L('الشهادات الجامعية', 'University degrees'), L('كشوف النقاط', 'Transcripts'), L('ترجمة الوثائق', 'Translations'), L('تقييم الشهادات (ECA)', 'Credential assessment (ECA)'), L('نتيجة TCF', 'TCF result'), L('إثبات الأموال', 'Proof of funds')] },
    { k: 'free', emoji: '🎯', cat: 'self', label: L('هدف آخر', 'Something else'), hint: L('ابدأ من صفحة فارغة', 'Start from scratch'), name: '', deadline: addMonths(k, 12), mode: 'steps' }
  ];
}
function sGForm(id, extra) {
  const g = id ? getG(id) : null, tpl = !g && extra?.tpl ? gTpls().find(t => t.k === extra.tpl) : null;
  const v = g || GN({ ...(tpl || {}), deadline: tpl?.deadline || addMonths(H.tk(), 12) }), cats = GCATS();
  const lines = a => (a || []).map(x => typeof x === 'string' ? x : x.t).join('\n');
  return sbar(g ? L('تعديل الهدف', 'Edit goal') : L('هدف جديد', 'New goal')) + `<form class="form" id="gform" data-id="${g ? esc(g.id) : ''}" novalidate>
  ${!g ? `<div class="field"><span>${L('ابدأ من نموذج', 'Start from a template')}</span><div class="gtpls sm">${gTpls().map(t => `<button type="button" class="gtpl ${extra?.tpl === t.k ? 'on' : ''}" data-act="gtpl" data-v="${t.k}"><span class="emo">${t.emoji}</span><b>${esc(t.label)}</b></button>`).join('')}</div></div>` : ''}
  <label class="field"><span>${L('ما هدفك؟', 'What is your goal?')} <em class="req">*</em></span><input type="text" id="g-name" maxlength="80" value="${esc(v.name)}" placeholder="${L('مثلاً: اجتياز امتحان الريزيدانا', 'e.g. Pass the residency exam')}"></label>
  <div class="field"><span>${L('أيقونة', 'Icon')}</span><div class="opts icopt">${GEMO.map(e => `<label><input type="radio" name="gemo" value="${e}" ${v.emoji === e ? 'checked' : ''} aria-label="${e}"><span class="emo">${e}</span></label>`).join('')}</div></div>
  <div class="field"><span>${L('المجال', 'Area')}</span><div class="cats">${Object.keys(cats).map(c => `<label><input type="radio" name="gcat" value="${c}" ${v.cat === c ? 'checked' : ''}><span style="--c:${cats[c].c};--cb:${cats[c].bg}">${esc(cats[c].n)}</span></label>`).join('')}</div></div>
  <label class="field"><span>${L('لماذا تريده؟', 'Why do you want it?')} <small class="muted">${L('(يذكّرك حين يصعب الطريق)', '(for the hard days)')}</small></span><textarea id="g-why" class="hand whybox" maxlength="400" placeholder="${L('مثلاً: لأبدأ تخصّصي وأبني مستقبلي المهني…', 'e.g. To start my specialty and build my career…')}">${esc(v.why)}</textarea></label>
  <div class="field"><span>${L('الموعد', 'Deadline')}</span><div class="gdl"><input type="date" id="g-dl" value="${esc(v.deadline)}">${[[6, L('6 أشهر', '6 months')], [12, L('سنة', '1 year')], [24, L('سنتان', '2 years')]].map(([m, t]) => `<button type="button" class="chip" data-act="gdl" data-m="${m}">${t}</button>`).join('')}</div></div>
  ${g ? '' : `<div class="field"><span>${L('كيف نقيس التقدّم؟', 'How do we measure progress?')}</span><div class="pills gmode">${[['steps', 'flag', L('مراحل وخطوات', 'Steps')], ['num', 'target', L('مبلغ أو رقم', 'An amount')]].map(([m, i, t]) => `<label><input type="radio" name="gmode" value="${m}" ${v.mode === m ? 'checked' : ''}><span>${ic(i, 'sm')}${t}</span></label>`).join('')}</div></div>`}
  <div id="g-num" class="gnum ${v.mode === 'num' ? '' : 'hide'}"><label class="field"><span>${L('المبلغ المطلوب', 'Target amount')}</span><input type="number" id="g-target" min="0" step="any" inputmode="decimal" value="${v.target || ''}" placeholder="800000"></label>
   <label class="field"><span>${L('الوحدة', 'Unit')}</span><input type="text" id="g-unit" maxlength="12" value="${esc(v.unit || '')}" placeholder="${L('دج', 'DZD')}"></label></div>
  ${g ? '' : `<div id="g-steps" class="${v.mode === 'steps' ? '' : 'hide'}"><label class="field"><span>${L('المراحل', 'Steps')} <small class="muted">${L('(كل مرحلة في سطر، ويمكنك التعديل لاحقاً)', '(one per line, editable later)')}</small></span><textarea id="g-st" maxlength="3000" rows="5" placeholder="${L('مثلاً:\nالتسجيل\nإنهاء المادة الأولى', 'e.g.\nRegister\nFinish the first subject')}">${esc(lines(v.steps))}</textarea></label></div>
  <label class="optrow swl"><span>${ic('clipboard-check')}</span><span><b>${L('قائمة وثائق', 'Documents checklist')}</b><small>${L('لملفات الهجرة أو التسجيل: مطلوبة، قيد التحضير، جاهزة', 'For migration or applications: needed, in progress, ready')}</small></span><input type="checkbox" id="g-hasdocs" ${v.docs.length ? 'checked' : ''}><span class="switch"></span></label>
  <div id="g-docs" class="${v.docs.length ? '' : 'hide'}"><label class="field"><span>${L('الوثائق', 'Documents')} <small class="muted">${L('(أمثلة شائعة، عدّليها حسب ما يطلبه ملفك)', '(common examples: adjust to your file)')}</small></span><textarea id="g-dc" maxlength="3000" rows="5">${esc(lines(v.docs))}</textarea></label></div>`}
  <button class="btn" type="submit">${ic('check', 'sm')}${g ? L('حفظ التغييرات', 'Save changes') : L('أضف الهدف', 'Add goal')}</button>
  ${g ? `<button type="button" class="btn danger" data-act="gdel" data-id="${esc(g.id)}">${ic('trash2', 'sm')}${L('حذف الهدف', 'Delete goal')}</button>` : ''}</form>`;
}
const DOCST = () => [[L('مطلوبة', 'Needed'), 'need'], [L('قيد التحضير', 'In progress'), 'prep'], [L('جاهزة', 'Ready'), 'ready']];
function sGDetail(id) {
  const g = getG(id); if (!g) return null;
  const cat = GCATS()[g.cat] || GCATS().self, tr = gTrack(g), tm = gTime(g), p = gProg(g), it = gItems(g), nx = gNext(g);
  const hero = `<div class="card ghero" style="--gc:${cat.c};--gb:${cat.bg}"><div class="gh1"><span class="gem big emo">${esc(g.emoji)}</span><div><h2>${esc(g.name)}</h2><span class="tchips"><span class="chp" style="color:${cat.c};background:${cat.bg}">${esc(cat.n)}</span>${g.deadline ? `<span class="chp">${ic('calendar', 'sm')}${esc(I.short(H.parse(g.deadline)))} ${H.parse(g.deadline).getFullYear()}</span>` : ''}</span></div></div>
   <div class="gh2">${ring(p, 'm gr', `<b>${Math.round(p * 100)}%</b>`)}<div><b>${esc(g.status === 'done' ? L('تحقّق الهدف!', 'Goal achieved!') + ' 🏆' : gLeft(g))}</b>${tr && g.status !== 'done' ? `<em class="gtr ${tr.c}">${esc(tr.t)}</em>` : ''}
    ${tm && g.status === 'active' ? `<small class="muted">${L(`مضى ${Math.round(tm.pct * 100)}% من الوقت، وأنجزت ${Math.round(p * 100)}%`, `${Math.round(tm.pct * 100)}% of the time gone, ${Math.round(p * 100)}% done`)}</small>` : ''}</div></div>
   ${g.why ? `<p class="hand gwhy">${esc(g.why)}</p>` : ''}</div>`;
  let main = '';
  if (g.mode === 'num') {
    const sv = gSaved(g), mo = gMonthly(g);
    main = `<div class="card gnumc"><h3>${ic('target', 'sm')} ${L('التقدّم', 'Progress')}</h3><p class="gbig"><b>${esc(nfmt(sv))}</b> / ${esc(nfmt(g.target))} ${esc(g.unit)}</p>
     ${mo ? `<p class="small">${L(`لتصل في الموعد تحتاج ≈ <b>${nfmt(Math.ceil(mo))} ${esc(g.unit)}</b> شهرياً`, `To make it on time you need ≈ <b>${nfmt(Math.ceil(mo))} ${esc(g.unit)}</b> a month`)}</p>` : ''}
     <form class="gaddf" id="gnform" data-id="${esc(g.id)}" novalidate><input type="number" id="gn-a" step="any" inputmode="decimal" placeholder="${L('المبلغ', 'Amount')}" aria-label="${L('المبلغ', 'Amount')}"><input type="text" id="gn-note" maxlength="60" placeholder="${L('ملاحظة (اختياري)', 'Note (optional)')}" aria-label="${L('ملاحظة', 'Note')}"><button class="btn sm" type="submit">${ic('plus', 'sm')}${L('سجّل', 'Log')}</button></form>
     <p class="small muted">${L('لسحب مبلغ اكتبه بالسالب، مثلاً -5000', 'To withdraw, type a negative amount, e.g. -5000')}</p>
     ${g.log.length ? `<div class="glog">${g.log.slice().sort((a, b) => b.k < a.k ? -1 : 1).slice(0, 12).map(x => `<div class="${x.a < 0 ? 'neg' : ''}"><span>${esc(I.short(H.parse(x.k)))}</span><b>${x.a > 0 ? '+' : ''}${esc(nfmt(x.a))}</b><small>${esc(x.note || '')}</small><button class="ibtn sm" data-act="glogdel" data-id="${esc(g.id)}" data-x="${esc(x.id)}" aria-label="${L('حذف', 'Delete')}">${ic('x', 'sm')}</button></div>`).join('')}</div>` : ''}</div>`;
  }
  if (g.mode === 'steps' || g.steps.length) main += `<div class="card gsteps"><h3>${ic('flag', 'sm')} ${L('المراحل', 'Steps')} <em>${g.steps.filter(s => s.done).length}/${g.steps.length}</em></h3>
    ${nx && g.status === 'active' ? `<p class="gnext">${ic('arrow-right', 'sm')}<span>${L('الخطوة التالية:', 'Next step:')} <b>${esc(nx.t)}</b></span></p>` : ''}
    <div class="gsl">${g.steps.map((s, i) => `<div class="gs ${s.done ? 'done' : ''}"><button class="tchk ${s.done ? 'on' : ''}" data-act="gstep" data-id="${esc(g.id)}" data-s="${esc(s.id)}" aria-pressed="${!!s.done}" aria-label="${esc(s.t)}">${s.done ? ic('check') : ''}</button><span><b>${esc(s.t)}</b>${s.due ? `<small class="${!s.done && s.due < H.tk() ? 'late' : ''}">${ic('calendar', 'sm')}${esc(I.short(H.parse(s.due)))}</small>` : ''}</span>
     <span class="gsa">${i ? `<button class="ibtn sm" data-act="gsup" data-id="${esc(g.id)}" data-s="${esc(s.id)}" aria-label="${L('للأعلى', 'Move up')}"><span style="display:inline-flex;transform:rotate(-90deg)">${ic('chevron-right', 'sm')}</span></button>` : ''}<button class="ibtn sm" data-act="gsdel" data-id="${esc(g.id)}" data-s="${esc(s.id)}" aria-label="${L('حذف', 'Delete')}">${ic('x', 'sm')}</button></span></div>`).join('')}</div>
    <form class="gaddf" id="gsform" data-id="${esc(g.id)}" novalidate><input type="text" id="gs-t" maxlength="120" placeholder="${L('أضف مرحلة…', 'Add a step…')}" aria-label="${L('مرحلة جديدة', 'New step')}"><input type="date" id="gs-d" aria-label="${L('تاريخ (اختياري)', 'Date (optional)')}"><button class="btn sm" type="submit">${ic('plus', 'sm')}</button></form></div>`;
  const ds = DOCST();
  const docs = g.docs.length || ui.gdocs === g.id ? `<div class="card gdocs"><h3>${ic('clipboard-check', 'sm')} ${L('الوثائق', 'Documents')} <em>${g.docs.filter(d => d.st === 2).length}/${g.docs.length}</em></h3>
    <div class="gdl2">${g.docs.map(d => `<div class="gd st${d.st || 0}"><span>${esc(d.t)}</span><button class="gdst" data-act="gdoc" data-id="${esc(g.id)}" data-d="${esc(d.id)}" aria-label="${esc(d.t)}: ${esc(ds[d.st || 0][0])}">${esc(ds[d.st || 0][0])}</button><button class="ibtn sm" data-act="gddel" data-id="${esc(g.id)}" data-d="${esc(d.id)}" aria-label="${L('حذف', 'Delete')}">${ic('x', 'sm')}</button></div>`).join('')}</div>
    <p class="small muted">${L('اضغط حالة الوثيقة لتغييرها.', 'Tap a status to change it.')}</p>
    <form class="gaddf" id="gdform" data-id="${esc(g.id)}" novalidate><input type="text" id="gd-t" maxlength="80" placeholder="${L('أضف وثيقة…', 'Add a document…')}" aria-label="${L('وثيقة جديدة', 'New document')}"><button class="btn sm" type="submit">${ic('plus', 'sm')}</button></form></div>`
    : g.status === 'active' ? `<button class="linkb" data-act="gdocson" data-id="${esc(g.id)}">${ic('clipboard-check', 'sm')}${L('أضف قائمة وثائق', 'Add a documents checklist')}</button>` : '';
  const row = (kind, x, name, sub, act) => `<button class="gli" data-act="${act}" data-id="${esc(x.id)}"><span class="gk ${kind}">${ic({ h: 'sprout', c: 'trophy', p: 'calendar-days', t: 'square-check-big' }[kind], 'sm')}</span><span><b>${esc(name)}</b><small>${esc(sub)}</small></span>${arrow()}</button>`;
  const k = H.tk(), nLinked = it.h.length + it.c.length + it.p.length + it.t.length, wk = gWeekActs(g);
  const linked = `<div class="card glinks"><div class="spread"><h3>${ic('link', 'sm')} ${L('ما يخدم هذا الهدف', 'What serves this goal')}</h3>${g.status !== 'done' ? `<button class="btn soft sm" data-act="glink" data-id="${esc(g.id)}">${ic('plus', 'sm')}${L('اربط', 'Link')}</button>` : ''}</div>
    ${nLinked ? `<p class="small gwk">${emo('✨')} ${L(`${wk} إنجازاً هذا الأسبوع في ما يخدم هذا الهدف`, `${wk} completions this week toward this goal`)}</p>
    <div class="gll">${it.h.map(h => row('h', h, h.name, H.isDone(h, k) ? L('أنجزتها اليوم ✓', 'Done today ✓') : L('عادة', 'Habit'), 'hdetail')).join('')}${it.p.map(p => row('p', p, p.name, L('برنامج', 'Plan'), 'gopenp')).join('')}${it.c.map(c => { const x = H.chal(c); return row('c', c, c.name, x.state === 'active' ? L(`اليوم ${x.cur} من ${c.len}`, `Day ${x.cur} of ${c.len}`) : L('تحدٍّ', 'Challenge'), 'cdetail'); }).join('')}${it.t.map(t => row('t', t, t.name, L('مهمة', 'Task'), 'tdetail')).join('')}</div>`
    : `<p class="small muted">${L('اربط به عادة أو برنامجاً أو تحدياً أو مهمة، مثل «استماع فرنسي 30 دقيقة» أو «برنامج مراجعة أسبوعي». هكذا ترى كيف تقرّبك أيامك منه.', 'Link a habit, plan, challenge or task, like “30 min French listening” or a weekly study plan, to see how your days move you closer.')}</p>`}
    ${g.status !== 'done' ? `<div class="gnew">${[['hadd', 'sprout', L('عادة', 'Habit')], ['padd', 'calendar-days', L('برنامج', 'Plan')], ['cadd', 'trophy', L('تحدٍّ', 'Challenge')], ['tadd', 'square-check-big', L('مهمة', 'Task')]].map(([a, i, t]) => `<button class="chip" data-act="gnew" data-a="${a}" data-id="${esc(g.id)}">${ic('plus', 'sm')}${t}</button>`).join('')}</div>` : ''}</div>`;
  const acts = g.status === 'done' ? `<button class="btn soft block" data-act="gstatus" data-id="${esc(g.id)}" data-v="active">${ic('undo2', 'sm')}${L('أعده إلى الأهداف النشطة', 'Back to active')}</button>`
    : `<button class="btn block gwinb" data-act="gwin" data-id="${esc(g.id)}">${emo('🏆')} ${L('حقّقت هذا الهدف!', 'I achieved this goal!')}</button>
    <button class="btn soft block" data-act="gstatus" data-id="${esc(g.id)}" data-v="${g.status === 'paused' ? 'active' : 'paused'}">${ic(g.status === 'paused' ? 'play' : 'pause', 'sm')}${g.status === 'paused' ? L('استأنف الهدف', 'Resume goal') : L('أوقفه مؤقتاً', 'Pause it')}</button>`;
  return sbar(L('هدفي', 'My goal'), `<button class="ibtn" data-act="gedit" data-id="${esc(g.id)}" aria-label="${L('تعديل', 'Edit')}">${ic('pencil')}</button>`) + hero + main + docs + linked + acts
    + `<button class="btn danger" data-act="gdel" data-id="${esc(g.id)}">${ic('trash2', 'sm')}${L('حذف الهدف', 'Delete goal')}</button>`;
}
function sGLink(id) {
  const g = getG(id); if (!g) return null;
  const grp = (t, kind, arr) => arr.length ? `<div class="field"><span>${t}</span><div class="glpick">${arr.map(x => { const other = x.goal && x.goal !== g.id ? getG(x.goal) : null; return `<label class="glp"><input type="checkbox" name="gl" value="${kind}:${esc(x.id)}" ${x.goal === g.id ? 'checked' : ''}><span><b>${esc(x.name)}</b>${other ? `<small>${L('مرتبط الآن بـ', 'Now linked to')} ${esc(other.emoji)} ${esc(other.name)}</small>` : ''}</span></label>`; }).join('')}</div></div>` : '';
  const ts = tasks().filter(t => t.goal === g.id || !(t.repeat === 'once' && (t.done[t.date || T.ND]))).slice(0, 60);
  const body = grp(L('العادات', 'Habits'), 'habits', allHabits()) + grp(L('البرامج', 'Plans'), 'programs', progs()) + grp(L('التحديات', 'Challenges'), 'challenges', chals().filter(c => H.chal(c).state !== 'done' || c.goal === g.id)) + grp(L('المهام', 'Tasks'), 'tasks', ts);
  return sbar(L(`اربط بـ «${g.name}»`, `Link to “${g.name}”`)) + `<form class="form" id="glform" data-id="${esc(g.id)}" novalidate>${body || `<p class="muted">${L('لا عادات أو برامج أو تحديات أو مهام بعد.', 'No habits, plans, challenges or tasks yet.')}</p>`}
  <p class="small muted">${L('كل عنصر يخدم هدفاً واحداً.', 'Each item serves one goal.')}</p><button class="btn" type="submit">${ic('check', 'sm')}${L('حفظ', 'Save')}</button></form>`;
}
function sGRev() {
  const r = curReview() || {}, ag = activeGoals();
  return sbar(L('مراجعة الأسبوع', 'Weekly review')) + `<form class="form" id="grform" novalidate>
  <div class="grctx">${ag.map(g => `<span class="chp">${esc(g.emoji)} ${esc(g.name)} · ${Math.round(gProg(g) * 100)}%</span>`).join('')}</div>
  <label class="field"><span>${L('ما الذي قرّبني من أهدافي هذا الأسبوع؟', 'What moved me closer to my goals this week?')}</span><textarea id="gr-a" class="hand whybox" maxlength="1000">${esc(r.a || '')}</textarea></label>
  <label class="field"><span>${L('ما الذي عطّلني؟', 'What held me back?')} <small class="muted">${L('(اختياري)', '(optional)')}</small></span><textarea id="gr-c" class="hand" maxlength="600" style="min-height:70px">${esc(r.c || '')}</textarea></label>
  <label class="field"><span>${L('ما خطوتي الأهم للأسبوع القادم؟', 'My most important step next week?')}</span><input type="text" id="gr-b" maxlength="160" value="${esc(r.b || '')}"></label>
  <button class="btn" type="submit">${ic('check', 'sm')}${L('حفظ المراجعة', 'Save review')}</button></form>`;
}
const sGWin = id => { const g = getG(id); return g ? `<div class="cdone">${art('trophy', 'art')}<h1>${L('مبروك! حقّقت هدفك', 'Congratulations! You did it')} ${emo('🎉')}</h1><p class="lead">${esc(g.emoji)} ${esc(g.name)}</p>${g.why ? `<p class="hand">${esc(g.why)}</p>` : ''}<button class="btn block" data-act="close">${L('الحمد لله', 'Alhamdulillah')} ${emo('🤍')}</button></div>` : null; };
/* "serves a goal" picker shown in the habit / challenge / plan / task forms */
const goalField = cur => { const ag = goals().filter(g => g.status !== 'done' || g.id === cur); if (!ag.length) return ''; const v = cur ?? ui.gpre ?? ''; return `<label class="field"><span>${emo('🎯')} ${L('يخدم هدفاً', 'Serves a goal')} <small class="muted">${L('(اختياري)', '(optional)')}</small></span><select id="g-link" class="gsel"><option value="">${L('— لا —', '— None —')}</option>${ag.map(g => `<option value="${esc(g.id)}" ${v === g.id ? 'selected' : ''}>${esc(g.emoji + ' ' + g.name)}</option>`).join('')}</select></label>`; };
const goalVal = old => $('#g-link') ? $('#g-link').value : (old?.goal || '');

/* ================= NOTES (sticky notes wall inside the library) ================= */
const NCOLS = ['#FFF0A6', '#FFD9E2', '#D6F1D4', '#D5E9FF', '#FFE1C4', '#E7DCFA'];
const notes = () => Object.values(S.notes || {}).filter(n => n && n.text).sort((a, b) => (!!b.pin - !!a.pin) || (b.created || 0) - (a.created || 0));
const getN = id => S.notes?.[id] || null;
const nSrc = n => { const l = n.src ? getL(n.src) : null; return l ? { l, t: lTitle(l), ty: LTYPES()[l.type] || LTYPES().other } : n.srcText ? { t: n.srcText } : null; };
const nTilt = id => { let h = 0; for (const ch of String(id)) h = (h * 31 + ch.charCodeAt(0)) | 0; return ((Math.abs(h) % 7) - 3) * .5; };
function noteCard(n, big) {
  const s = nSrc(n), d = new Date(n.created || Date.now());
  return `<${big ? 'div' : 'button'} class="note ${big ? 'big' : ''}" ${big ? '' : `data-act="ndetail" data-id="${esc(n.id)}"`} style="--nc:${esc(n.color || NCOLS[0])};--tilt:${big ? 0 : nTilt(n.id)}deg">
   ${n.pin ? `<i class="npin">${ic('pin', 'sm')}</i>` : '<i class="ntape"></i>'}
   ${n.title ? `<b class="nti">${esc(n.title)}</b>` : ''}<span class="nt" dir="auto">${esc(n.text)}</span>
   <span class="nfoot">${s ? `<span class="nsrc">${ic(s.ty ? s.ty.ic : 'feather', 'sm')}<span>${esc(s.t)}</span></span>` : ''}<span class="ndate">${esc(I.short(d))}${d.getFullYear() !== new Date().getFullYear() ? ' ' + d.getFullYear() : ''}</span></span></${big ? 'div' : 'button'}>`;
}
function notesWall() {
  const all = notes(), q = (ui.nq || '').trim().toLowerCase(), nf = ui.nf || 'all';
  let l = all.filter(n => nf === 'pin' ? n.pin : nf === 'src' ? !!nSrc(n) : nf === 'me' ? !nSrc(n) : true);
  if (q) l = l.filter(n => (n.text + ' ' + (n.title || '') + ' ' + (nSrc(n)?.t || '')).toLowerCase().includes(q));
  const tools = all.length ? `<div class="ltools nt-tools"><label class="lsearch">${ic('search', 'sm')}<input type="search" id="nq" value="${esc(ui.nq || '')}" placeholder="${L('ابحث في ملاحظاتك…', 'Search your notes…')}" aria-label="${L('بحث', 'Search')}"></label></div>
   <div class="pills wrap nfil">${[['all', L('الكل', 'All')], ['pin', L('المثبّتة', 'Pinned')], ['src', L('من مصادر', 'With a source')], ['me', L('لنفسي', 'To myself')]].map(([v, t]) => `<button data-act="nf" data-v="${v}" aria-pressed="${nf === v}">${t}</button>`).join('')}</div>` : '';
  const body = l.length ? `<div class="nwall">${l.map(n => noteCard(n)).join('')}</div>`
    : all.length ? `<div class="card empty slim"><p>${L('لا ملاحظة تطابق بحثك.', 'No note matches.')}</p></div>`
    : `<div class="nempty">${noteCard({ id: 'x', text: L('اكتب هنا فكرة أعجبتك من كتاب أو حلقة، أو كلمة تريد أن تتذكّرها…', 'Write an idea you liked from a book or an episode, or words you want to remember…'), title: L('ملاحظتك الأولى', 'Your first note'), created: Date.now(), color: NCOLS[0] }, true)}</div>`;
  return `<button class="btn block nadd" data-act="nadd">${ic('sticky-note', 'sm')}${L('ملاحظة جديدة', 'New note')}</button>` + tools + body;
}
function sNForm(id, extra) {
  const n = id ? getN(id) : null, v = n || { text: '', title: '', src: '', srcText: '', color: NCOLS[notes().length % NCOLS.length], pin: false, ...(extra || {}) };
  const ls = links().sort((a, b) => b.added - a.added);
  return sbar(n ? L('تعديل الملاحظة', 'Edit note') : L('ملاحظة جديدة', 'New note')) + `<form class="form" id="nform" data-id="${n ? esc(n.id) : ''}" novalidate>
  <div class="nedit" style="--nc:${esc(v.color)}"><i class="ntape"></i><textarea id="n-text" class="hand" maxlength="2000" required placeholder="${L('اكتب ملاحظتك…', 'Write your note…')}" aria-label="${L('الملاحظة', 'Note')}">${esc(v.text)}</textarea></div>
  <div class="field"><span>${L('لون الورقة', 'Paper colour')}</span><div class="opts colopt">${NCOLS.map((c, i) => `<label><input type="radio" name="ncol" value="${c}" ${v.color === c ? 'checked' : ''} aria-label="${L('لون', 'Colour')} ${i + 1}"><span style="--c:${c}"></span></label>`).join('')}</div></div>
  <label class="field"><span>${L('العنوان', 'Title')} <small class="muted">${L('(اختياري)', '(optional)')}</small></span><input type="text" id="n-title" maxlength="100" value="${esc(v.title || '')}" placeholder="${L('مثلاً: عن الصبر', 'e.g. On patience')}"></label>
  <div class="field"><span>${L('المصدر', 'Source')} <small class="muted">${L('(اختياري)', '(optional)')}</small></span>
   ${ls.length ? `<select id="n-src"><option value="">${L('— ليست من مكتبتي —', '— Not from my library —')}</option>${ls.map(l => `<option value="${esc(l.id)}" ${v.src === l.id ? 'selected' : ''}>${esc((LTYPES()[l.type] || LTYPES().other).n + ' · ' + lTitle(l))}</option>`).join('')}</select>` : ''}
   <input type="text" id="n-srct" maxlength="120" value="${esc(v.srcText || '')}" placeholder="${L('أو اكتب المصدر: كتاب، محاضرة، شخص…', 'Or type the source: a book, a talk, a person…')}"></div>
  <label class="optrow swl"><span>${ic('pin')}</span><span><b>${L('ثبّتها في الأعلى', 'Pin to the top')}</b><small>${L('وتظهر لك أكثر في «ملاحظة لك» في الصفحة الرئيسية', 'and see it more often on Home')}</small></span><input type="checkbox" id="n-pin" ${v.pin ? 'checked' : ''}><span class="switch"></span></label>
  <button class="btn" type="submit">${ic('check', 'sm')}${n ? L('حفظ التغييرات', 'Save changes') : L('احفظ في ملاحظاتي', 'Save to my notes')}</button>
  ${n ? `<button type="button" class="btn danger" data-act="ndel" data-id="${esc(n.id)}">${ic('trash2', 'sm')}${L('حذف الملاحظة', 'Delete note')}</button>` : ''}</form>`;
}
function sNDetail(id) {
  const n = getN(id); if (!n) return null;
  const s = nSrc(n);
  return sbar(L('ملاحظة', 'Note'), `<button class="ibtn" data-act="nedit" data-id="${esc(n.id)}" aria-label="${L('تعديل', 'Edit')}">${ic('pencil')}</button>`) + `<div class="nbigwrap">${noteCard(n, 1)}</div>
  ${s?.l ? `<button class="btn soft block" data-act="ldetail" data-id="${esc(s.l.id)}">${ic(s.ty.ic, 'sm')}${L('افتح المصدر', 'Open the source')}: ${esc(s.t)}</button>` : ''}
  <div class="two"><button class="btn soft" data-act="npin" data-id="${esc(n.id)}" aria-pressed="${!!n.pin}">${ic('pin', 'sm')}${n.pin ? L('ألغِ التثبيت', 'Unpin') : L('ثبّتها', 'Pin it')}</button>
   <button class="btn soft" data-act="lcopyn" data-id="${esc(n.id)}">${ic('copy', 'sm')}${L('انسخ النص', 'Copy text')}</button></div>
  <button class="btn danger" data-act="ndel" data-id="${esc(n.id)}">${ic('trash2', 'sm')}${L('حذف الملاحظة', 'Delete note')}</button>`;
}
/* one note a day on Home, pinned notes count three times */
function noteOfDay(k) {
  const all = notes(); if (!all.length) return null;
  const pool = all.flatMap(n => n.pin ? [n, n, n] : [n]);
  let h = 0; for (const ch of k) h = (h * 33 + ch.charCodeAt(0)) | 0;
  return pool[(Math.abs(h) + (ui.nshift || 0)) % pool.length];
}

/* ================= PROGRAMS (weekly plans: sport, cooking, study…) ================= */
const PICONS = ['dumbbell', 'shoe', 'mat', 'rope', 'bike', 'lotus', 'water', 'pot', 'salad', 'soup', 'chef', 'apple', 'coffee', 'book', 'cap', 'laptop', 'brain', 'quran', 'pen', 'sprout', 'target', 'star', 'heart', 'sun'];
const PKINDS = () => ({
  sport: { n: L('رياضة', 'Workout'), icon: 'dumbbell', color: '#F5C6A5', item: L('تمرين', 'Exercise'), ph: L('مثلاً: مشي سريع 30 دقيقة', 'e.g. Brisk walk, 30 min') },
  cook: { n: L('طبخ', 'Cooking'), icon: 'apple', color: '#B8D8C5', item: L('طبق', 'Dish'), ph: L('مثلاً: طاجين دجاج بالزيتون', 'e.g. Chicken and olive tagine') },
  study: { n: L('دراسة', 'Study'), icon: 'book', color: '#D9C8EA', item: L('درس', 'Lesson'), ph: L('مثلاً: مراجعة الفصل الثاني', 'e.g. Review chapter two') },
  quran: { n: L('حفظ القرآن', 'Quran'), icon: 'quran', color: '#A9D5D2', item: '', ph: '' },
  other: { n: L('أخرى', 'Other'), icon: 'target', color: '#E8C879', item: L('بند', 'Item'), ph: L('ماذا تريد أن تفعل هذا اليوم؟', 'What do you want to do that day?') }
});
const MEALS = () => ({ b: L('فطور', 'Breakfast'), l: L('غداء', 'Lunch'), d: L('عشاء', 'Dinner'), s: L('وجبة خفيفة', 'Snack') });
const pIc = n => `<img class="ici" src="img/ic/${HICON[n] ? HICON[n] : PICONS.includes(n) ? n : 'target'}.webp" alt="">`;
const PN = o => { const p = { name: '', kind: 'other', icon: 'target', color: '#A9D5D2', days: {}, done: {}, shop: {}, active: true, order: 0, created: 0, ...o }; for (let i = 0; i < 7; i++) p.days[i] = Array.isArray(p.days[i]) ? p.days[i] : []; return p; };
const progs = () => Object.values(S.programs || {}).filter(p => p && p.name).map(PN).sort((a, b) => (a.order - b.order) || a.created - b.created);
const getP = id => S.programs?.[id] && PN(S.programs[id]);
function weekDates(off = 0) {
  const order = I.weekOrder(), t = H.today(), start = H.add(t, -order.indexOf(t.getDay()) + 7 * off);
  return order.map((wd, i) => { const d = H.add(start, i); return { wd, d, k: H.key(d) }; });
}
const itemsOn = (p, wd) => p.days[wd] || [];
const mealOrder = it => ['b', 'l', 's', 'd'].indexOf(it.slot || 'z');
function weekProg(p, off = 0) {
  const tk = H.tk(); let n = 0, d = 0;
  const ck = p.created ? H.key(new Date(p.created)) : '';
  weekDates(off).forEach(o => { if (o.k > tk || o.k < ck) return; const its = itemsOn(p, o.wd); n += its.length; d += its.filter(it => p.done[o.k]?.[it.id]).length; });
  return { n, d, p: n ? d / n : null };
}
function todayProgItems() {
  const t = H.today(), k = H.tk(), out = [];
  progs().filter(p => p.active).forEach(p => p.kind === 'quran' ? qItems(p, k).forEach(it => out.push({ p, it: { ...it, time: p.q?.time || '' }, k, done: !!p.done[k]?.[it.id] })) : itemsOn(p, t.getDay()).slice().sort((a, b) => mealOrder(a) - mealOrder(b) || (a.time || '').localeCompare(b.time || '')).forEach(it => out.push({ p, it, k, done: !!p.done[k]?.[it.id] })));
  return out;
}
const PART = { hero: 'p/hero', new: 'p/new', shop: 'p/shop', plan: 'p/plan', cal: 'p/calendar', sport: 'p/sport', cook: 'p/cook', study: 'p/study', other: 'p/other', quran: 'p/quran' };
const pArt = (k, cls = '') => `<img class="part ${cls}" src="img/${PART[k] || PART.other}.webp" alt="">`;
const PQUOTE = () => ({
  sport: L('أنت أقرب لنسخة أكثر صحة ونشاطاً', 'You are closer to a healthier, more active you'),
  cook: L('طبخ بيتي هادئ، صحة وبركة', 'Calm home cooking, health and blessing'),
  study: L('كل صفحة تقرّبك من هدفك', 'Every page brings you closer to your goal'),
  quran: L('خيركم من تعلّم القرآن وعلّمه', 'The best of you learn the Quran and teach it'),
  other: L('خطوة صغيرة كل يوم تصنع الفرق', 'A small step each day makes the difference')
});
const ITEM_RULES = [[/حبل|نط|rope|skipping/, 'rope'], [/مشي|ركض|جري|walk|run|jog/, 'shoe'], [/يوغا|تمدد|بلانك|بطن|yoga|stretch|pilates|plank|core/, 'mat'], [/تأمل|استرخاء|relax|meditat/, 'lotus'], [/سلطة|salad/, 'salad'], [/شوربة|حريرة|حساء|soup|harira/, 'soup'], [/طاجين|كسكس|طبخ|مرق|tagine|couscous|stew|cook/, 'pot'], [/وصفة|حلوى|حلويات|كعك|recipe|bake|cake/, 'chef'], [/امتحان|تخرج|exam|graduat/, 'cap'], [/حاسوب|كمبيوتر|برمجة|دورة|أونلاين|laptop|computer|coding|course|online/, 'laptop'], [/دراج|bike|cycl/, 'bike'], [/سباح|swim/, 'water'], [/ماء|water|عصير|juice/, 'water'], [/تمرين|تمارين|سكوات|ضغط|بطن|أوزان|رياضة|workout|exercise|squat|push|core|gym|weights/, 'dumbbell'], [/قهوة|شاي|فطور|coffee|tea|breakfast/, 'coffee'], [/قرآن|حفظ سورة|quran/, 'quran'], [/حفظ|memor/, 'brain'], [/كتابة|تلخيص|ملخص|write|summar|notes/, 'pen'], [/درس|مراجعة|قراءة|كتاب|فصل|study|lesson|review|read|book|chapter/, 'book'], [/نوم|sleep/, 'moon']];
function itemIc(p, it) {
  if (it.ic) return it.ic;
  const t = `${it.t} ${it.note || ''}`.toLowerCase();
  for (const [r, i] of ITEM_RULES) if (r.test(t)) return i;
  return p.kind === 'cook' ? (it.slot === 'b' ? 'coffee' : it.slot === 's' ? 'apple' : 'pot') : (PKINDS()[p.kind] || PKINDS().other).icon;
}
const partOf = h => { const n = +String(h || '').slice(0, 2); return !String(h || '') ? '' : n < 12 ? L('صباحاً', 'Morning') : n < 17 ? L('بعد الظهر', 'Afternoon') : L('مساءً', 'Evening'); };
const pDesc = p => p.desc || (p.kind === 'quran' && p.q ? p.q.label : '') || [...new Set(Object.values(p.days).flat().map(x => x.t))].slice(0, 2).join(' + ') || (PKINDS()[p.kind] || PKINDS().other).n;
const pBadge = p => `<span class="pbadge ${p.active ? '' : 'off'}">${p.active ? L('نشط', 'Active') : L('متوقف', 'Paused')}</span>`;
function pItemRow(p, it, k, o = {}) {
  const done = !!p.done[k]?.[it.id], fut = k > H.tk(), m = p.kind === 'cook' && it.slot && MEALS()[it.slot];
  const sub = (p.kind === 'cook' ? [m] : [m, it.time ? `${partOf(it.time)} · ${it.time}` : '', it.note ? it.note.split('\n')[0].slice(0, 60) : '']).filter(Boolean).join(' · ');
  return `<div class="pit ${done ? 'done' : ''} ${o.home ? 'h' : ''}">${o.home ? '' : `<span class="pth" style="--fc:${esc(p.color)}">${pIc(itemIc(p, it))}</span>`}
   <button class="pbody" data-act="${o.home ? 'pgo' : 'piedit'}" data-id="${esc(p.id)}" data-it="${esc(it.id)}" data-wd="${o.wd ?? ''}"><b>${esc(it.t)}</b>${sub ? `<span class="tsub">${o.home && progs().filter(x => x.active).length > 1 ? esc(p.name) + ' · ' : ''}${esc(sub)}</span>` : o.home && progs().filter(x => x.active).length > 1 ? `<span class="tsub">${esc(p.name)}</span>` : ''}</button>
   <button class="tchk ${done ? 'on' : ''}" data-act="pchk" data-id="${esc(p.id)}" data-it="${esc(it.id)}" data-k="${k}" aria-pressed="${done}" aria-label="${esc(it.t)}" ${fut ? 'aria-disabled="true"' : ''}>${done ? ic('check') : ''}</button></div>`;
}
function planCard() {
  const ps = progs(), items = todayProgItems(), act = ps.filter(p => p.active);
  if (!ps.length) return `<div class="card plancard"><div class="pch">${pArt('cal', 'pcart')}<div><h2>${L('برنامج اليوم', "Today's plan")} ${emo('✨')}</h2><p class="small">${L('خطّط لأسبوعك: رياضة، طبخ، أو دراسة، وتابع ما أنجزته كل يوم.', 'Plan your week: workouts, cooking or study, and tick what you do each day.')}</p></div></div>
    <div class="pkinds sm">${['sport', 'cook', 'study', 'quran'].map(k => `<button data-act="padd" data-kind="${k}" style="--fc:${PKINDS()[k].color}">${pArt(k, 'pk')}<span>${esc(PKINDS()[k].n)}</span></button>`).join('')}</div></div>`;
  const names = [...new Set(items.map(x => x.p.name))];
  const d = items.filter(x => x.done).length, first = items[0]?.p || act[0] || ps[0];
  return `<div class="card plancard"><div class="pch">${pArt('plan', 'pcart')}<div><h2>${ic('calendar-days')} ${L('برنامج اليوم', "Today's plan")} ${emo('✨')}</h2><p class="small">${items.length ? L(`أكمل ما عليك من ${names.join(' و')}`, `Finish what's left in ${names.join(' & ')}`) : L('لا شيء في برامجك اليوم. يوم راحة!', 'Nothing planned today. A rest day!') + ' ' + emo('🌿')}</p></div></div>
   ${items.length ? `<div class="plist">${items.slice(0, 5).map(x => pItemRow(x.p, x.it, x.k, { home: 1 })).join('')}</div>${items.length > 5 ? `<p class="small muted" style="text-align:center">${L(`و${items.length - 5} أخرى`, `+${items.length - 5} more`)}</p>` : ''}
   <div class="pbar"><span class="prog g"><i style="width:${d / items.length * 100}%"></i></span><b>${d} / ${items.length}</b></div>` : ''}
   <button class="btn mint block" data-act="pgo" data-id="${esc(first.id)}">${items.length && names.length === 1 ? L('عرض البرنامج الكامل', 'See the full plan') : L('برامجي', 'My plans')} ${arrow()}</button></div>`;
}
function vPrograms() {
  const all = progs(), p = ui.pid ? getP(ui.pid) : null;
  if (ui.pid && !p) ui.pid = null;
  if (p) return vProgram(p);
  const kinds = PKINDS(), ps = ui.pk === 'all' ? all : all.filter(x => x.kind === ui.pk);
  const head = bar(L('برامجي', 'My plans'), '<span></span>', `<button class="ibtn plus" data-act="padd" aria-label="${L('برنامج جديد', 'New plan')}">${ic('plus')}</button>`)
    + `<section class="phero">${pArt('hero', 'ph')}<p class="bubble">${L('برامج صغيرة لأهداف كبيرة', 'Small plans for big goals')} ${ic('heart', 'sm')}</p></section>`;
  const pills = all.length ? `<div class="tpills">${['all', ...Object.keys(kinds)].map(k => `<button data-act="pk" data-v="${k}" aria-pressed="${ui.pk === k}">${k === 'all' ? L('الكل', 'All') : esc(kinds[k].n)}</button>`).join('')}</div>` : '';
  const cards = ps.map(x => {
    const w = weekProg(x), today = itemsOn(x, H.today().getDay()), td = today.filter(it => x.done[H.tk()]?.[it.id]).length;
    return `<button class="pcard ${x.active ? '' : 'off'}" data-act="pgo" data-id="${esc(x.id)}" style="--fc:${esc(x.color)}"><span class="pcimg">${pArt(x.kind, 'pk')}${pBadge(x)}</span>
     <span class="pc1"><b>${esc(x.name)}</b><span class="pdesc">${esc(pDesc(x))}</span>${x.kind === 'quran' && x.q ? (() => { const st = QP.stats(x.q, H.tk()), n = qItems(x, H.tk()).find(i => i.id === 'n'); return `<span class="pcl"><span class="prog g"><i style="width:${st.done * 100}%"></i></span><em>${pct(st.done)}</em></span><span class="ptoday">${st.finished ? L('اكتمل الحفظ', 'All memorised') : n ? esc(n.t) : L('لا حفظ جديد اليوم', 'No new memorisation today')}</span>`; })() : x.kind === 'cook' ? `<span class="ptoday">${today.length ? L('اليوم: ', 'Today: ') + esc(today.slice().sort((a, b) => mealOrder(a) - mealOrder(b)).map(it => it.t).join(L('، ', ', '))) : L('لا أطباق اليوم', 'No dishes today')}</span>` : `<span class="pcl"><span class="prog g"><i style="width:${(w.p || 0) * 100}%"></i></span><em>${w.n ? pct(w.p) : '–'}</em></span>
     <span class="ptoday">${today.length ? L(`اليوم ${td}/${today.length}`, `Today ${td}/${today.length}`) : L('اليوم راحة', 'Rest today')}</span>`}</span>${chev()}</button>`;
  }).join('');
  const empty = all.length ? (ps.length ? '' : `<div class="card empty slim"><p>${L('لا برامج من هذا النوع بعد.', 'No plans of this kind yet.')}</p></div>`)
    : `<div class="card empty slim">${pArt('cal', 'pempty')}<p>${L('أنشئ برنامجاً أسبوعياً: ماذا تتمرّن كل يوم، ماذا تطبخ، أو ماذا تراجع. يتكرر كل أسبوع وتضع علامة على ما أنجزته.', 'Make a weekly plan: what to train, cook or study each day. It repeats every week and you tick what you did.')}</p></div>`;
  return head + pills + `<div class="plist2">${cards}</div>` + empty + `<button class="btn peach block" data-act="padd">${ic('plus', 'sm')}${L('إنشاء برنامج جديد', 'Create a new plan')}</button>` + localNote();
}
function vProgram(p) {
  if (p.kind === 'quran') return vQuran(p);
  const kd = PKINDS()[p.kind] || PKINDS().other, wk = weekDates(ui.pweek), tk = H.tk(), ck = p.created ? H.key(new Date(p.created)) : '';
  const sel = wk.find(o => o.wd === ui.pday) || wk.find(o => o.k === tk) || wk[0]; ui.pday = sel.wd;
  const w = weekProg(p, ui.pweek), its = itemsOn(p, sel.wd).slice().sort((a, b) => mealOrder(a) - mealOrder(b) || (a.time || '').localeCompare(b.time || ''));
  const label = ui.pweek === 0 ? L('الأسبوع الحالي', 'This week') : ui.pweek === -1 ? L('الأسبوع الماضي', 'Last week') : ui.pweek === 1 ? L('الأسبوع القادم', 'Next week') : `${I.short(wk[0].d)} – ${I.short(wk[6].d)}`;
  const days = wk.map(o => { const l = itemsOn(p, o.wd), dn = l.filter(it => p.done[o.k]?.[it.id]).length, counted = o.k <= tk && o.k >= ck, full = l.length && dn === l.length && counted;
    return `<button data-act="pday" data-v="${o.wd}" aria-pressed="${o.wd === sel.wd}" class="${o.k === tk ? 'today' : ''}" aria-label="${esc(I.long(o.d))}"><span>${esc(I.wd(o.wd))}</span><i>${l.length ? (counted ? `${dn}/${l.length}` : l.length) : '–'}</i><span class="dc ${full ? 'on' : !l.length ? 'rest' : ''}">${full ? ic('check') : ''}</span></button>`; }).join('');
  if (p.kind === 'cook') {
    const used = new Set(Object.values(p.days).flat().map(it => it.slot || 'l')), want = new Set(p.meals || ['l', 'd']);
    const cols = ['b', 'l', 's', 'd'].filter(m => want.has(m) || used.has(m));
    const cell = (o, m) => {
      const fut = o.k > tk, l = itemsOn(p, o.wd).filter(it => (it.slot || 'l') === m);
      return `<td>${l.map(it => { const done = !!p.done[o.k]?.[it.id]; return `<div class="dish ${done ? 'done' : ''}"><button class="dchk" data-act="pchk" data-id="${esc(p.id)}" data-it="${esc(it.id)}" data-k="${o.k}" aria-pressed="${done}" aria-label="${esc(it.t)}" ${fut ? 'aria-disabled="true"' : ''}>${done ? ic('check') : ''}</button><button class="dn" data-act="piedit" data-id="${esc(p.id)}" data-it="${esc(it.id)}" data-wd="${o.wd}">${esc(it.t)}</button></div>`; }).join('')}<button class="dadd" data-act="piadd" data-id="${esc(p.id)}" data-wd="${o.wd}" data-slot="${m}" aria-label="${L('أضف طبقاً', 'Add a dish')}: ${esc(I.wd(o.wd, 'long'))} · ${esc(MEALS()[m])}">${ic('plus', 'sm')}</button></td>`;
    };
    const table = `<div class="card ptable"><div class="ptscroll"><table><thead><tr><th></th>${cols.map(m => `<th><span class="mchip m-${m}">${esc(MEALS()[m])}</span></th>`).join('')}</tr></thead>
     <tbody>${wk.map(o => `<tr class="${o.k === tk ? 'today' : ''}"><th scope="row"><b>${esc(I.wd(o.wd))}</b><small>${esc(I.short(o.d))}</small></th>${cols.map(m => cell(o, m)).join('')}</tr>`).join('')}</tbody></table></div>
     <div class="pcols"><span class="small muted">${L('خانات إضافية:', 'Extra columns:')}</span>${['b', 's'].map(m => `<button data-act="pcol" data-id="${esc(p.id)}" data-v="${m}" aria-pressed="${cols.includes(m)}" ${used.has(m) ? 'disabled title="' + L('فيها أطباق', 'Has dishes') + '"' : ''}>${ic(cols.includes(m) ? 'check' : 'plus', 'sm')}${esc(MEALS()[m])}</button>`).join('')}</div></div>`;
    return bar(esc(p.name), `<button class="ibtn flip" data-act="pback" aria-label="${L('رجوع', 'Back')}">${ic('chevron-left')}</button>`, `<span class="row"><button class="ibtn" data-act="pedit" data-id="${esc(p.id)}" aria-label="${L('تعديل', 'Edit')}">${ic('pencil')}</button><button class="ibtn" data-act="pset" data-id="${esc(p.id)}" aria-label="${L('إعدادات البرنامج', 'Plan settings')}">${ic('settings')}</button></span>`)
    + `<div class="pweek pweekc"><button class="ibtn flip" data-act="pweek" data-d="-1" aria-label="${L('الأسبوع السابق', 'Previous week')}">${ic('chevron-left')}</button><b>${esc(label)}</b><button class="ibtn flip" data-act="pweek" data-d="1" aria-label="${L('الأسبوع التالي', 'Next week')}">${ic('chevron-right')}</button></div>
    ${table}<p class="small muted ptip2">${L('اضغط + في أي خانة لإضافة طبق، واضغط اسم الطبق لتعديله أو نقله أو حذفه.', 'Tap + in any box to add a dish; tap a dish to edit, move or delete it.')}</p>
    <button class="btn mint block" data-act="pshop" data-id="${esc(p.id)}">${ic('list-checks', 'sm')}${L('قائمة المشتريات', 'Shopping list')}${shopItems(p).length ? ` (${L(`${shopLeft(p)} متبقية`, `${shopLeft(p)} left`)})` : ''}</button>${pDelBtn(p)}${localNote()}`;
  }
  let list;
  if (!its.length) list = `<div class="card empty slim">${emo('🌿', 'font-size:30px')}<p>${L('يوم راحة. لا شيء مخطط لهذا اليوم.', 'A rest day. Nothing planned for this day.')}</p></div>`;
  else if (p.kind === 'cook') { const g = {}; its.forEach(it => (g[it.slot || '_'] = g[it.slot || '_'] || []).push(it)); list = ['b', 'l', 's', 'd', '_'].filter(s => g[s]).map(s => `<h3 class="tg">${esc(MEALS()[s] || L('أخرى', 'Other'))}</h3><div class="plist">${g[s].map(it => pItemRow(p, it, sel.k, { wd: sel.wd })).join('')}</div>`).join(''); }
  else list = `<div class="plist">${its.map(it => pItemRow(p, it, sel.k, { wd: sel.wd })).join('')}</div>`;
  return bar(esc(p.name), `<button class="ibtn flip" data-act="pback" aria-label="${L('رجوع', 'Back')}">${ic('chevron-left')}</button>`, `<span class="row"><button class="ibtn" data-act="pedit" data-id="${esc(p.id)}" aria-label="${L('تعديل', 'Edit')}">${ic('pencil')}</button><button class="ibtn" data-act="pset" data-id="${esc(p.id)}" aria-label="${L('إعدادات البرنامج', 'Plan settings')}">${ic('settings')}</button></span>`)
  + `<section class="pbanner" style="--fc:${esc(p.color)}">${pArt(p.kind, 'pb')}<p class="bubble">${esc(PQUOTE()[p.kind] || PQUOTE().other)} ${ic('heart', 'sm')}</p>${p.active ? '' : `<span class="pbadge off">${L('متوقف', 'Paused')}</span>`}</section>
  <div class="card pwk"><div class="pbig"><b>${w.n ? pct(w.p) : '–'}</b><span class="prog g"><i style="width:${(w.p || 0) * 100}%"></i></span></div><span class="small muted">${w.n ? L(`${w.d} / ${w.n} ${ui.pweek === 0 ? 'هذا الأسبوع' : ''}`, `${w.d} / ${w.n} ${ui.pweek === 0 ? 'this week' : ''}`) : L('لا شيء محسوب بعد', 'Nothing counted yet')}</span>
   <div class="pweek"><button class="ibtn flip" data-act="pweek" data-d="-1" aria-label="${L('الأسبوع السابق', 'Previous week')}">${ic('chevron-left')}</button><b>${esc(label)}</b><button class="ibtn flip" data-act="pweek" data-d="1" aria-label="${L('الأسبوع التالي', 'Next week')}">${ic('chevron-right')}</button></div>
   <div class="pdays">${days}</div></div>
  <div class="sect lsect" id="pdaylist"><h2>${L('تفاصيل البرنامج', 'Plan details')}</h2><span class="small muted">${esc(I.wd(sel.wd, 'long'))} · ${esc(I.short(sel.d))}</span></div>
  ${list}
  <button class="btn pink block" data-act="piadd" data-id="${esc(p.id)}" data-wd="${sel.wd}">${ic('plus', 'sm')}${L('إضافة بند', 'Add an item')}</button>
  ${p.kind === 'cook' ? `<button class="btn mint block" data-act="pshop" data-id="${esc(p.id)}">${ic('list-checks', 'sm')}${L('قائمة المشتريات', 'Shopping list')}${shopItems(p).length ? ` (${L(`${shopLeft(p)} متبقية`, `${shopLeft(p)} left`)})` : ''}</button>` : ''}${pDelBtn(p)}${localNote()}`;
}
const pDelBtn = p => `<button class="btn danger block pdelb" data-act="pdel" data-id="${esc(p.id)}">${ic('trash2', 'sm')}${L('حذف هذا البرنامج', 'Delete this plan')}</button>`;
/* screens */
/* ================= QURAN MEMORISATION PLAN ================= */
const qDate = k => H.parse(k).toLocaleDateString(I.loc(), { day: 'numeric', month: 'long', year: 'numeric' });
function qItems(p, k) {
  const q = p.q; if (!q?.seg) return [];
  const dy = QP.day(q, k); if (dy.rest) return [];
  const ar = I.lang === 'ar', f = r => QP.fmt(q, r.a, r.b, ar), out = [];
  if (dy.neu) out.push({ id: 'n', t: L('حفظ جديد: ', 'New: ') + f(dy.neu), ic: 'quran' });
  if (dy.weak.length) out.push({ id: 'w', t: L('تثبيت ما صَعُب: ', 'Firm up: ') + dy.weak.map(f).join(L('، ', ', ')), ic: 'star' });
  if (dy.near) out.push({ id: 'r', t: L('مراجعة قريبة: ', 'Recent review: ') + f(dy.near), ic: 'brain' });
  if (dy.far) out.push({ id: 'f', t: L('مراجعة بعيدة: ', 'Older review: ') + f(dy.far), ic: 'book' });
  return out;
}
function qFields(q) {
  const def = { rw: 'warsh', mode: 's', s1: 2, s2: 2, h1: 1, h2: 2, c: [2, 1, 2, 286], rev: false, start: H.tk(), end: '', days: [6, 0, 1, 2, 3], fix: 4, time: '' };
  const D = QD, v = q ? { ...def, ...(q.sc || {}), rw: q.rw || 'hafs', start: q.start, end: q.end, days: q.days || def.days, fix: q.fix ?? -1, time: q.time || '' } : def;
  const lock = !!(q && q.pos > 0), dis = lock ? 'disabled' : '';
  const sOpt = sel => D.n.map((n, i) => `<option value="${i + 1}" ${+sel === i + 1 ? 'selected' : ''}>${i + 1}. ${esc(L(n, D.e[i]))}</option>`).join('');
  const hOpt = sel => [...Array(60)].map((_, i) => `<option value="${i + 1}" ${+sel === i + 1 ? 'selected' : ''}>${L('الحزب', 'Hizb')} ${i + 1}</option>`).join('');
  const modes = [['s', L('سورة أو سور', 'Surah(s)')], ['h', L('أحزاب', 'Ahzab')], ['all', L('القرآن كاملاً', 'Whole Quran')], ['c', L('مقطع محدد', 'A passage')]];
  return `<div class="qf" data-qm="${esc(v.mode)}">
  <div class="field"><span>${L('الرواية', 'Riwaya')} <small class="muted">${L('(لترقيم الآيات وحدود الأحزاب كما في مصحفك)', '(ayah numbers and ahzab as in your mushaf)')}</small></span><div class="pills">${[['warsh', L('ورش عن نافع', 'Warsh')], ['hafs', L('حفص عن عاصم', 'Hafs')]].map(([r, l]) => `<label><input type="radio" name="qrw" value="${r}" ${v.rw === r ? 'checked' : ''} ${dis}><span>${l}</span></label>`).join('')}</div></div>
  <div class="field"><span>${L('ماذا تريد أن تحفظ؟', 'What do you want to memorise?')}</span><div class="pills qmodes">${modes.map(([m, l]) => `<label><input type="radio" name="qmode" value="${m}" ${v.mode === m ? 'checked' : ''} ${dis}><span>${l}</span></label>`).join('')}</div></div>
  <div class="qg m-s two"><label class="field"><span>${L('من سورة', 'From surah')}</span><select id="q-s1" ${dis}>${sOpt(v.s1)}</select></label><label class="field"><span>${L('إلى سورة', 'To surah')}</span><select id="q-s2" ${dis}>${sOpt(v.s2)}</select></label></div>
  <div class="qg m-h two"><label class="field"><span>${L('من', 'From')}</span><select id="q-h1" ${dis}>${hOpt(v.h1)}</select></label><label class="field"><span>${L('إلى', 'To')}</span><select id="q-h2" ${dis}>${hOpt(v.h2)}</select></label></div>
  <div class="qg m-c qpass"><label class="field"><span>${L('من سورة', 'From surah')}</span><select id="q-c1" ${dis}>${sOpt(v.c[0])}</select></label><label class="field qa"><span>${L('آية', 'Ayah')}</span><input type="number" id="q-ca1" min="1" value="${v.c[1]}" inputmode="numeric" ${dis}></label>
   <label class="field"><span>${L('إلى سورة', 'To surah')}</span><select id="q-c2" ${dis}>${sOpt(v.c[2])}</select></label><label class="field qa"><span>${L('آية', 'Ayah')}</span><input type="number" id="q-ca2" min="1" value="${v.c[3]}" inputmode="numeric" ${dis}></label></div>
  <label class="qg m-s m-h m-all toggle qrev"><span><b>${L('ابدأ من الآخر', 'Start from the end')}</b><small class="muted">${L('مثلاً من سورة الناس أو من الحزب 60 نزولاً', 'e.g. from An-Nas or hizb 60 backwards')}</small></span><input type="checkbox" id="q-rev" ${v.rev ? 'checked' : ''} ${dis}></label>
  ${lock ? `<p class="small muted">${L('بدأ الحفظ، فلا يمكن تغيير المقدار. يمكنك تغيير المدة والأيام، وسيُعاد توزيع الباقي.', 'Memorisation has started, so the scope is fixed. You can change the dates and days; the rest is redistributed.')}</p>` : ''}
  <div class="two"><label class="field"><span>${L('تاريخ البدء', 'Start date')}</span><input type="date" id="q-start" value="${esc(v.start)}" ${dis}></label><label class="field"><span>${L('المدة بالأشهر', 'Months')}</span><input type="number" id="q-mon" min="1" max="120" value="${q ? '' : 12}" placeholder="${q ? L('—', '—') : ''}" inputmode="numeric"></label></div>
  <label class="field"><span>${L('أو تاريخ الختم', 'Or finish date')} <small class="muted">${L('(إن حدّدته يُعتمد بدل المدة)', '(used instead of months when set)')}</small></span><input type="date" id="q-end" value="${esc(v.end)}"></label>
  <div class="field"><span>${L('أيام الحفظ الجديد', 'Days for new memorisation')}</span><div class="days7">${I.weekOrder().map(i => `<label><span>${esc(I.wd(i))}</span><input type="checkbox" name="qday" value="${i}" ${v.days.includes(i) ? 'checked' : ''}><span class="c">${ic('check')}</span></label>`).join('')}</div></div>
  <div class="two"><label class="field"><span>${L('يوم التثبيت', 'Consolidation day')}</span><select id="q-fix"><option value="-1">${L('بدون', 'None')}</option>${I.weekOrder().map(i => `<option value="${i}" ${v.fix === i ? 'selected' : ''}>${esc(I.wd(i, 'long'))}</option>`).join('')}</select></label>
   <label class="field"><span>${L('وقت التذكير', 'Reminder')}</span><input type="time" id="q-time" value="${esc(v.time || '')}"></label></div>
  <p class="small muted">${L('يوم التثبيت بلا حفظ جديد: مراجعة كل ما حُفظ في الأسبوع. الأيام الأخرى راحة.', 'No new memorisation on the consolidation day: review the whole week. Other days are rest.')}</p>
  <div class="qcalc" id="q-calc" aria-live="polite"></div></div>`;
}
function qRead() {
  const f = $('.qf'); if (!f) return null;
  const g = id => $(id)?.value, mode = document.querySelector('[name=qmode]:checked')?.value || 's';
  const sc = { mode, s1: +g('#q-s1'), s2: +g('#q-s2'), h1: +g('#q-h1'), h2: +g('#q-h2'), c: [+g('#q-c1'), Math.max(1, +g('#q-ca1') || 1), +g('#q-c2'), Math.max(1, +g('#q-ca2') || 1)], rev: !!$('#q-rev')?.checked };
  const rw = document.querySelector('[name=qrw]:checked')?.value || 'hafs', cs = QP.counts(rw);
  sc.c[1] = Math.min(sc.c[1], cs[sc.c[0] - 1]); sc.c[3] = Math.min(sc.c[3], cs[sc.c[2] - 1]);
  const start = g('#q-start') || H.tk(), mon = +g('#q-mon');
  let end = g('#q-end'); if (!end && mon > 0) end = H.key(H.add(H.parse(start), Math.round(mon * 30.44) - 1));
  const days = [...document.querySelectorAll('[name=qday]:checked')].map(x => +x.value), fix = +g('#q-fix');
  return { sc, rw, seg: QP.build({ ...sc, s1: sc.c && mode === 'c' ? sc.c[0] : sc.s1, a1: sc.c[1], s2: mode === 'c' ? sc.c[2] : sc.s2, a2: sc.c[3] }, rw), start, end: end || '', days: days.filter(d => d !== fix), fix, time: g('#q-time') || '' };
}
function qLabel(sc) {
  const n = s => L(QD.n[s - 1], QD.e[s - 1]), r = sc.rev ? L(' (من الآخر)', ' (from the end)') : '';
  if (sc.mode === 'all') return L('القرآن الكريم كاملاً', 'The whole Quran') + r;
  if (sc.mode === 'h') { const a = Math.min(sc.h1, sc.h2), b = Math.max(sc.h1, sc.h2); return (a === b ? L(`الحزب ${a}`, `Hizb ${a}`) : L(`من الحزب ${a} إلى الحزب ${b}`, `Hizb ${a} to ${b}`)) + r; }
  if (sc.mode === 'c') return `${n(sc.c[0])} ${sc.c[1]} – ${n(sc.c[2])} ${sc.c[3]}`;
  const a = Math.min(sc.s1, sc.s2), b = Math.max(sc.s1, sc.s2);
  return (a === b ? L(`سورة ${n(a)}`, `Surah ${n(a)}`) : L(`من سورة ${n(a)} إلى سورة ${n(b)}`, `Surah ${n(a)} to ${n(b)}`)) + r;
}
function qCalc() {
  const f = $('.qf'), box = $('#q-calc'); if (!f || !box) return;
  const m = document.querySelector('[name=qmode]:checked')?.value || 's'; f.dataset.qm = m;
  const r = qRead(), old = ui.screen?.arg ? getP(ui.screen.arg)?.q : null;
  if (!r.end || r.end < r.start) { box.innerHTML = `<span class="warn">${L('حدّد مدة أو تاريخ ختم بعد تاريخ البدء.', 'Set a duration or a finish date after the start.')}</span>`; return; }
  if (!r.days.length) { box.innerHTML = `<span class="warn">${L('اختر يوم حفظ واحداً على الأقل.', 'Pick at least one memorisation day.')}</span>`; return; }
  const q = { ...(old || {}), rw: old?.pos > 0 ? old.rw : r.rw, seg: old?.pos > 0 ? old.seg : r.seg, start: old?.pos > 0 ? old.start : r.start, end: r.end, days: r.days, fix: r.fix, pos: old?.pos || 0, log: old?.log || {} };
  const { n, W } = QP.seq(q), from = old?.pos > 0 && H.tk() > q.start ? H.tk() : q.start, d = QP.memoDays(q, from, q.end), left = n - q.pos;
  const per = d ? left / d : 0, wpd = d ? (W - QP.seq(q).cum[q.pos]) / d : 0, num = x => x >= 10 ? Math.round(x) : Math.round(x * 10) / 10;
  box.innerHTML = `<b>${esc(old?.label || qLabel(r.sc))}</b><span>${L(`${n} آية · ${W} كلمة · ${q.rw === 'warsh' ? 'رواية ورش' : 'رواية حفص'}`, `${n} ayat · ${W} words · ${q.rw === 'warsh' ? 'Warsh' : 'Hafs'}`)}</span>
   <span>${emo('📖')} ${L(`≈ ${num(per)} آية يومياً (${Math.round(wpd)} كلمة تقريباً)`, `≈ ${num(per)} ayat a day (about ${Math.round(wpd)} words)`)}</span>
   <span>${emo('📅')} ${L(`${d} يوم حفظ · الختم ${qDate(q.end)}`, `${d} memorisation days · finish ${qDate(q.end)}`)}</span>
   <small class="muted">${L('يُقسَّم الحفظ حسب طول الآيات، فيحمل كل يوم مقداراً متقارباً.', 'Portions follow ayah length, so every day carries a similar amount.')}</small>`;
}
function vQuran(p) {
  const q = p.q, k = H.tk(); if (!q?.seg) return bar(esc(p.name)) + pDelBtn(p);
  const st = QP.stats(q, k), dy = QP.day(q, k), items = qItems(p, k), dn = p.done[k] || {}, ar = I.lang === 'ar';
  const num = x => x >= 10 ? Math.round(x) : Math.round(x * 10) / 10;
  const head = bar(esc(p.name), `<button class="ibtn flip" data-act="pback" aria-label="${L('رجوع', 'Back')}">${ic('chevron-left')}</button>`, `<span class="row"><button class="ibtn" data-act="pedit" data-id="${esc(p.id)}" aria-label="${L('تعديل', 'Edit')}">${ic('pencil')}</button><button class="ibtn" data-act="pset" data-id="${esc(p.id)}" aria-label="${L('إعدادات البرنامج', 'Plan settings')}">${ic('settings')}</button></span>`);
  const hero = `<section class="card qhero" style="--fc:${esc(p.color)}"><div class="qh1">${pArt('quran', 'qart')}<div><b>${esc(q.label)}</b><span class="small muted">${p.active ? '' : L('متوقف · ', 'Paused · ')}${L(`حُفظت ${st.pos} من ${st.n} آية`, `${st.pos} of ${st.n} ayat memorised`)}</span></div><em>${pct(st.done)}</em></div>
   <span class="prog g"><i style="width:${st.done * 100}%"></i></span>
   <div class="qchips">${st.finished ? `<span>${emo('🎉')} ${L('اكتمل الحفظ بحمد الله', 'All memorised, alhamdulillah')}</span>` : `<span>${emo('📅')} ${L('الختم', 'Finish')}: ${esc(qDate(q.end))}</span><span>${emo('📖')} ${L(`≈ ${num(st.perDay)} آية يومياً`, `≈ ${num(st.perDay)} ayat a day`)}</span><span>${L(`${st.daysLeft} يوم حفظ متبقٍّ`, `${st.daysLeft} days left`)}</span>`}<span>${q.rw === 'warsh' ? L('رواية ورش', 'Warsh') : L('رواية حفص', 'Hafs')}</span></div>
   <p class="qquote">${esc(PQUOTE().quran)} ${ic('heart', 'sm')}</p></section>`;
  const tag = k < q.start ? L(`يبدأ ${qDate(q.start)}`, `Starts ${qDate(q.start)}`) : dy.rest ? L('يوم راحة', 'Rest day') : dy.fix ? L('يوم تثبيت', 'Consolidation day') : L('يوم حفظ', 'Memorisation day');
  const lg = q.log?.[k], grade = lg && dn.n ? `<div class="qgrade"><span class="small">${L('كيف كان حفظك اليوم؟', 'How did it go?')}</span><div class="pills">${[['e', L('متقن', 'Solid')], ['m', L('متوسط', 'Okay')], ['w', L('يحتاج إعادة', 'Needs work')]].map(([g, l]) => `<button data-act="qgrade" data-id="${esc(p.id)}" data-v="${g}" aria-pressed="${lg.g === g}">${l}</button>`).join('')}</div></div>` : '';
  const rows = items.map(it => `<div class="pit qit ${dn[it.id] ? 'done' : ''}"><span class="pth" style="--fc:${esc(p.color)}">${pIc(it.ic)}</span><span class="pbody"><b>${esc(it.t)}</b></span><button class="tchk ${dn[it.id] ? 'on' : ''}" data-act="pchk" data-id="${esc(p.id)}" data-it="${it.id}" data-k="${k}" aria-pressed="${!!dn[it.id]}" aria-label="${esc(it.t)}">${dn[it.id] ? ic('check') : ''}</button></div>${it.id === 'n' ? grade : ''}`).join('');
  const today = `<div class="card qtoday"><div class="spread"><h2>${emo('🌙')} ${L('ورد اليوم', "Today's portion")}</h2><span class="pbadge">${esc(tag)}</span></div>
   ${rows ? `<div class="plist">${rows}</div>` : `<p class="small muted">${k < q.start ? L('سيظهر ورد كل يوم هنا عند بدء البرنامج.', 'Each day’s portion appears here once the plan starts.') : st.finished && !dy.rest ? L('لا حفظ جديد. واصل المراجعة لتثبيت ما حفظت.', 'Nothing new. Keep reviewing to hold on to it.') : L('لا شيء اليوم. استرح، ويمكنك مراجعة ما شئت.', 'Nothing today. Rest, or review whatever you like.')}</p>`}</div>`;
  const up = st.finished ? [] : QP.upcoming(q, k < q.start ? H.key(H.add(H.parse(q.start), -1)) : k, 7);
  const upc = up.length ? `<div class="card qlist"><h3>${L('الأيام القادمة', 'Coming days')}</h3>${up.map(x => `<div class="qrow"><span class="qd"><b>${esc(I.wd(H.parse(x.k).getDay()))}</b><small>${esc(I.short(H.parse(x.k)))}</small></span><span>${x.fix ? `<i class="muted">${L('تثبيت ومراجعة الأسبوع', 'Consolidate the week')}</i>` : esc(QP.fmt(q, x.a, x.b, ar))}</span></div>`).join('')}</div>` : '';
  const gl = { e: L('متقن', 'Solid'), m: L('متوسط', 'Okay'), w: L('يحتاج إعادة', 'Needs work') };
  const hist = Object.keys(q.log || {}).sort().reverse().slice(0, 10);
  const histc = hist.length ? `<div class="card qlist"><h3>${L('ما حفظته مؤخراً', 'Recently memorised')}</h3>${hist.map(x => `<div class="qrow"><span class="qd"><b>${esc(I.wd(H.parse(x).getDay()))}</b><small>${esc(I.short(H.parse(x)))}</small></span><span>${esc(QP.fmt(q, q.log[x].a, q.log[x].b, ar))}</span>${q.log[x].g ? `<span class="qg-${q.log[x].g}">${esc(gl[q.log[x].g])}</span>` : ''}</div>`).join('')}</div>` : '';
  const tip = `<div class="card ptip">${emo('💡')}<div><b>${L('كيف يُحسب الورد؟', 'How it works')}</b><p class="small">${L('يُقسَّم الباقي على أيام الحفظ المتبقية حتى تاريخ الختم، فإن فاتك يوم زاد ورد الأيام التالية قليلاً وبقي موعد الختم. المراجعة القريبة: ما حفظته في آخر 5 أيام حفظ. المراجعة البعيدة: كل ما حفظته قبل ذلك مقسوماً بحيث تمرّ عليه كاملاً كل أسبوع تقريباً، ولا تتجاوز جزءاً في اليوم. ما تقيّمه «يحتاج إعادة» يعود في المراجعة خلال أسبوع.', 'What is left is spread over the remaining memorisation days until the finish date, so a missed day makes the next ones slightly longer and the date holds. Recent review: the last 5 memorisation days. Older review: everything before that, split so you go over it about once a week, never more than one juz a day. Anything marked “needs work” comes back within a week.')}</p></div></div>`;
  return head + hero + today + upc + histc + tip + pDelBtn(p) + localNote();
}
function qSubmit(old, name, color, goal = '') {
  const r = qRead();
  if (!r.end || r.end < r.start) { toast(L('حدّد مدة أو تاريخ ختم بعد تاريخ البدء', 'Set a duration or a finish date after the start')); $('#q-mon')?.focus(); return; }
  if (!r.days.length) { toast(L('اختر يوم حفظ واحداً على الأقل', 'Pick at least one memorisation day')); return; }
  const lock = old?.q?.pos > 0, label = lock ? old.q.label : qLabel(r.sc);
  const q = { ...(old?.q || { pos: 0, log: {} }), ...(lock ? {} : { rw: r.rw, seg: r.seg, sc: r.sc, label, start: r.start }), end: r.end, days: r.days, fix: r.fix, time: r.time };
  if (!QP.memoDays(q, q.start, q.end)) { toast(L('لا يوجد يوم حفظ بين البدء والختم', 'No memorisation day between start and finish')); return; }
  name = name || label;
  if (old) { St.put('programs', { ...S.programs[old.id], name, color, q, goal }); closeScreen(); render(true); toast(L('حُفظ البرنامج وأُعيد توزيع الورد', 'Plan saved and portions redistributed')); return; }
  const o = { id: uid(), name, desc: '', kind: 'quran', icon: 'quran', color: color || '#A9D5D2', days: PN({}).days, done: {}, shop: {}, q, active: true, order: progs().length, created: Date.now(), goal };
  St.put('programs', o); closeScreen(); ui.pweek = 0; ui.pday = null;
  if (ui.route === 'programs') { ui.pid = o.id; render(true); scrollTo(0, 0); } else { ui.pidNext = o.id; location.hash = 'programs'; }
  toast(L('أُنشئ برنامج الحفظ. بارك الله لك فيه', 'Memorisation plan created. May it be blessed') + ' 🌙');
}
function qChk(p, d) {
  const k = H.tk(); if (d.k !== k) { toast(L('يمكن تأشير ورد اليوم فقط', "Only today's portion can be ticked")); return; }
  const m = { ...(p.done[k] || {}) }, on = !m[d.it], q = { ...p.q, log: { ...(p.q.log || {}) } };
  if (d.it === 'n') {
    if (on) { const r = QP.portion(q, k); if (!r) return; q.log[k] = { a: r.a, b: r.b, g: '' }; q.pos = r.b; }
    else { const r = q.log[k]; if (r && q.pos === r.b) { q.pos = r.a; delete q.log[k]; } }
  }
  if (on) m[d.it] = 1; else delete m[d.it];
  p.q = q; p.done = { ...p.done, [k]: m }; if (!Object.keys(m).length) delete p.done[k];
  St.put('programs', p); render(true);
  if (!on) return;
  if (d.it === 'n' && QP.stats(q, k).finished) { confetti(); toast(L('ختمت ما خطّطت لحفظه! تقبّل الله منك', 'You memorised it all! May Allah accept it') + ' 🎉'); return; }
  const all = qItems(p, k); if (all.length && all.every(i => m[i.id])) { confetti(); toast(L('أتممت ورد اليوم. تقبّل الله', "Today's portion done. May Allah accept it") + ' 🌙'); }
  else toast(L('بارك الله فيك', 'May Allah bless you') + ' ✨');
}
function sPForm(id, extra) {
  const p = id ? getP(id) : null, kinds = PKINDS(), kind = p?.kind || extra?.kind || 'sport', kd = kinds[kind];
  const v = p || { name: '', desc: '', color: kd.color, active: true };
  return sbar(p ? L('تعديل البرنامج', 'Edit plan') : L('إنشاء برنامج', 'Create a plan')) + `<form class="form" id="pform" data-id="${p ? esc(p.id) : ''}" novalidate>
  ${p ? '' : `<div class="pnewh">${pArt('new', 'pn')}<p>${L('خطوة نحو حياة أكثر تنظيماً', 'A step towards a more organised life')} ${emo('✨')}</p></div>`}
  <div class="field"><span>${L('نوع البرنامج', 'Kind of plan')}</span><div class="ktiles">${Object.keys(kinds).map(k => `<label><input type="radio" name="pkind" value="${k}" ${kind === k ? 'checked' : ''} ${p ? 'disabled' : ''}><span style="--fc:${kinds[k].color}">${pArt(k, 'pk')}<b>${esc(kinds[k].n)}</b></span></label>`).join('')}</div></div>
  <label class="field"><span>${L('اسم البرنامج', 'Plan name')} <em class="req">*</em></span><input type="text" id="pg-name" maxlength="50" value="${esc(v.name)}" placeholder="${esc(kind === 'quran' ? L('مثال: حفظ سورة البقرة', 'e.g. Memorise Al-Baqarah') : kind === 'sport' ? L('مثال: برنامج الرياضة الأسبوعي', 'e.g. My weekly workouts') : kind === 'cook' ? L('مثال: قائمة طبخ الأسبوع', 'e.g. This week’s menu') : kind === 'study' ? L('مثال: مراجعة الامتحانات', 'e.g. Exam revision') : L('مثال: ترتيب البيت', 'e.g. Home reset'))}"></label>
  ${kind === 'quran' ? qFields(p?.q) : ''}
  <label class="field" ${kind === 'quran' ? 'hidden' : ''}><span>${L('وصف قصير', 'Short description')} <small class="muted">${L('(اختياري)', '(optional)')}</small></span><input type="text" id="pg-desc" maxlength="60" value="${esc(v.desc || '')}" placeholder="${esc(kind === 'sport' ? L('مشي + تمارين الجسم', 'Walking + full body') : kind === 'cook' ? L('وجبات صحية ومتنوعة', 'Healthy, varied meals') : L('مراجعة وتنظيم المذاكرة', 'Review and organise'))}"></label>
  ${!p && (kind === 'sport' || kind === 'cook') ? `<div class="field"><span>${L('كيف تبدأ؟', 'How do you want to start?')}</span><div class="pills"><label><input type="radio" name="pstart" value="ex" checked><span>${L('من مثال جاهز', 'From an example')}</span></label><label><input type="radio" name="pstart" value="empty"><span>${L('فارغ', 'Empty')}</span></label></div><span class="small muted">${L('المثال مجرد بداية: غيّر أو احذف ما تريد.', 'The example is only a start: change or delete anything.')}</span></div>` : ''}
  <div class="field"><span>${L('اختر لوناً', 'Pick a colour')}</span><div class="opts colopt">${FCOLS.map((c, i) => `<label><input type="radio" name="pcol" value="${c}" ${v.color === c ? 'checked' : ''} aria-label="${L('لون', 'Colour')} ${i + 1}"><span style="--c:${c}"></span></label>`).join('')}</div></div>
  ${goalField(p?.goal)}
  <button class="btn" type="submit">${p ? `${ic('check', 'sm')}${L('حفظ', 'Save')}` : `${L('التالي', 'Next')} ${arrow()}`}</button>${p ? pDelBtn(p) : ''}</form>`;
}
function sPItem(pid, extra) {
  const p = getP(pid); if (!p) return null;
  const kd = PKINDS()[p.kind] || PKINDS().other, it = extra?.it ? itemsOn(p, extra.wd).find(x => x.id === extra.it) : null, wd = +extra?.wd;
  if (extra?.it && !it) return null;
  const v = it || { t: '', note: '', time: '', slot: p.kind === 'cook' ? (extra?.slot || 'l') : '', ing: '', ic: '' };
  return sbar(it ? L(`تعديل · ${I.wd(wd, 'long')}`, `Edit · ${I.wd(wd, 'long')}`) : L(`أضف إلى ${esc(p.name)}`, `Add to ${esc(p.name)}`)) + `<form class="form" id="piform" data-id="${esc(p.id)}" data-wd="${wd}" data-it="${it ? esc(it.id) : ''}" novalidate>
  <label class="field"><span>${esc(kd.item)} <em class="req">*</em></span><input type="text" id="pi-t" maxlength="100" value="${esc(v.t)}" placeholder="${esc(kd.ph)}"></label>
  ${p.kind === 'cook' ? '' : `<div class="field"><span>${L('الصورة', 'Picture')}</span><div class="opts icopt"><label><input type="radio" name="piic" value="" ${!v.ic ? 'checked' : ''} aria-label="${L('تلقائي', 'Automatic')}"><span class="emo auto">${L('تلقائي', 'Auto')}</span></label>${PICONS.map(n => `<label><input type="radio" name="piic" value="${n}" ${v.ic === n ? 'checked' : ''} aria-label="${n}"><span class="emo">${pIc(n)}</span></label>`).join('')}</div></div>`}
  ${p.kind === 'cook' ? `<div class="field"><span>${L('الوجبة', 'Meal')}</span><div class="pills">${Object.entries(MEALS()).map(([k, n]) => `<label><input type="radio" name="pislot" value="${k}" ${v.slot === k ? 'checked' : ''}><span>${esc(n)}</span></label>`).join('')}</div></div>` : ''}
  ${p.kind === 'cook' ? '' : `<label class="field"><span>${p.kind === 'sport' ? L('التفاصيل', 'Details') : L('ملاحظة', 'Note')} <small class="muted">${L('(اختياري)', '(optional)')}</small></span><textarea id="pi-note" maxlength="800" style="min-height:70px" placeholder="${esc(p.kind === 'sport' ? L('مثلاً: 15 تكرار × 3', 'e.g. 3 × 15 reps') : '')}">${esc(v.note)}</textarea></label>
  <label class="field"><span>${L('الوقت', 'Time')} <small class="muted">${L('(اختياري، يظهر في التذكيرات)', '(optional, shows in reminders)')}</small></span><input type="time" id="pi-time" value="${esc(v.time)}"></label>`}
  ${it ? '' : `<div class="field"><span>${L('أضفه إلى هذه الأيام', 'Add it to these days')}</span><div class="days7">${I.weekOrder().map(i => `<label><span>${esc(I.wd(i))}</span><input type="checkbox" name="piday" value="${i}" ${i === wd ? 'checked' : ''}><span class="c">${ic('check')}</span></label>`).join('')}</div></div>`}
  <button class="btn" type="submit">${ic('check', 'sm')}${it ? L('حفظ', 'Save') : L('أضف', 'Add')}</button>
  ${it ? `<button type="button" class="btn danger" data-act="pidel" data-id="${esc(p.id)}" data-wd="${wd}" data-it="${esc(it.id)}">${ic('trash2', 'sm')}${L('احذفه من هذا اليوم', 'Remove from this day')}</button>` : ''}</form>`;
}
function sPShop(pid) {
  const p = getP(pid); if (!p) return null;
  const l = shopItems(p), got = l.filter(x => x.done).length;
  const rows = [...l.filter(x => !x.done), ...l.filter(x => x.done)].map(x => `<div class="srow2 ${x.done ? 'on' : ''}"><button class="tchk ${x.done ? 'on' : ''}" data-act="pshoptick" data-id="${esc(p.id)}" data-v="${esc(x.id)}" aria-pressed="${x.done}" aria-label="${esc(x.t)}">${x.done ? ic('check') : ''}</button><span>${esc(x.t)}</span><button class="ibtn sm" data-act="pshopdel" data-id="${esc(p.id)}" data-v="${esc(x.id)}" aria-label="${L('حذف', 'Delete')} ${esc(x.t)}">${ic('x')}</button></div>`).join('');
  return sbar(L('قائمة المشتريات', 'Shopping list'), `<span class="ibtn">${ic('list-checks')}</span>`) + `<p class="ptag">${esc(p.name)}</p>${pArt('shop', 'pshopart')}
  <form class="qadd shopadd" id="psform" data-id="${esc(p.id)}" autocomplete="off"><input type="text" id="ps-t" maxlength="200" placeholder="${L('أضف ما تحتاج شراءه…', 'Add something to buy…')}" aria-label="${L('غرض جديد', 'New item')}"><span></span><button type="submit" class="qsend" aria-label="${L('أضف', 'Add')}">${ic('plus')}</button></form>
  <p class="small muted shint">${L('يمكنك كتابة عدة أغراض دفعة واحدة، تفصل بينها فاصلة.', 'You can add several at once, separated by commas.')}</p>
  ${l.length ? `<div class="card shopc"><div class="pbar"><span class="prog g"><i style="width:${got / l.length * 100}%"></i></span><b>${got} / ${l.length}</b></div><div class="slist">${rows}</div></div>
  <div class="two"><button class="btn mint" data-act="pshopcopy" data-id="${esc(p.id)}">${ic('copy', 'sm')}${L('نسخ القائمة', 'Copy list')}</button><button class="btn pink" data-act="pshopclear" data-id="${esc(p.id)}" ${got ? '' : 'disabled'}>${ic('trash2', 'sm')}${L('امسح المُشترى', 'Clear bought')}</button></div>`
    : `<div class="card empty slim"><p>${L('قائمتك فارغة. اكتب أول غرض في الخانة أعلاه.', 'Your list is empty. Type your first item above.')}</p></div>`}`;
}
function sPSet(pid) {
  const p = getP(pid); if (!p) return null;
  const row = (act, icn, t, cls = '', extra = '') => `<button class="srow ${cls}" data-act="${act}" data-id="${esc(p.id)}" ${extra}><span>${t}</span>${ic(icn)}</button>`;
  return sbar(L('إعدادات البرنامج', 'Plan settings'), `<span class="ibtn">${ic('settings')}</span>`) + `
  <div class="card pcard static" style="--fc:${esc(p.color)}"><span class="pcimg">${pArt(p.kind, 'pk')}</span><span class="pc1"><b>${esc(p.name)}</b>${pBadge(p)}<span class="pdesc">${esc(pDesc(p))}</span></span></div>
  <div class="card srows">${row('pedit', 'pencil', L('تعديل البرنامج', 'Edit plan'))}${row('ptoggle', p.active ? 'pause' : 'play', p.active ? L('إيقاف مؤقت', 'Pause') : L('استئناف البرنامج', 'Resume'), 'amber')}
   ${p.kind === 'quran' ? '' : row('pcopyday', 'copy', L(`نسخ يوم ${I.wd(ui.pday ?? H.today().getDay(), 'long')} إلى أيام أخرى`, `Copy ${I.wd(ui.pday ?? H.today().getDay(), 'long')} to other days`), 'blue', `data-wd="${ui.pday ?? H.today().getDay()}"`)}
   ${row('pdup', 'calendar-days', L('تكرار كبرنامج جديد', 'Duplicate as a new plan'), 'blue')}${p.kind === 'cook' ? row('pshop', 'list-checks', L('قائمة المشتريات', 'Shopping list')) : ''}${row('pdel', 'trash2', L('حذف البرنامج', 'Delete plan'), 'red')}</div>
  <div class="card ptip">${emo('💡')}<div><b>${L('ملاحظة', 'Note')}</b><p class="small">${L('البرنامج يتكرر وحده كل أسبوع. انسخ يوماً كاملاً إلى أيام أخرى لتوفير الوقت، وأوقفه مؤقتاً في السفر أو المرض دون أن تفقد سجلّه.', 'A plan repeats by itself every week. Copy a whole day to other days to save time, and pause it while travelling or ill without losing its history.')}</p></div></div>`;
}
function sPWin(pid, extra) {
  const p = getP(pid); if (!p) return null; const w = weekProg(p), full = extra?.week;
  return sbar('') + `<div class="won">${art('trophy')}${RIBBON(L('أحسنت!', 'Well done!'))}
   <p class="msg">${full ? L(`أنهيت «${esc(p.name)}» لهذا الأسبوع كاملاً!`, `You finished "${esc(p.name)}" for the whole week!`) : L(`أنهيت برنامج اليوم في «${esc(p.name)}»`, `You finished today's part of "${esc(p.name)}"`)}</p>
   <h2>${L('إنجاز هذا الأسبوع بنسبة', "This week's progress")} ${pct(w.p)} ${emo('💕')}</h2>
   <div style="display:grid;gap:12px;width:min(320px,100%);margin-top:8px"><button class="btn line" data-act="pshare" data-id="${esc(p.id)}">${ic('send', 'sm')}${L('مشاركة الإنجاز', 'Share my progress')}</button><button class="btn soft" data-act="close">${L('متابعة', 'Continue')}</button></div>
   ${art('flowers-c1', 'side l')}${art('flowers-c2', 'side r')}</div><div style="height:40px"></div>`;
}
/* shopping list: its own to-do list per cooking plan (p.list), not tied to days */
function shopItems(p) {
  if (Array.isArray(p.list)) return p.list;
  return shopList(p).map((t, i) => ({ id: 'm' + i, t, done: !!p.shop?.[t.toLowerCase()] }));
}
const shopLeft = p => shopItems(p).filter(x => !x.done).length;
function shopSave(p, list) { p.list = list; p.shop = {}; save('programs', p); }
function shopList(p) {
  const seen = new Map();
  Object.values(p.days).flat().forEach(it => String(it.ing || '').split(/\n|،|,|؛|;/).map(x => x.trim()).filter(Boolean).forEach(x => { const k = x.toLowerCase(); if (!seen.has(k)) seen.set(k, x); }));
  return [...seen.values()];
}
/* screens */
function sPCopy(pid, extra) {
  const p = getP(pid); if (!p) return null; const from = +extra.wd;
  return sbar(L(`انسخ ${I.wd(from, 'long')}`, `Copy ${I.wd(from, 'long')}`)) + `<form class="form" id="pcform" data-id="${esc(p.id)}" data-wd="${from}"><p class="muted">${L('اختر الأيام التي تريد أن تُضاف إليها بنود هذا اليوم.', 'Pick the days that should get this day’s items.')}</p>
  <div class="days7">${I.weekOrder().filter(i => i !== from).map(i => `<label><span>${esc(I.wd(i))}</span><input type="checkbox" name="pcday" value="${i}"><span class="c">${ic('check')}</span></label>`).join('')}</div>
  <label class="optrow swl"><span>${ic('repeat')}</span><span><b>${L('استبدل ما في تلك الأيام', 'Replace what those days have')}</b></span><input type="checkbox" id="pc-rep"><span class="switch"></span></label>
  <button class="btn" type="submit">${ic('copy', 'sm')}${L('انسخ', 'Copy')}</button></form>`;
}
function progTemplate(kind) {
  const ar = I.lang === 'ar', it = (t, note = '', extra = {}) => ({ id: uid(), t, note, time: '', slot: '', ing: '', ...extra });
  const days = {}; for (let i = 0; i < 7; i++) days[i] = [];
  if (kind === 'sport') {
    const full = () => it(ar ? 'تمارين الجسم كاملاً' : 'Full-body workout', ar ? 'إحماء 5 دقائق\nسكوات 3×12\nضغط 3×8\nبلانك 3×30 ثانية\nتمدد 5 دقائق' : 'Warm-up 5 min\nSquats 3×12\nPush-ups 3×8\nPlank 3×30 s\nStretch 5 min');
    const walk = () => it(ar ? 'مشي سريع 30 دقيقة' : 'Brisk walk, 30 min');
    days[6] = [walk()]; days[0] = [full()]; days[1] = [it(ar ? 'تمدد ويوغا 15 دقيقة' : 'Stretching & yoga, 15 min')]; days[2] = [walk()]; days[3] = [full()]; days[4] = [walk(), it(ar ? 'تمارين البطن 10 دقائق' : 'Core, 10 min')];
  } else if (kind === 'cook') {
    const D = ar ? [
      [6, 'l', 'طاجين دجاج بالزيتون', 'دجاج\nزيتون\nليمون مصيّر\nبصل\nثوم'], [6, 'd', 'شوربة خضار', 'جزر\nبطاطس\nكوسة'],
      [0, 'l', 'عدس بالخضر', 'عدس\nجزر\nطماطم\nبصل'], [0, 'd', 'بيض بالطماطم وسلطة', 'بيض\nطماطم\nخيار'],
      [1, 'l', 'سمك مشوي مع أرز', 'سمك\nأرز\nليمون'], [1, 'd', 'سلطة الحمص والتونة', 'حمص\nتونة\nخس'],
      [2, 'l', 'لوبيا بالطماطم', 'لوبيا بيضاء\nطماطم\nبصل'], [2, 'd', 'شوربة حريرة', 'عدس\nحمص\nطماطم\nكزبرة'],
      [3, 'l', 'دجاج مشوي مع خضر في الفرن', 'دجاج\nبطاطس\nجزر\nفلفل'], [3, 'd', 'معكرونة بالخضر', 'معكرونة\nطماطم\nكوسة'],
      [4, 'l', 'كفتة بالطماطم', 'لحم مفروم\nطماطم\nبصل\nبقدونس'], [4, 'd', 'سندويتش صحي', 'خبز\nجبن\nخس'],
      [5, 'l', 'كسكس بالخضر', 'كسكس\nجزر\nلفت\nكوسة\nحمص'], [5, 'd', 'وجبة خفيفة: فواكه ولبن', 'فواكه\nلبن']]
      : [
      [6, 'l', 'Chicken and olive tagine', 'Chicken\nOlives\nPreserved lemon\nOnion\nGarlic'], [6, 'd', 'Vegetable soup', 'Carrots\nPotatoes\nCourgettes'],
      [0, 'l', 'Lentils with vegetables', 'Lentils\nCarrots\nTomatoes\nOnion'], [0, 'd', 'Eggs with tomatoes and a salad', 'Eggs\nTomatoes\nCucumber'],
      [1, 'l', 'Grilled fish with rice', 'Fish\nRice\nLemon'], [1, 'd', 'Chickpea and tuna salad', 'Chickpeas\nTuna\nLettuce'],
      [2, 'l', 'White beans in tomato sauce', 'White beans\nTomatoes\nOnion'], [2, 'd', 'Harira soup', 'Lentils\nChickpeas\nTomatoes\nCoriander'],
      [3, 'l', 'Roast chicken and vegetables', 'Chicken\nPotatoes\nCarrots\nPeppers'], [3, 'd', 'Vegetable pasta', 'Pasta\nTomatoes\nCourgettes'],
      [4, 'l', 'Meatballs in tomato sauce', 'Minced meat\nTomatoes\nOnion\nParsley'], [4, 'd', 'A healthy sandwich', 'Bread\nCheese\nLettuce'],
      [5, 'l', 'Vegetable couscous', 'Couscous\nCarrots\nTurnips\nCourgettes\nChickpeas'], [5, 'd', 'Light: fruit and yoghurt', 'Fruit\nYoghurt']];
    D.forEach(([wd, slot, t]) => days[wd].push(it(t, '', { slot })));
  }
  return days;
}

/* ================= CHALLENGES ================= */
function vChallenges() {
  const cs = chals().map(c => ({ c, x: H.chal(c) }));
  const g = { active: [], completed: [], paused: [] };
  cs.forEach(o => g[o.x.group].push(o));
  g.active.sort((a, b) => (a.x.state === 'upcoming') - (b.x.state === 'upcoming') || a.x.end.localeCompare(b.x.end));
  g.completed.sort((a, b) => b.x.end.localeCompare(a.x.end));
  const tabs = [['active', L('النشطة', 'Active')], ['completed', L('المكتملة', 'Completed')], ['paused', L('المتوقفة', 'Paused')]];
  const list = g[ui.ctab];
  const head = `<div class="chead">${bar(`${emo('🏆')} ${L('التحديات', 'Challenges')}`, '<span></span>', `<button class="ibtn" data-act="cadd" aria-label="${L('تحدٍّ جديد', 'New challenge')}">${ic('plus')}</button>`)}</div>`;
  let body;
  if (!list.length) body = `<div class="card empty">${art('trophy')}<h2>${{ active: L('تحدَّ نفسك!', 'Take a challenge!'), completed: L('لا تحديات مكتملة بعد', 'No finished challenges yet'), paused: L('لا تحديات متوقفة', 'Nothing paused') }[ui.ctab]}</h2><p>${{ active: L('اختر هدفاً لـ 7 أو 21 أو 30 أو 66 أو 100 يوم، وتقدّم يوماً بيوم. أنت قادر على ذلك!', 'Pick a 7, 21, 30, 66 or 100 day goal and go one day at a time. You can do it!'), completed: L('ستجد هنا كل تحدٍّ أتممته أو أنهيته.', 'Every challenge you finish lands here.'), paused: L('أوقف تحدياً مؤقتاً من صفحته، وتمتد نهايته تلقائياً.', 'Pause a challenge from its page; its end date moves with it.') }[ui.ctab]}</p>${ui.ctab === 'active' ? `<button class="btn" data-act="cadd">${ic('plus', 'sm')}${L('ابدأ تحدياً', 'Start a challenge')}</button>` : ''}</div>`;
  else body = list.map((o, i) => ui.ctab === 'active' && i === 0 && o.x.state === 'active' ? bigChal(o) : miniChal(o)).join('');
  return head + `<div class="sheet"><div class="pills">${tabs.map(([v, l]) => `<button data-act="ctab" data-v="${v}" aria-pressed="${ui.ctab === v}">${l}${g[v].length ? ` (${g[v].length})` : ''}</button>`).join('')}</div>${body}</div>`;
}
function chalState(c, x) {
  return {
    active: L(`اليوم ${x.cur} من ${c.len}`, `Day ${x.cur} of ${c.len}`), upcoming: L(`يبدأ ${I.short(H.parse(c.start))}`, `Starts ${I.short(H.parse(c.start))}`),
    paused: L('متوقف مؤقتاً', 'Paused'), done: L('اكتمل بنجاح', 'Completed'), ended: L(`انتهى: ${x.count} من ${c.len}`, `Ended: ${x.count} of ${c.len}`), abandoned: L('متروك', 'Abandoned')
  }[x.state];
}
function dayCircles(c, x, all) {
  const canMark = ['active', 'done', 'ended'].includes(x.state), lim = x.state === 'done' || x.state === 'ended' ? c.len : x.cur;
  let from = 1, to = c.len;
  if (!all && c.len > 30) { to = Math.min(c.len, Math.max(x.cur + 6, 21)); from = Math.max(1, to - 20); }
  let h = '';
  for (let i = from; i <= to; i++) h += `<button class="${c.done[i] ? 'on' : ''} ${i === x.cur && x.state === 'active' ? 'cur' : ''}" data-act="cday" data-id="${esc(c.id)}" data-i="${i}" ${!canMark || i > lim ? 'disabled' : ''} aria-pressed="${!!c.done[i]}" aria-label="${L('اليوم', 'Day')} ${i}" title="${L('اليوم', 'Day')} ${i}">${c.done[i] ? ic('check') : i}</button>`;
  return `<div class="cdays">${h}</div>`;
}
function bigChal({ c, x }) {
  return `<div class="card chal"><button class="cban" data-act="cdetail" data-id="${esc(c.id)}">${art(c.art || 'cupcake', '')}<span><b>${esc(c.name)}</b><span>${c.note ? esc(c.note) + ' ' + emo('💚') : esc(chalState(c, x))}</span></span>${chev()}</button>
  <div class="cmid">${ring(x.pct, 'c', `<b>${Math.round(x.pct * 100)}%</b>`)}<div><span class="big">${x.count} / ${c.len} ${daysWord(c.len)}</span><span class="left">${emo('⏳')} ${L(`${x.remaining} يوماً متبقياً`, `${x.remaining} days left`)}</span></div></div>
  <div class="prog"><i style="width:${x.pct * 100}%"></i></div>${dayCircles(c, x)}
  <button class="pillink" data-act="cdetail" data-id="${esc(c.id)}">${L('عرض التفاصيل', 'View details')} ${arrow()}</button></div>`;
}
function miniChal({ c, x }) {
  return `<button class="card mini" data-act="cdetail" data-id="${esc(c.id)}">${art(c.art || 'books', '')}<span><b style="font-size:16px">${esc(c.name)}</b><span class="small muted" style="display:block">${c.len} ${daysWord(c.len)} • ${L('ينتهي', 'Ends')} ${esc(I.short(H.parse(x.end)))}</span>
  <span class="r2">${ring(x.pct, 's', `<b>${Math.round(x.pct * 100)}%</b>`)}<span><b style="display:block;font-size:17px">${x.count} / ${c.len} ${daysWord(c.len)}</b><span class="small">${x.state === 'active' ? `${emo('⏳')} ${L(`${x.remaining} يوماً متبقياً`, `${x.remaining} days left`)}` : esc(chalState(c, x))}</span></span></span></span>${chev()}</button>`;
}

/* ================= JOURNAL ================= */
/* ================= RICH TEXT DIARY EDITOR =================
   The writing area is a contenteditable div. What is saved is cleaned HTML (whitelisted tags and styles,
   images only as data-img references) plus the plain text that search, history and insights already use. */
const RTE_COLORS = () => [['#245B4C', L('أخضر داكن', 'Dark green')], ['#C2577A', L('وردي', 'Rose pink')], ['#8E6CC0', L('بنفسجي', 'Lavender')], ['#8A5A3B', L('بني دافئ', 'Warm brown')], ['#4A4A4A', L('رمادي داكن', 'Dark grey')]];
const RTE_HIL = () => [['#FFF0A6', L('أصفر', 'Yellow')], ['#FFD9E2', L('وردي', 'Pink')], ['#D6F1D4', L('نعناعي', 'Mint')], ['#E7DCFA', L('بنفسجي', 'Lavender')]];
const RTE_EMO = '😊 😄 🥰 😍 😌 🤍 💕 💖 🌸 🌷 🌿 🍃 ☀️ 🌙 ⭐ ✨ 🙏 🤲 💪 🎉 📚 ✍️ ☕ 🍵 🍰 🎯 🏆 💡 🌈 🦋 😔 😢 😴 🤒 😤 🤯 ❤️ 🧡 💚 💜'.split(' ');
const RTE_KEEP = new Set(['P', 'DIV', 'BR', 'B', 'STRONG', 'I', 'EM', 'U', 'SPAN', 'FONT', 'UL', 'OL', 'LI', 'H2', 'H3', 'BLOCKQUOTE']);
const RTE_DROP = new Set(['SCRIPT', 'STYLE', 'IFRAME', 'OBJECT', 'EMBED', 'BUTTON', 'INPUT', 'TEXTAREA', 'SELECT', 'SVG', 'LINK', 'META', 'TEMPLATE', 'NOSCRIPT', 'VIDEO', 'AUDIO', 'CANVAS', 'FORM', 'HEAD', 'TITLE']);
const RTE_SIZES = new Set(['x-small', 'small', 'medium', 'large', 'x-large', 'xx-large']);
const okColor = v => /^(#[0-9a-f]{3,8}|rgba?\(\s*[\d.]+\s*,\s*[\d.]+\s*,\s*[\d.]+\s*(,\s*[\d.]+\s*)?\)|transparent)$/i.test(String(v || '').trim());
const IMGURL = {};
function rteClean(html) {
  const src = new DOMParser().parseFromString(`<!doctype html><body>${html || ''}</body>`, 'text/html').body, out = document.createElement('div');
  const walk = (from, to) => {
    for (const n of [...from.childNodes]) {
      if (n.nodeType === 3) { to.appendChild(document.createTextNode(n.nodeValue)); continue; }
      if (n.nodeType !== 1) continue;
      const tag = n.tagName.toUpperCase();
      if (RTE_DROP.has(tag)) continue;
      if (tag === 'IMG') { const d = n.getAttribute('data-img') || ''; if (/^[al]:[\w-]{1,80}$/.test(d)) { const im = document.createElement('img'); im.setAttribute('data-img', d); im.setAttribute('alt', ''); to.appendChild(im); } continue; }
      if (!RTE_KEEP.has(tag)) { walk(n, to); continue; }
      let el;
      if (tag === 'FONT') {
        el = document.createElement('span');
        const c = n.getAttribute('color'); if (c && okColor(c)) el.style.color = c;
        const z = +n.getAttribute('size'); if (z) el.style.fontSize = ['medium', 'x-small', 'small', 'medium', 'large', 'x-large', 'xx-large', 'xx-large'][z] || 'medium';
      } else el = document.createElement(tag === 'STRONG' ? 'b' : tag === 'EM' ? 'i' : tag.toLowerCase());
      const st = n.style;
      if (st) {
        if (st.color && okColor(st.color)) el.style.color = st.color;
        if (st.backgroundColor && okColor(st.backgroundColor) && st.backgroundColor !== 'transparent' && !/rgba\([^)]*,\s*0\)/.test(st.backgroundColor)) el.style.backgroundColor = st.backgroundColor;
        if (st.fontSize && RTE_SIZES.has(st.fontSize)) el.style.fontSize = st.fontSize;
        if (st.textAlign && /^(left|right|center|justify|start|end)$/.test(st.textAlign)) el.style.textAlign = st.textAlign;
        if (st.fontWeight && /^(bold|bolder|[6-9]00)$/.test(st.fontWeight)) el.style.fontWeight = 'bold';
        if (st.fontStyle === 'italic') el.style.fontStyle = 'italic';
        if (/underline/.test(st.textDecoration || '') || /underline/.test(st.textDecorationLine || '')) el.style.textDecoration = 'underline';
      }
      if (tag === 'DIV' && n.classList.contains('rimgw')) el.className = 'rimgw';
      if (tag === 'SPAN' && !el.getAttribute('style')) { walk(n, to); continue; }
      walk(n, el);
      if (el.className === 'rimgw' && !el.querySelector('img')) continue;
      to.appendChild(el);
    }
  };
  walk(src, out);
  return out.innerHTML;
}
const rteLegacy = text => String(text || '').split('\n').map(l => `<div>${l ? esc(l) : '<br>'}</div>`).join('');
const rteBody = e => e?.html ? e.html : rteLegacy(e?.text);
/* cleaned HTML for display (edit = inside the editor) with image sources filled in */
function rteRender(html, edit) {
  const t = document.createElement('template'); t.innerHTML = rteClean(html);
  t.content.querySelectorAll('img[data-img]').forEach(im => {
    const d = im.getAttribute('data-img'), src = d.startsWith('a:') ? '/_blob/' + d.slice(2) : IMGURL[d.slice(2)] || '';
    if (src) im.setAttribute('src', src);
    im.className = 'rimg'; im.setAttribute('alt', '');
    let w = im.parentElement;
    if (!w || !w.classList?.contains('rimgw')) { w = document.createElement('div'); w.className = 'rimgw'; im.replaceWith(w); w.appendChild(im); }
    if (edit) w.setAttribute('contenteditable', 'false');
  });
  return t.innerHTML;
}
/* images kept on the device (installed app) load from IndexedDB once they reach the page */
async function rteHydrate(root) {
  for (const im of root.querySelectorAll?.('img[data-img^="l:"]:not([src])') || []) {
    const id = im.getAttribute('data-img').slice(2);
    if (!IMGURL[id]) { try { const b = await LIDB.run('get', 'img:' + id); if (b) IMGURL[id] = URL.createObjectURL(b); } catch (e) { } }
    if (IMGURL[id]) im.src = IMGURL[id]; else im.closest('.rimgw')?.classList.add('missing');
  }
}
new MutationObserver(ms => { for (const m of ms) for (const n of m.addedNodes) if (n.nodeType === 1) rteHydrate(n.matches?.('img') ? n.parentElement || n : n); }).observe(document.documentElement, { childList: true, subtree: true });
async function rteImgBlob(file) {
  try {
    const bm = await createImageBitmap(file), M = 1600, s = Math.min(1, M / Math.max(bm.width, bm.height));
    const c = document.createElement('canvas'); c.width = Math.round(bm.width * s); c.height = Math.round(bm.height * s);
    c.getContext('2d').drawImage(bm, 0, 0, c.width, c.height); bm.close?.();
    const b = await new Promise(r => c.toBlob(r, 'image/webp', .86));
    return b && b.size < file.size * 1.2 ? b : file;
  } catch (e) { return file; }
}
async function rteStoreImg(blob) {
  if (window.claude) { const a = await getAssets(); if (!a) throw new Error('noassets'); const r = await a.upload(blob); return { d: 'a:' + r.id, src: '/_blob/' + r.id }; }
  const id = uid(); await LIDB.run('put', blob, 'img:' + id); IMGURL[id] = URL.createObjectURL(blob); return { d: 'l:' + id, src: IMGURL[id] };
}
const rteRange = new WeakMap();
const rteEd = p => $(`#${p}-text`);
function rteSave(ed) { const s = getSelection(); if (s.rangeCount && ed.contains(s.getRangeAt(0).commonAncestorContainer)) rteRange.set(ed, s.getRangeAt(0).cloneRange()); }
function rteFocus(ed) {
  ed.focus({ preventScroll: true });
  const s = getSelection(), r = rteRange.get(ed);
  if (r && ed.contains(r.commonAncestorContainer)) { s.removeAllRanges(); s.addRange(r); }
  else if (!s.rangeCount || !ed.contains(s.getRangeAt(0).commonAncestorContainer)) { const n = document.createRange(); n.selectNodeContents(ed); n.collapse(false); s.removeAllRanges(); s.addRange(n); }
}
function rteSync(ed) {
  ed.querySelectorAll('.rimgw').forEach(w => w.setAttribute('contenteditable', 'false'));
  ed.classList.toggle('isempty', !ed.innerText.trim() && !ed.querySelector('img'));
}
function rteExec(ed, cmd, val, css) {
  rteFocus(ed);
  try { document.execCommand('styleWithCSS', false, !!css); } catch (e) { }
  let ok = false; try { ok = document.execCommand(cmd, false, val); } catch (e) { }
  if (!ok && cmd === 'hiliteColor') try { document.execCommand('backColor', false, val); } catch (e) { }
  rteSave(ed); rteSync(ed); rteState(ed);
  ed.dispatchEvent(new Event('input', { bubbles: true }));
}
function rteInsertText(ed, txt) {
  rteFocus(ed);
  const s = getSelection(), r = s.rangeCount ? s.getRangeAt(0) : null;
  let before = '';
  if (r && r.startContainer.nodeType === 3) before = r.startContainer.nodeValue.slice(0, r.startOffset);
  const t = (before && !/\s$/.test(before) ? ' ' : '') + txt.trim();
  document.execCommand('insertText', false, t);
  rteSave(ed); rteSync(ed);
}
function rteState(ed) {
  const bar = ed.closest('.rte')?.querySelector('.rtb'); if (!bar) return;
  const q = c => { try { return document.queryCommandState(c); } catch (e) { return false; } };
  bar.querySelectorAll('[data-rte]').forEach(b => { const c = { bold: 'bold', italic: 'italic', underline: 'underline', ul: 'insertUnorderedList', ol: 'insertOrderedList', aright: 'justifyRight', acenter: 'justifyCenter', aleft: 'justifyLeft' }[b.dataset.rte]; if (c) b.setAttribute('aria-pressed', q(c) ? 'true' : 'false'); });
  const s = getSelection(); bar.classList.toggle('hassel', !!(s.rangeCount && !s.isCollapsed && ed.contains(s.anchorNode)));
}
function rteBar(p) {
  const b = (cmd, inner, label, more = '') => `<button type="button" data-rte="${cmd}" ${more} aria-label="${esc(label)}" title="${esc(label)}">${inner}</button>`;
  const pop = (k, body) => `<div class="rpop" data-pop="${k}" hidden>${body}</div>`;
  return `<div class="rtb" role="toolbar" aria-label="${L('أدوات الكتابة', 'Writing tools')}">
   <div class="rrow">${b('bold', '<b>B</b>', L('عريض', 'Bold'), 'aria-pressed="false"')}${b('italic', '<i>I</i>', L('مائل', 'Italic'), 'aria-pressed="false"')}${b('underline', '<u>U</u>', L('تسطير', 'Underline'), 'aria-pressed="false"')}<span class="rsep"></span>
    ${b('pop" data-v="color', '<span class="rA">A<i></i></span>', L('لون النص', 'Text colour'))}${b('pop" data-v="hil', '<span class="rH">ab</span>', L('تمييز النص', 'Highlight'))}${b('pop" data-v="size', '<span class="rS">A<small>a</small></span>', L('حجم الخط', 'Text size'))}<span class="rsep"></span>
    ${b('more', ic('ellipsis'), L('أدوات أخرى', 'More tools'), 'aria-expanded="false"')}</div>
   <div class="rrow r2" hidden>${b('pop" data-v="emo', ic('smile'), L('إيموجي', 'Emoji'))}${b('gallery', ic('image'), L('صورة من المعرض', 'Photo from gallery'))}${b('camera', ic('camera'), L('التقط صورة', 'Take a photo'))}<span class="rsep"></span>
    ${b('ul', ic('list'), L('قائمة نقطية', 'Bulleted list'), 'aria-pressed="false"')}${b('ol', ic('list-ordered'), L('قائمة مرقّمة', 'Numbered list'), 'aria-pressed="false"')}<span class="rsep"></span>
    ${b('aright', ic('align-right'), L('محاذاة لليمين', 'Align right'), 'aria-pressed="false"')}${b('acenter', ic('align-center'), L('توسيط', 'Centre'), 'aria-pressed="false"')}${b('aleft', ic('align-left'), L('محاذاة لليسار', 'Align left'), 'aria-pressed="false"')}<span class="rsep"></span>
    ${b('undo', `<span class="flip" style="display:inline-flex">${ic('undo2')}</span>`, L('تراجع', 'Undo'))}${b('redo', `<span class="flip" style="display:inline-flex">${ic('redo2')}</span>`, L('إعادة', 'Redo'))}</div>
   ${pop('color', RTE_COLORS().map(([c, n]) => `<button type="button" data-rte="color" data-v="${c}" style="--c:${c}" aria-label="${esc(n)}" title="${esc(n)}"><i></i></button>`).join('') + `<button type="button" data-rte="color" data-v="" class="rnone" aria-label="${L('اللون الأصلي', 'Default colour')}">${ic('x', 'sm')}</button>`)}
   ${pop('hil', RTE_HIL().map(([c, n]) => `<button type="button" data-rte="hil" data-v="${c}" style="--c:${c}" aria-label="${esc(n)}" title="${esc(n)}"><i></i></button>`).join('') + `<button type="button" data-rte="hil" data-v="" class="rnone" aria-label="${L('بلا تمييز', 'No highlight')}">${ic('x', 'sm')}</button>`)}
   ${pop('size', [['small', L('صغير', 'Small')], ['medium', L('عادي', 'Normal')], ['large', L('كبير', 'Large')], ['x-large', L('أكبر', 'Larger')], ['h3', L('عنوان', 'Heading')]].map(([v, t]) => `<button type="button" class="rsz" data-rte="size" data-v="${v}">${t}</button>`).join(''))}
   ${pop('emo', RTE_EMO.map(e => `<button type="button" class="remo emo" data-rte="emo" data-v="${e}">${e}</button>`).join(''))}
  </div>`;
}
function rteEditor(p, e) {
  return `<div class="rte" data-p="${p}">${rteBar(p)}<div class="rted hand" id="${p}-text" contenteditable="true" role="textbox" aria-multiline="true" dir="auto" spellcheck="true" aria-label="${L('يومياتي', 'My entry')}" data-ph="${L('اكتب عن يومك…', 'Write about your day…')}">${rteRender(rteBody(e), true)}</div><span class="small muted rtcount" id="${p}-count"></span></div>
   <button type="button" class="rtadd" data-rte="gallery" data-p="${p}">${ic('image')}<span>${L('أضف صورة إلى يومياتك', 'Add a photo to your entry')}</span></button>
   <input type="file" id="${p}-img" accept="image/*" multiple hidden><input type="file" id="${p}-cam" accept="image/*" capture="environment" hidden>`;
}
async function rteAddImages(p, files) {
  const ed = rteEd(p); if (!ed || !files?.length) return;
  for (const f of [...files].slice(0, 10)) {
    if (!/^image\//.test(f.type)) { toast(L('اختر صورة', 'Choose an image')); continue; }
    const ph = 'ph' + uid();
    rteExec(ed, 'insertHTML', `<div class="rimgw loading" contenteditable="false" data-ph="${ph}"><span class="rspin"></span><span>${L('أضيف الصورة…', 'Adding the photo…')}</span></div>`);
    const w0 = ed.querySelector(`[data-ph="${ph}"]`);
    if (w0) { let nx = w0.nextElementSibling; if (!nx) { nx = document.createElement('div'); nx.innerHTML = '<br>'; w0.after(nx); } const r = document.createRange(); r.setStart(nx, 0); r.collapse(true); const sl = getSelection(); sl.removeAllRanges(); sl.addRange(r); rteSave(ed); }
    try {
      const blob = await rteImgBlob(f);
      if (blob.size > 30 * 1048576) throw new Error('big');
      const r = await rteStoreImg(blob), w = ed.querySelector(`[data-ph="${ph}"]`);
      if (w) { w.classList.remove('loading'); w.removeAttribute('data-ph'); w.innerHTML = `<img class="rimg" data-img="${r.d}" src="${esc(r.src)}" alt="">`; }
    } catch (err) {
      ed.querySelector(`[data-ph="${ph}"]`)?.remove();
      toast(err?.message === 'noassets' ? L('إضافة الصور غير متاحة هنا.', 'Adding photos isn’t available here.') : err?.message === 'big' ? L('الصورة كبيرة جداً.', 'The photo is too large.') : L('لم تُضف الصورة. حاول مرة أخرى.', "The photo wasn't added. Try again."));
    }
    rteSync(ed); ed.dispatchEvent(new Event('input', { bubbles: true }));
  }
}
function rtePreview(p) {
  const form = $(`#${p}-form`), ed = rteEd(p), box = $(`#${p}-pv`); if (!form || !ed || !box) return;
  if (form.classList.contains('pv')) { form.classList.remove('pv'); box.hidden = true; return; }
  const m = moodOf(+(document.querySelector(`[name=${p}-m]:checked`)?.value || 0)), g = [1, 2, 3].map(i => $(`#${p}-g${i}`)?.value.trim()).filter(Boolean);
  box.innerHTML = `<div class="card jpvc"><div class="row" style="flex-wrap:nowrap"><span class="emo" style="font-size:40px">${m?.e || '📝'}</span><div><h2>${L('معاينة', 'Preview')}</h2><p class="muted small">${m ? esc(I.name(m)) : ''}</p></div></div><div class="prose hand rtv">${rteRender(ed.innerHTML)}</div></div>
   ${g.length ? `<div class="grat">${g.map((x, i) => `<div class="g"><span class="num">${i + 1}</span><span class="val hand">${esc(x)}</span></div>`).join('')}</div>` : ''}
   <button type="button" class="btn block" data-rte="preview" data-p="${p}">${ic('pencil', 'sm')}${L('متابعة الكتابة', 'Keep writing')}</button>`;
  box.hidden = false; form.classList.add('pv'); box.scrollIntoView({ block: 'start', behavior: 'smooth' });
}
const RTE_CMD = { bold: ['bold'], italic: ['italic'], underline: ['underline'], ul: ['insertUnorderedList'], ol: ['insertOrderedList'], aright: ['justifyRight'], acenter: ['justifyCenter'], aleft: ['justifyLeft'], undo: ['undo'], redo: ['redo'] };
document.addEventListener('mousedown', e => { if (e.target.closest('.rtb button, .rimc button')) e.preventDefault(); });
document.addEventListener('selectionchange', () => { const s = getSelection(); if (!s.rangeCount) return; const ed = s.anchorNode && (s.anchorNode.nodeType === 1 ? s.anchorNode : s.anchorNode.parentElement)?.closest('.rted'); if (ed) { rteSave(ed); rteState(ed); } });
document.addEventListener('click', e => {
  const img = e.target.closest('.rted .rimgw');
  if (img && !e.target.closest('.rimc')) {
    const was = img.classList.contains('sel');
    img.closest('.rted').querySelectorAll('.rimgw.sel').forEach(w => { w.classList.remove('sel'); w.querySelector('.rimc')?.remove(); });
    if (!was) { img.classList.add('sel'); img.insertAdjacentHTML('beforeend', `<span class="rimc"><button type="button" data-rte="imgup" aria-label="${L('حرّك للأعلى', 'Move up')}">${ic('arrow-up', 'sm')}</button><button type="button" data-rte="imgdown" aria-label="${L('حرّك للأسفل', 'Move down')}">${ic('arrow-down', 'sm')}</button><button type="button" data-rte="imgdel" aria-label="${L('احذف الصورة', 'Remove photo')}">${ic('trash2', 'sm')}</button></span>`); }
    return;
  }
  const b = e.target.closest('[data-rte]'); if (!b) return;
  e.preventDefault();
  const p = b.dataset.p || b.closest('[data-p]')?.dataset.p, ed = rteEd(p), c = b.dataset.rte; if (!ed && c !== 'preview') return;
  const bar = ed?.closest('.rte')?.querySelector('.rtb');
  const closePops = () => bar?.querySelectorAll('.rpop').forEach(x => x.hidden = true);
  if (c === 'pop') { const pp = bar.querySelector(`.rpop[data-pop="${b.dataset.v}"]`), open = pp.hidden; closePops(); pp.hidden = !open; return; }
  if (c === 'more') { const r2 = bar.querySelector('.r2'); r2.hidden = !r2.hidden; b.setAttribute('aria-expanded', r2.hidden ? 'false' : 'true'); if (r2.hidden) closePops(); return; }
  if (RTE_CMD[c]) { rteExec(ed, RTE_CMD[c][0]); return; }
  if (c === 'color') { closePops(); rteExec(ed, 'foreColor', b.dataset.v || getComputedStyle(ed).color, true); return; }
  if (c === 'hil') { closePops(); rteExec(ed, 'hiliteColor', b.dataset.v || 'transparent', true); return; }
  if (c === 'size') {
    closePops();
    if (b.dataset.v === 'h3') { let h = false; try { h = /h3/i.test(document.queryCommandValue('formatBlock')); } catch (er) { } rteExec(ed, 'formatBlock', h ? 'div' : 'h3'); return; }
    rteExec(ed, 'fontSize', { small: '2', medium: '3', large: '4', 'x-large': '5' }[b.dataset.v] || '3', true); return;
  }
  if (c === 'emo') { closePops(); rteInsertText(ed, b.dataset.v); ed.dispatchEvent(new Event('input', { bubbles: true })); return; }
  if (c === 'gallery') { rteSave(ed); $(`#${p}-img`)?.click(); return; }
  if (c === 'camera') { rteSave(ed); $(`#${p}-cam`)?.click(); return; }
  if (c === 'preview') { rtePreview(p); return; }
  const w = b.closest('.rimgw');
  if (w && c === 'imgdel') { w.remove(); rteSync(ed); ed.dispatchEvent(new Event('input', { bubbles: true })); return; }
  if (w && c === 'imgup') { const s = w.previousElementSibling; if (s) s.before(w); w.scrollIntoView({ block: 'nearest' }); return; }
  if (w && c === 'imgdown') { const s = w.nextElementSibling; if (s) s.after(w); w.scrollIntoView({ block: 'nearest' }); return; }
});
document.addEventListener('paste', e => {
  const ed = e.target.closest?.('.rted'); if (!ed) return;
  const cd = e.clipboardData; if (!cd) return;
  const imgs = [...cd.files || []].filter(f => /^image\//.test(f.type));
  e.preventDefault();
  if (imgs.length) { rteAddImages(ed.closest('.rte').dataset.p, imgs); return; }
  const h = cd.getData('text/html');
  if (h) rteExec(ed, 'insertHTML', rteClean(h).replace(/<img[^>]*>/g, ''));
  else rteExec(ed, 'insertText', cd.getData('text/plain'));
});

function vJournal() {
  const right = `<button class="ibtn" data-act="cal" data-mode="mood" aria-label="${L('التقويم', 'Calendar')}">${ic('calendar-days')}</button>`;
  const left = prefs().pinHash ? `<button class="ibtn" data-act="lock" aria-label="${L('قفل', 'Lock')}">${ic('lock')}</button>` : '<span></span>';
  const head = bar(`${L('يومياتي', 'Journal')} ${emo('🌿')}`, left, right);
  if (prefs().pinHash && !ui.unlocked) return head + `<div class="card empty">${art('openbook')}<h2>${L('يومياتك محمية', 'Your journal is locked')}</h2><p>${L('أدخل رمزك السرّي للمتابعة.', 'Enter your PIN to continue.')}</p><input type="password" id="pin-in" inputmode="numeric" maxlength="6" autocomplete="off" aria-label="PIN" style="max-width:200px;text-align:center;letter-spacing:.4em;font-size:22px"><button class="btn" data-act="unlock">${ic('lock', 'sm')}${L('فتح', 'Unlock')}</button></div>`;
  const k = H.tk(), e = S.journal[k], has = !!(e && (e.edited || e.text || e.html || e.mood));
  return head + `<section class="jhero"><div class="jhart">${art('openbook')}</div><div class="jhq"><h2>${L('كيف تشعر اليوم؟', 'How are you feeling today?')}</h2>
    <div class="jmoods">${I.MOODS.map(o => `<button data-act="jwrite" data-mood="${o.v}" class="m${o.v}" aria-pressed="${e?.mood === o.v}"><span class="emo">${o.e}</span><span>${esc(I.name(o))}</span></button>`).join('')}</div></div></section>
   <button class="jwbtn" data-act="jwrite"><span class="spk" aria-hidden="true"></span>${ic('pencil', 'sm')}<span>${has ? L('تابع يومية اليوم', "Continue today's entry") : L('كتابة يوميتي اليوم', "Write today's entry")}</span><span class="spk r" aria-hidden="true"></span></button>
   <div id="jhist" class="jhist">${jHistory()}</div>
   <div class="jquote"><img src="img/ic/sprout.webp" alt="" class="fart"><p class="hand">${L('كل يوم فرصة جديدة لأكون نسخة أفضل من نفسي', 'Every day is a new chance to become a better version of myself')} ${emo('🤍')}</p></div>`;
}
function writerBody(p, k, e, mood) {
  const m = +(mood || e.mood || 0), q = I.pick(I.PROMPTS, H.parse(k));
  return `<div class="card" style="display:grid;gap:14px"><h2 style="text-align:center">${k === H.tk() ? L('كيف تشعر اليوم؟', 'How are you feeling today?') : esc(I.long(H.parse(k)))}</h2>
   <div class="moods">${I.MOODS.map(o => `<label><input type="radio" name="${p}-m" value="${o.v}" ${o.v === m ? 'checked' : ''}><span class="face emo">${o.e}</span><span>${esc(I.name(o))}</span></label>`).join('')}</div>
   ${rteEditor(p, e)}
   <p class="vlive" id="${p}-live" aria-live="polite"></p>
   <p class="vhint">${ic('mic', 'sm')}<span>${L('للكتابة بصوتك: اضغط على ميكروفون لوحة المفاتيح في هاتفك وتكلّم، ثم اضغط «صحّح النص». لتغيير لغة الإملاء إلى الدارجة: إعدادات لوحة المفاتيح ← الكتابة بالصوت ← اللغات.', 'To write by voice: tap the microphone on your phone keyboard and speak, then tap “Fix the text”.')}</span></p>
   <div class="vbar"><button type="button" class="mic" data-act="mic" data-p="${p}" aria-pressed="false">${ic('mic')}<span>${L('سجّل بصوتك', 'Speak your entry')}</span></button><button type="button" class="btn soft sm polish" data-act="polish" data-p="${p}">${ic('sparkles', 'sm')}${L('صحّح النص', 'Fix the text')}</button></div></div>
  <div style="display:grid;gap:10px"><h2>${L('3 أشياء أنا ممتنّ لها:', "3 things I'm grateful for:")}</h2><div class="grat">${[1, 2, 3].map(i => `<div class="g"><span class="num">${i}</span><input type="text" class="hand" id="${p}-g${i}" maxlength="120" value="${esc(e.grat?.[i - 1] || '')}" placeholder="${[L('عائلة محبّة…', 'A loving family…'), L('صحة جيدة…', 'Good health…'), L('أفراح صغيرة…', 'Little joys…')][i - 1]}" aria-label="${L('امتنان', 'Gratitude')} ${i}" style="border-radius:999px;min-height:44px;padding:9px 16px"></div>`).join('')}</div></div>
  <details class="refl-d" ${e.reflect?.a ? 'open' : ''}><summary class="refl" style="cursor:pointer;list-style:none">${emo('💡')}<span><b>${L('تأمّل اليوم', 'Daily reflection')}</b><span>${esc(q)}</span></span>${chev()}</summary><textarea class="hand" id="${p}-r" maxlength="1000" style="min-height:90px;margin-top:10px" aria-label="${esc(q)}" placeholder="${L('اختياري', 'Optional')}">${esc(e.reflect?.a || '')}</textarea></details>
  <div class="jacts"><button type="submit" class="btn">${ic('check', 'sm')}${L('حفظ التدوينة', 'Save entry')}</button><button type="button" class="btn jdraft" data-act="jsave" data-p="${p}" data-draft="1">${ic('bookmark', 'sm')}${L('حفظ كمسودة', 'Save draft')}</button><button type="button" class="btn jprevb" data-rte="preview" data-p="${p}">${ic('eye', 'sm')}${L('معاينة', 'Preview')}</button></div>
  <div class="jpv" id="${p}-pv" hidden></div>
  ${e.edited ? `<p class="small muted" style="text-align:center">${e.draft ? L('مسودة محفوظة', 'Draft saved') : L('محفوظة', 'Saved')} ${emo('🌸')}</p>` : ''}`;
}
const JMC = { 5: 'pink', 4: 'green', 3: 'lav', 2: 'peach', 1: 'blue' };
function jHistory() {
  const all = entries();
  if (!all.length) return `<h2 class="jsh">${emo('🌿')} ${L('مذكراتي السابقة', 'My past entries')}</h2><div class="card empty">${art('openbook')}<p>${L('صفحاتك السابقة ستظهر هنا. سطر واحد يكفي للبداية.', 'Your past pages will gather here. One line is enough to start.')}</p></div>`;
  const months = [...new Set(all.map(x => x.date.slice(0, 7)))].slice(0, 12);
  const q = ui.jq.trim().toLowerCase();
  const res = all.filter(x => (!ui.jmonth || x.date.startsWith(ui.jmonth)) && (!ui.jmood || x.mood === ui.jmood) &&
    (!q || [x.text, ...(x.grat || []), x.reflect?.a].join(' ').toLowerCase().includes(q)));
  return `<div class="jtools"><label class="search">${ic('search', 'sm')}<input type="search" id="jq" placeholder="${L('ابحث في مذكراتك…', 'Search your entries…')}" value="${esc(ui.jq)}" aria-label="${L('بحث', 'Search')}"></label>
    <label class="jmsel">${ic('calendar-days', 'sm')}<select id="jmsel" aria-label="${L('الشهر', 'Month')}"><option value="">${L('كل التواريخ', 'All dates')}</option>${months.map(m => `<option value="${m}" ${ui.jmonth === m ? 'selected' : ''}>${esc(H.parse(m + '-01').toLocaleDateString(I.loc(), { month: 'long', year: 'numeric' }))}</option>`).join('')}</select></label></div>
   <div class="jmf">${[0, ...I.MOODS.map(m => m.v)].map(v => `<button data-act="jmoodf" data-v="${v}" aria-pressed="${ui.jmood === v}" aria-label="${v ? esc(I.name(moodOf(v))) : L('كل الحالات', 'All moods')}">${v ? emo(moodOf(v).e) : L('كل الحالات', 'All moods')}</button>`).join('')}</div>
   <h2 class="jsh">${emo('🌿')} ${L('مذكراتي السابقة', 'My past entries')}</h2>
   <div class="elist">${res.length ? res.map(entryRow).join('') : `<p class="muted" style="text-align:center;padding:14px">${L('لا نتائج مطابقة.', 'No matching entries.')}</p>`}</div>`;
}
function entryRow(x) {
  const d = H.parse(x.date), m = moodOf(x.mood);
  const title = (x.text || '').split('\n')[0].slice(0, 60) || (m ? I.name(m) : L('تدوينة', 'Entry'));
  const ex = (x.text || '').split('\n').slice(1).join(' ').slice(0, 110) || (x.grat || []).filter(Boolean).join(L('، ', ', '));
  return `<button class="jent ${m ? 'c-' + JMC[m.v] : ''}" data-act="edetail" data-id="${esc(x.id || x.date)}"><span class="jface emo">${m?.e || '📝'}</span><span class="jtx"><b>${esc(title)}</b>${ex ? `<span class="jex">${esc(ex)}</span>` : ''}<span class="jmeta"><span class="jdt">${ic('calendar-days', 'sm')}${esc(d.toLocaleDateString(I.loc(), { day: 'numeric', month: 'long', year: 'numeric' }))}</span>${m ? `<span class="jpill">${esc(I.name(m))}</span>` : ''}${x.draft ? `<span class="jpill dr">${L('مسودة', 'Draft')}</span>` : ''}</span></span><span class="jchev">${chev()}</span></button>`;
}
function calGrid(ym, cell) {
  const [y, mo] = ym.split('-').map(Number), first = new Date(y, mo - 1, 1), n = new Date(y, mo, 0).getDate(), order = I.weekOrder();
  let h = order.map(i => `<span class="wd">${esc(I.wd(i, I.lang === 'ar' ? 'narrow' : 'short'))}</span>`).join('') + '<span class="x"></span>'.repeat(order.indexOf(first.getDay()));
  for (let d = 1; d <= n; d++) h += cell(new Date(y, mo - 1, d));
  return `<div class="cal">${h}</div>`;
}
const shiftMonth = (ym, n) => { const [y, m] = ym.split('-').map(Number); return H.key(new Date(y, m - 1 + n, 1)).slice(0, 7); };

/* ================= INSIGHTS ================= */
function vInsights() {
  const k0 = H.tk(), hs0 = habits(), streak0 = Math.max(0, ...hs0.map(h => H.curStreak(h, hard()))), activeC0 = chals().filter(c => H.chal(c).state === 'active').length, jd0 = entries().filter(e => !e.draft).length;
  const tiles = `<div class="stats3c"><div class="sc peach">${emo('🔥')}<div><b>${streak0}</b><span>${L('أيام السلسلة', 'Day streak')}</span></div></div><a class="sc mint" href="#challenges">${emo('🏆')}<div><b>${activeC0}</b><span>${L('تحديات نشطة', 'Active challenges')}</span></div></a><a class="sc lav" href="#journal">${emo('✍️')}<div><b>${jd0}</b><span>${L('أيام اليوميات', 'Journal days')}</span></div></a></div>`;
  const head = bar(L('تقدّمي', 'My progress'), '<span></span>', `<button class="ibtn" data-act="cal" aria-label="${L('التقويم', 'Calendar')}">${ic('calendar-days')}</button>`);
  if (isEmpty()) return head + tiles + `<div class="card empty">${art('openbook')}<p>${L('ستظهر رسومك البيانية بعد أن تسجّل أول عادة أو مهمة أو تدوينة.', 'Your charts appear once you log your first habit, task or entry.')}</p></div>`;
  const tabs = `<div class="pills itabs">${[['overview', L('عامة', 'Overview')], ['habits', L('العادات', 'Habits')], ['tasks', L('المهام', 'Tasks')], ['journal', L('اليوميات', 'Journal')], ['challenges', L('التحديات', 'Challenges')]].map(([v, l]) => `<button data-act="itab" data-v="${v}" aria-pressed="${ui.itab === v}">${l}</button>`).join('')}</div>`;
  const range = `<div class="pills rng">${[['week', L('هذا الأسبوع', 'This week')], ['month', L('هذا الشهر', 'This month')], ['year', L('هذه السنة', 'This year')]].map(([v, l]) => `<button data-act="range" data-v="${v}" aria-pressed="${ui.range === v}">${l}</button>`).join('')}</div>`;
  const f = { overview: insOverview, habits: insHabits, tasks: insTasks, journal: insJournal, challenges: insChallenges }[ui.itab] || insOverview;
  const gall = goals(), gw = gall.filter(g => g.status === 'done'), ga = gall.filter(g => g.status === 'active');
  const gins = gall.length && ui.itab === 'overview' ? `<a class="card gins" href="#goals"><div class="spread"><h2>${emo('🎯')} ${L('أهدافي', 'My goals')}</h2>${arrow()}</div>
   ${ga.map(g => `<div class="gir"><span class="emo">${esc(g.emoji)}</span><span><b>${esc(g.name)}</b><span class="gbar"><i style="width:${Math.round(gProg(g) * 100)}%"></i></span></span><em>${Math.round(gProg(g) * 100)}%</em></div>`).join('')}
   ${gw.length ? `<p class="small">${emo('🏆')} ${L(`حقّقت ${gw.length} ${gw.length > 2 && gw.length < 11 ? 'أهداف' : 'هدفاً'}: `, `Achieved ${gw.length}: `)}${gw.map(g => esc(g.emoji + ' ' + g.name)).join(L('، ', ', '))}</p>` : ''}</a>` : '';
  return head + tiles + tabs + gins + (['overview', 'journal'].includes(ui.itab) ? range : '') + f();
}
const tile = (e, n, l, cls = '') => `<div class="card tile ${cls}">${e}<div><b>${n}</b><span>${l}</span></div></div>`;
function vsLine(cur, prev) {
  if (cur == null || prev == null) return `<span class="small muted">${L('لا مقارنة بعد', 'No comparison yet')}</span>`;
  const d = Math.round((cur - prev) * 100);
  return `<span class="small ${d >= 0 ? 'up' : 'down'}">${d >= 0 ? '▲' : '▼'} ${Math.abs(d)}% ${L('عن الفترة السابقة', 'vs previous period')}</span>`;
}
function insOverview() {
  const hs = habits(), hd = hard(), ts = tasks(), days = H.rangeDays(ui.range), n = days.length, prevD = days.map(d => H.add(d, -n));
  const hab = H.overall(hs, days, hd), habP = H.overall(hs, prevD, hd);
  const tk = T.rangeStats(ts, days), tkP = T.rangeStats(ts, prevD);
  const parts = [hab, tk.rate].filter(x => x != null), score = parts.length ? parts.reduce((a, b) => a + b, 0) / parts.length : null;
  const week = H.rangeDays('week').map(d => { const r = H.dayScore(hs, d, hd), q = T.dayStats(ts, H.key(d)); return { h: r.s ? r.n / r.s : null, t: q.n ? q.d / q.n : null, l: I.wd(d.getDay(), 'narrow'), d }; });
  const b = (v, cls) => `<i class="${cls} ${v == null ? 'none' : ''}" style="height:${v == null ? 3 : Math.max(4, v * 100)}%"></i>`;
  const streak = Math.max(0, ...hs.map(h => H.curStreak(h, hd))), best = Math.max(0, ...hs.map(h => H.bestStreak(h, hd)));
  const won = chals().filter(c => H.chal(c).state === 'done').length, je = entries().filter(e => !e.draft).length;
  return `<div class="card" style="display:grid;gap:14px"><h2>${L('الإنتاجية العامة', 'Overall productivity')}</h2>
   <div class="pp"><div class="pi col">${ring(hab || 0, 'm hab', `<b>${pct(hab)}</b>`)}<b>${L('العادات', 'Habits')}</b>${vsLine(hab, habP)}</div><div class="pi col">${ring(tk.rate || 0, 'm tsk', `<b>${pct(tk.rate)}</b>`)}<b>${L('المهام', 'Tasks')}</b>${vsLine(tk.rate, tkP.rate)}</div></div>
   <div class="score"><b>${L('المعدل العام', 'Overall score')}: ${pct(score)}</b><span class="small muted">${L('متوسط بسيط بين نسبة العادات المنجزة ونسبة المهام المنجزة في هذه الفترة. كلٌّ منهما محسوب وحده: العادات من الأيام المجدولة، والمهام من المهام المستحقة.', 'A simple average of your habit rate and your task rate for this period. Each is counted on its own: habits over scheduled days, tasks over tasks that were due.')}</span></div></div>
  <div class="card"><div class="spread" style="margin-bottom:12px"><h2>${L('آخر 7 أيام', 'Last 7 days')}</h2><span class="legend"><span><i style="background:#5FB08A"></i>${L('العادات', 'Habits')}</span><span><i style="background:#F29A80"></i>${L('المهام', 'Tasks')}</span></span></div>
   <div class="bars two">${week.map(x => `<div title="${esc(I.long(x.d))}: ${pct(x.h)} / ${pct(x.t)}"><em>${b(x.h, 'h')}${b(x.t, 't')}</em><span>${esc(x.l)}</span></div>`).join('')}</div></div>
  <div class="tiles4">${tile(emo('🔥'), streak, L('السلسلة الحالية', 'Current streak'), 'peach')}${tile(emo('🌟'), best, L('أفضل سلسلة', 'Best streak'), 'champ')}${tile(emo('🏆'), won, L('تحديات مكتملة', 'Challenges won'), 'mint')}${tile(emo('✍️'), je, L('تدوينات', 'Journal entries'), 'lav')}</div>`;
}
function insHabits() {
  const hs = habits(), hd = hard();
  const w = H.overall(hs, H.rangeDays('week'), hd), m = H.overall(hs, H.rangeDays('month'), hd), all = H.overall(hs, H.rangeDays('year'), hd);
  const streak = Math.max(0, ...hs.map(h => H.curStreak(h, hd))), best = Math.max(0, ...hs.map(h => H.bestStreak(h, hd)));
  const rates = hs.map(h => ({ h, r: H.rate(h, 30, hd) })).filter(o => o.r != null).sort((a, b) => b.r - a.r);
  const row = o => `<div class="r" style="--c:${esc(o.h.color)}"><span class="hic emo">${hEmoji(o.h)}</span><b style="font-weight:600">${esc(o.h.name)}</b><b>${pct(o.r)}</b><span class="prog"><i style="width:${o.r * 100}%;background:${esc(o.h.color)}"></i></span></div>`;
  const bars = H.rangeDays('week').map(d => { const r = H.dayScore(hs, d, hd); return { v: r.s ? r.n / r.s : null, l: I.wd(d.getDay()), t: I.long(d) }; });
  return `<div class="card"><div class="rings3">${[[w, L('هذا الأسبوع', 'This week')], [m, L('هذا الشهر', 'This month')], [all, L('السنة', 'This year')]].map(([v, l]) => `<div>${ring(v || 0, 's hab2', `<b>${pct(v)}</b>`)}<span>${l}</span></div>`).join('')}</div></div>
  <div class="tiles">${tile(emo('🔥'), streak, L('السلسلة الحالية', 'Current streak'), 'peach')}${tile(emo('🌟'), best, L('أفضل سلسلة', 'Best streak'), 'champ')}</div>
  <div class="card"><h2 style="margin-bottom:12px">${L('التقدّم الأسبوعي', 'Weekly progress')}</h2><div class="bars">${bars.map(b => `<div title="${esc(b.t)}: ${pct(b.v)}"><em><i class="${b.v == null ? 'none' : b.v < .5 ? 'lo' : ''}" style="height:${b.v == null ? 3 : Math.max(4, b.v * 100)}%"></i></em><span>${esc(b.l)}</span></div>`).join('')}</div></div>
  <div class="card"><h2 style="margin-bottom:12px">${L('الأكثر انتظاماً', 'Most consistent')} <span class="small muted">${L('(30 يوماً)', '(30 days)')}</span></h2><div class="hrank">${rates.slice(0, 3).map(row).join('') || `<p class="muted small">${L('لا بيانات بعد.', 'No data yet.')}</p>`}</div>
   ${rates.length > 3 ? `<h2 style="margin:18px 0 12px">${L('الأقل انتظاماً', 'Least consistent')}</h2><div class="hrank">${rates.slice(3).slice(-3).reverse().map(row).join('')}</div>` : ''}</div>
  <div class="card"><h2 style="margin-bottom:12px">${L('خريطة العادات: آخر 18 أسبوعاً', 'Your habit map: last 18 weeks')}</h2>${heat(d => { const r = H.dayScore(hs, d, hd); return r.n ? (r.n / r.s < .34 ? 'l1' : r.n / r.s < .67 ? 'l2' : r.n < r.s ? 'l3' : 'l4') : ''; })}
   <div class="legend"><span><i style="background:#2C7A55"></i>${L('ممتاز', 'Great')}</span><span><i style="background:#AFD3A3"></i>${L('جيد', 'Good')}</span><span><i style="background:#EADFDB"></i>${L('فائت', 'Missed')}</span></div></div>`;
}
function insTasks() {
  const ts = tasks(), k = H.tk(), { od, td, nd, comp } = todoLists();
  if (!ts.length) return `<div class="card empty">${art('books')}<p>${L('أضف مهامك لترى إحصاءاتها هنا.', 'Add tasks to see their stats here.')}</p><a class="btn" href="#todo">${L('اذهب إلى المهام', 'Go to To-Do')}</a></div>`;
  const pending = od.length + td.filter(t => !t.done[k]).length + nd.filter(t => !t.done[T.ND]).length + ts.filter(t => t.repeat === 'once' && t.date > k && !t.done[t.date]).length;
  const w = T.rangeStats(ts, H.rangeDays('week')), m = T.rangeStats(ts, H.rangeDays('month'));
  const d14 = [...Array(14)].map((_, i) => H.add(H.today(), i - 13)), cnt = d14.map(d => comp.filter(o => o.k === H.key(d)).length), mx = Math.max(1, ...cnt);
  const cats = CAT(), since = H.key(H.add(H.today(), -29)), byCat = T.CATS.map(c => ({ c, n: comp.filter(o => o.t.cat === c && (o.k === T.ND || o.k >= since)).length })).filter(o => o.n).sort((a, b) => b.n - a.n), cm = Math.max(1, ...byCat.map(o => o.n));
  return `<div class="tiles4">${tile(ic('list'), ts.length, L('كل المهام', 'Total tasks'), 'aqua')}${tile(ic('check'), comp.length, L('منجزة', 'Completed'), 'mint')}${tile(ic('clock'), pending, L('قيد الانتظار', 'Pending'), 'champ')}${tile(ic('circle-alert'), od.length, L('متأخرة', 'Overdue'), 'peach')}</div>
  <div class="card"><div class="pp"><div class="pi col">${ring(w.rate || 0, 'm tsk', `<b>${pct(w.rate)}</b>`)}<b>${L('إنجاز الأسبوع', 'Weekly completion')}</b><span class="small muted">${w.d} / ${w.n}</span></div><div class="pi col">${ring(m.rate || 0, 'm aq', `<b>${pct(m.rate)}</b>`)}<b>${L('إنجاز الشهر', 'Monthly completion')}</b><span class="small muted">${m.d} / ${m.n}</span></div></div></div>
  <div class="card"><h2 style="margin-bottom:12px">${L('المهام المنجزة: آخر 14 يوماً', 'Tasks done: last 14 days')}</h2><div class="bars cnt">${d14.map((d, i) => `<div title="${esc(I.long(d))}: ${cnt[i]}"><em><i class="t ${cnt[i] ? '' : 'none'}" style="height:${cnt[i] ? Math.max(8, cnt[i] / mx * 100) : 3}%"></i></em><span>${i % 2 ? '' : d.getDate()}</span></div>`).join('')}</div></div>
  ${byCat.length ? `<div class="card"><h2 style="margin-bottom:12px">${L('حسب الفئة (30 يوماً)', 'By category (30 days)')}</h2><div class="hrank">${byCat.map(o => `<div class="r" style="--c:${cats[o.c].c}"><span class="hic" style="background:${cats[o.c].bg};color:${cats[o.c].c}">${ic(cats[o.c].ic)}</span><b style="font-weight:600">${esc(cats[o.c].n)}</b><b>${o.n}</b><span class="prog"><i style="width:${o.n / cm * 100}%;background:${cats[o.c].c}"></i></span></div>`).join('')}</div></div>` : ''}`;
}
function insJournal() {
  const all = entries().filter(e => !e.draft), days = H.rangeDays(ui.range), d0 = H.key(days[0]);
  const inR = all.filter(e => e.date >= d0), ms = inR.filter(e => e.mood);
  const weeks = [...Array(8)].map((_, i) => { const end = H.add(H.today(), -7 * (7 - i)), start = H.add(end, -6); return { n: all.filter(e => e.date >= H.key(start) && e.date <= H.key(end)).length, l: I.short(start) }; }), wm = 7;
  const avg = weeks.reduce((s, w) => s + w.n, 0) / 8;
  const dist = I.MOODS.map(m => ({ m, n: ms.filter(e => e.mood === m.v).length })), dm = Math.max(1, ...dist.map(o => o.n));
  return `<div class="tiles4">${tile(emo('📔'), all.length, L('كل التدوينات', 'Total entries'), 'lav')}${tile(emo('🗓️'), inR.length, L('في هذه الفترة', 'In this period'), 'blush')}${tile(emo('✍️'), avg.toFixed(1), L('تدوينات أسبوعياً', 'Entries per week'), 'champ')}${tile(emo(moodOf(Math.round(ms.reduce((s, e) => s + e.mood, 0) / (ms.length || 1)))?.e || '🙂'), ms.length ? (ms.reduce((s, e) => s + e.mood, 0) / ms.length).toFixed(1) : '–', L('متوسط المزاج من 5', 'Average mood of 5'), 'aqua')}</div>
  <div class="card"><div class="spread"><h2>${L('تطوّر المزاج', 'Mood trend')}</h2><span class="small muted">${L(`${ms.length} تدوينة`, `${ms.length} entries`)}</span></div>${ms.length ? `<svg class="mood-svg" id="moodsvg" role="img" aria-label="${L('رسم المزاج', 'Mood chart')}"></svg>` : `<p class="muted small" style="padding:20px 0;text-align:center">${L('سجّل مزاجك في اليوميات ليظهر هنا.', 'Log your mood in the journal to see it here.')}</p>`}</div>
  <div class="card"><h2 style="margin-bottom:12px">${L('توزيع المزاج', 'Mood mix')}</h2><div class="hrank">${dist.map(o => `<div class="r" style="--c:${o.m.c || '#C9A6E0'}"><span class="hic emo" style="background:#fff">${o.m.e}</span><b style="font-weight:600">${esc(I.name(o.m))}</b><b>${o.n}</b><span class="prog"><i style="width:${o.n / dm * 100}%;background:${o.m.c || '#C9A6E0'}"></i></span></div>`).join('')}</div></div>
  <div class="card"><h2 style="margin-bottom:12px">${L('وتيرة الكتابة: آخر 8 أسابيع', 'Writing frequency: last 8 weeks')}</h2><div class="bars cnt">${weeks.map(w => `<div title="${esc(w.l)}: ${w.n}"><em><i class="j ${w.n ? '' : 'none'}" style="height:${w.n ? Math.max(8, w.n / wm * 100) : 3}%"></i></em><span>${w.n}</span></div>`).join('')}</div></div>`;
}
function insChallenges() {
  const cs = chals().map(c => ({ c, x: H.chal(c) }));
  const won = cs.filter(o => o.x.state === 'done').length, act = cs.filter(o => o.x.group === 'active').length, days = cs.reduce((s, o) => s + o.x.count, 0);
  return `<div class="tiles"><div class="card tile">${emo('🏆')}<div><b>${won}</b><span>${L('تحديات مكتملة', 'Completed')}</span></div></div><div class="card tile">${emo('🔥')}<div><b>${act}</b><span>${L('تحديات نشطة', 'Active')}</span></div></div></div>
   <div class="card tile">${emo('✅')}<div><b>${days}</b><span>${L('يوماً منجزاً في كل التحديات', 'days done across all challenges')}</span></div></div>
   ${cs.length ? cs.sort((a, b) => b.x.pct - a.x.pct).map(miniChal).join('') : `<div class="card empty">${art('trophy')}<button class="btn" data-act="cadd">${L('ابدأ تحدياً', 'Start a challenge')}</button></div>`}`;
}
function heat(level) {
  const t = H.today(), start = H.add(t, -(17 * 7 + t.getDay()));
  let cells = '';
  for (let d = new Date(start); d <= t; d = H.add(d, 1)) cells += `<i class="${level(d)}" title="${esc(I.long(d))}"></i>`;
  return `<div class="heat"><div class="g">${cells}</div></div>`;
}
let moodRO = null;
function drawMood() {
  const svg = $('#moodsvg'); if (!svg) return;
  const days = H.rangeDays(ui.range), d0 = days[0], span = Math.max(1, days.length - 1);
  const pts = entries().filter(e => e.mood && e.date >= H.key(d0)).map(e => ({ x: H.diff(H.key(d0), e.date) / span, v: e.mood, e: moodOf(e.mood).e })).sort((a, b) => a.x - b.x);
  const w = svg.clientWidth || 300, h = 170, rtl = I.lang === 'ar';
  const X = x => { const px = 22 + x * (w - 44); return rtl ? w - px : px; };
  const Y = v => 30 + (5 - v) / 4 * (h - 56);
  const sorted = [...pts].sort((a, b) => X(a.x) - X(b.x));
  const line = sorted.map((p, i) => `${i ? 'L' : 'M'}${X(p.x).toFixed(1)} ${Y(p.v).toFixed(1)}`).join(' ');
  const area = sorted.length > 1 ? `<path d="${line} L${X(sorted[sorted.length - 1].x)} ${h - 8} L${X(sorted[0].x)} ${h - 8} Z" fill="url(#mg)"/>` : '';
  const pick = pts.length > 7 ? pts.filter((_, i) => i % Math.ceil(pts.length / 7) === 0) : pts;
  svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
  svg.innerHTML = `<defs><linearGradient id="mg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E9C75A" stop-opacity=".45"/><stop offset="1" stop-color="#A9D3A4" stop-opacity=".08"/></linearGradient></defs>${area}${sorted.length > 1 ? `<path d="${line}" fill="none" stroke="#5FAF7B" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>` : ''}${pts.map(p => `<circle cx="${X(p.x)}" cy="${Y(p.v)}" r="4" fill="#2E8B65" stroke="#fff" stroke-width="2"/>`).join('')}${pick.map(p => `<text x="${X(p.x)}" y="${Y(p.v) - 10}" font-size="20" text-anchor="middle">${p.e}</text>`).join('')}`;
}

/* ================= SETTINGS ================= */
function vSettings() {
  const p = prefs();
  return bar(L('الإعدادات', 'Settings'), `<a class="ibtn flip" href="#today" aria-label="${L('رجوع', 'Back')}">${ic('chevron-left')}</a>`) + `
  <div class="card" style="display:grid;gap:14px"><div class="row">${art('logo', '', 'width:64px;height:64px')}<div><h2>${p.name ? esc(p.name) : L('مرحباً', 'Hello')} ${emo('💕')}</h2><p class="small muted">${St.mode === 'db' ? L('بياناتك محفوظة في حسابك وخاصة بك وحدك', 'Your data is saved privately in your account') : (window.claude ? L('بياناتك محفوظة في هذا المتصفح فقط', 'Your data is saved in this browser only') : L('بياناتك محفوظة على هذا الجهاز فقط', 'Your data is saved on this device only'))}</p></div></div>
   <label class="field"><span>${L('اسمك', 'Your name')}</span><input type="text" id="p-name" maxlength="40" value="${esc(p.name || '')}" placeholder="${L('كيف نناديك؟', 'What should we call you?')}"></label>
   <div class="field"><span>${L('اللغة', 'Language')}</span><div class="pills">${[['ar', 'العربية'], ['en', 'English']].map(([v, l]) => `<button data-act="lang" data-v="${v}" aria-pressed="${I.lang === v}">${l}</button>`).join('')}</div></div>
   <div class="field"><span>${L('خط اليوميات', 'Journal font')}</span><div class="pills hands">${[['ruqaa', 'خط الرقعة', 'Ruqaa'], ['marhey', 'خط عفوي', 'Casual'], ['none', 'خط عادي', 'Plain']].map(([v, ar, en]) => `<button data-act="hand" data-v="${v}" data-hand-demo="${v}" aria-pressed="${(p.hand || 'marhey') === v}">${L(ar, en)}</button>`).join('')}</div></div>
   <label class="field"><span>${L('لهجة التسجيل الصوتي', 'Voice journal dialect')}</span><select id="p-dialect">${Voice.DIALECTS.map(o => `<option value="${o.v}" ${(p.dialect || 'ma') === o.v ? 'selected' : ''}>${esc(L(o.ar, o.en))}</option>`).join('')}</select></label></div>
  <div class="card" style="display:grid;gap:10px"><h2>${emo('🏡')} ${L('الصفحة الرئيسية', 'Home screen')}</h2><p class="small muted">${L('اختر البطاقات التي تظهر في الرئيسية.', 'Choose which cards appear on Home.')}</p>
   ${[['focus', L('أولوية اليوم', "Today's priority")], ['habits', L('العادات', 'Habits')], ['plan', L('البرامج', 'Plans')], ['chal', L('التحديات', 'Challenges')], ['tasks', L('المهام', 'Tasks')], ['journal', L('سطر اليوميات', 'Journal line')], ['note', L('ملاحظة لك', 'A note for you')], ['goals', L('أهدافي', 'My goals')]].map(([v, l]) => { const on = !(p.hideHome || []).includes(v); return `<div class="toggle"><b>${l}</b><button class="switch" role="switch" aria-checked="${on}" data-act="hometog" data-v="${v}" aria-label="${esc(l)}"></button></div>`; }).join('')}</div>
  <div class="card" style="display:grid;gap:12px"><h2>${emo('🔒')} ${L('الخصوصية', 'Privacy')}</h2>
   <div class="toggle"><div><b>${L('قفل اليوميات برمز سرّي', 'Lock journal with a PIN')}</b><p class="small muted">${L('يُطلب عند فتح اليوميات. هو قفل للشاشة وليس تشفيراً.', 'Asked when you open the journal. A screen lock, not encryption.')}</p></div><button class="switch" role="switch" aria-checked="${!!p.pinHash}" data-act="${p.pinHash ? 'pinremove' : 'pinset'}" aria-label="PIN"></button></div>
   ${p.pinHash ? `<button class="btn soft sm" data-act="pinset">${L('تغيير الرمز', 'Change PIN')}</button>` : ''}
   <p class="small muted">${L('بصمة الإصبع غير متاحة في صفحة ويب؛ تحتاج تطبيقاً مثبّتاً.', 'Fingerprint unlock needs an installed app; it is not available in a web page.')}</p></div>
  <div class="card" style="display:grid;gap:8px"><h2>${emo('🔔')} ${L('التذكيرات', 'Reminders')}</h2><p class="small muted">${L('حدّد وقت تذكير لأي عادة من شاشة تعديلها. يظهر التذكير أعلى الصفحة الرئيسية عند فتح التطبيق بعد ذلك الوقت. إشعارات الهاتف تحتاج تطبيقاً مثبّتاً.', 'Set a reminder time on any habit. It appears on Home when you open the app after that time. Phone notifications need an installed app.')}</p></div>
  <div class="card" style="display:grid;gap:10px"><h2>${emo('💾')} ${L('البيانات والنسخ الاحتياطي', 'Data & backup')}</h2>
   <div class="two"><button class="btn soft sm" data-act="export">${ic('download', 'sm')}${L('تنزيل نسخة', 'Download')}</button><button class="btn soft sm" data-act="copyjson">${ic('copy', 'sm')}${L('نسخ البيانات', 'Copy data')}</button></div>
   <div class="two"><button class="btn soft sm" data-act="import">${ic('upload', 'sm')}${L('استيراد', 'Import')}</button><button class="btn soft sm" data-act="demo">${ic('sparkles', 'sm')}${L('بيانات تجريبية', 'Sample data')}</button></div>
   <button class="btn danger sm" data-act="wipe">${ic('trash2', 'sm')}${L('حذف كل بياناتي نهائياً', 'Delete all my data')}</button></div>
  <div class="card" style="display:grid;gap:6px;justify-items:center;text-align:center">${art('logo', '', 'width:72px')}<b class="brand" style="font-size:28px">HabitBloom</b><p class="script" dir="ltr" style="font-family:Caveat,cursive;font-size:24px">Small steps. Big changes. ${emo('✨')}</p><p class="grow" dir="ltr">Grow Better Every Day ${emo('🤍')}</p><button class="btn line sm" data-act="replay">${L('عرض الجولة التعريفية', 'Replay the intro')}</button></div>`;
}
const VIEWS = { goals: vGoals, programs: vPrograms, library: vLibrary, today: vToday, habits: vHabits, todo: vTodo, challenges: vChallenges, journal: vJournal, insights: vInsights, settings: vSettings };
const AFTER = {
  insights: () => { drawMood(); if (!moodRO && window.ResizeObserver) { moodRO = new ResizeObserver(() => drawMood()); moodRO.observe($('#view')); } },
  journal: () => jCount('jt')
};

/* ================= SCREENS ================= */
const sbar = (title, right = '<span></span>') => `<div class="bar">${backBtn()}<h2>${title}</h2>${right}</div>`;
function openScreen(type, arg, extra) { ui.screen = { type, arg, extra }; drawScreen(true); }
function drawScreen(first) {
  const s = ui.screen, root = $('#screen-root');
  if (!s) { root.innerHTML = ''; return; }
  const out = SCREENS[s.type].draw(s.arg, s.extra);
  if (out == null) { closeScreen(); return; }
  const prev = root.querySelector('.screen'), top = prev ? prev.scrollTop : 0;
  const ae = document.activeElement, aid = ae && root.contains(ae) ? ae.id : null;
  root.innerHTML = `<div class="screen" role="dialog" aria-modal="true" ${first ? '' : 'style="animation:none"'}><div class="in">${out}</div></div>`;
  const sc = root.querySelector('.screen');
  if (!first) { sc.scrollTop = top; if (aid) document.getElementById(aid)?.focus(); }
  else root.querySelector('[data-act=close]')?.focus();
  SCREENS[s.type].after?.();
}
function closeScreen() { ui.gpre = null; ui.screen = null; $('#screen-root').innerHTML = ''; }

function sHForm(id) {
  const h = id ? getH(id) : null;
  const v = h || { name: '', icon: 'book-open', color: COLORS[allHabits().length % COLORS.length], days: [0, 1, 2, 3, 4, 5, 6], target: 1, unit: '', reminder: '', min: '', priority: false, why: '' };
  const every = v.days.length === 7, custom = !COLORS.includes(v.color);
  return sbar(h ? L('تعديل العادة', 'Edit habit') : L('إضافة عادة', 'Add habit'), `<span class="ibtn">${emo('⭐', 'font-size:24px')}</span>`) + `<form class="form" id="hform" data-id="${h ? esc(h.id) : ''}">
  ${art('mug', 'art', 'width:min(280px,80%)')}
  <label class="namebox"><span class="pen">${ic('pencil', 'sm')}</span><input type="text" id="h-name" maxlength="60" value="${esc(v.name)}" placeholder="${L('اسم العادة…', 'Habit name…')}" required aria-label="${L('اسم العادة', 'Habit name')}"></label>
  ${h ? '' : `<div class="chips">${I.HABITS.map((p, i) => `<button type="button" class="chip" data-act="hpreset" data-i="${i}">${emo(hIn(p.icon))} ${esc(I.name(p))}</button>`).join('')}</div>`}
  <div class="field"><span>${L('اختر الأيقونة واللون', 'Choose icon & color')}</span>
   <div class="opts icopt">${ICON_SET.map(n => `<label><input type="radio" name="hicon" value="${n}" ${n === v.icon ? 'checked' : ''} aria-label="${n}"><span class="emo">${hIn(n)}</span></label>`).join('')}</div>
   <div class="opts colopt">${COLORS.map((c, i) => `<label><input type="radio" name="hcol" value="${c}" ${c === v.color ? 'checked' : ''} aria-label="${L('لون', 'Colour')} ${i + 1}"><span style="--c:${c}"></span></label>`).join('')}<label><input type="radio" name="hcol" value="custom" ${custom ? 'checked' : ''} aria-label="${L('لون مخصص', 'Custom colour')}"><span class="plus" style="${custom ? `background:${esc(v.color)}` : ''}">${ic('plus', 'sm')}<input type="color" id="h-colc" value="${custom ? esc(v.color) : '#7FB3D5'}" aria-label="${L('اختر لوناً', 'Pick a colour')}"></span></label></div></div>
  <div class="field"><span>${L('التكرار', 'Repeat on')}</span><div class="pills" style="max-width:300px"><label><input type="radio" name="hfreq" value="all" ${every ? 'checked' : ''}><span>${L('يومياً', 'Daily')}</span></label><label><input type="radio" name="hfreq" value="custom" ${every ? '' : 'checked'}><span>${L('مخصّص', 'Custom')}</span></label></div>
   <div class="days7 ${every ? 'off' : ''}" id="h-days">${I.weekOrder().map(i => `<label><span>${esc(I.wd(i))}</span><input type="checkbox" name="hday" value="${i}" id="hday${i}" ${v.days.includes(i) ? 'checked' : ''}><span class="c">${ic('check')}</span></label>`).join('')}</div>
   <p class="small muted">${L('الأيام غير المحددة أيام راحة، ولا تكسر سلسلتك أبداً.', 'Unselected days are rest days and never break your streak.')}</p></div>
  <div class="field"><span>${L('إعدادات اختيارية', 'Optional settings')}</span>
   <details class="opt" ${v.reminder ? 'open' : ''}><summary class="optrow">${emo('🔔')}<span>${L('إضافة تذكير', 'Add reminder')}</span><span class="chev flip">${ic('chevron-right')}</span></summary><div class="body"><input type="time" id="h-rem" value="${esc(v.reminder)}" aria-label="${L('وقت التذكير', 'Reminder time')}"><span class="small muted">${L('يظهر داخل التطبيق عند فتحه بعد هذا الوقت.', 'Shows in the app when you open it after this time.')}</span></div></details>
   <details class="opt" ${v.target > 1 ? 'open' : ''}><summary class="optrow">${emo('🎯')}<span>${L('تحديد هدف (اختياري)', 'Set goal (optional)')}</span><span class="chev flip">${ic('chevron-right')}</span></summary><div class="body two"><input type="number" id="h-target" min="1" max="99" inputmode="numeric" value="${v.target > 1 ? v.target : ''}" placeholder="${L('العدد', 'Count')}" aria-label="${L('العدد اليومي', 'Daily count')}"><input type="text" id="h-unit" maxlength="20" value="${esc(v.unit)}" placeholder="${L('أكواب، صفحات…', 'glasses, pages…')}" aria-label="${L('الوحدة', 'Unit')}"></div></details>
   <details class="opt" ${v.priority ? 'open' : ''}><summary class="optrow">${emo('🌿')}<span>${L('أولوية في اليوم الصعب', 'Priority on hard days')}</span><span class="chev flip">${ic('chevron-right')}</span></summary><div class="body"><label class="toggle"><span class="small">${L('في وضع «الحد الأدنى» تبقى هذه العادة فقط.', 'In minimum mode, only these habits remain.')}</span><span class="swl"><input type="checkbox" id="h-pri" ${v.priority ? 'checked' : ''}><span class="switch"></span></span></label><input type="text" id="h-min" maxlength="50" value="${esc(v.min)}" placeholder="${L('نسختها الدنيا: صفحتان فقط', 'Minimum version: just 2 pages')}" aria-label="${L('النسخة الدنيا', 'Minimum version')}"></div></details>
   <details class="opt" ${v.why ? 'open' : ''}><summary class="optrow">${emo('✨')}<span>${L('دافعك', 'Your motto')}</span><span class="chev flip">${ic('chevron-right')}</span></summary><div class="body"><textarea id="h-why" class="whybox" maxlength="400" rows="4" placeholder="${L('مثلاً: أريد نسخة أذكى وأهدأ منّي، تقرأ كل يوم وتتعلّم شيئاً جديداً…', 'e.g. I want a smarter, calmer me who reads and learns something new every day…')}" aria-label="${L('دافعك', 'Your motto')}">${esc(v.why || '')}</textarea></div></details></div>
  ${h ? `<div class="two"><button type="button" class="btn soft" data-act="hhide" data-id="${esc(h.id)}">${ic(h.hidden ? 'eye' : 'eye-off', 'sm')}${h.hidden ? L('إظهار', 'Show') : L('إخفاء مؤقتاً', 'Hide for now')}</button><button type="button" class="btn danger" data-act="hdel" data-id="${esc(h.id)}">${ic('trash2', 'sm')}${L('حذف', 'Delete')}</button></div>` : ''}
  ${goalField(h?.goal)}
  <div class="sticky"><button class="btn" type="submit">${h ? L('حفظ التغييرات', 'Save changes') : L('حفظ العادة', 'Save habit')} ${emo('✨')}</button></div></form>`;
}
function sHDetail(id) {
  const h = getH(id); if (!h) return null;
  const hd = hard(), cs = H.curStreak(h, hd), bs = H.bestStreak(h, hd), r = H.rate(h, 30, hd), t = H.today();
  const l7 = [...Array(7)].map((_, i) => { const d = H.add(t, i - 6); return `<span>${dotBtn(h, d, hd)}${esc(I.wd(d.getDay()))}</span>`; }).join('');
  return sbar(L('تفاصيل العادة', 'Habit details'), `<button class="ibtn" data-act="hshare" data-id="${esc(h.id)}" aria-label="${L('نسخ للمشاركة', 'Copy to share')}">${ic('copy')}</button>`) +
  `<div class="dhead" style="--c:${esc(h.color)}">${art('openbook')}<h1>${emo(hEmoji(h))} ${esc(h.name)}</h1><p>${h.why ? esc(h.why) + ' ' + emo('✨') : esc(freqText(h))}</p>${h.hidden ? `<span class="badge l">${L('مخفية', 'Hidden')}</span>` : ''}</div>
  <div class="stat3"><div class="stat"><div class="n">${emo('🔥')}${cs}</div><span>${L('السلسلة الحالية', 'Current streak')}</span></div><div class="stat"><div class="n">${emo('🏆')}${bs}</div><span>${L('أفضل سلسلة', 'Best streak')}</span></div><div class="stat"><div class="n">${ring(r || 0, 'xs')}${pct(r)}</div><span>${L('آخر 30 يوماً', 'Last 30 days')}</span></div></div>
  <div class="card" style="display:grid;gap:10px"><h2>${L('آخر 7 أيام', 'Last 7 days')}</h2><div class="l7">${l7}</div><p class="small muted">${L('اضغط يوماً لتصحيحه: منجز، ثم راحة، ثم لم يُنجز.', 'Tap a day to correct it: done, then rest, then missed.')}</p></div>
  <div class="card" style="display:grid;gap:10px"><h2>${L('آخر 18 أسبوعاً', 'Last 18 weeks')}</h2>${heat(d => { const s = H.status(h, d, hd); return s === 'done' ? 'l4' : s === 'rest' ? 'l1' : ''; })}
   <button class="pillink" data-act="cal" data-id="${esc(h.id)}">${L('عرض الإحصاءات', 'View stats')} ${arrow()}</button></div>
  ${h.min || h.reminder || h.priority || H.target(h) > 1 ? `<div class="card" style="display:grid;gap:8px">${H.target(h) > 1 ? `<div>${emo('🎯')} ${H.target(h)} ${esc(h.unit)} ${L('يومياً', 'a day')}</div>` : ''}${h.reminder ? `<div>${emo('🔔')} ${L('تذكير', 'Reminder')} ${esc(h.reminder)}</div>` : ''}${h.priority ? `<div>${emo('🌿')} ${L('أولوية في اليوم الصعب', 'Priority on hard days')}${h.min ? ': ' + esc(h.min) : ''}</div>` : ''}</div>` : ''}
  <div class="two"><button class="btn soft" data-act="hedit" data-id="${esc(h.id)}">${ic('pencil', 'sm')}${L('تعديل', 'Edit')}</button><button class="btn danger" data-act="hdel" data-id="${esc(h.id)}">${ic('trash2', 'sm')}${L('حذف', 'Delete')}</button></div>`;
}
function sCal(id, extra) {
  const mode = extra?.mode || (id ? 'habit' : 'all'), ym = extra?.ym || H.tk().slice(0, 7), k = H.tk(), hd = hard();
  const [y, mo] = ym.split('-').map(Number), h = id ? getH(id) : null, hs = habits();
  if (id && !h) return null;
  let good = 0, tot = 0;
  const grid = calGrid(ym, d => {
    const dk = H.key(d), fut = dk > k;
    let cls = '', inner = d.getDate(), act = '', lab = '';
    if (mode === 'mood') { const e = S.journal[dk], m = e && moodOf(e.mood); if (m) { cls = 'm'; inner = emo(m.e); lab = I.name(m); } act = e ? `data-act="edetail" data-id="${dk}"` : `data-act="jwrite" data-date="${dk}"`; }
    else if (h) { const s = fut ? '' : H.status(h, d, hd); cls = s === 'done' ? 'great' : s === 'rest' ? 'rest' : ''; lab = stLabel(s); act = `data-act="dot" data-id="${esc(h.id)}" data-k="${dk}"`; if (s === 'done') good++; if (s === 'done' || s === 'miss') tot++; }
    else { const r = fut ? { s: 0, n: 0 } : H.dayScore(hs, d, hd), x = r.s ? r.n / r.s : 0; cls = !r.n ? '' : x === 1 ? 'great' : x >= .5 ? 'good' : 'part'; lab = r.s ? `${r.n}/${r.s}` : ''; act = `data-act="daysum" data-k="${dk}"`; if (r.s && dk < k) { tot++; if (x >= .5) good++; } }
    return `<button class="${cls} ${dk === k ? 'today' : ''}" style="${mode === 'mood' && cls ? `--m:${moodOf(S.journal[dk].mood).c}` : ''}" ${act} ${fut || (h && dk < h.created && !H.isDone(h, dk)) ? 'disabled' : ''} aria-label="${esc(I.long(d))}${lab ? ': ' + esc(lab) : ''}">${inner}</button>`;
  });
  const rate = tot ? good / tot : null;
  const cheer = mode === 'mood' ? L('كل صفحة خطوة نحو نفسك', 'Every page is a step toward yourself') : rate == null ? L('كل يوم بداية جديدة', 'Every day is a fresh start') : rate >= .7 ? L('أداؤك رائع!', "You're doing great!") : rate >= .4 ? L('تتقدّم بثبات', "You're making steady progress") : L('خطوة صغيرة اليوم تكفي', 'A small step today is enough');
  const nav = d => `<button class="ibtn flip" data-act="calnav" data-d="${d}" aria-label="${d < 0 ? L('الشهر السابق', 'Previous month') : L('الشهر التالي', 'Next month')}">${ic(d < 0 ? 'chevron-left' : 'chevron-right')}</button>`;
  const modes = id ? '' : `<div class="pills">${[['all', L('العادات', 'Habits')], ['mood', L('المزاج', 'Mood')]].map(([v, l]) => `<button data-act="calmode" data-v="${v}" aria-pressed="${mode === v}">${l}</button>`).join('')}</div>`;
  return sbar(h ? esc(h.name) : L('التقويم', 'Calendar'), `<span class="ibtn">${ic('calendar-days')}</span>`) + modes +
  `<div class="card" style="display:grid;gap:12px"><div class="spread">${nav(-1)}<h2>${esc(I.month(new Date(y, mo - 1, 1)))}</h2>${nav(1)}</div>${grid}
   ${mode === 'mood' ? '' : `<div class="legend"><span><i style="background:#1E6E50"></i>${h ? L('منجز', 'Done') : L('ممتاز', 'Great')}</span>${h ? `<span><i style="border:1.5px dashed #CDBDB8"></i>${L('راحة', 'Rest')}</span>` : `<span><i style="background:#A9D3A4"></i>${L('جيد', 'Good')}</span>`}<span><i style="background:#F2E8E4"></i>${L('فائت', 'Missed')}</span></div>`}
   ${h ? `<p class="small muted" style="text-align:center">${L('اضغط أي يوم لتصحيحه. تُعاد حساب السلاسل والإحصاءات فوراً.', 'Tap any day to correct it. Streaks and stats update instantly.')}</p>` : ''}</div>
  ${h ? `<div class="stat3"><div class="stat"><div class="n">${emo('🔥')}${H.curStreak(h, hd)}</div><span>${L('السلسلة الحالية', 'Current streak')}</span></div><div class="stat"><div class="n">${emo('🏆')}${H.bestStreak(h, hd)}</div><span>${L('أفضل سلسلة', 'Best streak')}</span></div><div class="stat"><div class="n">${H.totalDone(h)}</div><span>${L('مرات الإنجاز', 'Times done')}</span></div></div>` : ''}
  <div class="calcard">${art('flower-l', '')}<p>${esc(cheer)} ${emo('💕')}</p></div>`;
}
function sHidden() {
  const hs = allHabits().filter(h => h.hidden);
  return sbar(L('العادات المخفية', 'Hidden habits')) + `<p class="muted">${L('العادات المخفية لا تظهر في الرئيسية ولا تُحسب في الإحصاءات، ويبقى سجلّها محفوظاً.', 'Hidden habits leave Home and your stats; their history is kept.')}</p>` +
    (hs.length ? hs.map(h => `<div class="card spread" style="--c:${esc(h.color)}"><div class="row"><span class="hic emo">${hEmoji(h)}</span><b>${esc(h.name)}</b></div><button class="btn soft sm" data-act="hhide" data-id="${esc(h.id)}">${ic('eye', 'sm')}${L('إظهار', 'Show')}</button></div>`).join('') : `<p class="muted">${L('لا عادات مخفية.', 'No hidden habits.')}</p>`);
}
function sCForm(id) {
  const c = id ? getC(id) : null;
  const v = c || { name: '', len: 30, start: H.tk(), note: '', art: 'cupcake' };
  return sbar(c ? L('تعديل التحدي', 'Edit challenge') : L('تحدٍّ جديد', 'New challenge'), `<span class="ibtn">${emo('🏆', 'font-size:24px')}</span>`) + `<form class="form" id="cform" data-id="${c ? esc(c.id) : ''}">
  ${c ? '' : `<div class="card pink" style="display:grid;grid-template-columns:110px minmax(0,1fr);gap:10px;align-items:center">${art('trophy', '')}<div><h2>${L('تحدَّ نفسك!', 'Take a challenge!')}</h2><p>${L('ادفع نفسك قليلاً، أنت قادر على ذلك', 'Push yourself, you can do it')} ${emo('💪')}</p></div></div>
  <div class="chips">${I.CHALLENGES.map((p, i) => `<button type="button" class="chip" data-act="cpreset" data-i="${i}">${esc(I.name(p))} · ${p.len}</button>`).join('')}</div>`}
  <label class="namebox"><span class="pen">${ic('flag', 'sm')}</span><input type="text" id="c-name" maxlength="60" value="${esc(v.name)}" placeholder="${L('اسم التحدي…', 'Challenge name…')}" required aria-label="${L('اسم التحدي', 'Challenge name')}"></label>
  <div class="card" style="display:grid;gap:14px"><div class="field"><span>${L('اختر المدة', 'Choose duration')}</span><div class="pills">${[7, 21, 30, 66, 100].map(n => `<label><input type="radio" name="clen" value="${n}" ${n === v.len ? 'checked' : ''}><span>${n}</span></label>`).join('')}</div></div>
   <div class="two"><label class="field"><span style="font-size:14.5px">${emo('📅')} ${L('تاريخ البدء', 'Start date')}</span><input type="date" id="c-start" value="${esc(v.start)}"></label><div class="field"><span style="font-size:14.5px">${emo('🏁')} ${L('تاريخ الانتهاء', 'End date')}</span><output id="c-end" style="min-height:50px;display:flex;align-items:center;font-weight:700"></output></div></div>
   <label class="field"><span style="font-size:14.5px">${emo('💗')} ${L('السبب (اختياري)', 'Reason (optional)')}</span><textarea id="c-note" class="whybox" maxlength="400" rows="4" placeholder="${L('مثلاً: أريد نسخة أكثر صحة وسعادة منّي، وأن أثبت لنفسي أني أستطيع الالتزام…', 'e.g. I want a healthier, happier me, and to prove to myself I can stick with it…')}">${esc(v.note)}</textarea></label></div>
  <div class="field"><span>${L('اختر صورة', 'Pick an illustration')}</span><div class="opts">${ARTS.map(a => `<label><input type="radio" name="cart" value="${a}" ${a === (v.art || 'cupcake') ? 'checked' : ''} aria-label="${a}"><span style="display:block;width:64px;height:64px;border-radius:18px;background:#fffaf8;box-shadow:0 2px 8px rgba(150,90,80,.12);padding:4px">${art(a, '', 'width:100%;height:100%;object-fit:contain')}</span></label>`).join('')}</div></div>
  ${goalField(c?.goal)}
  <div class="sticky"><button class="btn" type="submit">${c ? L('حفظ التغييرات', 'Save changes') : L('ابدأ التحدي', 'Start challenge')} ${emo('🚀')}</button></div></form>`;
}
function updEnd() {
  const s = $('#c-start')?.value, n = +(document.querySelector('[name=clen]:checked')?.value || 30);
  if ($('#c-end')) $('#c-end').textContent = s ? I.short(H.add(H.parse(s), n - 1 + (getC($('#cform').dataset.id)?.pausedDays || 0))) : '–';
}
function sCDetail(id) {
  const c = getC(id); if (!c) return null;
  const x = H.chal(c), st = x.state, canMark = ['active', 'done', 'ended'].includes(st);
  return sbar(L('تفاصيل التحدي', 'Challenge details'), `<button class="ibtn" data-act="cedit" data-id="${esc(c.id)}" aria-label="${L('تعديل', 'Edit')}">${ic('pencil')}</button>`) +
  `<div class="card chal"><div class="cban">${art(c.art || 'cupcake', '')}<span><b>${esc(c.name)}</b><span>${esc(chalState(c, x))}</span></span><span></span></div>
  <div class="cmid">${ring(x.pct, 'c', `<b>${Math.round(x.pct * 100)}%</b>`)}<div><span class="big">${x.count} / ${c.len} ${daysWord(c.len)}</span><span class="left">${emo('⏳')} ${L(`${x.remaining} يوماً متبقياً`, `${x.remaining} days left`)}</span><span class="small muted" style="display:block;margin-top:6px">${L('ينتهي', 'Ends')} ${esc(I.short(H.parse(x.end)))}</span></div></div>
  <div class="prog"><i style="width:${x.pct * 100}%"></i></div>${dayCircles(c, x, true)}
  <p class="small muted" style="text-align:center">${canMark ? L('اضغط أي يوم لتعليمه أو تصحيحه.', 'Tap a day to mark or correct it.') : st === 'paused' ? L('استأنف التحدي لمتابعة التسجيل.', 'Resume to keep marking days.') : st === 'upcoming' ? L('يبدأ التسجيل في يوم البدء.', 'Marking opens on the start day.') : ''}</p></div>
  ${c.note ? `<div class="card pink" style="display:flex;gap:12px;align-items:center">${emo('💗', 'font-size:26px')}<div><b class="small muted" style="display:block">${L('لماذا بدأت؟', 'Why I started')}</b><p style="font-weight:600;font-size:16.5px">${esc(c.note)}</p></div></div>` : ''}
  ${st === 'done' ? `<button class="btn" data-act="cwon" data-id="${esc(c.id)}">${emo('🏆')} ${L('بطاقة الإنجاز', 'Achievement card')}</button>` : ''}
  <div class="two">${st === 'paused' ? `<button class="btn" data-act="cresume" data-id="${esc(c.id)}">${ic('play', 'sm')}${L('استئناف', 'Resume')}</button>` : st === 'active' || st === 'upcoming' ? `<button class="btn soft" data-act="cpause" data-id="${esc(c.id)}">${ic('pause', 'sm')}${L('إيقاف مؤقت', 'Pause')}</button>` : `<button class="btn soft" data-act="crestart" data-id="${esc(c.id)}">${ic('undo2', 'sm')}${L('ابدأه من جديد', 'Start again')}</button>`}
   ${['active', 'paused', 'upcoming'].includes(st) ? `<button class="btn soft" data-act="cabandon" data-id="${esc(c.id)}">${ic('flag', 'sm')}${L('التخلّي عنه', 'Abandon')}</button>` : `<button class="btn danger" data-act="cdel" data-id="${esc(c.id)}">${ic('trash2', 'sm')}${L('حذف', 'Delete')}</button>`}</div>
  ${['active', 'paused', 'upcoming'].includes(st) ? `<button class="btn danger" data-act="cdel" data-id="${esc(c.id)}">${ic('trash2', 'sm')}${L('حذف التحدي', 'Delete challenge')}</button>` : ''}`;
}
const shareText = c => L(`أتممت تحدي «${c.name}» لمدة ${c.len} يوماً مع HabitBloom. خطوات صغيرة… تغييرات كبيرة.`, `I completed the ${c.len}-day "${c.name}" challenge with HabitBloom. Small steps. Big changes.`);
function sCDone(id) {
  const c = getC(id); if (!c) return null;
  const x = H.chal(c);
  return sbar('') + `<div class="won">${art('trophy')}${RIBBON(L('اكتمل التحدي!', 'Challenge Completed!'))}<h2>${esc(c.name)}</h2><p class="sub">${c.len} ${daysWord(c.len)} • ${emo('✅')} ${Math.round(x.pct * 100)}%</p>
   <hr style="width:70%;border:0;border-top:1.5px solid #EADBD6;margin:8px 0">
   <p class="msg">${L('أنجزتها! واصل، أنت رائع!', "You did it! Keep going, you're amazing!")} ${emo('💕')}</p>
   <div style="display:grid;gap:12px;width:min(320px,100%);margin-top:8px"><button class="btn" data-act="copyshare" data-id="${esc(c.id)}">${ic('copy', 'sm')}${L('شارك إنجازي', 'Share my achievement')}</button><button class="btn line" data-act="cdetail" data-id="${esc(c.id)}">${L('عرض التفاصيل', 'View details')}</button></div>
   ${art('flowers-c1', 'side l')}${art('flowers-c2', 'side r')}</div><div style="height:40px"></div>`;
}
function sJWrite(date, extra) {
  const k = date || H.tk(), e = S.journal[k] || {};
  return sbar(k === H.tk() ? L('كتابة يوميتي اليوم', "Today's entry") : esc(I.long(H.parse(k))), `<span class="ibtn">${emo('🌿', 'font-size:22px')}</span>`) + `<p class="jwsub">${L('اكتب، عبّر، واحتفظ بذكرياتك الجميلة', 'Write, express, and keep your beautiful memories')} ${emo('💗')}</p><form class="form" id="jw-form" data-date="${k}">
   <label class="field"><span style="font-size:14px">${L('التاريخ', 'Date')}</span><input type="date" id="jw-date" value="${k}" max="${H.tk()}"></label>
   ${writerBody('jw', k, e, extra?.mood)}</form>`;
}
function jCount(p) {
  const t = $(`#${p}-text`); if (!t) return;
  if (t.isContentEditable) rteSync(t);
  const w = (t.isContentEditable ? t.innerText : t.value).trim().split(/\s+/).filter(Boolean).length;
  const c = $(`#${p}-count`); if (c) c.textContent = w ? I.plural(w, 'كلمة واحدة', 'كلمتان', 'كلمات', 'word', 'words') : '';
}
function sEDetail(id) {
  const e = S.journal[id]; if (!e) return null;
  const d = H.parse(e.date), m = moodOf(e.mood), g = (e.grat || []).filter(Boolean);
  const w = (e.text || '').trim().split(/\s+/).filter(Boolean).length;
  return sbar(esc(I.short(d)), `<button class="ibtn" data-act="jwrite" data-date="${esc(e.date)}" aria-label="${L('تعديل', 'Edit')}">${ic('pencil')}</button>`) +
  `<div class="card"><div class="row" style="flex-wrap:nowrap"><span class="emo" style="font-size:46px">${m?.e || '📝'}</span><div><h2>${esc(I.full(d))}</h2><p class="muted small">${m ? esc(I.name(m)) : ''}${e.draft ? ' · ' + L('مسودة', 'Draft') : ''} · ${I.plural(w, 'كلمة واحدة', 'كلمتان', 'كلمات', 'word', 'words')}</p></div></div>${e.text || e.html ? `<div class="prose hand rtv" style="margin-top:16px">${rteRender(rteBody(e))}</div>` : ''}</div>
  ${g.length ? `<div style="display:grid;gap:10px"><h2>${L('ممتنّ لـ:', "I'm grateful for:")}</h2><div class="grat">${g.map((x, i) => `<div class="g"><span class="num">${i + 1}</span><span class="val hand">${esc(x)}</span></div>`).join('')}</div></div>` : ''}
  ${e.reflect?.a ? `<div class="refl">${emo('💡')}<span><b>${esc(e.reflect.q)}</b><span class="hand">${esc(e.reflect.a)}</span></span><span></span></div>` : ''}
  <div class="two"><button class="btn soft" data-act="jwrite" data-date="${esc(e.date)}">${ic('pencil', 'sm')}${L('تعديل', 'Edit')}</button><button class="btn danger" data-act="edel" data-id="${esc(id)}">${ic('trash2', 'sm')}${L('حذف', 'Delete')}</button></div>`;
}
function sPin() {
  return sbar(L('رمز اليوميات', 'Journal PIN')) + `<form class="form" id="pinform">${art('openbook', 'art', 'width:220px')}<p class="muted">${L('اختر رمزاً من 4 إلى 6 أرقام. لا يمكن استرجاعه، فقط إزالته من الإعدادات.', 'Choose 4 to 6 digits. It cannot be recovered, only removed in Settings.')}</p>
  <label class="field"><span>${L('الرمز', 'PIN')}</span><input type="password" id="pin1" inputmode="numeric" maxlength="6" autocomplete="off"></label>
  <label class="field"><span>${L('أعد كتابة الرمز', 'Repeat PIN')}</span><input type="password" id="pin2" inputmode="numeric" maxlength="6" autocomplete="off"></label>
  <button class="btn" type="submit">${ic('lock', 'sm')}${L('حفظ الرمز', 'Save PIN')}</button></form>`;
}
function sImport() {
  return sbar(L('استيراد نسخة', 'Import a backup')) + `<form class="form" id="impform"><p class="muted">${L('اختر ملف النسخة الاحتياطية أو الصق محتواه. تُدمج العناصر مع بياناتك، ويُستبدل العنصر الذي يحمل المعرّف نفسه.', 'Choose a backup file or paste its contents. Items merge with your data; one with the same id is replaced.')}</p>
  <input type="file" id="imp-file" accept=".json,application/json" aria-label="${L('ملف النسخة', 'Backup file')}">
  <textarea id="imp-text" placeholder='{"app":"HabitBloom", …}' aria-label="JSON"></textarea>
  <button class="btn" type="submit">${ic('upload', 'sm')}${L('استيراد', 'Import')}</button></form>`;
}
/* ----- tasks ----- */
const subRow = s => `<div class="subrow" data-sid="${esc(s.id)}"><span class="sdot"></span><input type="text" class="subin" maxlength="120" value="${esc(s.t)}" placeholder="${L('خطوة صغيرة…', 'A small step…')}" aria-label="${L('خطوة', 'Step')}"><button type="button" class="ibtn" data-act="subrm" aria-label="${L('حذف الخطوة', 'Remove step')}">${ic('x', 'sm')}</button></div>`;
function sTForm(id, extra) {
  const t = id ? getT(id) : null;
  const v = t || T.norm({ name: extra?.name || '', date: extra?.date ?? H.tk(), habit: extra?.habit || '' });
  const cats = CAT(), pris = PRI(), reps = REP(), nodate = !v.date;
  const days = v.days.length ? v.days : [H.parse(v.date || H.tk()).getDay()];
  return sbar(t ? L('تعديل المهمة', 'Edit task') : L('مهمة جديدة', 'New task')) + `<form class="form" id="tform" data-id="${t ? esc(t.id) : ''}">
  <label class="field"><span>${L('اسم المهمة', 'Task name')} <em class="req">*</em></span><input type="text" id="t-name" maxlength="120" required value="${esc(v.name)}" placeholder="${L('مثلاً: التحضير للامتحان', 'e.g. Prepare for the exam')}"></label>
  <label class="field"><span>${L('الوصف', 'Description')} <small class="muted">${L('(اختياري)', '(optional)')}</small></span><textarea id="t-desc" maxlength="600" style="min-height:80px" placeholder="${L('تفاصيل أو ملاحظة…', 'Details or a note…')}">${esc(v.desc)}</textarea></label>
  <div class="two"><label class="field"><span>${L('التاريخ', 'Date')}</span><input type="date" id="t-date" value="${esc(v.date)}" ${nodate ? 'disabled' : ''}></label><label class="field"><span>${L('الوقت', 'Time')}</span><input type="time" id="t-time" value="${esc(v.time)}" ${nodate ? 'disabled' : ''}></label></div>
  <label class="optrow swl"><span>${ic('list')}</span><span><b>${L('بدون تاريخ محدد', 'No due date')}</b><span class="small muted" style="display:block">${L('تظهر في «في أي وقت» ولا تُحسب في نسبة اليوم.', 'Shows under “Anytime” and is not counted in the daily rate.')}</span></span><input type="checkbox" id="t-nodate" ${nodate ? 'checked' : ''}><span class="switch"></span></label>
  <div class="field"><span>${L('الفئة', 'Category')}</span><div class="cats">${T.CATS.map(c => `<label><input type="radio" name="tcat" value="${c}" ${v.cat === c ? 'checked' : ''}><span style="--c:${cats[c].c};--cb:${cats[c].bg}">${ic(cats[c].ic, 'sm')}${esc(cats[c].n)}</span></label>`).join('')}</div></div>
  <div class="field"><span>${L('الأولوية', 'Priority')}</span><div class="pills pri">${T.PRIS.map(p => `<label><input type="radio" name="tpri" value="${p}" ${v.pri === p ? 'checked' : ''}><span style="--pc:${pris[p].c}"><i class="pd"></i>${esc(pris[p].n)}</span></label>`).join('')}</div></div>
  <div class="field" id="t-repf" ${nodate ? 'style="opacity:.5;pointer-events:none"' : ''}><span>${L('التكرار', 'Repeat')}</span><div class="cats rep">${T.REPEATS.map(r => `<label><input type="radio" name="trep" value="${r}" ${v.repeat === r ? 'checked' : ''}><span>${esc(reps[r])}</span></label>`).join('')}</div>
   <div class="days7 ${v.repeat === 'custom' ? '' : 'off'}" id="t-days" style="margin-top:6px">${I.weekOrder().map(i => `<label><span>${esc(I.wd(i))}</span><input type="checkbox" name="tday" value="${i}" ${days.includes(i) ? 'checked' : ''}><span class="c">${ic('check')}</span></label>`).join('')}</div></div>
  <label class="field"><span>${L('تذكير', 'Reminder')} <small class="muted">${L('(اختياري)', '(optional)')}</small></span><input type="time" id="t-rem" value="${esc(v.reminder)}"><span class="small muted">${L('يظهر في الجرس وأعلى الرئيسية عند حلول الوقت والتطبيق مفتوح.', 'Shows in the bell and on Home when the time comes while the app is open.')}</span></label>
  <div class="field"><span>${L('الخطوات الصغيرة', 'Subtasks')} <small class="muted">${L('(اختياري)', '(optional)')}</small></span><div class="subs" id="t-subs">${v.subs.map(subRow).join('')}</div><button type="button" class="btn soft sm" data-act="subadd" style="justify-self:start">${ic('plus', 'sm')}${L('أضف خطوة', 'Add a step')}</button></div>
  <label class="field"><span>${L('ربط بعادة', 'Link to a habit')} <small class="muted">${L('(اختياري)', '(optional)')}</small></span><select id="t-habit"><option value="">${L('بدون ربط', 'Not linked')}</option>${allHabits().map(h => `<option value="${esc(h.id)}" ${v.habit === h.id ? 'selected' : ''}>${esc(h.name)}</option>`).join('')}</select><span class="small muted">${L('إنجاز المهمة لا يُنجز العادة تلقائياً؛ يبقى كلٌّ منهما مستقلاً.', 'Finishing the task does not tick the habit; each stays separate.')}</span></label>
  ${goalField(t?.goal)}
  <button class="btn" type="submit">${ic('check', 'sm')}${t ? L('حفظ التغييرات', 'Save changes') : L('أضف المهمة', 'Add task')}</button>
  ${t ? `<button type="button" class="btn danger" data-act="tdel" data-id="${esc(t.id)}">${ic('trash2', 'sm')}${L('حذف المهمة', 'Delete task')}</button>` : ''}</form>`;
}
function sTDetail(id, extra) {
  const t = getT(id); if (!t) return null;
  const today = H.tk(), k = extra?.k && (extra.k === T.ND || T.occurs(t, extra.k)) ? extra.k : T.focusKey(t, today);
  const c = CAT()[t.cat], p = PRI()[t.pri], done = !!t.done[k], sp = T.subProg(t, k), hb = t.habit && getH(t.habit), late = T.overdue(t, today);
  const sd = t.subDone[k] || {};
  const chips = [`<span class="chp" style="background:${c.bg};color:${c.c}">${ic(c.ic, 'sm')}${esc(c.n)}</span>`, `<span class="chp"><i class="pd" style="background:${p.c}"></i>${esc(p.l)}</span>`,
    `<span class="chp ${late ? 'late' : ''}">${ic('calendar', 'sm')}${esc(dlabel(k))}${t.time && k !== T.ND ? ' · ' + esc(t.time) : ''}</span>`,
    t.repeat !== 'once' ? `<span class="chp rep">${ic('repeat', 'sm')}${esc(REP()[t.repeat])}${t.repeat === 'custom' ? ': ' + I.weekOrder().filter(i => (t.days.length ? t.days : [H.parse(t.date).getDay()]).includes(i)).map(i => I.wd(i)).join(L('، ', ', ')) : ''}</span>` : '',
    t.reminder ? `<span class="chp">${ic('bell', 'sm')}${esc(t.reminder)}</span>` : ''].join('');
  let hist = '';
  if (t.repeat !== 'once') {
    const occ = []; for (let d = H.today(), i = 0; i < 120 && occ.length < 10; i++, d = H.add(d, -1)) { const dk = H.key(d); if (dk < t.date) break; if (T.occurs(t, dk)) occ.push(dk); }
    hist = occ.length ? `<div class="card"><h3 style="margin-bottom:10px">${L('آخر المرات', 'Recent occurrences')}</h3><div class="occ">${occ.map(dk => `<button class="${t.done[dk] ? 'on' : dk === today ? 'cur' : ''}" data-act="tchk" data-id="${esc(t.id)}" data-k="${dk}" aria-pressed="${!!t.done[dk]}" title="${esc(I.long(H.parse(dk)))}">${t.done[dk] ? ic('check', 'sm') : ''}<span>${esc(dlabel(dk))}</span></button>`).join('')}</div></div>` : '';
  }
  return sbar(L('تفاصيل المهمة', 'Task details'), `<button class="ibtn" data-act="tedit" data-id="${esc(t.id)}" aria-label="${L('تعديل', 'Edit')}">${ic('pencil')}</button>`) + `
  <div class="card tdh" style="--c:${c.c};--cb:${c.bg}"><span class="tic big">${ic(c.ic)}</span><div><h2 class="${done ? 'strike' : ''}">${esc(t.name)}</h2>${t.desc ? `<p class="prose small" style="margin-top:6px">${esc(t.desc)}</p>` : ''}<div class="tchips" style="margin-top:10px">${chips}</div></div></div>
  <button class="btn block ${done ? 'line' : ''}" data-act="tchk" data-id="${esc(t.id)}" data-k="${k}" aria-pressed="${done}">${ic(done ? 'undo2' : 'check', 'sm')}${done ? L('أُنجزت. إلغاء الإنجاز', 'Done. Mark as not done') : L('تمّت المهمة', 'Mark as done')}</button>
  ${sp.n ? `<div class="card"><div class="spread"><h3>${ic('list-checks', 'sm')} ${L('الخطوات', 'Subtasks')}</h3><b>${sp.d} / ${sp.n}</b></div><span class="prog c" style="margin:10px 0"><i style="width:${sp.d / sp.n * 100}%"></i></span>
   <div class="sublist">${t.subs.map(s => `<button class="${sd[s.id] ? 'on' : ''}" data-act="tsub" data-id="${esc(t.id)}" data-k="${k}" data-s="${esc(s.id)}" aria-pressed="${!!sd[s.id]}"><span class="tchk ${sd[s.id] ? 'on' : ''}">${sd[s.id] ? ic('check') : ''}</span><span>${esc(s.t)}</span></button>`).join('')}</div></div>` : ''}
  ${hb ? `<div class="card hlink" style="--c:${esc(hb.color)}"><span class="hic emo">${hEmoji(hb)}</span><div><b>${ic('link', 'sm')} ${esc(hb.name)}</b><span class="small muted">${L('مرتبطة بهذه العادة. إنجاز المهمة لا يُنجز العادة تلقائياً.', 'Linked to this habit. Finishing the task does not tick the habit.')}</span>
   ${k === today ? (H.isDone(hb, today) ? `<span class="badge g">${ic('check', 'sm')}${L('العادة منجزة اليوم', 'Habit done today')}</span>` : `<button class="btn soft sm" data-act="check" data-id="${esc(hb.id)}">${ic('check', 'sm')}${L('سجّل العادة أيضاً', 'Tick the habit too')}</button>`) : ''}</div></div>` : ''}
  <div class="card" style="display:grid;gap:12px"><h3>${L('تعديل سريع', 'Quick changes')}</h3>
   <div class="pills pri">${T.PRIS.map(x => `<button data-act="tpri" data-id="${esc(t.id)}" data-v="${x}" aria-pressed="${t.pri === x}" style="--pc:${PRI()[x].c}"><i class="pd"></i>${esc(PRI()[x].n)}</button>`).join('')}</div>
   ${t.repeat === 'once' && !done ? `<div class="two"><button class="btn soft sm" data-act="tpost" data-id="${esc(t.id)}" data-d="1">${ic('calendar-clock', 'sm')}${L('تأجيل للغد', 'Tomorrow')}</button><button class="btn soft sm" data-act="tpost" data-id="${esc(t.id)}" data-d="0">${ic('sun', 'sm')}${L('نقل لليوم', 'Move to today')}</button></div>` : ''}
   <button class="btn soft sm" data-act="tfocus" data-id="${esc(t.id)}">${ic('target', 'sm')}${L('اجعلها تركيز اليوم', "Make it today's focus")}</button></div>
  ${hist}
  <div class="two"><button class="btn soft" data-act="tedit" data-id="${esc(t.id)}">${ic('pencil', 'sm')}${L('تعديل', 'Edit')}</button><button class="btn danger" data-act="tdel" data-id="${esc(t.id)}">${ic('trash2', 'sm')}${L('حذف', 'Delete')}</button></div>`;
}
/* today's priority: can point at a task, habit, plan item or challenge, or be free text */
function focusOpts(k) {
  const t = H.today(), hd = hard(), out = [];
  const { od, td, nd } = todoLists();
  [...od, ...td, ...nd].filter((x, i, a) => a.findIndex(y => y.id === x.id) === i).forEach(x => { const fk = T.focusKey(x, k); if (x.done[fk]) return; const late = T.overdue(x, k); out.push({ v: `t|${x.id}|`, src: 't', name: x.name, sub: late ? L('متأخرة', 'Overdue') : CAT()[x.cat].n, score: late ? 6 : x.pri === 'high' ? 5 : x.pri === 'med' ? 2 : 1, icon: ic(CAT()[x.cat].ic, 'sm') }); });
  habits().filter(h => H.status(h, t, hd) === 'pending').forEach(h => out.push({ v: `h|${h.id}|`, src: 'h', name: h.name, sub: h.priority ? L('عادة أولوية', 'Priority habit') : L('عادة', 'Habit'), score: h.priority ? 4 : 1.5, icon: `<span class="emo">${hEmoji(h)}</span>` }));
  todayProgItems().filter(x => !x.done).forEach(x => out.push({ v: `p|${x.p.id}|${x.it.id}`, src: 'p', name: x.it.t, sub: x.p.name, score: x.p.kind === 'quran' && x.it.id === 'n' ? 4.5 : x.p.kind === 'study' ? 3 : 1.5, icon: pIc(itemIc(x.p, x.it)) }));
  chals().map(c => ({ c, x: H.chal(c) })).filter(o => o.x.state === 'active' && !o.c.done[o.x.cur]).forEach(({ c, x }) => out.push({ v: `c|${c.id}|`, src: 'c', name: c.name, sub: L(`تحدٍّ · اليوم ${x.cur} من ${c.len}`, `Challenge · day ${x.cur} of ${c.len}`), score: x.cur > c.len - 3 ? 4 : 3, icon: emo('🏆') }));
  return out;
}
function focusInfo(f, k) {
  const src = f.src || (f.tid ? 't' : 'x'), id = f.id || f.tid;
  if (src === 't') { const t = getT(id); if (!t) return null; const fk = T.focusKey(t, k); return { name: t.name, sub: L('مهمة', 'Task'), done: !!t.done[fk], attrs: `data-act="tchk" data-id="${esc(t.id)}" data-k="${fk}"` }; }
  if (src === 'h') { const h = getH(id); if (!h) return null; const tg = H.target(h), v = H.val(h, k); return { name: h.name, sub: tg > 1 ? `${Math.min(v, tg)}/${tg} ${h.unit}` : L('عادة', 'Habit'), done: H.isDone(h, k), attrs: `data-act="check" data-id="${esc(h.id)}"` }; }
  if (src === 'p') { const x = todayProgItems().find(o => o.p.id === id && o.it.id === f.it); if (!x) return null; return { name: x.it.t, sub: x.p.name, done: x.done, attrs: `data-act="pchk" data-id="${esc(id)}" data-it="${esc(f.it)}" data-k="${k}"` }; }
  if (src === 'c') { const c = getC(id); if (!c) return null; const x = H.chal(c); return { name: c.name, sub: L(`اليوم ${x.cur} من ${c.len}`, `Day ${x.cur} of ${c.len}`), done: !!c.done[x.cur], attrs: `data-act="cday" data-id="${esc(c.id)}" data-i="${x.cur}"` }; }
  return f.text ? { name: f.text, sub: '', done: !!f.done, attrs: 'data-act="focusdone"' } : null;
}
function sFocus() {
  const k = H.tk(), f = prefs().focus?.k === k ? prefs().focus : null, cur = f ? `${f.src || (f.tid ? 't' : 'x')}|${f.id || f.tid || ''}|${f.it || ''}` : '';
  const opts = focusOpts(k), sug = opts.slice().sort((a, b) => b.score - a.score).slice(0, 3), rest = opts.filter(o => !sug.includes(o));
  const opt = o => `<label><input type="radio" name="fsel" value="${esc(o.v)}" ${cur === o.v ? 'checked' : ''}><span class="fo"><span class="tic">${o.icon}</span><span class="fon"><b>${esc(o.name)}</b><small>${esc(o.sub)}</small></span></span></label>`;
  const grp = (src, title) => { const l = rest.filter(o => o.src === src); return l.length ? `<h3 class="fgt">${title}</h3><div class="fopts">${l.map(opt).join('')}</div>` : ''; };
  return sbar(L('أولوية اليوم', "Today's priority")) + `<form class="form" id="fform"><div class="card focus" style="text-align:center"><p>${emo('⭐', 'font-size:34px')}</p><h2>${L('ما أهم شيء تريد إنجازه اليوم؟', 'What matters most today?')}</h2><p class="small muted">${L('شيء واحد فقط. إن أنجزته، فيومك ناجح.', 'Just one thing. If you do it, your day is a win.')}</p></div>
  ${sug.length ? `<div class="field fsug"><span>${emo('✨')} ${L('مقترحات لك', 'Suggested for you')}</span><div class="fopts">${sug.map(opt).join('')}</div><small class="muted">${L('اخترتها من المتأخر، وذي الأولوية العالية، وورد الحفظ، والتحديات القريبة من نهايتها.', 'Picked from overdue and high-priority tasks, your memorisation portion and challenges near the end.')}</small></div>` : ''}
  ${rest.length ? `<details class="fall"><summary>${L(`كل ما عليك اليوم (${rest.length})`, `Everything due today (${rest.length})`)} ${ic('chevron-down', 'sm')}</summary>${grp('t', L('المهام', 'Tasks'))}${grp('h', L('العادات', 'Habits'))}${grp('p', L('البرامج', 'Plans'))}${grp('c', L('التحديات', 'Challenges'))}</details>` : ''}
  <label class="field"><span>${opts.length ? L('أو اكتبها بنفسك', 'Or write your own') : L('أولويتي اليوم', 'My priority today')}</span><input type="text" id="f-text" maxlength="120" value="${esc(f && f.text && !f.src && !f.tid ? f.text : '')}" placeholder="${L('مثلاً: إنهاء مراجعة درس القلب', 'e.g. Finish reviewing the cardiology lesson')}"></label>
  <button class="btn" type="submit">${ic('target', 'sm')}${L('ثبّت الأولوية', 'Set my focus')}</button>${f ? `<button type="button" class="btn line" data-act="focusclear">${L('إزالة الأولوية', 'Clear focus')}</button>` : ''}</form>`;
}
const SCREENS = {
  hform: { draw: sHForm }, hdetail: { live: 1, draw: sHDetail }, hidden: { live: 1, draw: sHidden }, cal: { live: 1, draw: sCal },
  cform: { draw: sCForm, after: updEnd }, cdetail: { live: 1, draw: sCDetail }, cdone: { draw: sCDone },
  jwrite: { draw: sJWrite, after: () => jCount('jw') }, edetail: { live: 1, draw: sEDetail }, pin: { draw: sPin }, imp: { draw: sImport },
  tform: { draw: sTForm }, tdetail: { live: 1, draw: sTDetail }, focus: { draw: sFocus },
  gform: { draw: sGForm }, gdetail: { live: 1, draw: sGDetail }, glink: { draw: sGLink }, grev: { draw: sGRev }, gwin: { draw: sGWin },
  nform: { draw: sNForm }, ndetail: { live: 1, draw: sNDetail },
  lform: { draw: sLForm }, ldetail: { live: 1, draw: sLDetail }, fdform: { draw: sFForm },
  pform: { draw: sPForm, after: () => qCalc() }, pitem: { draw: sPItem }, pshop: { live: 1, draw: sPShop }, pcopy: { draw: sPCopy }, pset: { live: 1, draw: sPSet }, pwin: { draw: sPWin }
};

/* ================= ONBOARDING ================= */
function drawOnb() {
  const s = ui.onb, r = $('#onb-root');
  if (s == null) { r.innerHTML = ''; return; }
  const slides = [
    ['mug', L('تتبّع عاداتك', 'Track habits'), L('ضع علامة على عاداتك كل يوم، واجعل أيام الراحة جزءاً من الخطة، وشاهد سلاسلك تكبر.', 'Tick off habits each day, plan rest days, and watch your streaks grow.')],
    ['trophy', L('تحدَّ نفسك', 'Take challenges'), L('اختر هدفاً لمدة 7 أو 21 أو 30 أو 66 أو 100 يوم، وتابع تقدّمك حتى خط النهاية.', 'Pick a 7, 21, 30, 66 or 100 day goal and follow it to the finish line.')],
    ['openbook', L('اكتب يومياتك', 'Write your journal'), L('سجّل مزاجك، واكتب بحرية، ودوّن ثلاثة أشياء تشعر بالامتنان لها.', 'Log your mood, write freely, and note three things you are grateful for.')]
  ];
  const langs = `<div class="pills" style="max-width:260px;margin:0 auto">${[['ar', 'العربية'], ['en', 'English']].map(([v, l]) => `<button data-act="onb-lang" data-v="${v}" aria-pressed="${I.lang === v}">${l}</button>`).join('')}</div>`;
  let body;
  if (s === 0) body = `<div style="display:grid;gap:16px;text-align:center"><div class="hero" style="min-height:240px">${art('woman', 'woman')}</div>${art('logo', 'logo')}<div><h1 class="brand">HabitBloom</h1><p class="tag" dir="ltr">Small steps. Big changes. ${emo('✨')}</p><p class="lead">${L('عاداتك وتحدياتك ويومياتك في مكان واحد هادئ.', 'Your habits, challenges and journal in one calm place.')}</p></div>${langs}</div>
    <button class="btn block" data-act="onb-next">${L('لنبدأ', "Let's begin")} ${emo('🌸')}</button>`;
  else if (s <= 3) {
    const [a, t, p] = slides[s - 1];
    body = `<div style="display:grid;gap:18px;text-align:center"><div class="hero">${art(a)}</div><div><h1>${t}</h1><p class="lead">${p}</p></div></div>
    <div style="display:grid;gap:12px"><div class="pager">${[1, 2, 3].map(i => `<i class="${i === s ? 'on' : ''}"></i>`).join('')}</div><button class="btn block" data-act="onb-next">${L('التالي', 'Next')}</button><button class="btn line block" data-act="onb-skip">${L('تخطَّ', 'Skip')}</button></div>`;
  } else body = `<div style="display:grid;gap:16px;text-align:center">${art('logo', 'logo')}<p class="grow" dir="ltr">Grow Better Every Day ${emo('🤍')}</p><div><h1>${L('ما اسمك؟', "What's your name?")}</h1><p class="lead">${L('لنحيّيك كل يوم. يمكنك تركه فارغاً.', 'So we can greet you each day. You can leave it empty.')}</p></div><input type="text" id="o-name" maxlength="40" value="${esc(prefs().name || '')}" placeholder="${L('اسمك', 'Your name')}" style="text-align:center"></div>
    <div style="display:grid;gap:10px"><button class="btn block" data-act="onb-fresh">${L('ابدأ من الصفر', 'Start fresh')}</button><button class="btn line block" data-act="onb-demo">${L('استكشف ببيانات تجريبية', 'Explore with sample data')}</button><p class="small muted" style="text-align:center">${L('تُحذف البيانات التجريبية بضغطة من الإعدادات.', 'Sample data can be deleted from Settings.')}</p></div>`;
  r.innerHTML = `<div class="onb" role="dialog" aria-modal="true"><div class="in">${body}</div></div>`;
}
function finishOnb(demo) {
  const name = ($('#o-name')?.value || '').trim();
  setPrefs({ onboarded: true, name, lang: I.lang });
  ui.onb = null; drawOnb();
  if (demo) loadDemo();
  location.hash = 'today'; render(true);
}


/* ================= voice journal ================= */
const Voice = (() => {
  const DIALECTS = [
    { v: 'ma', ar: 'الدارجة المغربية', en: 'Moroccan Darija', sr: 'ar-MA', name: 'Moroccan Darija' },
    { v: 'dz', ar: 'الدارجة الجزائرية', en: 'Algerian Darija', sr: 'ar-DZ', name: 'Algerian Darija' },
    { v: 'tn', ar: 'الدارجة التونسية', en: 'Tunisian Darija', sr: 'ar-TN', name: 'Tunisian Darija' },
    { v: 'ly', ar: 'اللهجة الليبية', en: 'Libyan Arabic', sr: 'ar-LY', name: 'Libyan Arabic' },
    { v: 'eg', ar: 'اللهجة المصرية', en: 'Egyptian Arabic', sr: 'ar-EG', name: 'Egyptian Arabic' },
    { v: 'gulf', ar: 'اللهجة الخليجية', en: 'Gulf Arabic', sr: 'ar-SA', name: 'Gulf Arabic' },
    { v: 'lev', ar: 'اللهجة الشامية', en: 'Levantine Arabic', sr: 'ar-JO', name: 'Levantine Arabic' },
    { v: 'msa', ar: 'العربية الفصحى', en: 'Standard Arabic', sr: 'ar-SA', name: 'Modern Standard Arabic' }
  ];
  const dia = () => DIALECTS.find(o => o.v === (prefs().dialect || 'ma')) || DIALECTS[0];
  let dict = null, sample = null, rec = null, on = null, busy = false, dictLang = true;
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const noMic = () => { try { return localStorage.getItem('hb-nomic') === '1'; } catch (e) { return false; } };
  const markNoMic = () => { try { localStorage.setItem('hb-nomic', '1'); } catch (e) {} };
  const field = p => $(`#${p}-text`);
  function put(p, txt) {
    const t = field(p); if (!t) { stop(); return; } if (!txt) return;
    if (t.isContentEditable) { rteInsertText(t, txt); jCount(p); return; }
    const v = t.value;
    t.value = (v && !/\s$/.test(v) && !/^\s/.test(txt) ? v + ' ' : v) + (v ? txt : txt.trimStart());
    t.scrollTop = t.scrollHeight; jCount(p);
  }
  function live(p, txt) { const l = $(`#${p}-live`); if (l) l.textContent = txt || ''; }
  function draw() {
    document.querySelectorAll('[data-act=mic]').forEach(b => {
      const me = on && b.dataset.p === on;
      b.setAttribute('aria-pressed', me ? 'true' : 'false');
      b.innerHTML = ic(me ? 'square' : 'mic') + (b.classList.contains('micq') ? '' : `<span>${me ? L('أوقف التسجيل', 'Stop recording') : L('سجّل بصوتك', 'Speak your entry')}</span>`);
    });
  }
  function avail() { document.body.classList.toggle('has-mic', !!(dict || (SR && !noMic()))); document.body.classList.toggle('has-ai', !!sample); }
  function end(p, why) {
    on = null; draw(); live(p, '');
    const m = { not_granted: L('لم يُسمح بالميكروفون. يمكنك تفعيله من أذونات المتصفح.', 'Microphone not allowed. You can enable it in permissions.'), 'not-allowed': L('لم يُسمح بالميكروفون. يمكنك تفعيله من أذونات المتصفح.', 'Microphone not allowed. You can enable it in permissions.'), rate_limited: L('الميكروفون مشغول، حاول بعد قليل', 'Microphone busy, try again shortly'), upstream_error: L('تعذّر التسجيل، حاول مجدداً', 'Recording failed, try again'), network: L('تعذّر التسجيل، تحقّق من الاتصال', 'Recording failed, check your connection'), time_limit: L('انتهت مدة التسجيل القصوى', 'Recording time limit reached') }[why];
    if (m) toast(m);
  }
  async function init() {
    try { dict = await claude.use('dictation'); } catch (e) { dict = null; }
    if (dict) {
      dict.onPartial(({ text }) => on && live(on, text));
      dict.onFinal(({ text }) => on && put(on, text));
      dict.onState(({ state, reason }) => { if (state === 'idle' && on) end(on, reason); });
    }
    avail();
    try { sample = await claude.use('sample'); } catch (e) { sample = null; }
    avail();
  }
  function toggle(p) {
    if (on) { stop(); return; }
    if (dict) {
      on = p; draw(); live(p, L('أستمع إليك…', 'Listening…'));
      const lang = dictLang && I.lang === 'ar' ? 'ar' : undefined;
      dict.start(lang ? { language: lang } : undefined).then(() => live(p, L('أستمع إليك… تكلّم بحرية', 'Listening… speak freely'))).catch(err => {
        const c = err?.code;
        if (c === 'unavailable' && lang) { dictLang = false; if (SR) { dict = null; } end(p); toast(L('اضغط الميكروفون مرة أخرى', 'Tap the microphone again')); return; }
        if (c === 'unavailable' && !SR) { dict = null; avail(); }
        if (c === 'unavailable' && SR) dict = null;
        end(p, c === 'stopped' || c === 'dismissed' ? '' : c);
      });
      return;
    }
    if (!SR || noMic()) return;
    rec = new SR(); rec.lang = I.lang === 'ar' ? dia().sr : 'en-GB'; rec.continuous = true; rec.interimResults = true;
    rec.onresult = ev => { let part = ''; for (let i = ev.resultIndex; i < ev.results.length; i++) { const r = ev.results[i]; if (r.isFinal) put(p, r[0].transcript); else part += r[0].transcript; } live(p, part); };
    rec.onerror = ev => { if (ev.error === 'not-allowed' || ev.error === 'service-not-allowed') { markNoMic(); on = null; draw(); live(p, ''); avail(); toast(L('الميكروفون غير متاح هنا. استعمل ميكروفون لوحة المفاتيح.', 'The microphone is not available here. Use your keyboard microphone.')); } else if (ev.error !== 'no-speech' && ev.error !== 'aborted') end(p, 'network'); };
    rec.onend = () => { if (on === p) end(p); };
    try { rec.start(); on = p; draw(); live(p, L('أستمع إليك…', 'Listening…')); } catch (e) { end(p, 'upstream_error'); }
  }
  function stop() {
    if (dict && dict.active()) dict.stop().catch(() => {});
    else if (rec) { try { rec.stop(); } catch (e) {} rec = null; }
    if (on) { const p = on; on = null; draw(); live(p, ''); }
  }
  async function polish(p) {
    const t = field(p); if (!t || busy) return;
    const ce = t.isContentEditable, before = (ce ? t.innerText : t.value).trim(), beforeHTML = ce ? t.innerHTML : '';
    const imgs = ce ? [...t.querySelectorAll('.rimgw')].map(w => { w.querySelector('.rimc')?.remove(); w.classList.remove('sel'); return w.outerHTML; }) : [];
    if (ce && before && t.querySelector('img,b,i,u,span,font,h2,h3,ul,ol') && !await ask({ title: L('التصحيح يعيد كتابة النص', 'Fixing rewrites the text'), text: L('سيُزال تنسيق النص (الألوان والخط العريض…)، وتنتقل الصور إلى آخر اليومية. يمكنك التراجع بعد التصحيح.', 'Text formatting (colours, bold…) will be removed and photos move to the end. You can undo afterwards.'), ok: L('صحّح', 'Fix it') })) return;
    if (!before) { toast(L('سجّل أو اكتب شيئاً أولاً', 'Record or write something first')); return; }
    if (!sample) { toast(L('التصحيح غير متاح في هذه النافذة', 'Fixing is not available in this view')); return; }
    if (on) stop();
    const d = dia(), btn = document.querySelector(`[data-act=polish][data-p="${p}"]`);
    busy = true; if (btn) { btn.disabled = true; btn.classList.add('busy'); }
    if (ce) t.contentEditable = 'false'; else t.readOnly = true;
    try {
      const prompt = `You clean up a voice-dictated personal journal entry. The writer speaks ${d.name}${d.v === 'msa' ? '' : ' (a spoken dialect, often mixed with French or English words)'}, and the text came from speech recognition, so it has recognition errors.

Rules:
- Keep the writer's own dialect and words. Do NOT translate into Modern Standard Arabic${d.v === 'msa' ? ' (this writer does use it)' : ''}, do NOT make it formal, do NOT summarize, add or remove ideas.
- Write the dialect in Arabic letters as the writer would, with consistent common spelling. Keep French or English words where they were spoken; write them in Latin letters if they are clearly foreign words.
- Fix only what is clearly wrong: misheard words (pick the word that fits the context and the dialect), split or merged words, repeated words, and spelling.
- Add natural punctuation (، . ؟ !) and split into short paragraphs where the topic changes.
- If a word is unclear and you can't tell what was meant, keep it as it is.

Return ONLY the corrected text, nothing before or after it.

Text:
"""
${before}
"""`;
      const r = await sample(prompt, { modelTier: 'default', cache: false });
      const out = String(r.text || '').trim().replace(/^"""\s*|\s*"""$/g, '').trim();
      if (!out || r.truncated) { toast(L('تعذّر التصحيح، حاول مجدداً', 'Could not fix the text, try again')); return; }
      if (ce) t.innerHTML = rteLegacy(out) + imgs.join(''); else t.value = out; jCount(p);
      toast(L('صُحّح النص. راجعه قبل الحفظ.', 'Text fixed. Review it before saving.'), () => { const f = field(p); if (f) { if (ce) f.innerHTML = beforeHTML; else f.value = before; jCount(p); } });
    } catch (err) {
      if (err?.code === 'not_granted') { sample = null; avail(); toast(L('لم يُسمح بالتصحيح التلقائي', 'Fixing was not allowed')); }
      else toast(err?.code === 'rate_limited' ? L('كثرت الطلبات، حاول بعد قليل', 'Too many requests, try again shortly') : L('تعذّر التصحيح، حاول مجدداً', 'Could not fix the text, try again'));
    } finally { busy = false; if (ce) t.contentEditable = 'true'; else t.readOnly = false; if (btn) { btn.disabled = false; btn.classList.remove('busy'); } }
  }
  return { init, toggle, stop, polish, draw, DIALECTS };
})();

/* ================= feedback ================= */
let tT;
function toast(msg, undo, act) {
  const r = $('#toast-root');
  r.innerHTML = `<div class="toast" role="status"><span>${esc(msg)}</span>${act ? `<button data-t="a">${esc(act.label)}</button>` : ''}${undo ? `<button data-t="u">${L('تراجع', 'Undo')}</button>` : ''}</div>`;
  if (undo) r.querySelector('[data-t=u]').onclick = () => { undo(); r.innerHTML = ''; };
  if (act) r.querySelector('[data-t=a]').onclick = () => { r.innerHTML = ''; act.fn(); };
  clearTimeout(tT); tT = setTimeout(() => r.innerHTML = '', act ? 6500 : 4500);
}
function ask({ title, text, ok, danger, typed }) {
  return new Promise(res => {
    const r = $('#modal-root');
    r.innerHTML = `<div class="modal" role="alertdialog" aria-modal="true"><div class="box"><h2>${esc(title)}</h2>${text ? `<p class="muted">${esc(text)}</p>` : ''}${typed ? `<input type="text" id="m-typed" placeholder="${esc(typed)}" autocomplete="off" aria-label="${esc(typed)}">` : ''}<div class="row" style="justify-content:flex-end"><button class="btn line sm" data-m="0">${L('إلغاء', 'Cancel')}</button><button class="btn sm" data-m="1" ${danger ? 'style="background:#B9452D"' : ''}>${esc(ok)}</button></div></div></div>`;
    const done = v => { r.innerHTML = ''; res(v); };
    r.querySelector('[data-m="0"]').onclick = () => done(false);
    r.querySelector('[data-m="1"]').onclick = () => { if (typed && $('#m-typed').value.trim().toLowerCase() !== typed.toLowerCase()) { $('#m-typed').focus(); return; } done(true); };
    r.querySelector('.modal').onclick = e => { if (e.target.classList.contains('modal')) done(false); };
    (typed ? $('#m-typed') : r.querySelector('[data-m="0"]')).focus();
  });
}
function confetti() {
  if (reduce) return;
  const c = $('#confetti'), cols = ['#EE8A5C', '#F7B2B7', '#E9C75A', '#4FA36F', '#7FB3D5', '#C9A6E0'];
  c.innerHTML = [...Array(60)].map(() => `<i style="left:${Math.random() * 100}%;background:${cols[Math.random() * cols.length | 0]};--dx:${(Math.random() * 160 - 80) | 0}px;--r:${(Math.random() * 720) | 0}deg;animation-delay:${(Math.random() * .5).toFixed(2)}s"></i>`).join('');
  setTimeout(() => c.innerHTML = '', 3300);
}
const copyText = (t, msg) => navigator.clipboard.writeText(t).then(() => toast(msg || L('نُسخ', 'Copied')), () => toast(L('تعذّر النسخ', 'Could not copy')));
async function sha(s) {
  try { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('hb:' + s)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''); }
  catch (e) { let h = 0; for (const c of 'hb:' + s) h = (h * 31 + c.charCodeAt(0)) | 0; return 'x' + h; }
}

/* ================= actions ================= */
function cheerIfAllDone() {
  const { k, planned } = todayNums();
  if (planned.length && planned.every(h => H.isDone(h, k)) && ui.cheered !== k) {
    ui.cheered = k; confetti(); toast(L('أتممت كل عادات اليوم. يومك مزهر!', 'Every habit done today. Your day is in bloom!'));
    return true;
  }
}
function setChalDay(id, i) {
  const c = getC(id); if (!c) return;
  const x = H.chal(c);
  if (c.done[i]) delete c.done[i]; else c.done[i] = 1;
  const n = Object.keys(c.done).length;
  if (n >= c.len && c.status !== 'done') { c.status = 'done'; c.completedAt = H.tk(); save('challenges', c); confetti(); openScreen('cdone', c.id); return; }
  if (n < c.len && c.status === 'done') c.status = 'active';
  save('challenges', c);
  if (x.state === 'active' && i === x.cur && c.done[i]) toast(L(`اليوم ${i} من ${c.len}: أحسنت!`, `Day ${i} of ${c.len}: nice work!`));
}
const ACT = {
  pgo: d => { ui.pweek = 0; ui.pday = null; if (ui.route === 'programs') { ui.pid = d.id; render(true); scrollTo(0, 0); } else { ui.pidNext = d.id; location.hash = 'programs'; } },
  pk: d => { ui.pk = d.v; render(true); },
  pset: d => openScreen('pset', d.id),
  ptoggle: d => { const p = getP(d.id); p.active = !p.active; save('programs', p); toast(p.active ? L('عاد البرنامج إلى رئيسيتك', 'The plan is back on Home') : L('أُوقف البرنامج مؤقتاً. سجلّه محفوظ.', 'Plan paused. Its history is kept.')); },
  pdup: d => { const p = getP(d.id); const days = {}; for (let i = 0; i < 7; i++) days[i] = p.days[i].map(x => ({ ...x, id: uid() })); const o = { ...p, id: uid(), name: L(`${p.name} (نسخة)`, `${p.name} (copy)`), days, done: {}, shop: {}, ...(p.q ? { q: { ...p.q, pos: 0, log: {}, start: H.tk() } } : {}), list: shopItems(p).map(x => ({ ...x, id: uid(), done: false })), cheer: '', active: true, order: progs().length, created: Date.now() }; St.put('programs', o); closeScreen(); ui.pid = o.id; ui.pday = null; render(true); scrollTo(0, 0); toast(L('أُنشئت نسخة من البرنامج', 'Plan duplicated')); },
  pshare: d => { const p = getP(d.id), w = weekProg(p), t = L(`أنجزت ${pct(w.p)} من «${p.name}» هذا الأسبوع مع HabitBloom 🌸`, `I've done ${pct(w.p)} of "${p.name}" this week with HabitBloom 🌸`); if (!window.claude && navigator.share) navigator.share({ text: t }).catch(() => {}); else copyText(t, L('نُسخ النص، الصقه حيث تشاء', 'Copied, paste it anywhere')); },
  pback: () => { ui.pid = null; ui.pview = null; render(true); scrollTo(0, 0); },
  qgrade: d => { const p = getP(d.id), k = H.tk(); if (!p?.q?.log?.[k]) return; p.q = { ...p.q, log: { ...p.q.log, [k]: { ...p.q.log[k], g: d.v } } }; save('programs', p); if (d.v === 'w') toast(L('سيعود هذا المقطع في المراجعة خلال الأيام القادمة', 'This passage will come back in your reviews this week')); else toast(L('بارك الله فيك', 'May Allah bless you') + ' 🌸'); },
  pcol: d => { const p = getP(d.id), m = new Set(p.meals || ['l', 'd']); m.has(d.v) ? m.delete(d.v) : m.add(d.v); p.meals = [...m]; St.put('programs', p); render(true); },
  pview: d => { ui.pview = d.v; if (d.wd != null && d.wd !== '') ui.pday = +d.wd; render(true); if (d.wd != null && d.wd !== '') $('#pdaylist')?.scrollIntoView({ block: 'start', behavior: 'smooth' }); },
  padd: d => openScreen('pform', null, { kind: d.kind || 'sport' }),
  pedit: d => openScreen('pform', d.id),
  pdel: async d => { const p = getP(d.id); if (!p) return; if (await ask({ title: L(`حذف «${p.name}»؟`, `Delete "${p.name}"?`), text: L('سيُحذف البرنامج وكل بنوده وسجلّه.', 'The plan, its items and its history will be deleted.'), ok: L('حذف', 'Delete'), danger: 1 })) { closeScreen(); ui.pid = null; remove('programs', d.id, L('حُذف البرنامج', 'Plan deleted')); } },
  pday: d => { ui.pday = +d.v; ui.pview = 'day'; render(true); },
  pweek: d => { ui.pweek = Math.max(-52, Math.min(4, ui.pweek + +d.d)); render(true); },
  piadd: d => openScreen('pitem', d.id, { wd: +d.wd, slot: d.slot || '' }),
  piedit: d => openScreen('pitem', d.id, { wd: +d.wd, it: d.it }),
  pidel: d => { const p = getP(d.id); if (!p) return; const before = JSON.parse(JSON.stringify(S.programs[d.id])); p.days[d.wd] = p.days[d.wd].filter(x => x.id !== d.it); St.put('programs', p); closeScreen(); render(true); toast(L('حُذف من هذا اليوم', 'Removed from this day'), () => { St.put('programs', before); render(true); }); },
  pchk: d => {
    if (d.k > H.tk()) { toast(L('هذا اليوم لم يأتِ بعد', "That day hasn't come yet")); return; }
    const p = getP(d.id); if (!p) return; if (p.kind === 'quran') { qChk(p, d); return; } const m = { ...(p.done[d.k] || {}) };
    if (m[d.it]) delete m[d.it]; else m[d.it] = 1;
    p.done = { ...p.done, [d.k]: m }; if (!Object.keys(m).length) delete p.done[d.k];
    save('programs', p);
    if (m[d.it] && d.k === H.tk()) {
      const mine = itemsOn(p, H.today().getDay()), ck = p.created ? H.key(new Date(p.created)) : '';
      if (p.kind === 'cook') toast(L('بالصحة والعافية!', 'Enjoy your meal!') + ' 🍲');
      else if (mine.length && mine.every(it => m[it.id]) && p.cheer !== d.k) {
        const week = weekDates(0).every(o => o.k < ck || itemsOn(p, o.wd).every(it => p.done[o.k]?.[it.id]));
        St.put('programs', { ...S.programs[p.id], cheer: d.k }); confetti(); openScreen('pwin', p.id, { week });
      } else toast(L('أحسنت!', 'Nice!') + ' ✨');
    }
  },
  pshop: d => openScreen('pshop', d.id),
  pshoptick: d => { const p = getP(d.id); shopSave(p, shopItems(p).map(x => x.id === d.v ? { ...x, done: !x.done } : x)); },
  pshopdel: d => { const p = getP(d.id); shopSave(p, shopItems(p).filter(x => x.id !== d.v)); },
  pshopclear: d => { const p = getP(d.id), l = shopItems(p), n = l.filter(x => x.done).length; if (!n) return; shopSave(p, l.filter(x => !x.done)); toast(L(`حُذف ${n} من المشتريات`, `${n} bought item(s) removed`)); },
  pshopcopy: d => { const p = getP(d.id); copyText(`${L('قائمة المشتريات', 'Shopping list')} · ${p.name}\n` + shopItems(p).map(x => (x.done ? '✓ ' : '• ') + x.t).join('\n'), L('نُسخت قائمة المشتريات', 'Shopping list copied')); },
  pcopyday: d => openScreen('pcopy', d.id, { wd: +d.wd }),
  lf: d => { ui.lf = d.v; ui.lq = ''; ui.ls = 'later'; render(true); scrollTo(0, 0); },
  ls: d => { ui.ls = d.v; render(true); },
  lt: d => { ui.lt = d.v; render(true); },
  ladd: () => { ui.lTypeTouched = false; lLast = ''; openScreen('lform', null, { folder: ui.route === 'library' && ui.lf && ui.lf !== '_none' ? ui.lf : '' }); $('#l-url')?.focus(); },
  lpaste: async () => { try { const t = await navigator.clipboard.readText(); if (t) { $('#lq-url').value = t.trim(); openLinkForm(t); } } catch (e) { toast(L('اسمح باللصق، أو الصق الرابط بنفسك في الخانة.', 'Allow pasting, or paste the link into the box yourself.')); } },
  ldetail: d => { ui.lplay = null; openScreen('ldetail', d.id); },
  ledit: d => { ui.lTypeTouched = true; openScreen('lform', d.id); },
  lplay: d => { ui.lplay = d.id; drawScreen(false); },
  ldone: d => {
    const l = getL(d.id); if (!l) return; const was = { ...S.links[d.id] };
    l.status = l.status === 'done' ? 'later' : 'done'; l.doneAt = l.status === 'done' ? Date.now() : 0; save('links', l);
    toast(l.status === 'done' ? (l.type === 'podcast' ? L('أحسنت! حلقة أخرى انتهت', 'Nice! Another episode done') : L('أحسنت! نُقل إلى «أنهيتها»', 'Nice! Moved to Finished')) + ' 🌸' : L('عاد إلى قائمتك', 'Back on your list'), () => { St.put('links', was); render(true); });
  },
  lfav: d => { const l = getL(d.id); if (!l) return; l.fav = !l.fav; save('links', l); },
  lmove: d => { const l = getL(d.id); if (!l) return; l.folder = d.f; save('links', l); toast(d.f ? L(`نُقل إلى «${getF(d.f).name}»`, `Moved to "${getF(d.f).name}"`) : L('أُخرج من الملف', 'Removed from folder')); },
  lcopy: d => { const l = getL(d.id); if (l) copyText(l.url, L('نُسخ الرابط', 'Link copied')); },
  ldel: async d => { const l = getL(d.id); if (!l) return; if (await ask({ title: L(`حذف «${lTitle(l)}»؟`, `Delete "${lTitle(l)}"?`), ok: L('حذف', 'Delete'), danger: 1 })) {
    if (ui.screen) closeScreen(); remove('links', d.id, isFile(l) ? L('حُذف الكتاب', 'Book deleted') : L('حُذف الرابط', 'Link deleted'));
    if (isFile(l)) setTimeout(() => { if (!S.links?.[l.id]) dropFile(l); }, 9000); } },
  gadd: d => { if (!d.tpl && !goals().length && ui.route !== 'goals') { location.hash = 'goals'; return; } openScreen('gform', null, d.tpl ? { tpl: d.tpl } : null); },
  gtpl: d => openScreen('gform', null, { tpl: d.v }),
  gdl: d => { const e = $('#g-dl'); if (e) e.value = addMonths(H.tk(), +d.m); },
  gdetail: d => openScreen('gdetail', d.id),
  gedit: d => openScreen('gform', d.id),
  gdel: async d => { const g = getG(d.id); if (!g) return; if (await ask({ title: L(`حذف «${g.name}»؟`, `Delete "${g.name}"?`), text: L('ستبقى العادات والبرامج المرتبطة به كما هي.', 'Linked habits and plans stay as they are.'), ok: L('حذف', 'Delete'), danger: 1 })) { closeScreen(); remove('goals', d.id, L('حُذف الهدف', 'Goal deleted')); } },
  gstep: d => { const g = getG(d.id); if (!g) return; const s = g.steps.find(x => x.id === d.s); if (!s) return; s.done = !s.done; s.doneAt = s.done ? Date.now() : 0; St.put('goals', g); drawScreen(false); render(true); if (s.done) toast(gNext(g) ? L('خطوة أخرى نحو هدفك!', 'One more step toward your goal!') + ' 👏' : L('أنهيت كل المراحل! هل حقّقت الهدف؟', 'All steps done! Did you achieve the goal?') + ' 🏆'); },
  gsup: d => { const g = getG(d.id); if (!g) return; const i = g.steps.findIndex(x => x.id === d.s); if (i > 0) { [g.steps[i - 1], g.steps[i]] = [g.steps[i], g.steps[i - 1]]; St.put('goals', g); drawScreen(false); } },
  gsdel: d => { const g = getG(d.id); if (!g) return; g.steps = g.steps.filter(x => x.id !== d.s); St.put('goals', g); drawScreen(false); render(true); },
  gdoc: d => { const g = getG(d.id); if (!g) return; const x = g.docs.find(y => y.id === d.d); if (!x) return; x.st = ((x.st || 0) + 1) % 3; St.put('goals', g); drawScreen(false); render(true); },
  gddel: d => { const g = getG(d.id); if (!g) return; g.docs = g.docs.filter(x => x.id !== d.d); St.put('goals', g); drawScreen(false); render(true); },
  gdocson: d => { ui.gdocs = d.id; drawScreen(false); setTimeout(() => $('#gd-t')?.focus(), 50); },
  glogdel: d => { const g = getG(d.id); if (!g) return; g.log = g.log.filter(x => x.id !== d.x); St.put('goals', g); drawScreen(false); render(true); },
  glink: d => openScreen('glink', d.id),
  gnew: d => { ui.gpre = d.id; ACT[d.a]({}); },
  gopenp: d => { closeScreen(); if (ui.route === 'programs') { ui.pid = d.id; render(true); scrollTo(0, 0); } else { ui.pidNext = d.id; location.hash = 'programs'; } },
  gstatus: d => { const g = getG(d.id); if (!g) return; St.put('goals', { ...g, status: d.v, doneAt: d.v === 'done' ? Date.now() : 0 }); drawScreen(false); render(true); toast(d.v === 'paused' ? L('أُوقف الهدف مؤقتاً', 'Goal paused') : L('عاد الهدف إلى أهدافك النشطة', 'Goal is active again')); },
  gwin: async d => { const g = getG(d.id); if (!g) return; if (await ask({ title: L('هل حقّقت هذا الهدف؟', 'Did you achieve this goal?'), text: g.name, ok: L('نعم، حقّقته!', 'Yes, I did!') })) { St.put('goals', { ...g, status: 'done', doneAt: Date.now() }); render(true); openScreen('gwin', g.id); } },
  grev: () => openScreen('grev'),
  lsec: d => { ui.lsec = d.v; ui.lf = ''; if (location.hash !== '#library') location.hash = 'library'; else render(); window.scrollTo(0, 0); },
  nadd: d => openScreen('nform', null, d.src ? { src: d.src } : null),
  nedit: d => openScreen('nform', d.id),
  ndetail: d => openScreen('ndetail', d.id),
  nf: d => { ui.nf = d.v; render(true); },
  nshuffle: () => { ui.nshift = (ui.nshift || 0) + 1; render(true); },
  npin: d => { const n = getN(d.id); if (!n) return; St.put('notes', { ...n, pin: !n.pin }); render(true); drawScreen(false); toast(n.pin ? L('أُلغي التثبيت', 'Unpinned') : L('ثُبّتت في الأعلى', 'Pinned to the top') + ' 📌'); },
  lcopyn: d => { const n = getN(d.id); if (n) copyText((n.title ? n.title + '\n' : '') + n.text + (nSrc(n) ? '\n— ' + nSrc(n).t : ''), L('نُسخ النص', 'Text copied')); },
  ndel: async d => { const n = getN(d.id); if (!n) return; if (await ask({ title: L('حذف هذه الملاحظة؟', 'Delete this note?'), ok: L('حذف', 'Delete'), danger: 1 })) { if (ui.screen) closeScreen(); remove('notes', d.id, L('حُذفت الملاحظة', 'Note deleted')); } },
  lfopen: async d => {
    const l = getL(d.id); if (!l) return;
    const w = window.open('', '_blank');
    let b = null; try { b = await LIDB.run('get', l.id); } catch (e) { }
    if (!b) { w?.close(); toast(L('لم أجد الملف على هذا الجهاز.', "Couldn't find the file on this device.")); return; }
    const u = URL.createObjectURL(b); if (w) w.location.href = u; else location.href = u;
    setTimeout(() => URL.revokeObjectURL(u), 60000);
  },
  fadd: () => openScreen('fdform'),
  fedit: d => openScreen('fdform', d.id),
  fdel: async d => {
    const f = getF(d.id); if (!f) return; const inside = links().filter(l => l.folder === f.id);
    if (!await ask({ title: L(`حذف ملف «${f.name}»؟`, `Delete the "${f.name}" folder?`), text: inside.length ? L(`لن تُحذف روابطه (${inside.length})، بل تنتقل إلى «بدون ملف».`, `Its ${inside.length} links are kept and move to "Unfiled".`) : L('الملف فارغ.', 'The folder is empty.'), ok: L('حذف الملف', 'Delete folder'), danger: 1 })) return;
    inside.forEach(l => St.put('links', { ...S.links[l.id], folder: '' })); St.del('folders', f.id); closeScreen(); ui.lf = ''; render(true);
    toast(L('حُذف الملف', 'Folder deleted'), () => { St.put('folders', f); inside.forEach(l => St.put('links', { ...S.links[l.id], folder: f.id })); render(true); });
  },
  fstarter: () => {
    [[L('دينية', 'Faith'), 'mosque', '#B8D8C5'], [L('تطوير الذات', 'Self-growth'), 'sprout', '#F5C6A5'], [L('بودكاست', 'Podcasts'), 'music', '#D9C8EA'], [L('تعلّم', 'Learning'), 'book', '#A9D5D2']].forEach(([n, i, c]) => newFolder(n, i, c));
    render(true); toast(L('أُنشئت 4 ملفات. عدّلها كما تحب.', '4 folders created. Rename them as you like.'));
  },
  ttab: d => { ui.ttab = d.v; render(true); },
  treorder: () => { ui.treorder = !ui.treorder; render(true); },
  tip: () => { ui.tip = (ui.tip ?? new Date().getDate()) + 1; render(true); },
  tadd: () => openScreen('tform', null, { name: $('#tq-text')?.value.trim() || '', date: ui.route === 'todo' && ui.ttab === 'upcoming' ? H.key(H.add(H.today(), 1)) : H.tk() }),
  tedit: d => openScreen('tform', d.id),
  tdetail: d => openScreen('tdetail', d.id, { k: d.k }),
  tchk: d => toggleTask(d.id, d.k),
  tsub: d => {
    const t = getT(d.id); if (!t) return;
    const sd = { ...(t.subDone[d.k] || {}) }; if (sd[d.s]) delete sd[d.s]; else sd[d.s] = 1;
    t.subDone = { ...t.subDone, [d.k]: sd }; save('tasks', t);
    const sp = T.subProg(t, d.k);
    if (sp.n && sp.d === sp.n && !t.done[d.k]) toast(L('اكتملت كل الخطوات! هل تضع علامة على المهمة؟', 'All steps done! Mark the task as done?'), null, { label: L('تمّت', 'Done'), fn: () => toggleTask(t.id, d.k) });
  },
  tpri: d => { const t = getT(d.id); t.pri = d.v; save('tasks', t); },
  tpost: d => { const t = getT(d.id); t.date = H.key(H.add(H.today(), +d.d)); save('tasks', t); if (ui.screen?.type === 'tdetail') ui.screen.extra = { k: t.date }; drawScreen(false); toast(+d.d ? L('أُجّلت إلى الغد', 'Moved to tomorrow') : L('نُقلت إلى اليوم', 'Moved to today')); },
  tfocus: d => { setPrefs({ focus: { k: H.tk(), tid: d.id } }); render(); toast(L('صارت تركيز اليوم', "Set as today's focus") + ' ⭐'); },
  tdel: async d => {
    const t = getT(d.id); if (!t) return;
    if (await ask({ title: L(`حذف «${t.name}»؟`, `Delete "${t.name}"?`), text: t.repeat !== 'once' ? L('مهمة متكررة: ستُحذف كل مراتها وسجلّها.', 'A repeating task: all its occurrences and history will be deleted.') : L('ستُحذف نهائياً من قائمتك.', 'It will be removed from your list.'), ok: L('حذف', 'Delete'), danger: 1 }))
      remove('tasks', d.id, L('حُذفت المهمة', 'Task deleted'));
  },
  subadd: () => { const w = $('#t-subs'); w.insertAdjacentHTML('beforeend', subRow({ id: uid(), t: '' })); w.lastElementChild.querySelector('input').focus(); },
  subrm: (d, b) => b.closest('.subrow').remove(),
  tdemo: () => { loadDemoTasks(); render(true); toast(L('أُضيفت مهام تجريبية', 'Sample tasks added')); },
  focus: () => openScreen('focus'),
  focusclear: () => { setPrefs({ focus: null }); closeScreen(); render(true); },
  focusdone: () => { const f = prefs().focus; if (f) { setPrefs({ focus: { ...f, done: !f.done } }); render(true); if (!f.done) { confetti(); toast(L('أنجزت أولوية اليوم! أحسنت', 'You did your one thing today. Well done!') + ' 🌸'); } } },
  hand: d => { setPrefs({ hand: d.v }); document.documentElement.dataset.hand = d.v; render(true); },
  mic: d => Voice.toggle(d.p),
  polish: d => Voice.polish(d.p),
  close: () => { closeScreen(); render(true); },
  bell: () => { const d = dueReminders(); toast(d.length ? L('حان وقت: ', 'Time for: ') + d.map(h => h.name).join(L('، ', ', ')) : L('لا تذكيرات الآن. حدّد وقتاً لأي عادة أو مهمة.', 'No reminders right now. Set a time on any habit.')); },
  hadd: () => openScreen('hform'),
  hedit: d => openScreen('hform', d.id),
  hdetail: d => openScreen('hdetail', d.id),
  hshare: d => { const h = getH(d.id); copyText(L(`عادتي «${h.name}»: سلسلة ${H.curStreak(h, hard())} يوماً مع HabitBloom.`, `My habit "${h.name}": ${H.curStreak(h, hard())}-day streak with HabitBloom.`), L('نُسخ للمشاركة', 'Copied to share')); },
  cal: d => openScreen('cal', d.id || null, { mode: d.mode || (d.id ? 'habit' : 'all') }),
  calnav: d => { const s = ui.screen; s.extra = { ...(s.extra || {}), ym: shiftMonth(s.extra?.ym || H.tk().slice(0, 7), +d.d) }; drawScreen(false); },
  calmode: d => { ui.screen.extra = { ...(ui.screen.extra || {}), mode: d.v }; drawScreen(false); },
  daysum: d => { const r = H.dayScore(habits(), H.parse(d.k), hard()); toast(`${I.long(H.parse(d.k))}: ${r.n}/${r.s}`); },
  hiddenlist: () => openScreen('hidden'),
  check: d => {
    const h = getH(d.id), k = H.tk(), tg = H.target(h), v = H.val(h, k), before = { ...h.done };
    const undo = () => { const x = getH(d.id); if (x) save('habits', { ...x, done: before }); };
    if (H.isDone(h, k)) { delete h.done[k]; save('habits', h); toast(L('أُلغي إنجاز اليوم', 'Unmarked for today'), undo); return; }
    h.done[k] = v + 1; if (h.done[k] >= tg) delete h.rest[k];
    save('habits', h);
    if (!cheerIfAllDone()) toast(h.done[k] >= tg ? L(`أحسنت! «${h.name}» منجزة`, `Nice! "${h.name}" done`) : `${h.done[k]}/${tg} ${h.unit}`, undo);
  },
  dot: d => {
    const h = getH(d.id), k = d.k, day = H.parse(k), st = H.status(h, day, hard());
    if (st === 'done') { delete h.done[k]; if (H.sched(h, day)) h.rest[k] = 1; }
    else if (st === 'rest' && h.rest[k]) delete h.rest[k];
    else { h.done[k] = H.target(h); delete h.rest[k]; }
    save('habits', h);
    toast(`${I.long(day)}: ${stLabel(H.status(h, day, hard()))}`);
  },
  hpreset: d => {
    const p = I.HABITS[+d.i];
    $('#h-name').value = I.name(p);
    const ic2 = document.querySelector(`[name=hicon][value="${p.icon}"]`); if (ic2) { ic2.checked = true; ic2.closest('label').scrollIntoView({ block: 'nearest', inline: 'center' }); }
    $('#h-target').value = p.target || ''; $('#h-unit').value = p.target ? (I.lang === 'ar' ? p.unitAr : p.unitEn) : '';
    if (p.target) $('#h-target').closest('details').open = true;
  },
  hhide: d => { const h = getH(d.id); h.hidden = !h.hidden; save('habits', h); if (ui.screen?.type === 'hform') closeScreen(); toast(h.hidden ? L('أُخفيت العادة. تجدها في «مخفية».', 'Habit hidden. Find it under Hidden.') : L('عادت العادة إلى الرئيسية.', 'Habit is back on Home.')); },
  hdel: async d => { const h = getH(d.id); if (await ask({ title: L(`حذف «${h.name}»؟`, `Delete "${h.name}"?`), text: L('سيُحذف سجلّها كاملاً. يمكنك التراجع خلال ثوانٍ، أو إخفاؤها بدلاً من ذلك.', 'Its whole history goes too. You can undo for a few seconds, or hide it instead.'), ok: L('حذف', 'Delete'), danger: 1 })) { if (ui.screen) closeScreen(); remove('habits', d.id, L('حُذفت العادة', 'Habit deleted')); } },
  hard: () => { const hd = { ...hard() }, k = H.tk(); if (hd[k]) delete hd[k]; else hd[k] = 1; setPrefs({ hard: hd }); render(true); toast(hd[k] ? L('وضع الحد الأدنى مفعّل اليوم. خطوة صغيرة تكفي.', 'Minimum mode on today. A small step is enough.') : L('عدت إلى يومك العادي.', 'Back to your usual day.')); },
  reorder: () => { ui.reorder = !ui.reorder; render(true); },
  cadd: () => openScreen('cform'),
  cedit: d => openScreen('cform', d.id),
  cdetail: d => openScreen('cdetail', d.id),
  cwon: d => openScreen('cdone', d.id),
  cpreset: d => { const p = I.CHALLENGES[+d.i]; $('#c-name').value = I.name(p); document.querySelector(`[name=clen][value="${p.len}"]`).checked = true; const a = document.querySelector(`[name=cart][value="${p.art}"]`); if (a) a.checked = true; updEnd(); },
  ctab: d => { ui.ctab = d.v; render(true); },
  cday: d => setChalDay(d.id, +d.i),
  cpause: d => { const c = getC(d.id); c.pausedAt = H.tk(); save('challenges', c); toast(L('أُوقف التحدي مؤقتاً. تمتد نهايته بعدد أيام التوقف.', 'Paused. The end date moves by the paused days.')); },
  cresume: d => { const c = getC(d.id); c.pausedDays = (c.pausedDays || 0) + Math.max(0, H.diff(c.pausedAt, H.tk())); c.pausedAt = null; save('challenges', c); toast(L('أهلاً بعودتك إلى التحدي!', 'Welcome back to your challenge!')); },
  cabandon: async d => { const c = getC(d.id); if (await ask({ title: L('التخلّي عن التحدي؟', 'Abandon this challenge?'), text: L('سيُنقل إلى «المكتملة» مع ما أنجزته. يمكنك البدء من جديد متى شئت.', 'It moves to Completed with what you achieved. You can start again any time.'), ok: L('التخلّي عنه', 'Abandon') })) { c.status = 'abandoned'; c.pausedAt = null; save('challenges', c); } },
  cdel: async d => { const c = getC(d.id); if (await ask({ title: L(`حذف «${c.name}»؟`, `Delete "${c.name}"?`), ok: L('حذف', 'Delete'), danger: 1 })) remove('challenges', d.id, L('حُذف التحدي', 'Challenge deleted')); },
  crestart: d => { const c = getC(d.id); const n = { id: uid(), name: c.name, len: c.len, note: c.note, art: c.art, start: H.tk(), done: {}, status: 'active', pausedDays: 0, pausedAt: null }; save('challenges', n); openScreen('cdetail', n.id); toast(L('بداية جديدة. اليوم هو اليوم الأول.', 'Fresh start. Today is day one.')); },
  copyshare: d => copyText(shareText(getC(d.id)), L('نُسخ نص الإنجاز، الصقه حيث تشاء', 'Achievement copied, paste it anywhere')),
  jwrite: d => { openScreen('jwrite', d.date || H.tk(), d.mood ? { mood: +d.mood } : null); },
  jsave: d => saveJournal(d.p, !!d.draft),
  edetail: d => openScreen('edetail', d.id),
  edel: async d => { if (await ask({ title: L('حذف هذه التدوينة؟', 'Delete this entry?'), ok: L('حذف', 'Delete'), danger: 1 })) remove('journal', d.id, L('حُذفت التدوينة', 'Entry deleted')); },
  jmonth: d => { ui.jmonth = d.v; render(); },
  jmoodf: d => { ui.jmood = +d.v; render(); },
  lock: () => { ui.unlocked = false; render(true); },
  unlock: async () => { const v = $('#pin-in').value; if (await sha(v) === prefs().pinHash) { ui.unlocked = true; render(true); } else { toast(L('رمز غير صحيح', 'Wrong PIN')); $('#pin-in').value = ''; $('#pin-in').focus(); } },
  range: d => { ui.range = d.v; render(true); },
  itab: d => { ui.itab = d.v; render(true); },
  hometog: d => { const h = new Set(prefs().hideHome || []); h.has(d.v) ? h.delete(d.v) : h.add(d.v); setPrefs({ hideHome: [...h] }); render(true); },
  lang: d => { I.set(d.v); setPrefs({ lang: d.v }); render(true); },
  pinset: () => openScreen('pin'),
  pinremove: async () => { if (await ask({ title: L('إزالة قفل اليوميات؟', 'Remove the journal lock?'), ok: L('إزالة', 'Remove') })) { setPrefs({ pinHash: null }); render(true); toast(L('أُزيل القفل', 'Lock removed')); } },
  export: () => exportData(),
  copyjson: () => copyText(backup(), L('نُسخت بياناتك كنص JSON', 'Your data was copied as JSON')),
  import: () => openScreen('imp'),
  demo: async () => { if (!isEmpty() && !await ask({ title: L('إضافة بيانات تجريبية؟', 'Add sample data?'), text: L('ستُضاف عادات وتحديات وتدوينات تجريبية إلى جانب بياناتك.', 'Sample habits, challenges and entries will be added next to yours.'), ok: L('إضافة', 'Add') })) return; loadDemo(); location.hash = 'today'; render(true); toast(L('أُضيفت البيانات التجريبية', 'Sample data added')); },
  wipe: async () => { const w = L('حذف', 'DELETE'); if (await ask({ title: L('حذف كل بياناتك نهائياً؟', 'Permanently delete all your data?'), text: L(`ستُحذف كل العادات والتحديات والمهام واليوميات وروابط المكتبة والبرامج والإعدادات بلا رجعة. اكتب «${w}» للتأكيد. ننصح بتنزيل نسخة احتياطية أولاً.`, `All habits, challenges, tasks, journal entries, library links, plans and settings will be erased for good. Type ${w} to confirm. Download a backup first if unsure.`), ok: L('حذف نهائي', 'Delete forever'), danger: 1, typed: w })) { St.wipe(); ui.unlocked = false; closeScreen(); ui.onb = 0; drawOnb(); render(true); } },
  replay: () => { ui.onb = 0; drawOnb(); },
  'onb-next': () => { ui.onb++; drawOnb(); },
  'onb-skip': () => { ui.onb = 4; drawOnb(); },
  'onb-lang': d => { I.set(d.v); drawOnb(); render(true); },
  'onb-fresh': () => finishOnb(false),
  'onb-demo': () => finishOnb(true)
};
function saveJournal(p, draft) {
  const form = $(`#${p}-form`); if (!form) return;
  const k = p === 'jw' ? ($('#jw-date').value || H.tk()) : form.dataset.date;
  if (k > H.tk()) { toast(L('لا يمكن الكتابة لتاريخ قادم', "Can't write for a future date")); return; }
  const mood = +(document.querySelector(`[name=${p}-m]:checked`)?.value || 0);
  const ed = $(`#${p}-text`), text = (ed.isContentEditable ? ed.innerText : ed.value).replace(/\n{3,}/g, '\n\n').trim(), html = ed.isContentEditable ? rteClean(ed.innerHTML) : '', grat = [1, 2, 3].map(i => $(`#${p}-g${i}`).value.trim()), ra = $(`#${p}-r`).value.trim();
  const hasImg = /<img/.test(html);
  if (!text && !hasImg && !mood && !grat.some(Boolean) && !ra) { toast(L('اختر مزاجك أو اكتب سطراً أولاً', 'Pick a mood or write a line first')); return; }
  const old = S.journal[k];
  St.put('journal', { id: k, date: k, mood, text, html: text || hasImg ? html : '', grat, reflect: { q: I.pick(I.PROMPTS, H.parse(k)), a: ra }, draft, ts: old?.ts || Date.now(), edited: Date.now() });
  if (p === 'jw' && !draft) { openScreen('edetail', k); render(); }
  else render();
  toast(draft ? L('حُفظت المسودة', 'Draft saved') : L('حُفظت تدوينتك. شكراً لأنك كتبت اليوم.', 'Entry saved. Thank you for writing today.'));
}

/* forms */
document.addEventListener('submit', async e => {
  e.preventDefault();
  const f = e.target;
  if (f.id === 'hform') {
    const name = $('#h-name').value.trim(); if (!name) { $('#h-name').focus(); return; }
    const every = document.querySelector('[name=hfreq]:checked')?.value !== 'custom';
    const days = every ? [0, 1, 2, 3, 4, 5, 6] : [...document.querySelectorAll('[name=hday]:checked')].map(x => +x.value);
    if (!days.length) { toast(L('اختر يوماً واحداً على الأقل', 'Pick at least one day')); return; }
    let color = document.querySelector('[name=hcol]:checked')?.value || COLORS[0];
    if (color === 'custom') color = /^#[0-9a-f]{6}$/i.test($('#h-colc').value) ? $('#h-colc').value : COLORS[0];
    const old = f.dataset.id ? getH(f.dataset.id) : null;
    const o = { ...(old || { id: uid(), done: {}, rest: {}, created: H.tk(), order: allHabits().length, hidden: false }),
      name, days, color, icon: document.querySelector('[name=hicon]:checked')?.value || 'sprout',
      target: Math.max(1, Math.min(99, +$('#h-target').value || 1)), unit: $('#h-unit').value.trim(), reminder: $('#h-rem').value,
      priority: $('#h-pri').checked, min: $('#h-min').value.trim(), why: $('#h-why').value.trim(), goal: goalVal(old) };
    St.put('habits', o); closeScreen(); render(true);
    toast(old ? L('حُفظت التغييرات', 'Changes saved') : L('أُضيفت العادة. البداية أهم خطوة!', 'Habit added. Starting is the biggest step!'));
  } else if (f.id === 'cform') {
    const name = $('#c-name').value.trim(); if (!name) { $('#c-name').focus(); return; }
    const len = +(document.querySelector('[name=clen]:checked')?.value || 30);
    const old = f.dataset.id ? getC(f.dataset.id) : null;
    const maxDone = old ? Math.max(0, ...Object.keys(old.done).map(Number)) : 0;
    if (len < maxDone) { toast(L(`لديك أيام منجزة حتى اليوم ${maxDone}؛ اختر مدة أطول.`, `You have days marked up to day ${maxDone}; pick a longer duration.`)); return; }
    const o = { ...(old || { id: uid(), done: {}, status: 'active', pausedDays: 0, pausedAt: null }), name, len, start: $('#c-start').value || H.tk(), note: $('#c-note').value.trim(), art: document.querySelector('[name=cart]:checked')?.value || 'cupcake', goal: goalVal(old) };
    save('challenges', o); openScreen('cdetail', o.id);
    toast(old ? L('حُفظت التغييرات', 'Changes saved') : L('بدأ التحدي. يوماً بيوم!', 'Challenge started. One day at a time!'));
  } else if (f.id === 'tform') {
    const name = $('#t-name').value.trim(); if (!name) { $('#t-name').focus(); return; }
    const old = f.dataset.id ? getT(f.dataset.id) : null, nodate = $('#t-nodate').checked;
    const date = nodate ? '' : ($('#t-date').value || H.tk());
    let repeat = nodate ? 'once' : document.querySelector('[name=trep]:checked')?.value || 'once';
    let days = [...document.querySelectorAll('[name=tday]:checked')].map(x => +x.value);
    if (repeat === 'custom' && !days.length) days = [H.parse(date).getDay()];
    const subs = [...document.querySelectorAll('#t-subs .subrow')].map(r => ({ id: r.dataset.sid, t: r.querySelector('input').value.trim() })).filter(s => s.t);
    const o = { ...(old || { id: uid(), done: {}, subDone: {}, created: H.tk(), order: tasks().length }), name, desc: $('#t-desc').value.trim(), date, time: nodate ? '' : $('#t-time').value,
      cat: document.querySelector('[name=tcat]:checked')?.value || 'personal', pri: document.querySelector('[name=tpri]:checked')?.value || 'med', repeat, days: repeat === 'custom' ? days : [],
      reminder: $('#t-rem').value, subs, habit: $('#t-habit').value, goal: goalVal(old) };
    if (old && old.date !== date && old.repeat === 'once' && repeat === 'once' && old.done[old.date]) { o.done = { [date || T.ND]: old.done[old.date] }; }
    St.put('tasks', o); const q = $('#tq-text'); if (q && !old) q.value = '';
    openScreen('tdetail', o.id, { k: T.focusKey(T.norm(o), H.tk()) }); render(true);
    toast(old ? L('حُفظت التغييرات', 'Changes saved') : L('أُضيفت المهمة', 'Task added') + ' ✨');
  } else if (f.id === 'tqform') {
    const inp = $('#tq-text'), name = inp.value.trim(); if (!name) { inp.focus(); return; }
    Voice.stop();
    const date = ui.ttab === 'upcoming' ? H.key(H.add(H.today(), 1)) : H.tk();
    const o = { id: uid(), name, date, cat: 'personal', pri: 'med', repeat: 'once', done: {}, subDone: {}, subs: [], created: H.tk(), order: tasks().length };
    St.put('tasks', o); inp.value = ''; render(true); $('#tq-text')?.focus();
    toast(L(`أُضيفت: ${name}`, `Added: ${name}`), () => { St.del('tasks', o.id); render(true); });
  } else if (f.id === 'fform') {
    const sel = document.querySelector('[name=fsel]:checked')?.value || '', text = $('#f-text').value.trim();
    if (!sel && !text) { $('#f-text').focus(); return; }
    const [src, id, it] = sel.split('|');
    setPrefs({ focus: text ? { k: H.tk(), text } : { k: H.tk(), src, id, it } }); closeScreen(); render(true);
    toast(L('ثُبّتت أولوية اليوم. خطوة بخطوة!', 'Focus set. One step at a time!') + ' ⭐');

  } else if (f.id === 'lqform') {
    const inp = $('#lq-url'); if (!inp.value.trim()) { inp.focus(); return; }
    if (openLinkForm(inp.value)) inp.value = '';
  } else if (f.id === 'gform') {
    const name = $('#g-name').value.trim(); if (!name) { toast(L('اكتب هدفك أولاً', 'Write your goal first')); $('#g-name').focus(); return; }
    const old = f.dataset.id ? getG(f.dataset.id) : null, mode = old ? old.mode : document.querySelector('[name=gmode]:checked')?.value || 'steps';
    const target = Math.max(0, +$('#g-target').value || 0);
    if (mode === 'num' && !target) { toast(L('اكتب المبلغ المطلوب', 'Enter the target amount')); $('#g-target').focus(); return; }
    const ln = id => ($(id)?.value || '').split('\n').map(x => x.trim()).filter(Boolean).slice(0, 60);
    if (!old && activeGoals().length >= 5 && !await ask({ title: L('لديك 5 أهداف نشطة', 'You have 5 active goals'), text: L('التركيز على عدد قليل من الأهداف يزيد فرص تحقيقها. هل تضيف هدفاً آخر؟', 'Focusing on a few goals makes them more likely. Add another one anyway?'), ok: L('أضفه', 'Add it') })) return;
    const o = { ...(old || { id: uid(), start: H.tk(), status: 'active', log: [], order: goals().length, created: Date.now(), mode,
        steps: mode === 'steps' ? ln('#g-st').map(t => ({ id: uid(), t: t.slice(0, 120), due: '', done: false, doneAt: 0 })) : [],
        docs: $('#g-hasdocs')?.checked ? ln('#g-dc').map(t => ({ id: uid(), t: t.slice(0, 80), st: 0 })) : [] }),
      name, emoji: document.querySelector('[name=gemo]:checked')?.value || '🎯', cat: document.querySelector('[name=gcat]:checked')?.value || 'self',
      why: $('#g-why').value.trim(), deadline: $('#g-dl').value || '', target, unit: $('#g-unit').value.trim() };
    St.put('goals', o); render(true); openScreen('gdetail', o.id);
    toast(old ? L('حُفظت التغييرات', 'Changes saved') : L('أُضيف الهدف. اربط به ما يخدمه من عادات وبرامج.', 'Goal added. Link the habits and plans that serve it.') + ' 🎯');
  } else if (f.id === 'gnform') {
    const g = getG(f.dataset.id), a = +$('#gn-a').value; if (!g) return; if (!a) { $('#gn-a').focus(); return; }
    g.log = [...g.log, { id: uid(), k: H.tk(), a, note: $('#gn-note').value.trim() }]; St.put('goals', g); drawScreen(false); render(true);
    toast(gSaved(g) >= g.target && g.target ? L('وصلت إلى المبلغ المطلوب!', 'You reached the target!') + ' 🎉' : a > 0 ? L('سُجّل المبلغ. خطوة أقرب!', 'Logged. One step closer!') + ' 💰' : L('سُجّل السحب', 'Withdrawal logged'));
  } else if (f.id === 'gsform') {
    const g = getG(f.dataset.id), t = $('#gs-t').value.trim(); if (!g) return; if (!t) { $('#gs-t').focus(); return; }
    g.steps = [...g.steps, { id: uid(), t: t.slice(0, 120), due: $('#gs-d').value || '', done: false, doneAt: 0 }]; St.put('goals', g); drawScreen(false); render(true); setTimeout(() => $('#gs-t')?.focus(), 50);
  } else if (f.id === 'gdform') {
    const g = getG(f.dataset.id), t = $('#gd-t').value.trim(); if (!g) return; if (!t) { $('#gd-t').focus(); return; }
    g.docs = [...g.docs, { id: uid(), t: t.slice(0, 80), st: 0 }]; St.put('goals', g); drawScreen(false); render(true); setTimeout(() => $('#gd-t')?.focus(), 50);
  } else if (f.id === 'glform') {
    const gid = f.dataset.id, on = new Set([...document.querySelectorAll('[name=gl]:checked')].map(x => x.value));
    for (const c of ['habits', 'programs', 'challenges', 'tasks']) for (const x of Object.values(S[c] || {})) {
      const want = on.has(c + ':' + x.id);
      if (want && x.goal !== gid) St.put(c, { ...x, goal: gid }); else if (!want && x.goal === gid) St.put(c, { ...x, goal: '' });
    }
    render(true); openScreen('gdetail', gid); toast(L('حُفظ الربط', 'Links saved'));
  } else if (f.id === 'grform') {
    const a = $('#gr-a').value.trim(), b = $('#gr-b').value.trim(), c = $('#gr-c').value.trim(); if (!a && !b) { $('#gr-a').focus(); return; }
    const id = weekStart(); St.put('reviews', { ...(S.reviews?.[id] || { id, created: Date.now() }), a, b, c, at: Date.now() });
    closeScreen(); render(true); toast(L('حُفظت مراجعة الأسبوع. أسبوع موفّق!', 'Weekly review saved. Have a good week!') + ' 🌱');
  } else if (f.id === 'nform') {
    const text = $('#n-text').value.trim(); if (!text) { toast(L('اكتب الملاحظة أولاً', 'Write the note first')); $('#n-text').focus(); return; }
    const old = f.dataset.id ? getN(f.dataset.id) : null;
    const o = { ...(old || { id: uid(), created: Date.now() }), text, title: $('#n-title').value.trim(), src: $('#n-src')?.value || '', srcText: $('#n-srct').value.trim(),
      color: document.querySelector('[name=ncol]:checked')?.value || NCOLS[0], pin: $('#n-pin').checked, updated: Date.now() };
    if (o.src && !getL(o.src)) o.src = '';
    St.put('notes', o);
    const back = ui.screen?.extra?.src;
    if (old) openScreen('ndetail', o.id); else if (back && getL(back)) openScreen('ldetail', back); else closeScreen();
    render(true);
    toast(old ? L('حُفظت التغييرات', 'Changes saved') : L('حُفظت في مكتبتي › ملاحظاتي', 'Saved to My library › My notes') + ' 📝');
  } else if (f.id === 'lform' && f.dataset.file) {
    const old = f.dataset.id ? getL(f.dataset.id) : null;
    let folder = document.querySelector('[name=lfold]:checked')?.value || '';
    const nf = $('#l-newf').value.trim();
    if (nf) folder = (folders().find(x => x.name.trim().toLowerCase() === nf.toLowerCase()) || newFolder(nf)).id;
    const base = old || { id: uid(), status: 'later', added: Date.now(), doneAt: 0, host: 'PDF', yt: '' };
    let file = old?.file, url = old?.url;
    if (!old) {
      const fo = ui.lfile; if (!fo) { toast(L('اختر الملف من جديد.', 'Pick the file again.')); closeScreen(); return; }
      const btn = f.querySelector('[type=submit]'); btn.disabled = true; btn.textContent = L('أرفع الملف…', 'Uploading…');
      try { const r = await saveFile(base.id, fo); file = { src: r.src, aid: r.aid || '', name: fo.name.slice(0, 200), size: fo.size }; url = r.url; }
      catch (e) { btn.disabled = false; btn.textContent = L('احفظ في المكتبة', 'Save to library'); toast(e?.message === 'noassets' ? L('رفع الملفات غير متاح هنا.', 'File upload isn’t available here.') : L('لم يُرفع الملف. حاول مرة أخرى.', "The file didn't upload. Try again.")); return; }
      ui.lfile = null;
    }
    const o = { ...base, url, file, type: document.querySelector('[name=ltype]:checked')?.value || 'book', title: $('#l-title').value.trim(), note: $('#l-note').value.trim(), folder, fav: $('#l-fav').checked };
    St.put('links', o);
    if (old) openScreen('ldetail', o.id); else closeScreen();
    render(true);
    toast(old ? L('حُفظت التغييرات', 'Changes saved') : L(`حُفظ الكتاب في ${getF(folder) ? '«' + getF(folder).name + '»' : 'مكتبتك'}`, `Book saved to ${getF(folder) ? '"' + getF(folder).name + '"' : 'your library'}`) + ' 📖');
  } else if (f.id === 'lform') {
    const p = parseLink($('#l-url').value); if (!p) { toast(L('أدخل رابطاً صحيحاً يبدأ بـ https://', 'Enter a valid link starting with https://')); $('#l-url').focus(); return; }
    const old = f.dataset.id ? getL(f.dataset.id) : null;
    const dup = links().find(l => l.id !== old?.id && (l.url === p.url || (p.yt && l.yt === p.yt)));
    if (dup) { toast(L('هذا الرابط محفوظ من قبل', 'This link is already saved')); openScreen('ldetail', dup.id); return; }
    let folder = document.querySelector('[name=lfold]:checked')?.value || '';
    const nf = $('#l-newf').value.trim();
    if (nf) folder = (folders().find(x => x.name.trim().toLowerCase() === nf.toLowerCase()) || newFolder(nf)).id;
    const o = { ...(old || { id: uid(), status: 'later', added: Date.now(), doneAt: 0 }), url: p.url, host: p.host, yt: p.yt, type: document.querySelector('[name=ltype]:checked')?.value || p.type,
      title: $('#l-title').value.trim(), note: $('#l-note').value.trim(), folder, fav: $('#l-fav').checked };
    St.put('links', o); ui.lplay = null;
    if (old) openScreen('ldetail', o.id); else closeScreen();
    render(true);
    toast(old ? L('حُفظت التغييرات', 'Changes saved') : L(`حُفظ في ${getF(folder) ? '«' + getF(folder).name + '»' : 'مكتبتك'}`, `Saved to ${getF(folder) ? '"' + getF(folder).name + '"' : 'your library'}`) + ' 📚');
  } else if (f.id === 'fdform') {
    const name = $('#fd-name').value.trim(); if (!name) { $('#fd-name').focus(); return; }
    const old = f.dataset.id ? getF(f.dataset.id) : null, icon = document.querySelector('[name=fdicon]:checked')?.value, color = document.querySelector('[name=fdcol]:checked')?.value;
    if (folders().some(x => x.id !== old?.id && x.name.trim().toLowerCase() === name.toLowerCase())) { toast(L('لديك ملف بهذا الاسم', 'You already have a folder with that name')); return; }
    if (old) St.put('folders', { ...old, name, icon, color }); else { const n = newFolder(name, icon, color); if (ui.route === 'library') ui.lf = n.id; }
    closeScreen(); render(true); toast(old ? L('حُفظ الملف', 'Folder saved') : L('أُنشئ الملف', 'Folder created'));
  } else if (f.id === 'pform') {
    const old = f.dataset.id ? getP(f.dataset.id) : null, color = document.querySelector('[name=pcol]:checked')?.value;
    const pgoal = goalVal(old);
    if ((old?.kind || document.querySelector('[name=pkind]:checked')?.value) === 'quran') { qSubmit(old, $('#pg-name').value.trim(), color, pgoal); return; }
    const name = $('#pg-name').value.trim(); if (!name) { $('#pg-name').focus(); return; }
    const desc = $('#pg-desc').value.trim();
    if (old) { St.put('programs', { ...S.programs[old.id], name, desc, color, goal: pgoal }); closeScreen(); render(true); toast(L('حُفظ البرنامج', 'Plan saved')); return; }
    const kind = document.querySelector('[name=pkind]:checked')?.value || 'other', ex = document.querySelector('[name=pstart]:checked')?.value === 'ex';
    const days = ex ? progTemplate(kind) : PN({}).days;
    const o = { id: uid(), name, desc, kind, icon: PKINDS()[kind].icon, color, days, done: {}, shop: {}, list: [], active: true, order: progs().length, created: Date.now(), goal: pgoal };
    St.put('programs', o); closeScreen(); ui.pweek = 0; ui.pday = null;
    if (ui.route === 'programs') { ui.pid = o.id; render(true); scrollTo(0, 0); } else { ui.pidNext = o.id; location.hash = 'programs'; }
    toast(ex ? L('أُنشئ البرنامج من مثال. عدّله كما يناسبك.', 'Plan created from an example. Make it yours.') : L('أُنشئ البرنامج. أضف بنود كل يوم.', 'Plan created. Add items to each day.'));
  } else if (f.id === 'psform') {
    const p = getP(f.dataset.id), inp = $('#ps-t'); if (!p) return;
    const ts = inp.value.split(/[,،؛;\n]/).map(x => x.trim()).filter(Boolean); if (!ts.length) { inp.focus(); return; }
    shopSave(p, [...shopItems(p), ...ts.map(t => ({ id: uid(), t: t.slice(0, 200), done: false }))]);
    setTimeout(() => $('#ps-t')?.focus(), 50);
  } else if (f.id === 'piform') {
    const t = $('#pi-t').value.trim(); if (!t) { $('#pi-t').focus(); return; }
    const p = getP(f.dataset.id); if (!p) return;
    const v = { t, note: $('#pi-note')?.value.trim() || '', time: $('#pi-time')?.value || '', slot: document.querySelector('[name=pislot]:checked')?.value || '', ing: '', ic: document.querySelector('[name=piic]:checked')?.value || '' };
    if (f.dataset.it) { const wd = +f.dataset.wd; p.days[wd] = p.days[wd].map(x => x.id === f.dataset.it ? { ...x, ...v } : x); }
    else { const ds = [...document.querySelectorAll('[name=piday]:checked')].map(x => +x.value); if (!ds.length) { toast(L('اختر يوماً واحداً على الأقل', 'Pick at least one day')); return; } ds.forEach(wd => p.days[wd] = [...p.days[wd], { id: uid(), ...v }]); }
    St.put('programs', p); closeScreen(); render(true); toast(f.dataset.it ? L('حُفظ', 'Saved') : L('أُضيف', 'Added') + ' ✨');
  } else if (f.id === 'pcform') {
    const p = getP(f.dataset.id), from = +f.dataset.wd, ds = [...document.querySelectorAll('[name=pcday]:checked')].map(x => +x.value);
    if (!ds.length) { toast(L('اختر يوماً واحداً على الأقل', 'Pick at least one day')); return; }
    const rep = $('#pc-rep').checked;
    ds.forEach(wd => p.days[wd] = [...(rep ? [] : p.days[wd]), ...p.days[from].map(x => ({ ...x, id: uid() }))]);
    St.put('programs', p); closeScreen(); render(true); toast(L(`نُسخ إلى ${ds.length} أيام`, `Copied to ${ds.length} days`));
  } else if (f.id === 'jt-form') saveJournal('jt', false);
  else if (f.id === 'jw-form') saveJournal('jw', false);
  else if (f.id === 'pinform') {
    const a = $('#pin1').value, b = $('#pin2').value;
    if (!/^\d{4,6}$/.test(a)) { toast(L('الرمز من 4 إلى 6 أرقام', 'PIN must be 4 to 6 digits')); return; }
    if (a !== b) { toast(L('الرمزان غير متطابقين', "PINs don't match")); return; }
    setPrefs({ pinHash: await sha(a) }); ui.unlocked = true; closeScreen(); render(true); toast(L('اليوميات محمية الآن', 'Your journal is now locked'));
  } else if (f.id === 'impform') {
    let data; try { data = JSON.parse($('#imp-text').value); } catch (err) { toast(L('المحتوى ليس نسخة صالحة', 'That is not a valid backup')); return; }
    let n = 0;
    for (const c of ['habits', 'challenges', 'journal', 'tasks', 'links', 'folders', 'programs', 'notes', 'goals', 'reviews']) for (const o of Array.isArray(data[c]) ? data[c] : []) if (o && typeof o === 'object' && typeof o.id === 'string') { St.put(c, o); n++; }
    if (data.settings && typeof data.settings === 'object') setPrefs({ name: String(data.settings.name || prefs().name || ''), lang: data.settings.lang === 'en' ? 'en' : prefs().lang || I.lang, hard: data.settings.hard || prefs().hard || {} });
    closeScreen(); render(true); toast(L(`استُورد ${n} عنصراً`, `Imported ${n} items`));
  }
});
document.addEventListener('click', e => {
  const go = e.target.closest('[data-go]');
  if (go) { location.hash = go.dataset.go; return; }
  const b = e.target.closest('[data-act]');
  if (!b || !ready) return;
  const f = ACT[b.dataset.act];
  if (f) { e.preventDefault(); f(b.dataset, b); }
});
document.addEventListener('input', e => {
  const t = e.target;
  if (t.id === 'jq') { ui.jq = t.value; render(); }
  else if (t.id === 'lq') { ui.lq = t.value; render(true); }
  else if (t.id === 'nq') { ui.nq = t.value; render(true); }
  else if (t.name === 'gmode') { $('#g-num')?.classList.toggle('hide', t.value !== 'num'); $('#g-steps')?.classList.toggle('hide', t.value !== 'steps'); }
  else if (t.id === 'g-hasdocs') $('#g-docs')?.classList.toggle('hide', !t.checked);
  else if (t.name === 'ncol') { const b = t.closest('form')?.querySelector('.nedit'); if (b) b.style.setProperty('--nc', t.value); }
  else if (t.name === 'pkind' && ui.screen?.type === 'pform' && !ui.screen.arg) { const n = $('#pg-name').value; ui.screen.extra = { kind: t.value }; drawScreen(false); $('#pg-name').value = n; }
  else if (t.id === 'l-url') lUrlInput(false);
  else if (t.name === 'ltype') { ui.lTypeTouched = true; lPreview(); }
  else if (t.id === 'jt-text') jCount('jt');
  else if (t.id === 'jw-text') jCount('jw');
  else if (t.name === 'hfreq') { $('#h-days').classList.toggle('off', t.value !== 'custom'); if (t.value !== 'custom') document.querySelectorAll('[name=hday]').forEach(x => x.checked = true); }
  else if (t.id === 'h-colc') { const r = document.querySelector('[name=hcol][value=custom]'); r.checked = true; t.parentNode.style.background = t.value; }
  else if (t.name === 'trep') $('#t-days').classList.toggle('off', t.value !== 'custom');
  else if (t.id === 't-nodate') { ['#t-date', '#t-time'].forEach(s => $(s).disabled = t.checked); const rf = $('#t-repf'); rf.style.opacity = t.checked ? .5 : ''; rf.style.pointerEvents = t.checked ? 'none' : ''; }
  else if (t.closest?.('#cform')) updEnd();
  else if (t.closest?.('.qf')) qCalc();
});
document.addEventListener('toggle', e => { const d = e.target; if (d.matches?.('details.tsec')) { ui.fold = { ...(ui.fold || {}), [d.dataset.sec]: !d.open }; } }, true);
document.addEventListener('change', e => {
  const t = e.target;
  if (/^j[tw]-(img|cam)$/.test(t.id)) { const fs = [...(t.files || [])]; t.value = ''; rteAddImages(t.id.slice(0, 2), fs); return; }
  if (t.id === 'jmsel') { ui.jmonth = t.value; render(); return; }
  if (t.id === 'l-file') {
    const fo = t.files?.[0]; t.value = ''; if (!fo) return;
    if (!/pdf$/i.test(fo.type) && !/\.pdf$/i.test(fo.name)) { toast(L('اختر ملف PDF.', 'Choose a PDF file.')); return; }
    if (fo.size > 32 * 1048576) { toast(L('الملف أكبر من 32 ميغابايت.', 'The file is larger than 32 MB.')); return; }
    ui.lfile = fo;
    openScreen('lform', null, { type: 'book', host: 'PDF', title: fo.name.replace(/\.pdf$/i, '').replace(/[_-]+/g, ' ').trim().slice(0, 200), file: { name: fo.name, size: fo.size }, folder: ui.route === 'library' && ui.lf && ui.lf !== '_none' ? ui.lf : '' });
    return;
  }
  if (t.id === 'p-name') { setPrefs({ name: t.value.trim() }); toast(L('حُفظ الاسم', 'Name saved')); }
  else if (t.id === 'p-dialect') { setPrefs({ dialect: t.value }); toast(L('حُفظت اللهجة', 'Dialect saved')); }
  else if (t.id === 'jw-date' && t.value) {
    if (S.journal[t.value]) { ui.screen.arg = t.value; drawScreen(false); }
    else { $('#jw-form').dataset.date = t.value; $('.screen .bar h2').textContent = I.long(H.parse(t.value)); }
  } else if (t.id === 'imp-file' && t.files[0]) t.files[0].text().then(x => { $('#imp-text').value = x; });
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { if ($('#modal-root').innerHTML) return; if (ui.screen) { closeScreen(); render(true); } }
  if (e.key === 'Enter' && e.target.id === 'pin-in') ACT.unlock();
  const g = e.target.closest?.('[data-grip]');
  if (g && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
    e.preventDefault();
    const isT = !!g.closest('.task'), sel = isT ? '#tlist .task' : '#hlist .habit', at = isT ? 'tid' : 'hid';
    const ids = [...document.querySelectorAll(sel)].map(x => x.dataset[at]), id = g.closest(isT ? '.task' : '.habit').dataset[at], i = ids.indexOf(id), j = i + (e.key === 'ArrowUp' ? -1 : 1);
    if (j < 0 || j >= ids.length) return;
    [ids[i], ids[j]] = [ids[j], ids[i]]; (isT ? saveTOrder : saveOrder)(ids);
    document.querySelector(`[data-${at}="${CSS.escape(id)}"] [data-grip]`)?.focus();
  }
});
/* drag to reorder */
document.addEventListener('pointerdown', e => {
  const g = e.target.closest('[data-grip]'); if (!g) return;
  e.preventDefault();
  const card = g.closest('.habit, .task');
  dragging = { card, list: card.parentNode, sel: card.classList.contains('task') ? '.task' : '.habit' };
  card.classList.add('drag');
  try { g.setPointerCapture(e.pointerId); } catch (err) {}
});
document.addEventListener('pointermove', e => {
  if (!dragging) return;
  const { card, list } = dragging;
  let before = null;
  for (const s of list.querySelectorAll(dragging.sel)) { if (s === card) continue; const r = s.getBoundingClientRect(); if (e.clientY < r.top + r.height / 2) { before = s; break; } }
  if (before) { if (card.nextElementSibling !== before) list.insertBefore(card, before); } else if (list.lastElementChild !== card) list.appendChild(card);
});
const endDrag = () => {
  if (!dragging) return;
  dragging.card.classList.remove('drag');
  const isT = dragging.sel === '.task', ids = [...dragging.list.querySelectorAll(dragging.sel)].map(x => isT ? x.dataset.tid : x.dataset.hid);
  dragging = null; (isT ? saveTOrder : saveOrder)(ids);
};
document.addEventListener('pointerup', endDrag);
document.addEventListener('pointercancel', endDrag);
function saveTOrder(ids) {
  ids.forEach((id, i) => { const t = getT(id); if (t && t.order !== i) { t.order = i; St.put('tasks', t); } });
  render(true);
}
function saveOrder(ids) {
  ids.forEach((id, i) => { const h = getH(id); if (h && h.order !== i) { h.order = i; St.put('habits', h); } });
  render(true);
}

/* ================= backup & sample data ================= */
function toggleTask(id, k) {
  const t = getT(id); if (!t) return;
  const was = t.done[k], before = { ...t.done };
  if (was) delete t.done[k]; else t.done[k] = Date.now();
  save('tasks', t);
  const undo = () => { const x = getT(id); if (x) save('tasks', { ...x, done: before }); };
  if (was) { toast(L('أُلغي الإنجاز', 'Marked as not done'), undo); return; }
  const tn = taskNums();
  if (k === H.tk() && tn.n && tn.d === tn.n && ui.tcheered !== k) { ui.tcheered = k; confetti(); toast(L('أنجزت كل مهام اليوم! رائع', 'Every task for today is done. Wonderful!') + ' 🎉', undo); return; }
  const hb = t.habit && getH(t.habit);
  if (hb && k === H.tk() && !H.isDone(hb, k)) toast(L(`أحسنت! وعادة «${hb.name}»؟`, `Nice! And your habit "${hb.name}"?`), undo, { label: L('سجّلها', 'Tick it'), fn: () => ACT.check({ id: hb.id }) });
  else toast(L('أحسنت! مهمة منجزة', 'Nice! Task done') + ' ✨', undo);
}
function loadDemoTasks() {
  const ar = I.lang === 'ar', t = H.today(), k = H.tk(), D = n => H.key(H.add(t, n)), base = tasks().length;
  const read = allHabits().find(h => h.icon === 'book-open');
  const L2 = (a, e) => ar ? a : e;
  const list = [
    { name: L2('تحضير ملخص أمراض القلب', 'Prepare cardiology summary'), cat: 'study', pri: 'high', date: k, time: '09:00', done: 1 },
    { name: L2('شراء مستلزمات البيت', 'Buy household supplies'), cat: 'home', date: k, time: '11:00', done: 1 },
    { name: L2('مراجعة مفردات الفرنسية', 'Review French vocabulary'), cat: 'study', date: k, time: '17:00', desc: L2('20 كلمة جديدة من الدرس الخامس', '20 new words from lesson five') },
    { name: L2('ترتيب ملفات الدراسة', 'Organize study files'), cat: 'personal', pri: 'low', date: k },
    { name: L2('قراءة الفصل الثالث', 'Read chapter 3'), cat: 'personal', date: k, done: 1, habit: read?.id || '' },
    { name: L2('تنظيف غرفة الجلوس', 'Clean the living room'), cat: 'home', date: k, done: 1, desc: L2('مكان مرتّب، عقل هادئ', 'A tidy space, a calm mind') },
    { name: L2('شراء هدية لابنتي', 'Buy a gift for my daughter'), cat: 'personal', date: k, desc: L2('سعادة صغيرة', 'Little happiness') },
    { name: L2('المشي 30 دقيقة', 'Walk 30 minutes'), cat: 'health', repeat: 'daily', date: D(-20), time: '18:30', past: .7, done: 1 },
    { name: L2('مكالمة العائلة', 'Call the family'), cat: 'personal', repeat: 'weekly', date: D(-27), past: .9 },
    { name: L2('التحضير للامتحان', 'Prepare for the exam'), cat: 'study', pri: 'high', date: D(3), time: '08:00', reminder: '07:30',
      subs: [L2('مراجعة أمراض القلب', 'Review cardiology'), L2('حل 20 سؤالاً متعدد الخيارات', 'Solve 20 MCQs'), L2('مراجعة الأخطاء', 'Review mistakes'), L2('تحضير ملخص', 'Prepare summary')], subDoneN: 2 },
    { name: L2('دفع فاتورة الإنترنت', 'Pay the internet bill'), cat: 'home', pri: 'high', date: D(-2) },
    { name: L2('تقرير العمل الشهري', 'Monthly work report'), cat: 'work', repeat: 'monthly', date: D(-40), past: 1 },
    { name: L2('موعد طبيب الأسنان', 'Dentist appointment'), cat: 'health', date: D(5), time: '15:00' },
    { name: L2('تعلّم وصفة جديدة', 'Learn a new recipe'), cat: 'other', pri: 'low', date: '' },
    { name: L2('شراء دفتر جديد', 'Buy a new notebook'), cat: 'personal', pri: 'low', date: D(-4), doneOn: D(-4) },
    { name: L2('إرسال البريد للأستاذة', 'Email the professor'), cat: 'work', date: D(-1), doneOn: D(-1) },
    { name: L2('تمارين التمدد', 'Stretching'), cat: 'health', repeat: 'custom', days: [1, 3, 5], date: D(-30), past: .8 }
  ];
  let seed = 7; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  let focusId = '';
  list.forEach((s, i) => {
    const subs = (s.subs || []).map(x => ({ id: uid(), t: x }));
    const o = T.norm({ id: 'demo-t' + i + uid(), name: s.name, desc: s.desc || '', date: s.date, time: s.time || '', cat: s.cat, pri: s.pri || 'med', repeat: s.repeat || 'once', days: s.days || [], reminder: s.reminder || '', subs, habit: s.habit || '', created: s.date && s.date < k ? s.date : k, order: base + i });
    if (s.past) for (let d = H.parse(o.date); H.key(d) < k; d = H.add(d, 1)) { const dk = H.key(d); if (T.occurs(o, dk) && rnd() < s.past) o.done[dk] = Date.now() - 1; }
    if (s.done && T.occurs(o, k)) o.done[k] = Date.now();
    if (s.doneOn) o.done[s.doneOn] = Date.now() - 2;
    if (s.subDoneN) o.subDone[o.date] = Object.fromEntries(subs.slice(0, s.subDoneN).map(x => [x.id, 1]));
    if (i === 2) focusId = o.id;
    St.put('tasks', o);
  });
  if (!(prefs().focus?.k === k)) setPrefs({ focus: { k, tid: focusId } });
}

function backup() {
  const p = { ...prefs() }; delete p.pinHash;
  return JSON.stringify({ app: 'HabitBloom', version: 3, exported: new Date().toISOString(), habits: Object.values(S.habits), challenges: Object.values(S.challenges), journal: Object.values(S.journal), tasks: Object.values(S.tasks || {}), links: Object.values(S.links || {}), folders: Object.values(S.folders || {}), programs: Object.values(S.programs || {}), notes: Object.values(S.notes || {}), goals: Object.values(S.goals || {}), reviews: Object.values(S.reviews || {}), settings: p }, null, 2);
}
async function exportData() {
  const data = backup();
  try {
    const dl = await window.claude?.use?.('downloads');
    if (dl) { await dl.save({ filename: `habitbloom-backup-${H.tk()}.json`, data }); toast(L('نُزّلت النسخة الاحتياطية', 'Backup downloaded')); return; }
  } catch (e) { if (e && /cancel|declin|abort/i.test(String(e.message || e))) return; }
  if (!window.claude) {
    try {
      const f = new File([data], `habitbloom-backup-${H.tk()}.json`, { type: 'application/json' });
      if (navigator.canShare?.({ files: [f] })) { await navigator.share({ files: [f], title: 'HabitBloom' }); return; }
      const u = URL.createObjectURL(f), el = document.createElement('a'); el.href = u; el.download = f.name; document.body.append(el); el.click(); el.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000);
      toast(L('نُزّلت النسخة الاحتياطية', 'Backup downloaded')); return;
    } catch (e) { if (e?.name === 'AbortError') return; }
  }
  copyText(data, L('التنزيل غير متاح هنا، فنُسخت بياناتك كنص JSON', 'Download unavailable here, so your data was copied as JSON'));
}
function loadDemo() {
  const t = H.today(), ar = I.lang === 'ar';
  let seed = 11; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  const base = allHabits().length;
  const spec = [
    { i: 0, p: .92, days: [0, 1, 2, 3, 4, 5, 6], streak: 12, today: 1, color: '#5B9BD5', why: ar ? 'نسخة أذكى منّي' : 'A smarter you' },
    { i: 1, p: .75, days: [0, 1, 2, 3, 4, 5, 6], streak: 4, todayVal: 8, reminder: '10:00', color: '#E9B949' },
    { i: 2, p: .7, days: [0, 2, 4, 6], streak: 3, color: '#A780C8' },
    { i: 3, p: .6, days: [0, 1, 2, 3, 4, 5, 6], streak: 2, priority: true, min: ar ? 'دقيقتان من التنفّس' : '2 minutes of breathing', reminder: '21:30', color: '#3E9B63' }
  ];
  spec.forEach((s, n) => {
    const p = I.HABITS[s.i];
    const h = H.normHabit({ id: 'demo-h' + n + uid(), name: I.name(p), icon: p.icon, color: s.color, days: s.days, target: p.target || 1, unit: p.target ? (ar ? p.unitAr : p.unitEn) : '', created: H.key(H.add(t, -80)), order: base + n, reminder: s.reminder || '', priority: !!s.priority, min: s.min || '', why: s.why || '' });
    const past = [];
    for (let j = 1; j <= 80; j++) { const d = H.add(t, -j); if (s.days.includes(d.getDay())) past.push(H.key(d)); }
    past.forEach((k, idx) => {
      if (idx < s.streak) h.done[k] = H.target(h);
      else if (idx === s.streak) return;
      else if (rnd() < s.p - (idx > 30 ? .15 : 0)) h.done[k] = H.target(h);
    });
    if (s.i === 2) { const d = H.add(t, -9); if (s.days.includes(d.getDay())) { delete h.done[H.key(d)]; h.rest[H.key(d)] = 1; } }
    if (s.today) h.done[H.tk()] = H.target(h);
    if (s.todayVal) h.done[H.tk()] = s.todayVal;
    St.put('habits', h);
  });
  const cs = ar
    ? [['تحدي بدون سكر', 30, 17, 'أعتني بصحتي أكثر', 'cupcake', [9]], ['قراءة 30 كتاباً', 30, 6, 'نسخة أذكى منّي', 'books', [3]], ['المشي كل يوم', 21, 48, 'لأستعيد نشاطي', 'flower-l', []], ['الاستيقاظ مبكراً', 66, 30, 'صباحات هادئة', 'mug', [4, 11]]]
    : [['No sugar challenge', 30, 17, 'Take better care of your health', 'cupcake', [9]], ['Read 30 books', 30, 6, 'A smarter you', 'books', [3]], ['Walk every day', 21, 48, 'To get my energy back', 'flower-l', []], ['Wake up early', 66, 30, 'Calm mornings', 'mug', [4, 11]]];
  cs.forEach(([name, len, ago, note, a, skip], n) => {
    const c = { id: 'demo-c' + n + uid(), name, len, note, art: a, start: H.key(H.add(t, -ago)), done: {}, status: 'active', pausedDays: 0, pausedAt: null };
    const upto = n === 2 ? len : n === 3 ? 19 : ago + 1;
    for (let i = 1; i <= upto; i++) if (!skip.includes(i)) c.done[i] = 1;
    if (n === 2) { c.status = 'done'; c.completedAt = H.key(H.add(t, -27)); }
    if (n === 3) c.pausedAt = H.key(H.add(t, -10));
    St.put('challenges', c);
  });
  const J = ar ? [
    [5, 'ممتنّة وسعيدة\nيوم لطيف، شعرت بالحماس وأنهيت مهامي قبل الظهر ومشيت نصف ساعة.', ['عائلة محبّة', 'صحة جيدة', 'قهوة الصباح بهدوء'], 'أنهيت الفصل الثالث من كتابي'],
    [2, 'متعب قليلاً\nكان في رأسي الكثير اليوم. فعّلت وضع الحد الأدنى واكتفيت بالتأمل.', ['أنني لم أستسلم', 'دعم صديقتي', 'كوب شاي دافئ'], 'سأنام قبل الحادية عشرة الليلة'],
    [4, 'يوم منتج\nأنجزت الكثير من المهام وشعرت أن الأمور تحت السيطرة.', ['بيت هادئ', 'وجبة لذيذة', 'نوم كافٍ'], ''],
    [5, 'إنجاز يستحق الاحتفال\nأتممت تحدي المشي 21 يوماً! لم أتوقع أن أستمر كل هذه المدة.', ['جسدي الذي يتحسّن', 'الطقس الجميل', 'عائلتي'], 'أنني لم أفوّت يوماً واحداً'],
    [3, 'يوم عادي\nكثير من العمل وقليل من الوقت لنفسي. قرأت عشر صفحات فقط.', ['عملي', 'صوت المطر', 'أفراح صغيرة'], ''],
    [4, 'تعلّمت شيئاً جديداً\nحضرت درساً وفهمت معظم الحوار لأول مرة.', ['معلّمة صبورة', 'فضولي', 'وقت الفراغ'], 'أن الاستمرار أهم من السرعة'],
    [1, 'يوم صعب\nأخبار مقلقة في العمل. الكتابة هنا ساعدتني على تفريغ رأسي.', ['مكان أكتب فيه', 'صديق اتصل في الوقت المناسب', ''], '']
  ] : [
    [5, 'Grateful & happy\nA nice day, I feel motivated. Finished my tasks before noon and walked for half an hour.', ['A loving family', 'Good health', 'A quiet morning coffee'], 'I finished chapter three of my book'],
    [2, 'A bit tired\nLots on my mind today. I switched on minimum mode and just meditated.', ["That I didn't give up", "My friend's support", 'A warm cup of tea'], "I'll sleep before 11 tonight"],
    [4, 'Productive day\nI completed many tasks and things felt under control.', ['A quiet home', 'A tasty dinner', 'Enough sleep'], ''],
    [5, 'A win worth celebrating\nI finished the 21-day walking challenge! I did not expect to keep going this long.', ['My body getting stronger', 'Lovely weather', 'My family'], "I didn't miss a single day"],
    [3, 'An ordinary day\nLots of work and little time for me. I only read ten pages.', ['My job', 'The sound of rain', 'Little joys'], ''],
    [4, 'Learned something new\nI took a lesson and understood most of the dialogue for the first time.', ['A patient teacher', 'My curiosity', 'Free time'], 'Consistency beats speed'],
    [1, 'A hard day\nWorrying news at work. Writing here helped me empty my head.', ['A place to write', 'A friend who called at the right time', ''], '']
  ];
  [1, 2, 3, 5, 6, 8, 9, 11, 13, 14, 16, 18, 20, 23, 25, 27].forEach((ago, n) => {
    const k = H.key(H.add(t, -ago)), [mood, text, grat, ra] = J[n % J.length];
    St.put('journal', { id: k, date: k, mood, text, grat, reflect: { q: I.pick(I.PROMPTS, H.parse(k)), a: ra }, draft: false, ts: Date.now(), edited: Date.now() });
  });
  loadDemoTasks();
  setPrefs({ demo: true, onboarded: true });
}

/* ================= boot ================= */
const hot = window.claude?.hot;
function formVals() {
  const o = {};
  document.querySelectorAll('#screen-root input, #screen-root textarea, #screen-root select, #onb-root input, #jt-form input, #jt-form textarea, #tq-text, #lq-url').forEach(e => {
    if (e.type === 'password' || e.type === 'file') return;
    if (e.type === 'radio') { if (e.checked) o['r:' + e.name] = e.value; }
    else if (e.id) o[e.id] = e.type === 'checkbox' ? e.checked : e.value;
  });
  return o;
}
function applyVals(o) {
  for (const k in o) {
    if (k.startsWith('r:')) { const e = document.querySelector(`input[name="${CSS.escape(k.slice(2))}"][value="${CSS.escape(String(o[k]))}"]`); if (e) e.checked = true; continue; }
    const e = document.getElementById(k); if (!e) continue;
    if (e.type === 'checkbox') e.checked = o[k]; else e.value = o[k];
  }
  const f = document.querySelector('[name=hfreq]:checked'); if (f) $('#h-days').classList.toggle('off', f.value !== 'custom');
  jCount('jt'); jCount('jw'); updEnd();
}
hot?.snapshot?.(() => ({ route: ui.route, screen: ui.screen, form: formVals(), onb: ui.onb, ctab: ui.ctab, itab: ui.itab, range: ui.range, ttab: ui.ttab, lf: ui.lf, pid: ui.pid }));

async function start(d) {
  d = d || {};
  const t0 = Date.now();
  I.set(d.lang || 'ar');
  await St.init(why => { if (why === 'error') toast(L('تعذّر الحفظ، حاول مجدداً', 'Could not save, try again')); else render(); });
  ready = true;
  I.set(prefs().lang || 'ar');
  Voice.init();
  Object.assign(ui, { ctab: d.ctab || 'active', itab: d.itab || 'overview', range: d.range || 'month', ttab: d.ttab || 'today', lf: d.lf || '', pid: d.pid || null });
  // A fresh launch always opens on Home; only an in-place update (hot data) keeps the place.
  if (d.route == null && location.hash && location.hash !== '#today') history.replaceState(null, '', location.pathname + location.search + '#today');
  const h = location.hash.slice(1); ui.route = ROUTES.includes(h) ? h : 'today';
  let shared = null;
  try { const q = new URLSearchParams(location.search); const raw = [q.get('url'), q.get('text'), q.get('title')].filter(Boolean).join(' '); if (raw) { shared = { raw, title: q.get('title') && !/^https?:/i.test(q.get('title')) ? q.get('title') : '' }; history.replaceState(null, '', location.pathname + '#library'); ui.route = 'library'; } } catch (e) {}
  render(true);
  if (shared) openLinkForm(shared.raw, shared.title);
  else if (d.screen && SCREENS[d.screen.type]) { ui.screen = d.screen; drawScreen(true); }
  if (d.onb != null) { ui.onb = d.onb; drawOnb(); }
  else if (!prefs().onboarded && isEmpty()) { ui.onb = 0; drawOnb(); }
  if (d.form) applyVals(d.form);
  setTimeout(() => { $('#splash').classList.add('out'); setTimeout(() => $('#splash').remove(), 500); }, Math.max(0, 1000 - (Date.now() - t0)));
  setInterval(() => { if (!ui.screen && (ui.route === 'today' || ui.route === 'todo') && !document.activeElement?.matches('input,textarea')) render(true); }, 60000);
}
addEventListener('hashchange', route);
// Back after a while away: return to Home, unless a form with typing in progress is open.
let hiddenAt = 0;
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { hiddenAt = Date.now(); return; }
  if (!ready || !hiddenAt || Date.now() - hiddenAt < 3 * 60000) return;
  hiddenAt = 0;
  if (ui.onb != null || $('#modal-root')?.children.length) return;
  if (ui.screen && $('#screen-root form')) return;
  if (ui.screen) closeScreen();
  if (ui.route !== 'today') location.hash = 'today'; else render(true);
  scrollTo(0, 0);
});
document.addEventListener('error', e => { const t = e.target; if (t?.tagName === 'IMG' && t.parentNode?.classList?.contains('lth')) { t.parentNode.classList.add('noimg'); t.remove(); } }, true);
addEventListener('claude:export', e => e.detail.setRows('#view', entries().map(x => ({ [L('التاريخ', 'Date')]: x.date, [L('المزاج', 'Mood')]: moodOf(x.mood) ? I.name(moodOf(x.mood)) : '', [L('التدوينة', 'Entry')]: x.text, [L('الامتنان', 'Gratitude')]: (x.grat || []).filter(Boolean).join(', ') }))));
hot?.ready ? hot.ready(start) : start(hot?.data ?? {});
}
