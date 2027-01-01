/* ---------- words: English and Egyptian Arabic ---------- */
const WORDS = {
  en: { hi: ["Good morning", "Good afternoon", "Good evening", "Good night"], sub: (d, n, t) => `${d}. ${n} of ${t} habits done.`, all: d => `${d}. Everything is done, enjoy the sky.`,
    garden: "Blossom lake", nile: "Nile lotus", cairo: "Old Cairo", auto: "Now", dawn: "Dawn", day: "Day", sunset: "Sunset", night: "Night",
    full: "Full screen", wall: "Save wallpaper", sound: on => on ? "Sound on" : "Sound off", lang: "عربي", set: "Settings", today: "Back to today",
    water: "Water", prayer: "Prayers", quran: "Quran", sport: "Move", sleep: "Sleep", read: "Reading", tasks: "Today's tasks", mine: "My habits", goals: "Goals for 2027", year: "The year",
    v: { water: (a, g) => `${a} of ${g} cups`, prayer: a => `${a} of 5`, quran: (a, g, k) => `${a} of ${g} pages today. Page ${k} of 604`, sport: (a, g) => `${a} of ${g} minutes`, sleep: (a, g) => `${a} of ${g} hours`, read: (a, g, k) => `${a} of ${g} pages today. ${k} books finished` },
    add: { water: "Add a cup", quran: "Read a page", sport: "+10 min", sleep: "+30 min", read: "+5 pages" }, less: "Take one back",
    five: ["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"], book: "Finished a book? Write its name", newTask: "Add a task", noTask: "Nothing yet. Unfinished tasks move to tomorrow.", newMine: "Add your own habit", noMine: "Add up to 3 habits of your own. Each one joins the scene.",
    goal: "Goal", now: "Now", target: "Target", undo: "Undo", removed: "Removed", name: "Your name", show: "Habits and daily targets", save: "Save", first: "Make it yours", change: "Settings",
    backup: "Save a backup", copyB: "Copy a backup", copied: "Copied. Paste it in Notepad and save the file.", copyNo: "Could not copy. Click the desktop once and try again.", restore: "Restore a backup", note: "Everything is saved only in this browser on this device. Save a backup sometimes: clearing your browser data deletes it.", bad: "That file is not a planner backup.", ok: "Backup restored.", noSave: "Your browser is not saving. Save a backup before you close.", less7: "Less than 7 days of data",
    newNote: "New task", askTask: "What do you want to get done?", stick: "Stick it", space: "space", close: "Close", doneIt: "Done", stamp: "DONE!", late: n => n === 1 ? "since yesterday" : `waiting ${n} days`, did: n => `${n} done today`, more: "More notes",
    yr: { title: "My 2027", btn: "My year", all: "Everything", avg: "average", good: "days at half or more", hit: "days on target", run: "days in a row now", best: "longest run", sum: { all: "tasks finished", water: "cups", prayer: "prayers", quran: "Quran pages", sport: "hours moving", sleep: "hours slept", read: "pages read", mine: "times done" }, tip: "Each square is a day. The brighter it is, the more you did. Click one to see it.", did: l => `Done: ${l}.`, none: "No habit finished.", tasks: n => n === 1 ? "1 task finished." : `${n} tasks finished.`, open: "Open this day" }, cheer: ["Bye bye, task!", "Off it flies.", "One less thing."] },
  ar: { hi: ["صباح الخير", "نهارك سعيد", "مساء الخير", "ليلة سعيدة"], sub: (d, n, t) => `${d}. خلصت ${n} من ${t} عادات.`, all: d => `${d}. خلصت كله، بص للسما.`,
    garden: "بحيرة الزهور", nile: "لوتس النيل", cairo: "مصر القديمة", auto: "دلوقتي", dawn: "الفجر", day: "النهار", sunset: "الغروب", night: "الليل",
    full: "ملء الشاشة", wall: "احفظ خلفية", sound: on => on ? "الصوت شغال" : "الصوت مقفول", lang: "English", set: "الإعدادات", today: "ارجع للنهارده",
    water: "المية", prayer: "الصلاة", quran: "القرآن", sport: "الرياضة", sleep: "النوم", read: "القراءة", tasks: "مهام النهارده", mine: "عاداتي", goals: "أهداف 2027", year: "السنة",
    v: { water: (a, g) => `${a} من ${g} كوبايات`, prayer: a => `${a} من 5`, quran: (a, g, k) => `${a} من ${g} صفحات النهارده. صفحة ${k} من 604`, sport: (a, g) => `${a} من ${g} دقيقة`, sleep: (a, g) => `${a} من ${g} ساعات`, read: (a, g, k) => `${a} من ${g} صفحة النهارده. خلصت ${k} كتب` },
    add: { water: "زوّد كوباية", quran: "قريت صفحة", sport: "+10 دقايق", sleep: "+نص ساعة", read: "+5 صفحات" }, less: "رجّع واحدة",
    five: ["الفجر", "الضهر", "العصر", "المغرب", "العشا"], book: "خلصت كتاب؟ اكتب اسمه", newTask: "ضيف مهمة", noTask: "لسه مفيش. اللي مايخلصش بيتنقل لبكرة.", newMine: "ضيف عادة بتاعتك", noMine: "ضيف لحد 3 عادات بتاعتك، وكل واحدة هتظهر في المشهد.",
    goal: "هدف", now: "وصلت", target: "الهدف", undo: "رجّعها", removed: "اتمسحت", name: "اسمك", show: "العادات وهدف كل يوم", save: "احفظ", first: "خليه بتاعك", change: "الإعدادات",
    backup: "احفظ نسخة احتياطية", copyB: "انسخ نسخة احتياطية", copied: "اتنسخت. الصقها في Notepad واحفظ الملف.", copyNo: "ماتنسختش. دوس على الـdesktop مرة وجرّب تاني.", restore: "رجّع نسخة", note: "كل حاجة محفوظة في المتصفح ده بس، على الجهاز ده. احفظ نسخة كل فترة: مسح بيانات المتصفح بيمسحها.", bad: "الملف ده مش نسخة من الـPlanner.", ok: "النسخة رجعت.", noSave: "المتصفح مش بيحفظ. احفظ نسخة قبل ما تقفل.",
    newNote: "مهمة جديدة", askTask: "عاوز تخلص إيه؟", stick: "الزقها", space: "مسافة", close: "اقفل", doneIt: "خلصت", stamp: "خلصت!", late: n => n === 1 ? "من امبارح" : n === 2 ? "مستنية يومين" : n < 11 ? `مستنية ${n} أيام` : `مستنية ${n} يوم`, did: n => `خلصت ${n} النهارده`, more: "باقي المهام",
    yr: { title: "سنتي 2027", btn: "سنتي", all: "كله", avg: "المتوسط", good: "أيام خلصت نصها أو أكتر", hit: "أيام وصلت للهدف", run: "أيام ورا بعض دلوقتي", best: "أطول سلسلة أيام", sum: { all: "مهام خلصت", water: "كوباية", prayer: "صلاة", quran: "صفحة قرآن", sport: "ساعات رياضة", sleep: "ساعات نوم", read: "صفحة قراءة", mine: "مرة" }, tip: "كل مربع يوم. كل ما نوّر أكتر، يبقى خلصت أكتر. دوس على أي يوم تشوفه.", did: l => `خلصت: ${l}.`, none: "مفيش عادة خلصت.", tasks: n => n === 1 ? "وخلصت مهمة." : `ومهام خلصت: ${n}.`, open: "افتح اليوم ده" }, cheer: ["مع السلامة يا مهمة!", "طارت خلاص.", "واحدة وخلصت."] },
};
/* ---------- data: saved only in this browser (localStorage) ---------- */
const $ = id => document.getElementById(id), clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const flags = decodeURIComponent(location.hash.slice(1)).split(","), DEMO = flags.find(f => f.startsWith("demo"));
const WALL = document.documentElement.dataset.mode === "wall" || flags.includes("wall");      // one screen, made to live behind the desktop icons
const KEY = DEMO ? "living-planner-" + DEMO : "living-planner-2027";
const BASE = ["water", "prayer", "quran", "sport", "sleep", "read"], STEP = { water: 1, quran: 1, sport: 10, sleep: .5, read: 5 }, MAX = { water: 30, quran: 604, sport: 600, sleep: 16, read: 1000 };
const TPL = ["garden", "nile", "cairo"], TIMES = ["auto", "dawn", "day", "sunset", "night"];
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const realToday = () => { const t = iso(new Date()); return t < "2027-01-01" ? "2027-01-01" : t > "2027-12-31" ? "2027-12-31" : t; };
const today = () => DEMO === "demo-year" ? "2027-12-30" : realToday();
const str = (v, n = 80) => typeof v === "string" ? v.slice(0, n) : "", num = (v, a, b, d) => Number.isFinite(+v) && v !== "" && v !== null ? clamp(+v, a, b) : d;
const isDay = k => /^2027-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(k);
function clean(r) {      // keep only the shape we know, also for a restored file
  if (!r || typeof r !== "object" || typeof r.days !== "object") return null;
  const s = { name: str(r.name, 24), tpl: TPL.includes(r.tpl) ? r.tpl : "garden", time: TIMES.includes(r.time) ? r.time : "auto", lang: r.lang === "ar" ? "ar" : "en", sound: r.sound !== false, on: {}, aim: {}, days: {} };
  for (const k of BASE) s.on[k] = r.on?.[k] !== false;
  for (const [k, d] of Object.entries({ water: 8, quran: 4, sport: 30, sleep: 8, read: 10 })) s.aim[k] = num(r.aim?.[k], STEP[k], MAX[k], d);
  const arr = (v, n) => Array.isArray(v) ? v.slice(0, n) : [];
  s.mine = arr(r.mine, 3).map(m => ({ id: str(m?.id, 20), name: str(m?.name, 30) })).filter(m => m.id && m.name);
  s.tasks = arr(r.tasks, 2000).map(t => ({ id: str(t?.id, 20), t: str(t?.t, 120), d: isDay(t?.d) ? t.d : today(), done: isDay(t?.done) ? t.done : "" })).filter(t => t.id && t.t);
  s.goals = [0, 1, 2].map(i => ({ t: str(r.goals?.[i]?.t, 40), now: num(r.goals?.[i]?.now, 0, 1e9, 0), to: num(r.goals?.[i]?.to, 0, 1e9, 0) }));
  s.books = arr(r.books, 60).map(b => str(b, 40)).filter(Boolean);
  for (const [k, d] of Object.entries(r.days || {})) if (isDay(k) && d && typeof d === "object") {
    const o = s.days[k] = { prayer: [0, 1, 2, 3, 4].map(i => d.prayer?.[i] ? 1 : 0), c: {} };
    for (const h in STEP) o[h] = num(d[h], 0, MAX[h], 0);
    for (const m of s.mine) if (d.c?.[m.id]) o.c[m.id] = 1;
  }
  return s;
}
const fresh = () => clean({ days: {}, lang: (navigator.language || "").startsWith("ar") ? "ar" : "en" });
function demo() {
  const ar = flags.includes("ar"), s = clean({ name: ar ? "سارة" : "Sara", lang: ar ? "ar" : "en", days: {},
    mine: [{ id: "a", name: ar ? "أكلم أمي" : "Call mum" }, { id: "b", name: ar ? "أتعلم إنجليزي" : "Learn English" }],
    tasks: [{ id: "1", t: ar ? "أحجز ميعاد الدكتور" : "Book the doctor", d: today() }, { id: "2", t: ar ? "أخلص الـCV" : "Finish my CV", d: today(), done: today() }, { id: "3", t: ar ? "أشتري هدية العيد" : "Buy the gift", d: today() }],
    goals: [{ t: ar ? "أختم القرآن" : "Finish the Quran", now: 9, to: 30 }, { t: ar ? "أحوّش" : "Savings", now: 32000, to: 50000 }, { t: ar ? "أخس 8 كيلو" : "Lose 8 kg", now: 3, to: 8 }],
    books: ar ? ["الأيام", "عزازيل", "ثلاثية غرناطة", "تراب الماس"] : ["Atomic Habits", "Deep Work", "The Alchemist", "Sapiens"] });
  let x = 7; const r = () => (x = x * 16807 % 2147483647) / 2147483647;
  if (DEMO === "demo-year") for (let d = new Date(2027, 0, 1); iso(d) < today(); d.setDate(d.getDate() + 1)) {
    const q = clamp(.35 + d.getMonth() * .045 + (r() - .5) * .7); if (r() < .06) continue;
    s.days[iso(d)] = { water: Math.round(8 * q), prayer: [0, 1, 2, 3, 4].map(() => r() < q + .15 ? 1 : 0), quran: r() < q ? 2 : 0, sport: r() < q ? 30 : 0, sleep: 5 + Math.round(6 * q) / 2, read: r() < q ? 10 : 0, c: r() < q ? { a: 1 } : {} };
  }
  s.days[today()] = { water: 3, prayer: [1, 1, 0, 0, 0], quran: 2, sport: 10, sleep: 7, read: 5, c: { a: 1 } };
  return s;
}
let S = DEMO ? null : (() => { try { return clean(JSON.parse(localStorage.getItem(KEY))); } catch { return null; } })();
const isNew = !S; S = S || (DEMO ? demo() : fresh());
for (const f of flags) { if (TPL.includes(f)) S.tpl = f; if (TIMES.includes(f)) S.time = f; }
let day = today(), T = WORDS[S.lang];
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { toast(T.noSave); } }
const blank = { water: 0, prayer: [0, 0, 0, 0, 0], quran: 0, sport: 0, sleep: 0, read: 0, c: {} };
const D0 = (k = day) => S.days[k] || blank, D = () => S.days[day] ||= structuredClone(blank);
const habits = () => [...BASE.filter(k => S.on[k]), ...S.mine.map(m => "c:" + m.id)];
function prog(h, k = day) { const d = D0(k); return h === "prayer" ? d.prayer.reduce((a, b) => a + b, 0) / 5 : h.startsWith("c:") ? (d.c[h.slice(2)] ? 1 : 0) : clamp(d[h] / S.aim[h]); }
const total = (k = day) => { const H = habits(); return H.length ? H.reduce((a, h) => a + prog(h, k), 0) / H.length : 0; };
const allDone = () => { const H = habits(); return H.length > 0 && H.every(h => prog(h) >= 1); };
const label = h => h.startsWith("c:") ? S.mine.find(m => "c:" + m.id === h)?.name || "" : T[h];
const quranTotal = () => Object.entries(S.days).reduce((a, [k, d]) => a + (k <= day ? d.quran : 0), 0);
const phase = () => S.time !== "auto" ? S.time : (h => h < 4 || h >= 19 ? "night" : h < 8 ? "dawn" : h < 16 ? "day" : "sunset")(new Date().getHours());
