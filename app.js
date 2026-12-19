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
const ROUTES = ['today', 'challenges', 'journal', 'insights', 'settings'];
const art = (n, cls = 'art', st = '') => `<img class="${cls}" src="img/${ARTS.includes(n) || ['vase', 'logo', 'woman', 'flowers-c1', 'flowers-c2', 'leaves'].includes(n) ? n : 'cupcake'}.webp" alt="" ${st ? `style="${st}"` : ''}>`;
const chev = () => `<span class="flip">${ic('chevron-right')}</span>`;
const arrow = () => `<span class="flip" style="display:inline-flex">${ic('chevron-right', 'sm')}</span>`;

let ready = false, dragging = null;
const ui = { route: 'today', screen: null, reorder: false, ctab: 'active', itab: 'overview', jq: '', jmonth: '', jmood: 0,
  range: 'month', unlocked: false, onb: null, cheered: '' };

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
const isEmpty = () => !Object.keys(S.habits).length && !Object.keys(S.challenges).length && !Object.keys(S.journal).length;
const moodOf = v => I.MOODS.find(m => m.v === +v);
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
function renderTabs() {
  const T = [['today', 'house', L('الرئيسية', 'Home')], ['challenges', 'trophy', L('التحديات', 'Challenges')], ['journal', 'notebook-pen', L('اليوميات', 'Journal')], ['insights', 'chart-column', L('الإحصاءات', 'Insights')]];
  $('#tabs').innerHTML = T.map(t => `<a href="#${t[0]}" ${ui.route === t[0] ? 'aria-current="page"' : ''}><span class="ic">${ic(t[1])}</span><span>${t[2]}</span></a>`).join('');
}
function render(full) {
  if (!ready || dragging) return;
  document.documentElement.dataset.hand = prefs().hand || 'marhey';
  renderTabs();
  if (!full && ui.route === 'journal' && $('#jt-form')) { $('#jhist').innerHTML = jHistory(); }
  else {
    const a = document.activeElement, aid = a && a.id && $('#view').contains(a) ? a.id : null;
    let sel = null; try { if (aid && a.selectionStart != null) sel = [a.selectionStart, a.selectionEnd]; } catch (e) {}
    $('#view').innerHTML = VIEWS[ui.route]();
    AFTER[ui.route]?.();
    if (aid) { const n = document.getElementById(aid); if (n) { n.focus(); try { sel && n.setSelectionRange(...sel); } catch (e) {} } }
  }
  if (ui.screen && SCREENS[ui.screen.type]?.live) drawScreen(false);
}
function route() {
  const h = location.hash.slice(1);
  ui.route = ROUTES.includes(h) ? h : 'today';
  if (ui.screen) closeScreen();
  render(true);
  scrollTo(0, 0);
}

/* ================= TODAY ================= */
function todayNums() {
  const t = H.today(), k = H.tk(), hs = habits(), hd = hard();
  const planned = hs.filter(h => !H.isRest(h, t, k, hd) || H.isDone(h, k));
  const doneN = planned.filter(h => H.isDone(h, k)).length;
  return { t, k, hs, hd, planned, doneN, p: planned.length ? doneN / planned.length : 0 };
}
function dueReminders() {
  const n = new Date(), hm = `${String(n.getHours()).padStart(2, '0')}:${String(n.getMinutes()).padStart(2, '0')}`;
  return habits().filter(h => h.reminder && h.reminder <= hm && H.status(h, H.today(), hard()) === 'pending');
}
function vToday() {
  const { t, k, hs, hd, planned, doneN, p } = todayNums(), pr = prefs(), isHard = !!hd[k];
  const streak = Math.max(0, ...hs.map(h => H.curStreak(h, hd)));
  const activeC = chals().filter(c => H.chal(c).state === 'active').length;
  const jd = entries().filter(e => !e.draft).length;
  const msg = !planned.length ? L('يوم هادئ', 'A calm day') : p === 1 ? L('يوم مكتمل', 'All done') + ' ' + emo('🌸') : p >= .5 ? L('أحسنت!', 'Well done!') + ' ' + emo('🎉') : p > 0 ? L('بداية جميلة', 'Nice start') + ' ' + emo('🌱') : L('لنبدأ', "Let's begin") + ' ' + emo('🌱');
  const due = dueReminders();
  const sky = `<section class="sky"><div class="top"><div class="hello"><p>${greet()}${pr.name ? L('،', ',') : ''}</p><h1>${pr.name ? esc(pr.name) : L('أهلاً بك', 'Welcome')} ${emo('💕')}</h1></div>
    <div class="acts"><button class="ibtn" data-act="bell" aria-label="${L('التذكيرات', 'Reminders')}">${ic('bell')}${due.length ? '<i class="dot-n"></i>' : ''}</button><button class="ibtn" data-go="settings" aria-label="${L('الإعدادات', 'Settings')}">${ic('settings')}</button></div></div>
    <div class="mid">${ring(p, '', `<b>${Math.round(p * 100)}%</b><span>${L('اليوم', 'Today')}</span><small>${msg}</small>`)}${art('vase', 'art vase')}</div></section>
  <div class="stats"><div class="stat"><div class="n">${emo('🔥')}${streak}</div><span>${L('السلسلة الحالية', 'Current streak')}</span></div><div class="stat"><div class="n">${emo('🏆')}${activeC}</div><span>${L('تحديات نشطة', 'Active challenges')}</span></div><div class="stat"><div class="n">${emo('✏️')}${jd}</div><span>${L('أيام مدوّنة', 'Journal days')}</span></div></div>
  <div class="quote"><p>“${esc(I.pick(I.QUOTES, t))}” ${emo('❤️')}</p></div>`;
  if (!allHabits().length) return sky + `<div class="card empty">${art('mug')}<h2>${L('ابدأ بعادة واحدة صغيرة', 'Start with one small habit')}</h2><p>${L('العادات الكبيرة تبدأ صغيرة. أضف عادة، واضغط دائرتها كل يوم تنجزها فيه.', 'Big habits start small. Add one and tap its circle each day you do it.')}</p><button class="btn" data-act="hadd">${ic('plus', 'sm')}${L('أضف أول عادة', 'Add your first habit')}</button><button class="btn line" data-act="demo">${L('جرّب ببيانات تجريبية', 'Try with sample data')}</button></div>` + localNote();
  const pri = hs.filter(h => h.priority);
  const hardCard = `<div class="card hard ${isHard ? 'on' : ''}">${emo('🌿')}<div class="tx"><b>${L('اليوم أحتاج الحد الأدنى فقط', 'Today, I just need the minimum')}</b><span>${isHard ? (pri.length ? L('تبقى عادات الأولوية فقط، والباقي لا يكسر سلسلتك.', 'Only priority habits count today; the rest won\'t break streaks.') : L('لم تحدّد عادة أولوية بعد: افتح عادة وفعّل «أولوية في اليوم الصعب».', 'No priority habit yet: edit one and turn on "Priority on hard days".')) : L('يوم ثقيل؟ حافظ على الاستمرارية بأقل جهد.', 'Heavy day? Keep the thread going with less.')}</span></div><button class="switch" role="switch" aria-checked="${isHard}" data-act="hard" aria-label="${L('وضع اليوم الصعب', 'Hard day mode')}"></button></div>`;
  const remind = due.length ? `<div class="remind">${emo('🔔')}<span>${L('حان وقت:', 'Time for:')} <b>${due.map(h => esc(h.name)).join(L('، ', ', '))}</b></span></div>` : '';
  const list = hs.map(h => ({ h, st: H.status(h, t, hd) }));
  if (!ui.reorder) list.sort((a, b) => (a.st === 'rest') - (b.st === 'rest'));
  const hidden = allHabits().length - hs.length;
  return sky + remind + `<div class="sect"><h2>${emo('☀️')} ${L('عادات اليوم', "Today's habits")}</h2><div class="row"><span class="cnt">${emo('☀️')}${doneN} / ${planned.length}</span><button class="ibtn" data-act="reorder" aria-pressed="${ui.reorder}" aria-label="${L('إعادة الترتيب', 'Reorder')}" style="${ui.reorder ? 'background:var(--deep);color:#fff' : ''}">${ic(ui.reorder ? 'check' : 'grip-vertical')}</button></div></div>
  ${ui.reorder ? `<p class="small muted">${L('اسحب المقبض لتغيير الترتيب، أو استخدم أسهم لوحة المفاتيح.', 'Drag the handle to reorder, or use arrow keys.')}</p>` : ''}
  <div class="hlist" id="hlist">${list.map(o => habitCard(o.h, t, k, hd, isHard)).join('')}</div>
  <div class="addrow"><button class="btn sm" data-act="hadd">${ic('plus', 'sm')}${L('عادة جديدة', 'New habit')}</button>${hidden ? `<button class="btn soft sm" data-act="hiddenlist">${ic('eye-off', 'sm')}${L(`مخفية (${hidden})`, `Hidden (${hidden})`)}</button>` : ''}</div>
  ${hardCard}${localNote()}`;
}
const localNote = () => St.mode === 'local' ? `<p class="small muted" style="text-align:center">${L('بياناتك محفوظة على هذا الجهاز فقط. خذ نسخة احتياطية من الإعدادات بين حين وآخر.', 'Your data is saved on this device only. Make a backup from Settings now and then.')}</p>` : '';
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
function vJournal() {
  const right = `<button class="ibtn" data-act="cal" data-mode="mood" aria-label="${L('التقويم', 'Calendar')}">${ic('calendar-days')}</button>`;
  const left = prefs().pinHash ? `<button class="ibtn" data-act="lock" aria-label="${L('قفل', 'Lock')}">${ic('lock')}</button>` : '<span></span>';
  const head = bar(`${L('يومياتي', 'Journal')} ${emo('🌿')}`, left, right);
  if (prefs().pinHash && !ui.unlocked) return head + `<div class="card empty">${art('openbook')}<h2>${L('يومياتك محمية', 'Your journal is locked')}</h2><p>${L('أدخل رمزك السرّي للمتابعة.', 'Enter your PIN to continue.')}</p><input type="password" id="pin-in" inputmode="numeric" maxlength="6" autocomplete="off" aria-label="PIN" style="max-width:200px;text-align:center;letter-spacing:.4em;font-size:22px"><button class="btn" data-act="unlock">${ic('lock', 'sm')}${L('فتح', 'Unlock')}</button></div>`;
  const k = H.tk(), e = S.journal[k] || {};
  return head + `<form class="form" id="jt-form" data-date="${k}">${writerBody('jt', k, e, 0)}</form>
   <div id="jhist" style="display:grid;gap:12px">${jHistory()}</div>`;
}
function writerBody(p, k, e, mood) {
  const m = +(mood || e.mood || 0), q = I.pick(I.PROMPTS, H.parse(k));
  return `<div class="card" style="display:grid;gap:14px"><h2 style="text-align:center">${k === H.tk() ? L('كيف تشعر اليوم؟', 'How are you feeling today?') : esc(I.long(H.parse(k)))}</h2>
   <div class="moods">${I.MOODS.map(o => `<label><input type="radio" name="${p}-m" value="${o.v}" ${o.v === m ? 'checked' : ''}><span class="face emo">${o.e}</span><span>${esc(I.name(o))}</span></label>`).join('')}</div>
   <label style="display:block;position:relative"><span class="sr" style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)">${L('يومياتي', 'My entry')}</span><textarea class="hand paper" id="${p}-text" maxlength="6000" placeholder="${L('اكتب عن يومك…', 'Write about your day…')}">${esc(e.text || '')}</textarea><span class="small muted" id="${p}-count" style="position:absolute;bottom:10px;inset-inline-end:16px"></span></label>
   <p class="vlive" id="${p}-live" aria-live="polite"></p>
   <p class="vhint">${ic('mic', 'sm')}<span>${L('للكتابة بصوتك: اضغط على ميكروفون لوحة المفاتيح في هاتفك وتكلّم، ثم اضغط «صحّح النص». لتغيير لغة الإملاء إلى الدارجة: إعدادات لوحة المفاتيح ← الكتابة بالصوت ← اللغات.', 'To write by voice: tap the microphone on your phone keyboard and speak, then tap “Fix the text”.')}</span></p>
   <div class="vbar"><button type="button" class="mic" data-act="mic" data-p="${p}" aria-pressed="false">${ic('mic')}<span>${L('سجّل بصوتك', 'Speak your entry')}</span></button><button type="button" class="btn soft sm polish" data-act="polish" data-p="${p}">${ic('sparkles', 'sm')}${L('صحّح النص', 'Fix the text')}</button></div></div>
  <div style="display:grid;gap:10px"><h2>${L('3 أشياء أنا ممتنّ لها:', "3 things I'm grateful for:")}</h2><div class="grat">${[1, 2, 3].map(i => `<div class="g"><span class="num">${i}</span><input type="text" class="hand" id="${p}-g${i}" maxlength="120" value="${esc(e.grat?.[i - 1] || '')}" placeholder="${[L('عائلة محبّة…', 'A loving family…'), L('صحة جيدة…', 'Good health…'), L('أفراح صغيرة…', 'Little joys…')][i - 1]}" aria-label="${L('امتنان', 'Gratitude')} ${i}" style="border-radius:999px;min-height:44px;padding:9px 16px"></div>`).join('')}</div></div>
  <details class="refl-d" ${e.reflect?.a ? 'open' : ''}><summary class="refl" style="cursor:pointer;list-style:none">${emo('💡')}<span><b>${L('تأمّل اليوم', 'Daily reflection')}</b><span>${esc(q)}</span></span>${chev()}</summary><textarea class="hand" id="${p}-r" maxlength="1000" style="min-height:90px;margin-top:10px" aria-label="${esc(q)}" placeholder="${L('اختياري', 'Optional')}">${esc(e.reflect?.a || '')}</textarea></details>
  <div class="two"><button type="button" class="btn line" data-act="jsave" data-p="${p}" data-draft="1">${ic('bookmark' in ICONS ? 'bookmark' : 'feather', 'sm')}${L('حفظ كمسودة', 'Save draft')}</button><button type="submit" class="btn">${ic('check', 'sm')}${L('حفظ التدوينة', 'Save entry')}</button></div>
  ${e.edited ? `<p class="small muted" style="text-align:center">${e.draft ? L('مسودة محفوظة', 'Draft saved') : L('محفوظة', 'Saved')} ${emo('🌸')}</p>` : ''}`;
}
function jHistory() {
  const all = entries().filter(x => x.date !== H.tk() || x.draft === undefined || true);
  if (!all.length) return `<div class="card empty">${art('openbook')}<p>${L('صفحاتك السابقة ستظهر هنا. سطر واحد يكفي للبداية.', 'Your past pages will gather here. One line is enough to start.')}</p></div>`;
  const months = [...new Set(all.map(x => x.date.slice(0, 7)))].slice(0, 12);
  const q = ui.jq.trim().toLowerCase();
  const res = all.filter(x => (!ui.jmonth || x.date.startsWith(ui.jmonth)) && (!ui.jmood || x.mood === ui.jmood) &&
    (!q || [x.text, ...(x.grat || []), x.reflect?.a].join(' ').toLowerCase().includes(q)));
  return `<h2>${L('يومياتي السابقة', 'My journal')}</h2>
   <label class="search">${ic('search', 'sm')}<input type="search" id="jq" placeholder="${L('ابحث في يومياتك…', 'Search in your journal…')}" value="${esc(ui.jq)}" aria-label="${L('بحث', 'Search')}"></label>
   <div class="months"><button data-act="jmonth" data-v="" aria-pressed="${!ui.jmonth}">${L('الكل', 'All')}</button>${months.map(m => `<button data-act="jmonth" data-v="${m}" aria-pressed="${ui.jmonth === m}">${esc(H.parse(m + '-01').toLocaleDateString(I.loc(), { month: 'short' }))}</button>`).join('')}</div>
   <div class="months">${[0, ...I.MOODS.map(m => m.v)].map(v => `<button data-act="jmoodf" data-v="${v}" aria-pressed="${ui.jmood === v}" aria-label="${v ? esc(I.name(moodOf(v))) : L('كل الحالات', 'All moods')}">${v ? emo(moodOf(v).e, 'font-size:20px') : L('كل الحالات', 'All moods')}</button>`).join('')}</div>
   <div class="elist">${res.length ? res.map(entryRow).join('') : `<p class="muted" style="text-align:center;padding:14px">${L('لا نتائج مطابقة.', 'No matching entries.')}</p>`}</div>`;
}
function entryRow(x) {
  const d = H.parse(x.date), m = moodOf(x.mood);
  const title = (x.text || '').split('\n')[0].slice(0, 60) || (m ? I.name(m) : L('تدوينة', 'Entry'));
  const ex = (x.text || '').split('\n').slice(1).join(' ').slice(0, 90) || (x.grat || []).filter(Boolean).join(L('، ', ', '));
  return `<button class="card entry" data-act="edetail" data-id="${esc(x.id || x.date)}"><span class="dt"><span>${esc(d.toLocaleDateString(I.loc(), { month: 'short' }))}</span><b>${d.getDate()}</b></span><span class="face emo">${m?.e || '📝'}</span><span class="tx hand"><b>${esc(title)}${m && m.v >= 4 ? ' ' + emo('💗') : ''}</b><span>${x.draft ? `<span class="badge l">${L('مسودة', 'Draft')}</span> ` : ''}${esc(ex)}</span></span>${chev()}</button>`;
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
  const head = bar(L('الإحصاءات', 'Insights'), '<span></span>', `<button class="ibtn" data-act="cal" aria-label="${L('التقويم', 'Calendar')}">${ic('calendar-days')}</button>`);
  if (isEmpty()) return head + `<div class="card empty">${art('openbook')}<p>${L('ستظهر رسومك البيانية بعد أن تسجّل أول عادة أو تدوينة.', 'Your charts appear once you log your first habit or entry.')}</p><button class="btn line" data-act="demo">${L('جرّب ببيانات تجريبية', 'Try with sample data')}</button></div>`;
  const tabs = `<div class="pills">${[['overview', L('نظرة عامة', 'Overview')], ['habits', L('العادات', 'Habits')], ['challenges', L('التحديات', 'Challenges')]].map(([v, l]) => `<button data-act="itab" data-v="${v}" aria-pressed="${ui.itab === v}">${l}</button>`).join('')}</div>`;
  return head + tabs + ({ overview: insOverview, habits: insHabits, challenges: insChallenges }[ui.itab])();
}
function insOverview() {
  const hs = habits(), hd = hard(), days = H.rangeDays(ui.range), n = days.length;
  const ov = H.overall(hs, days, hd);
  const prev = H.overall(hs, days.map(d => H.add(d, -n)), hd);
  const delta = ov != null && prev != null ? Math.round((ov - prev) * 100) : null;
  const buckets = 8, per = Math.max(1, Math.floor(n / buckets));
  const spark = [...Array(buckets)].map((_, i) => H.overall(hs, days.slice(n - per * (buckets - i), n - per * (buckets - i - 1)), hd) || 0);
  const won = chals().filter(c => H.chal(c).state === 'done').length;
  const active = new Set(entries().filter(e => !e.draft).map(e => e.date));
  allHabits().forEach(h => Object.keys(h.done).forEach(k => H.isDone(h, k) && active.add(k)));
  const ms = entries().filter(e => e.mood && e.date >= H.key(days[0]));
  return `<div class="card" style="display:grid;gap:14px"><div class="spread"><h2>${L('تقدّمك', 'Your progress')}</h2></div>
   <div class="pills" style="background:none;box-shadow:none;padding:0">${[['week', L('هذا الأسبوع', 'This week')], ['month', L('هذا الشهر', 'This month')], ['year', L('هذه السنة', 'This year')]].map(([v, l]) => `<button data-act="range" data-v="${v}" aria-pressed="${ui.range === v}" style="min-height:36px;font-size:13.5px">${l}</button>`).join('')}</div>
   <div class="prog-top">${ring(ov || 0, 'lt', `<b>${pct(ov)}</b><small>${L('الالتزام العام', 'Overall commitment')}</small>`)}<div class="delta">${delta == null ? `<span class="small muted">${L('لا بيانات كافية للمقارنة بعد', 'Not enough data to compare yet')}</span>` : `<b class="${delta < 0 ? 'neg' : ''}">${delta >= 0 ? '+' : ''}${delta}% ${ic(delta >= 0 ? 'chart-column' : 'minus', 'sm')}</b><span class="small muted">${L('مقارنة بالفترة السابقة', 'vs the previous period')}</span>`}<div class="spark">${spark.map(v => `<i style="height:${Math.max(6, v * 100)}%"></i>`).join('')}</div></div></div></div>
  <div class="card"><div class="spread"><h2>${L('تطوّر المزاج', 'Mood trend')}</h2><span class="small muted">${L(`${ms.length} تدوينة`, `${ms.length} entries`)}</span></div>${ms.length ? `<svg class="mood-svg" id="moodsvg" role="img" aria-label="${L('رسم المزاج', 'Mood chart')}"></svg>` : `<p class="muted small" style="padding:20px 0">${L('اختر مزاجك عند كتابة اليوميات ليظهر هنا.', 'Pick a mood when you journal to see it here.')}</p>`}</div>
  <div class="tiles"><div class="card tile">${emo('🏆')}<div><b>${won}</b><span>${L('تحديات مكتملة', 'Challenges completed')}</span></div></div><div class="card tile">${emo('📅')}<div><b>${active.size}</b><span>${L('مجموع الأيام', 'Total days')}</span></div></div></div>`;
}
function insHabits() {
  const hs = habits(), hd = hard(), days = H.rangeDays(ui.range), n = days.length;
  const rates = hs.map(h => ({ h, r: H.rate(h, n, hd) })).filter(o => o.r != null).sort((a, b) => b.r - a.r);
  const row = o => `<div class="r" style="--c:${esc(o.h.color)}"><span class="hic emo">${hEmoji(o.h)}</span><b style="font-weight:600">${esc(o.h.name)}</b><b>${pct(o.r)}</b><span class="prog"><i style="width:${o.r * 100}%;background:${esc(o.h.color)}"></i></span></div>`;
  const bars = H.rangeDays('week').map(d => { const r = H.dayScore(hs, d, hd); return { v: r.s ? r.n / r.s : null, l: I.wd(d.getDay()), t: I.long(d) }; });
  return `<div class="card"><h2 style="margin-bottom:12px">${L('هذا الأسبوع', 'This week')}</h2><div class="bars">${bars.map(b => `<div title="${esc(b.t)}: ${pct(b.v)}"><em><i class="${b.v == null ? 'none' : b.v < .5 ? 'lo' : ''}" style="height:${b.v == null ? 3 : Math.max(4, b.v * 100)}%"></i></em><span>${esc(b.l)}</span></div>`).join('')}</div></div>
  <div class="card"><h2 style="margin-bottom:12px">${L('الأكثر انتظاماً', 'Most consistent')}</h2><div class="hrank">${rates.slice(0, 3).map(row).join('') || `<p class="muted small">${L('لا بيانات بعد.', 'No data yet.')}</p>`}</div>
   ${rates.length > 3 ? `<h2 style="margin:18px 0 12px">${L('تحتاج اهتماماً', 'Need some care')}</h2><div class="hrank">${rates.slice(3).slice(-3).reverse().map(row).join('')}</div>` : ''}</div>
  <div class="card"><h2 style="margin-bottom:12px">${L('خريطة العادات: آخر 18 أسبوعاً', 'Your habit map: last 18 weeks')}</h2>${heat(d => { const r = H.dayScore(hs, d, hd); return r.n ? (r.n / r.s < .34 ? 'l1' : r.n / r.s < .67 ? 'l2' : r.n < r.s ? 'l3' : 'l4') : ''; })}
   <div class="legend"><span><i style="background:#2C7A55"></i>${L('ممتاز', 'Great')}</span><span><i style="background:#AFD3A3"></i>${L('جيد', 'Good')}</span><span><i style="background:#EADFDB"></i>${L('فائت', 'Missed')}</span></div></div>`;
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
  <div class="card" style="display:grid;gap:14px"><div class="row">${art('logo', '', 'width:64px;height:64px')}<div><h2>${p.name ? esc(p.name) : L('مرحباً', 'Hello')} ${emo('💕')}</h2><p class="small muted">${St.mode === 'db' ? L('بياناتك محفوظة في حسابك وخاصة بك وحدك', 'Your data is saved privately in your account') : L('بياناتك محفوظة على هذا الجهاز فقط', 'Your data is saved on this device only')}</p></div></div>
   <label class="field"><span>${L('اسمك', 'Your name')}</span><input type="text" id="p-name" maxlength="40" value="${esc(p.name || '')}" placeholder="${L('كيف نناديك؟', 'What should we call you?')}"></label>
   <div class="field"><span>${L('اللغة', 'Language')}</span><div class="pills">${[['ar', 'العربية'], ['en', 'English']].map(([v, l]) => `<button data-act="lang" data-v="${v}" aria-pressed="${I.lang === v}">${l}</button>`).join('')}</div></div>
   <div class="field"><span>${L('خط اليوميات', 'Journal font')}</span><div class="pills hands">${[['ruqaa', 'خط الرقعة', 'Ruqaa'], ['marhey', 'خط عفوي', 'Casual'], ['none', 'خط عادي', 'Plain']].map(([v, ar, en]) => `<button data-act="hand" data-v="${v}" data-hand-demo="${v}" aria-pressed="${(p.hand || 'marhey') === v}">${L(ar, en)}</button>`).join('')}</div></div>
   <label class="field"><span>${L('لهجة التسجيل الصوتي', 'Voice journal dialect')}</span><select id="p-dialect">${Voice.DIALECTS.map(o => `<option value="${o.v}" ${(p.dialect || 'ma') === o.v ? 'selected' : ''}>${esc(L(o.ar, o.en))}</option>`).join('')}</select></label></div>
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
const VIEWS = { today: vToday, challenges: vChallenges, journal: vJournal, insights: vInsights, settings: vSettings };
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
function closeScreen() { ui.screen = null; $('#screen-root').innerHTML = ''; }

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
   <details class="opt" ${v.why ? 'open' : ''}><summary class="optrow">${emo('✨')}<span>${L('دافعك', 'Your motto')}</span><span class="chev flip">${ic('chevron-right')}</span></summary><div class="body"><input type="text" id="h-why" maxlength="60" value="${esc(v.why || '')}" placeholder="${L('مثلاً: نسخة أذكى منّي', 'e.g. A smarter you')}" aria-label="${L('دافعك', 'Your motto')}"></div></details></div>
  ${h ? `<div class="two"><button type="button" class="btn soft" data-act="hhide" data-id="${esc(h.id)}">${ic(h.hidden ? 'eye' : 'eye-off', 'sm')}${h.hidden ? L('إظهار', 'Show') : L('إخفاء مؤقتاً', 'Hide for now')}</button><button type="button" class="btn danger" data-act="hdel" data-id="${esc(h.id)}">${ic('trash2', 'sm')}${L('حذف', 'Delete')}</button></div>` : ''}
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
   <label class="field"><span style="font-size:14.5px">${emo('💗')} ${L('السبب (اختياري)', 'Reason (optional)')}</span><input type="text" id="c-note" maxlength="140" value="${esc(v.note)}" placeholder="${L('نسخة أكثر صحة وسعادة منّي', 'A healthier and happier me')}"></label></div>
  <div class="field"><span>${L('اختر صورة', 'Pick an illustration')}</span><div class="opts">${ARTS.map(a => `<label><input type="radio" name="cart" value="${a}" ${a === (v.art || 'cupcake') ? 'checked' : ''} aria-label="${a}"><span style="display:block;width:64px;height:64px;border-radius:18px;background:#fffaf8;box-shadow:0 2px 8px rgba(150,90,80,.12);padding:4px">${art(a, '', 'width:100%;height:100%;object-fit:contain')}</span></label>`).join('')}</div></div>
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
  return sbar(esc(I.long(H.parse(k))), `<span class="ibtn">${emo('🌿', 'font-size:22px')}</span>`) + `<form class="form" id="jw-form" data-date="${k}">
   <label class="field"><span style="font-size:14px">${L('التاريخ', 'Date')}</span><input type="date" id="jw-date" value="${k}" max="${H.tk()}"></label>
   ${writerBody('jw', k, e, extra?.mood)}</form>`;
}
function jCount(p) {
  const t = $(`#${p}-text`); if (!t) return;
  $(`#${p}-count`).textContent = `${t.value.length}/6000`;
}
function sEDetail(id) {
  const e = S.journal[id]; if (!e) return null;
  const d = H.parse(e.date), m = moodOf(e.mood), g = (e.grat || []).filter(Boolean);
  const w = (e.text || '').trim().split(/\s+/).filter(Boolean).length;
  return sbar(esc(I.short(d)), `<button class="ibtn" data-act="jwrite" data-date="${esc(e.date)}" aria-label="${L('تعديل', 'Edit')}">${ic('pencil')}</button>`) +
  `<div class="card"><div class="row" style="flex-wrap:nowrap"><span class="emo" style="font-size:46px">${m?.e || '📝'}</span><div><h2>${esc(I.full(d))}</h2><p class="muted small">${m ? esc(I.name(m)) : ''}${e.draft ? ' · ' + L('مسودة', 'Draft') : ''} · ${I.plural(w, 'كلمة واحدة', 'كلمتان', 'كلمات', 'word', 'words')}</p></div></div>${e.text ? `<p class="prose hand paper" style="margin-top:16px">${esc(e.text)}</p>` : ''}</div>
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
const SCREENS = {
  hform: { draw: sHForm }, hdetail: { live: 1, draw: sHDetail }, hidden: { live: 1, draw: sHidden }, cal: { live: 1, draw: sCal },
  cform: { draw: sCForm, after: updEnd }, cdetail: { live: 1, draw: sCDetail }, cdone: { draw: sCDone },
  jwrite: { draw: sJWrite, after: () => jCount('jw') }, edetail: { live: 1, draw: sEDetail }, pin: { draw: sPin }, imp: { draw: sImport }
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
    const v = t.value;
    t.value = (v && !/\s$/.test(v) && !/^\s/.test(txt) ? v + ' ' : v) + (v ? txt : txt.trimStart());
    t.scrollTop = t.scrollHeight; jCount(p);
  }
  function live(p, txt) { const l = $(`#${p}-live`); if (l) l.textContent = txt || ''; }
  function draw() {
    document.querySelectorAll('[data-act=mic]').forEach(b => {
      const me = on && b.dataset.p === on;
      b.setAttribute('aria-pressed', me ? 'true' : 'false');
      b.innerHTML = ic(me ? 'square' : 'mic') + `<span>${me ? L('أوقف التسجيل', 'Stop recording') : L('سجّل بصوتك', 'Speak your entry')}</span>`;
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
    const before = t.value.trim();
    if (!before) { toast(L('سجّل أو اكتب شيئاً أولاً', 'Record or write something first')); return; }
    if (!sample) { toast(L('التصحيح غير متاح في هذه النافذة', 'Fixing is not available in this view')); return; }
    if (on) stop();
    const d = dia(), btn = document.querySelector(`[data-act=polish][data-p="${p}"]`);
    busy = true; if (btn) { btn.disabled = true; btn.classList.add('busy'); }
    t.readOnly = true;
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
      t.value = out; jCount(p);
      toast(L('صُحّح النص. راجعه قبل الحفظ.', 'Text fixed. Review it before saving.'), () => { const f = field(p); if (f) { f.value = before; jCount(p); } });
    } catch (err) {
      if (err?.code === 'not_granted') { sample = null; avail(); toast(L('لم يُسمح بالتصحيح التلقائي', 'Fixing was not allowed')); }
      else toast(err?.code === 'rate_limited' ? L('كثرت الطلبات، حاول بعد قليل', 'Too many requests, try again shortly') : L('تعذّر التصحيح، حاول مجدداً', 'Could not fix the text, try again'));
    } finally { busy = false; t.readOnly = false; if (btn) { btn.disabled = false; btn.classList.remove('busy'); } }
  }
  return { init, toggle, stop, polish, draw, DIALECTS };
})();

/* ================= feedback ================= */
let tT;
function toast(msg, undo) {
  const r = $('#toast-root');
  r.innerHTML = `<div class="toast" role="status"><span>${esc(msg)}</span>${undo ? `<button>${L('تراجع', 'Undo')}</button>` : ''}</div>`;
  if (undo) r.querySelector('button').onclick = () => { undo(); r.innerHTML = ''; };
  clearTimeout(tT); tT = setTimeout(() => r.innerHTML = '', 4500);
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
  hand: d => { setPrefs({ hand: d.v }); document.documentElement.dataset.hand = d.v; render(true); },
  mic: d => Voice.toggle(d.p),
  polish: d => Voice.polish(d.p),
  close: () => { closeScreen(); render(true); },
  bell: () => { const d = dueReminders(); toast(d.length ? L('حان وقت: ', 'Time for: ') + d.map(h => h.name).join(L('، ', ', ')) : L('لا تذكيرات الآن. حدّد وقتاً من إعدادات أي عادة.', 'No reminders right now. Set a time on any habit.')); },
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
  jwrite: d => { if ((d.date || H.tk()) === H.tk() && ui.route === 'journal' && !ui.screen) { const m = document.querySelector(`[name=jt-m][value="${d.mood}"]`); if (m) m.checked = true; $('#jt-text')?.focus(); return; } openScreen('jwrite', d.date || H.tk(), d.mood ? { mood: +d.mood } : null); },
  jsave: d => saveJournal(d.p, !!d.draft),
  edetail: d => openScreen('edetail', d.id),
  edel: async d => { if (await ask({ title: L('حذف هذه التدوينة؟', 'Delete this entry?'), ok: L('حذف', 'Delete'), danger: 1 })) remove('journal', d.id, L('حُذفت التدوينة', 'Entry deleted')); },
  jmonth: d => { ui.jmonth = d.v; render(); },
  jmoodf: d => { ui.jmood = +d.v; render(); },
  lock: () => { ui.unlocked = false; render(true); },
  unlock: async () => { const v = $('#pin-in').value; if (await sha(v) === prefs().pinHash) { ui.unlocked = true; render(true); } else { toast(L('رمز غير صحيح', 'Wrong PIN')); $('#pin-in').value = ''; $('#pin-in').focus(); } },
  range: d => { ui.range = d.v; render(true); },
  itab: d => { ui.itab = d.v; render(true); },
  lang: d => { I.set(d.v); setPrefs({ lang: d.v }); render(true); },
  pinset: () => openScreen('pin'),
  pinremove: async () => { if (await ask({ title: L('إزالة قفل اليوميات؟', 'Remove the journal lock?'), ok: L('إزالة', 'Remove') })) { setPrefs({ pinHash: null }); render(true); toast(L('أُزيل القفل', 'Lock removed')); } },
  export: () => exportData(),
  copyjson: () => copyText(backup(), L('نُسخت بياناتك كنص JSON', 'Your data was copied as JSON')),
  import: () => openScreen('imp'),
  demo: async () => { if (!isEmpty() && !await ask({ title: L('إضافة بيانات تجريبية؟', 'Add sample data?'), text: L('ستُضاف عادات وتحديات وتدوينات تجريبية إلى جانب بياناتك.', 'Sample habits, challenges and entries will be added next to yours.'), ok: L('إضافة', 'Add') })) return; loadDemo(); location.hash = 'today'; render(true); toast(L('أُضيفت البيانات التجريبية', 'Sample data added')); },
  wipe: async () => { const w = L('حذف', 'DELETE'); if (await ask({ title: L('حذف كل بياناتك نهائياً؟', 'Permanently delete all your data?'), text: L(`ستُحذف كل العادات والتحديات واليوميات والإعدادات بلا رجعة. اكتب «${w}» للتأكيد. ننصح بتنزيل نسخة احتياطية أولاً.`, `All habits, challenges, journal entries and settings will be erased for good. Type ${w} to confirm. Download a backup first if unsure.`), ok: L('حذف نهائي', 'Delete forever'), danger: 1, typed: w })) { St.wipe(); ui.unlocked = false; closeScreen(); ui.onb = 0; drawOnb(); render(true); } },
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
  const text = $(`#${p}-text`).value.trim(), grat = [1, 2, 3].map(i => $(`#${p}-g${i}`).value.trim()), ra = $(`#${p}-r`).value.trim();
  if (!text && !mood && !grat.some(Boolean) && !ra) { toast(L('اختر مزاجك أو اكتب سطراً أولاً', 'Pick a mood or write a line first')); return; }
  const old = S.journal[k];
  St.put('journal', { id: k, date: k, mood, text, grat, reflect: { q: I.pick(I.PROMPTS, H.parse(k)), a: ra }, draft, ts: old?.ts || Date.now(), edited: Date.now() });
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
      priority: $('#h-pri').checked, min: $('#h-min').value.trim(), why: $('#h-why').value.trim() };
    St.put('habits', o); closeScreen(); render(true);
    toast(old ? L('حُفظت التغييرات', 'Changes saved') : L('أُضيفت العادة. البداية أهم خطوة!', 'Habit added. Starting is the biggest step!'));
  } else if (f.id === 'cform') {
    const name = $('#c-name').value.trim(); if (!name) { $('#c-name').focus(); return; }
    const len = +(document.querySelector('[name=clen]:checked')?.value || 30);
    const old = f.dataset.id ? getC(f.dataset.id) : null;
    const maxDone = old ? Math.max(0, ...Object.keys(old.done).map(Number)) : 0;
    if (len < maxDone) { toast(L(`لديك أيام منجزة حتى اليوم ${maxDone}؛ اختر مدة أطول.`, `You have days marked up to day ${maxDone}; pick a longer duration.`)); return; }
    const o = { ...(old || { id: uid(), done: {}, status: 'active', pausedDays: 0, pausedAt: null }), name, len, start: $('#c-start').value || H.tk(), note: $('#c-note').value.trim(), art: document.querySelector('[name=cart]:checked')?.value || 'cupcake' };
    save('challenges', o); openScreen('cdetail', o.id);
    toast(old ? L('حُفظت التغييرات', 'Changes saved') : L('بدأ التحدي. يوماً بيوم!', 'Challenge started. One day at a time!'));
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
    for (const c of ['habits', 'challenges', 'journal']) for (const o of Array.isArray(data[c]) ? data[c] : []) if (o && typeof o === 'object' && typeof o.id === 'string') { St.put(c, o); n++; }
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
  else if (t.id === 'jt-text') jCount('jt');
  else if (t.id === 'jw-text') jCount('jw');
  else if (t.name === 'hfreq') { $('#h-days').classList.toggle('off', t.value !== 'custom'); if (t.value !== 'custom') document.querySelectorAll('[name=hday]').forEach(x => x.checked = true); }
  else if (t.id === 'h-colc') { const r = document.querySelector('[name=hcol][value=custom]'); r.checked = true; t.parentNode.style.background = t.value; }
  else if (t.closest?.('#cform')) updEnd();
});
document.addEventListener('change', e => {
  const t = e.target;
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
    const ids = [...document.querySelectorAll('#hlist .habit')].map(x => x.dataset.hid), id = g.closest('.habit').dataset.hid, i = ids.indexOf(id), j = i + (e.key === 'ArrowUp' ? -1 : 1);
    if (j < 0 || j >= ids.length) return;
    [ids[i], ids[j]] = [ids[j], ids[i]]; saveOrder(ids);
    document.querySelector(`.habit[data-hid="${CSS.escape(id)}"] [data-grip]`)?.focus();
  }
});
/* drag to reorder */
document.addEventListener('pointerdown', e => {
  const g = e.target.closest('[data-grip]'); if (!g) return;
  e.preventDefault();
  const card = g.closest('.habit');
  dragging = { card, list: card.parentNode };
  card.classList.add('drag');
  try { g.setPointerCapture(e.pointerId); } catch (err) {}
});
document.addEventListener('pointermove', e => {
  if (!dragging) return;
  const { card, list } = dragging;
  let before = null;
  for (const s of list.querySelectorAll('.habit')) { if (s === card) continue; const r = s.getBoundingClientRect(); if (e.clientY < r.top + r.height / 2) { before = s; break; } }
  if (before) { if (card.nextElementSibling !== before) list.insertBefore(card, before); } else if (list.lastElementChild !== card) list.appendChild(card);
});
const endDrag = () => {
  if (!dragging) return;
  dragging.card.classList.remove('drag');
  const ids = [...dragging.list.querySelectorAll('.habit')].map(x => x.dataset.hid);
  dragging = null; saveOrder(ids);
};
document.addEventListener('pointerup', endDrag);
document.addEventListener('pointercancel', endDrag);
function saveOrder(ids) {
  ids.forEach((id, i) => { const h = getH(id); if (h && h.order !== i) { h.order = i; St.put('habits', h); } });
  render(true);
}

/* ================= backup & sample data ================= */
function backup() {
  const p = { ...prefs() }; delete p.pinHash;
  return JSON.stringify({ app: 'HabitBloom', version: 3, exported: new Date().toISOString(), habits: Object.values(S.habits), challenges: Object.values(S.challenges), journal: Object.values(S.journal), settings: p }, null, 2);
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
  setPrefs({ demo: true, onboarded: true });
}

/* ================= boot ================= */
const hot = window.claude?.hot;
function formVals() {
  const o = {};
  document.querySelectorAll('#screen-root input, #screen-root textarea, #onb-root input, #jt-form input, #jt-form textarea').forEach(e => {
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
hot?.snapshot?.(() => ({ route: ui.route, screen: ui.screen, form: formVals(), onb: ui.onb, ctab: ui.ctab, itab: ui.itab, range: ui.range }));

async function start(d) {
  d = d || {};
  const t0 = Date.now();
  I.set(d.lang || 'ar');
  await St.init(why => { if (why === 'error') toast(L('تعذّر الحفظ، حاول مجدداً', 'Could not save, try again')); else render(); });
  ready = true;
  I.set(prefs().lang || 'ar');
  Voice.init();
  Object.assign(ui, { ctab: d.ctab || 'active', itab: d.itab || 'overview', range: d.range || 'month' });
  const h = location.hash.slice(1); ui.route = ROUTES.includes(h) ? h : 'today';
  render(true);
  if (d.screen && SCREENS[d.screen.type]) { ui.screen = d.screen; drawScreen(true); }
  if (d.onb != null) { ui.onb = d.onb; drawOnb(); }
  else if (!prefs().onboarded && isEmpty()) { ui.onb = 0; drawOnb(); }
  if (d.form) applyVals(d.form);
  setTimeout(() => { $('#splash').classList.add('out'); setTimeout(() => $('#splash').remove(), 500); }, Math.max(0, 1000 - (Date.now() - t0)));
  setInterval(() => { if (!ui.screen && ui.route === 'today' && !document.activeElement?.matches('input,textarea')) render(true); }, 60000);
}
addEventListener('hashchange', route);
addEventListener('claude:export', e => e.detail.setRows('#view', entries().map(x => ({ [L('التاريخ', 'Date')]: x.date, [L('المزاج', 'Mood')]: moodOf(x.mood) ? I.name(moodOf(x.mood)) : '', [L('التدوينة', 'Entry')]: x.text, [L('الامتنان', 'Gratitude')]: (x.grat || []).filter(Boolean).join(', ') }))));
hot?.ready ? hot.ready(start) : start(hot?.data ?? {});
}
