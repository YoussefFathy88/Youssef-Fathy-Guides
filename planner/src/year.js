/* ---------- My year: every day of 2027, for all habits or one of them ---------- */
let yearH = "all", yearDay = "";
const yr = k => yearH === "all" ? total(k) : prog(yearH, k), nf = n => n.toLocaleString("en-US", { maximumFractionDigits: 1 });
const dayBefore = k => { const d = new Date(k + "T12:00"); d.setDate(d.getDate() - 1); return iso(d); };
function yearStats() {
  const now = today(), used = Object.keys(S.days).filter(k => k <= now && total(k) > 0).sort(), first = used[0] || now, good = k => yr(k) >= (yearH === "all" ? .5 : 1);
  let sum = 0, n = 0, hit = 0, run = 0, best = 0; const month = Array.from({ length: 12 }, () => [0, 0]);
  for (let d = new Date(first + "T12:00"); iso(d) <= now; d.setDate(d.getDate() + 1)) { const k = iso(d), p = yr(k); if (k === now && !good(k)) { if (n) break; } sum += p; n++; month[d.getMonth()][0] += p; month[d.getMonth()][1]++; if (good(k)) { hit++; best = max(best, ++run); } else run = 0; }
  const sumOf = h => used.reduce((a, k) => a + (h === "prayer" ? S.days[k].prayer.reduce((x, y) => x + y, 0) : h.startsWith("c:") ? prog(h, k) : S.days[k][h]), 0);
  return { first, avg: n ? sum / n : 0, n, hit, run, best, month, total: yearH === "all" ? S.tasks.filter(t => t.done && t.done <= now).length : yearH === "sport" || yearH === "sleep" ? sumOf(yearH) / (yearH === "sport" ? 60 : 1) : sumOf(yearH) };
}
function yearView() {
  const d = $("yr"), now = today(), lc = S.lang === "ar" ? "ar-EG-u-nu-latn" : "en-GB", H = habits(); if (yearH !== "all" && !H.includes(yearH)) yearH = "all"; const s = yearStats(), Y = T.yr, tile = (v, t) => el("div", {}, el("b", { textContent: v }), el("span", { textContent: t }));
  const info = el("p", { className: "info" }), tell = k => { const full = new Date(k + "T12:00").toLocaleDateString(lc, { weekday: "long", day: "numeric", month: "long" }), done = H.filter(h => prog(h, k) >= 1).map(label), t = S.tasks.filter(t => t.done === k).length; info.replaceChildren(el("b", { textContent: `${full}: ${Math.round(yr(k) * 100)}%` }), ` ${done.length ? Y.did(done.join(S.lang === "ar" ? "، " : ", ")) : Y.none} ${t ? Y.tasks(t) : ""} `, el("button", { textContent: Y.open, onclick: () => { d.close(); day = k; syncRender(); } })); };
  const cal = el("div", { className: "ycal" }, ...s.month.map(([a, c], m) => { const r = el("div", {}, el("span", { textContent: new Date(2027, m, 1).toLocaleDateString(lc, { month: "short" }) }));
    for (let i = 1; i <= 31; i++) { const dt = new Date(2027, m, i), k = iso(dt); if (dt.getMonth() !== m) { r.append(el("i")); continue; } const off = k > now || k < s.first, b = el("button", { disabled: off, title: `${i}/${m + 1}`, ariaLabel: `${dt.toLocaleDateString(lc, { day: "numeric", month: "long" })} ${off ? "" : Math.round(yr(k) * 100) + "%"}`, className: k === now ? "now" : "", onclick: () => { yearDay = k; cal.querySelector(".sel")?.classList.remove("sel"); b.classList.add("sel"); tell(k); } }); if (k === yearDay) b.classList.add("sel"); if (!off) b.style.setProperty("--p", Math.round(yr(k) * 100) + "%"); r.append(b); }
    r.append(el("em", { textContent: c ? Math.round(a / c * 100) + "%" : "" })); return r; }));
  d.replaceChildren(el("button", { className: "shut", textContent: "✕", ariaLabel: T.close, onclick: () => d.close() }), el("h2", { textContent: Y.title }),
    el("div", { className: "pick" }, ...["all", ...H].map(h => el("button", { textContent: h === "all" ? Y.all : label(h), ariaPressed: h === yearH, onclick: () => { yearH = h; yearView(); } }))),
    el("div", { className: "tiles" }, tile(Math.round(s.avg * 100) + "%", Y.avg), tile(s.hit, yearH === "all" ? Y.good : Y.hit), tile(s.run, Y.run), tile(s.best, Y.best), tile(nf(s.total), yearH.startsWith("c:") ? Y.sum.mine : Y.sum[yearH])), cal, info);
  if (yearDay && yearDay <= now && yearDay >= s.first) tell(yearDay); else info.textContent = Y.tip; if (!d.open) d.showModal();
}
$("bYear").onclick = () => { yearDay = ""; yearView(); };
