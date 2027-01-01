/* ---------- sticky notes: today's tasks on the wallpaper. The longer a task waits, the grumpier its note ---------- */
const PAPER = ["#ffe27a", "#ffb9d3", "#b0efca", "#b5e1ff"]; let notePage = 0;
const waited = t => Math.max(0, Math.round((new Date(today() + "T12:00") - new Date(t.d + "T12:00")) / 864e5));
const noteHash = s => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
function face(mood) {      // 0 happy, 1 doubtful, 2 angry, 3 laughing
  const brow = ["", '<path d="M9 7l9-1M32 5l9 4"/>', '<path d="M8 4l11 6M42 4l-11 6"/>', ""][mood];
  const eyes = mood === 3 ? '<path d="M9 15q5-8 10 0M31 15q5-8 10 0"/>' : '<g fill="#fff"><circle cx="14" cy="14" r="6.5"/><circle cx="36" cy="14" r="6.5"/></g><g class="pupil" fill="#2a2140" stroke="none"><circle cx="14" cy="14" r="3"/><circle cx="36" cy="14" r="3"/></g>';
  const mouth = ['<path d="M18 25q7 7 14 0"/>', '<path d="M18 28l13-3"/>', '<path d="M17 30q8-8 16 0"/>', '<path d="M15 21h20q-2 11-10 11t-10-11z" fill="#c8375d"/>'][mood];
  return `<svg viewBox="0 0 50 34" aria-hidden="true" fill="none" stroke="#2a2140" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${brow}${eyes}${mouth}</svg>`;
}
let writing = false, draft = "";
function addNote(v) { writing = false; draft = ""; closeKeys(); v = v.trim(); if (v) { S.tasks.push({ id: Date.now().toString(36), t: v.slice(0, 120), d: today(), done: "" }); notePage = 1e9; save(); pluck(4); } tasks(); }
function writer() {      // you write on the note itself
  const i = el("textarea", { className: "write", placeholder: T.askTask, ariaLabel: T.askTask, maxLength: 120, dir: "auto", value: draft, oninput: e => draft = e.target.value, onkeydown: e => { if (e.isComposing) return; if (e.key === "Enter") { e.preventDefault(); addNote(i.value); } if (e.key === "Escape") addNote(""); } });
  return el("div", { className: "note pad" }, i, el("div", { className: "foot" }, el("button", { className: "ok", textContent: T.stick, onclick: () => addNote(i.value) }), el("button", { className: "no", textContent: "✕", ariaLabel: T.close, onclick: () => addNote("") })));
}
/* a wallpaper often gets only the mouse, so any text field also gets keys to click. They go away when a real keyboard works. */
const KEYS = { en: ["1234567890", "qwertyuiop", "asdfghjkl", "zxcvbnm,."], ar: ["1234567890", "ضصثقفغعهخحج", "شسيبلاتنمكط", "ئءؤرىةوزظذد", "أإآ،"] };
let keysFor = null, keysLang = "", realKeys = false;
function closeKeys() { document.getElementById("keys")?.remove(); keysFor = null; }
function press(k) {
  const i = keysFor; if (!i?.isConnected) return closeKeys(); i.focus(); if (i.type === "number") { i.value = k === "⌫" ? i.value.slice(0, -1) : /\d/.test(k) ? i.value + k : i.value; }
  else { let a = i.selectionStart, b = i.selectionEnd; if (k === "⌫") { if (a === b) a = Math.max(0, a - 1); i.setRangeText("", a, b, "end"); } else if (i.value.length - (b - a) < (i.maxLength > 0 ? i.maxLength : 1e9)) i.setRangeText(k, a, b, "end"); }
  i.dispatchEvent(new Event("input", { bubbles: true }));
}
function openKeys(i) {
  if (realKeys) return; keysFor = i; document.getElementById("keys")?.remove(); keysLang ||= S.lang === "ar" || T === WORDS.ar ? "ar" : "en"; const key = (t, f, c = "") => el("button", { type: "button", textContent: t, className: c, onclick: f });
  const box = el("div", { id: "keys", dir: "ltr" }, ...KEYS[keysLang].map((r, n) => { const ks = [...r].map(k => key(k, () => press(k))); return el("div", { dir: keysLang === "ar" && n ? "rtl" : "ltr" }, ...ks, n === KEYS[keysLang].length - 1 ? key("⌫", () => press("⌫"), "wide") : null); }),
    el("div", {}, key(keysLang === "ar" ? "English" : "عربي", () => { keysLang = keysLang === "ar" ? "en" : "ar"; openKeys(i); }, "wide"), key(T.space, () => press(" "), "space"), key("✓", () => { if (i.classList.contains("write")) addNote(i.value); else { i.dispatchEvent(new Event("change", { bubbles: true })); closeKeys(); } }, "wide go")));
  box.onpointerdown = box.onmousedown = e => e.preventDefault(); (i.closest("dialog") || document.body).append(box); if (i.closest("dialog")) i.scrollIntoView({ block: "center" });
}
function fly(box) {      // a finished note becomes a paper plane
  const r = box.getBoundingClientRect(), p = el("div", { className: "plane" }); p.innerHTML = `<svg viewBox="0 0 60 50"><path d="M2 24L58 2 40 46 25 31z" fill="${box.dataset.c}"/><path d="M58 2L25 31l-2 15 8-9z" fill="#0003"/></svg>`;
  p.style.left = r.left + r.width / 2 - 30 + "px"; p.style.top = r.top + r.height / 2 - 25 + "px"; document.body.append(p);
  const x = innerWidth - r.left, y = r.top + 90; p.animate([{ transform: "scale(.3) rotate(-40deg)" }, { transform: "translate(40px,26px) scale(1.1) rotate(18deg)", offset: .22 }, { transform: `translate(${x * .45}px,${-y * .2}px) rotate(-8deg)`, offset: .6 }, { transform: `translate(${x}px,${-y}px) rotate(-22deg) scale(.7)` }], { duration: 2300, easing: "ease-in-out" }).onfinish = () => p.remove();
}
function finish(t, box) {
  if (t.done) return; t.done = today(); save(); pluck(7); box.classList.add("bye"); box.querySelector(".face").innerHTML = face(3); box.append(el("b", { className: "stamp", textContent: T.stamp })); const back = () => { t.done = ""; save(); tasks(); };
  toast(T.cheer[noteHash(t.id) % T.cheer.length], back); setTimeout(() => { if (t.done && box.isConnected && !still.matches) fly(box); box.remove(); tasks(); }, still.matches ? 300 : 1000);
}
function notes() {
  if (!WALL || document.querySelector("#notes .bye") && !notes.force) { if (WALL) setTimeout(() => { notes.force = 1; notes(); notes.force = 0; }, 1050); return; }
  const open = S.tasks.filter(t => !t.done && t.d <= today()), did = S.tasks.filter(t => t.done === today()).length, room = (innerWidth > 1340 ? 4 : 3) * 2 - 1, pages = max(1, Math.ceil(open.length / room)); notePage = clamp(notePage, 0, pages - 1);
  $("notes").replaceChildren(...open.slice(notePage * room, (notePage + 1) * room).map(t => {
    const k = noteHash(t.id), w = waited(t), c = PAPER[k % 4], b = el("div", { className: "note" + (w > 1 ? " mad" : "") }); b.dataset.c = c; b.style.cssText = `--c:${c};--r:${(k >> 3) % 7 - 3}deg`;
    const f = el("span", { className: "face" }); f.innerHTML = face(w > 1 ? 2 : w);
    b.append(el("button", { className: "do", title: t.t, ariaLabel: `${T.doneIt}: ${t.t}`, onclick: () => finish(t, b) }, el("span", { className: "txt", dir: "auto", textContent: t.t }), el("span", { className: "foot" }, f, w ? el("i", { textContent: T.late(w) }) : null)),
      el("button", { className: "no", textContent: "✕", ariaLabel: `${T.removed}: ${t.t}`, onclick: () => { const i = S.tasks.indexOf(t); S.tasks.splice(i, 1); save(); tasks(); toast(T.removed, () => { S.tasks.splice(i, 0, t); save(); tasks(); }); } })); return b; }),
    writing ? writer() : el("div", { className: "note pad" }, el("button", { className: "do", onclick: () => { writing = true; notes(); } }, el("span", { className: "plus", textContent: "+" }), el("span", { textContent: T.newNote }), did ? el("i", { textContent: T.did(did) }) : null), pages > 1 ? el("button", { className: "more", textContent: `${notePage + 1}/${pages}`, ariaLabel: T.more, title: T.more, onclick: () => { notePage = (notePage + 1) % pages; notes(); } }) : null)); if (writing) { const i = $("notes").querySelector(".write"); i.focus(); openKeys(i); }
}
if (WALL) {
  addEventListener("pointermove", e => { for (const g of document.querySelectorAll("#notes .pupil")) { const r = g.ownerSVGElement.getBoundingClientRect(), a = Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2); g.setAttribute("transform", `translate(${(Math.cos(a) * 3).toFixed(1)} ${(Math.sin(a) * 3).toFixed(1)})`); } });
  addEventListener("resize", () => notes());
  addEventListener("focusin", e => { const i = e.target; if (i.matches('input[type=text], input[type=number], input:not([type]), textarea') && i !== keysFor) openKeys(i); });
  addEventListener("click", e => { const i = e.target; if (i.matches("input[type=text], input[type=number], input:not([type])") && i !== keysFor) openKeys(i); });
  addEventListener("pointerdown", e => { if (keysFor && !e.target.closest("#keys, input, textarea")) closeKeys(); });
  addEventListener("keydown", e => { if (e.isTrusted && e.key.length === 1) { realKeys = true; document.getElementById("keys")?.remove(); } }, true);
}
