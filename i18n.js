/* HabitBloom — language: Arabic (RTL) and English (LTR). UI strings are written in place as
   L('عربي','English'); content lists (suggestions, quotes, prompts, moods) live here. */
window.I18N = (() => {
  let lang = 'ar';
  const L = (ar, en) => lang === 'ar' ? ar : en;
  const loc = () => lang === 'ar' ? 'ar-u-nu-latn' : 'en-GB';
  const set = l => {
    lang = l === 'en' ? 'en' : 'ar';
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  };
  const fmt = (d, o) => d.toLocaleDateString(loc(), o);
  const long = d => fmt(d, { weekday: 'long', day: 'numeric', month: 'long' });
  const full = d => fmt(d, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const short = d => fmt(d, { day: 'numeric', month: 'short' });
  const month = d => fmt(d, { month: 'long', year: 'numeric' });
  const wd = (i, w = 'short') => new Date(2026, 0, 4 + i).toLocaleDateString(loc(), { weekday: w });
  const weekOrder = () => lang === 'ar' ? [6, 0, 1, 2, 3, 4, 5] : [1, 2, 3, 4, 5, 6, 0];
  const plural = (n, ar1, ar2, arN, en1, enN) => lang === 'ar'
    ? (n === 1 ? ar1 : n === 2 ? ar2 : n >= 3 && n <= 10 ? `${n} ${arN}` : `${n} ${ar1}`)
    : `${n} ${n === 1 ? en1 : enN}`;
  const days = n => plural(n, 'يوم', 'يومان', 'أيام', 'day', 'days');

  const HABITS = [
    { ar: 'قراءة 20 صفحة', en: 'Read 20 pages', icon: 'book-open', color: '#36A88B' },
    { ar: 'شرب 8 أكواب ماء', en: 'Drink 8 glasses of water', icon: 'glass-water', color: '#5B9BD5', target: 8, unitAr: 'أكواب', unitEn: 'glasses' },
    { ar: 'رياضة 30 دقيقة', en: 'Exercise 30 minutes', icon: 'dumbbell', color: '#F58B75' },
    { ar: 'تأمّل 10 دقائق', en: 'Meditate 10 minutes', icon: 'flower2', color: '#A780C8' },
    { ar: 'الصلاة في وقتها', en: 'Pray', icon: 'mosque', color: '#124C43', target: 5, unitAr: 'صلوات', unitEn: 'prayers' },
    { ar: 'ورد القرآن اليومي', en: 'Daily Quran reading', icon: 'quran', color: '#2F7D6B' },
    { ar: 'أذكار الصباح والمساء', en: 'Morning & evening adhkar', icon: 'beads', color: '#E77FA6' },
    { ar: 'صدقة', en: 'Give charity', icon: 'charity', color: '#F58B75' },
    { ar: 'تعلّم الفرنسية 30 دقيقة', en: 'Learn French 30 minutes', icon: 'languages', color: '#D9BF4F' },
    { ar: 'النوم قبل 11 ليلاً', en: 'Sleep before 11 PM', icon: 'moon', color: '#7B6FC4' },
    { ar: 'الكتابة في يومياتي', en: 'Write in my journal', icon: 'pen-line', color: '#E77FA6' }
  ];
  const CHALLENGES = [
    { ar: 'تحدي بدون سكر', en: 'No sugar challenge', len: 30, art: 'cupcake' },
    { ar: 'قراءة 30 كتاباً', en: 'Read 30 books', len: 30, art: 'books' },
    { ar: 'المشي كل يوم', en: 'Walk every day', len: 21, art: 'flower-l' },
    { ar: 'الاستيقاظ مبكراً', en: 'Wake up early', len: 21, art: 'mug' },
    { ar: 'الكتابة كل يوم', en: 'Write every day', len: 100, art: 'openbook' }
  ];
  const MOODS = [
    { v: 5, e: '😄', ar: 'ممتاز', en: 'Excellent', c: '#F6D365' },
    { v: 4, e: '😊', ar: 'جيد', en: 'Good', c: '#F9DE8B' },
    { v: 3, e: '😕', ar: 'عادي', en: 'Okay', c: '#F3E3B5' },
    { v: 2, e: '😫', ar: 'متعب', en: 'Tired', c: '#F4C9A8' },
    { v: 1, e: '😞', ar: 'صعب', en: 'Hard', c: '#F29C9C' }
  ];
  const PROMPTS = [
    ['ما الذي جعلك تبتسم اليوم؟', 'What made you smile today?'],
    ['ماذا تعلّمت اليوم؟', 'What did you learn today?'],
    ['بماذا تفتخر اليوم؟', 'What are you proud of today?'],
    ['ما الذي تودّ تحسينه غداً؟', 'What would you like to improve tomorrow?'],
    ['من الشخص الذي أثّر في يومك؟', 'Who made a difference in your day?'],
    ['ما اللحظة التي شعرت فيها بالهدوء؟', 'When did you feel calm today?'],
    ['ما الخطوة الصغيرة التي تفخر بها؟', 'Which small step are you glad you took?']
  ];
  const QUOTES = [
    ['الخطوات الصغيرة تصنع تغييرات كبيرة.', 'Small steps lead to big changes.'],
    ['التقدّم أهم من الكمال.', 'Progress, not perfection.'],
    ['يوم ناقص أفضل من يوم ضائع.', 'A partial day beats a lost day.'],
    ['لا تكسر السلسلة مرتين متتاليتين.', 'Never miss twice in a row.'],
    ['ما تكرّره كل يوم يصنع من تكون.', 'What you repeat daily shapes who you become.'],
    ['الراحة جزء من الطريق، لا خروج عنه.', 'Rest is part of the path, not a detour.'],
    ['ابدأ صغيراً، واستمر.', 'Start small. Keep going.']
  ];
  const doy = d => Math.floor((d - new Date(d.getFullYear(), 0, 0)) / 864e5);
  const pick = (list, d) => { const p = list[doy(d) % list.length]; return lang === 'ar' ? p[0] : p[1]; };
  const name = o => lang === 'ar' ? o.ar : o.en;

  return { L, set, get lang() { return lang; }, loc, long, full, short, month, wd, weekOrder, days, plural,
    HABITS, CHALLENGES, MOODS, PROMPTS, QUOTES, pick, name };
})();
