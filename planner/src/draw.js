/* ---------- drawing helpers ---------- */
const still = matchMedia("(prefers-reduced-motion: reduce)"), TAU = Math.PI * 2, { sin, cos, PI, abs, max, min, floor } = Math;
const lerp = (a, b, t) => a + (b - a) * t, ease = t => t * t * (3 - 2 * t), back = t => { const c = 1.9; return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2; };
const rng = s => () => (s = s * 16807 % 2147483647) / 2147483647;
const hx = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => { const A = hx(a), B = hx(b); return "#" + A.map((v, i) => Math.round(lerp(v, B[i], clamp(t))).toString(16).padStart(2, "0")).join(""); };
const al = (h, a) => h + Math.round(clamp(a) * 255).toString(16).padStart(2, "0");
function mk(w, h) { const c = document.createElement("canvas"); c.width = max(1, Math.round(w)); c.height = max(1, Math.round(h)); return c; }
function lg(c, x0, y0, x1, y1, ...s) { const g = c.createLinearGradient(x0, y0, x1, y1); s.forEach(([o, k]) => g.addColorStop(o, k)); return g; }
function glow(c, x, y, r, col, a = 1) { if (a <= .003 || r <= 0) return; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, al(col, a)); g.addColorStop(.35, al(col, a * .35)); g.addColorStop(1, al(col, 0)); c.save(); c.globalCompositeOperation = "lighter"; c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore(); }
function poly(c, p, fill) { c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.fillStyle = fill; c.fill(); }
function dot(c, x, y, r, f) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = f; c.fill(); }
function rr(c, x, y, w, h, r, f) { c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = f; c.fill(); }
const hash = (x, y) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) | 0; n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967295; };
function noise(x, y) { const X = floor(x), Y = floor(y), u = ease(x - X), v = ease(y - Y); return lerp(lerp(hash(X, Y), hash(X + 1, Y), u), lerp(hash(X, Y + 1), hash(X + 1, Y + 1), u), v); }
function fbm(x, y, o = 4) { let s = 0, a = .5; for (; o--; a /= 2) { s += a * noise(x, y); x = x * 2.03 + 17; y = y * 2.03 + 9; } return s; }
/* Three skies in four times of day. top/mid/low = sky, sun, haze, land (far to near), water, tint = light on near things */
const SKY = {
  garden: {
    dawn:   { top: "#5a68bd", mid: "#dc9cc6", low: "#ffe3c9", sun: "#fff0c4", sx: .3, sy: .47, land: ["#8f8fc9", "#5f78a3", "#3f6a68", "#2c5548"], rock: "#6f74ad", snow: "#ffe7ea", tint: "#ffb9c9", ta: .12, n: .25, page: "#3b3a7c", card: "#4b4a92" },
    day:    { top: "#2b78cf", mid: "#7fc0f2", low: "#e6f6ff", sun: "#fffbe0", sx: .48, sy: .16, land: ["#8fb4da", "#5f95a8", "#3d8266", "#2f7048"], rock: "#66809f", snow: "#ffffff", tint: "#ffffff", ta: 0, n: 0, page: "#1f5a94", card: "#2a6ba8" },
    sunset: { top: "#3a2f7d", mid: "#c9568d", low: "#ffbf85", sun: "#ffe0a0", sx: .3, sy: .5, land: ["#7f5a9c", "#574a7f", "#33415f", "#233a48"], rock: "#5d4480", snow: "#ffc3b2", tint: "#ff7f7f", ta: .2, n: .45, page: "#33235f", card: "#46307a" },
    night:  { top: "#090d33", mid: "#262777", low: "#7d5bb8", sun: "#f3f0ff", sx: .8, sy: .24, land: ["#3b3a86", "#282c69", "#19204f", "#121a3c"], rock: "#2f3276", snow: "#b9b5f0", tint: "#1b1a5c", ta: .42, n: 1, page: "#0d1033", card: "#191c4d" } },
  nile: {
    dawn:   { top: "#4d7dbd", mid: "#f0b595", low: "#ffe9bd", sun: "#fff3cf", sx: .33, sy: .5, land: ["#d9a983", "#c08d63", "#5d7a5a", "#36594a"], rock: "#d8a06d", snow: "#ffdca5", tint: "#ffc28a", ta: .12, n: .2, page: "#35506f", card: "#42638a" },
    day:    { top: "#1d7fbd", mid: "#86cbe3", low: "#fbf0d2", sun: "#fffbe6", sx: .47, sy: .15, land: ["#ecd09b", "#d9b071", "#6d9a53", "#3d7a44"], rock: "#dfb577", snow: "#fbe3ae", tint: "#ffffff", ta: 0, n: 0, page: "#125e7e", card: "#187393" },
    sunset: { top: "#47255f", mid: "#dd5a3c", low: "#ffcb66", sun: "#fff0b0", sx: .4, sy: .52, land: ["#a24a45", "#7a3843", "#45303f", "#2a2836"], rock: "#8d3f45", snow: "#ffa75a", tint: "#ff6a3a", ta: .2, n: .4, page: "#4a1f3c", card: "#63294a" },
    night:  { top: "#04122c", mid: "#0f3c62", low: "#3c8d90", sun: "#fdf6da", sx: .76, sy: .2, land: ["#1d4f6a", "#15405a", "#0c2c40", "#081f2e"], rock: "#1c4763", snow: "#5a94a5", tint: "#05263f", ta: .4, n: 1, page: "#051a2d", card: "#0b2b43" } },
  cairo: {
    dawn:   { top: "#476aa8", mid: "#dba3a2", low: "#ffdfae", sun: "#fff0c8", sx: .58, sy: .46, land: ["#b899a0", "#a07c78", "#7d5d55", "#54403f"], rock: "#a07c78", snow: "#ffd9a8", tint: "#ffb98a", ta: .1, n: .3, page: "#4a3c4f", card: "#604d62" },
    day:    { top: "#2784b3", mid: "#9fd2da", low: "#fbf1d4", sun: "#fffbe6", sx: .6, sy: .18, land: ["#d9cba9", "#cfae7f", "#b3875a", "#86603f"], rock: "#cfae7f", snow: "#fff0cb", tint: "#ffffff", ta: 0, n: 0, page: "#1f5d6d", card: "#2a7183" },
    sunset: { top: "#36235a", mid: "#b03f57", low: "#ffae52", sun: "#ffe6a5", sx: .58, sy: .48, land: ["#8f4257", "#6b3049", "#4b233c", "#2f1a30"], rock: "#6b3049", snow: "#ff9a55", tint: "#ff6a3a", ta: .15, n: .55, page: "#3a1838", card: "#522248" },
    night:  { top: "#050d1c", mid: "#0d3048", low: "#2b7f86", sun: "#fbf3d5", sx: .62, sy: .2, land: ["#1a4d60", "#143b4f", "#0f2a3b", "#0a1b29"], rock: "#143b4f", snow: "#3f7f8a", tint: "#04202f", ta: .3, n: 1, page: "#06161f", card: "#0e2c38" } },
};
const ACC = { garden: ["#ff9ecb", "#2b0d26"], nile: ["#ffc34d", "#2b1a00"], cairo: ["#ffb13d", "#2b1600"] };
const LAMP = ["#ffb52e", "#ff4f5e", "#2fd0c0", "#58d267", "#6b8cff", "#ff7ad0", "#ffd84d", "#ff8b3d", "#9d7bff"];
const pal = () => SKY[S.tpl][phase()];
function skyFill(c, w, h, P) { c.fillStyle = lg(c, 0, 0, 0, h, [0, P.top], [.55, P.mid], [1, P.low]); c.fillRect(0, 0, w, h); }
function moonOrSun(c, x, y, r, P) {
  glow(c, x, y, r * (P.n > .9 ? 7 : 11), P.sun, P.n > .9 ? .5 : .75);
  dot(c, x, y, r, P.sun);
  if (P.n > .9) { c.save(); c.beginPath(); c.arc(x, y, r, 0, TAU); c.clip(); for (const [a, b, s] of [[-.3, -.2, .25], [.25, .3, .32], [.35, -.4, .16], [-.35, .45, .18]]) dot(c, x + a * r, y + b * r, s * r, "#c9c4dd66"); c.restore(); }
}
/* little Islamic Cairo: dome and Mamluk minaret, used in two places */
function dome(c, x, y, r, col, lit) {
  c.fillStyle = lg(c, x - r, 0, x + r, 0, [0, lit], [.55, col], [1, mix(col, "#000000", .3)]);
  c.fillRect(x - r * .92, y - r * .55, r * 1.84, r * .56);
  c.beginPath(); c.moveTo(x - r, y - r * .5); c.bezierCurveTo(x - r * 1.12, y - r * 1.35, x - r * .35, y - r * 1.75, x, y - r * 2.05); c.bezierCurveTo(x + r * .35, y - r * 1.75, x + r * 1.12, y - r * 1.35, x + r, y - r * .5); c.fill();
  c.strokeStyle = al(mix(col, "#000000", .4), .35); c.lineWidth = max(.6, r * .035);
  for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(x + i * r * .27, y - r * .5); c.quadraticCurveTo(x + i * r * .3, y - r * 1.4, x, y - r * 2); c.stroke(); }
  crescent(c, x, y - r * 2.05, r * .2, lit);
}
function crescent(c, x, y, s, col) { c.strokeStyle = col; c.lineWidth = max(.8, s * .3); c.beginPath(); c.moveTo(x, y + s * .3); c.lineTo(x, y - s * 1.2); c.stroke(); c.beginPath(); c.arc(x, y - s * 2.1, s * .8, -PI * .3, PI * 1.3); c.stroke(); }
function minaret(c, x, y, h, col, lit) {
  const w = h * .085, g = k => lg(c, x - w * k, 0, x + w * k, 0, [0, lit], [.5, col], [1, mix(col, "#000000", .35)]), box = (a, b, k) => { c.fillStyle = g(k); c.fillRect(x - w * k, y - h * b, w * 2 * k, h * (b - a)); };
  box(0, .42, 1); box(.42, .45, 1.45); box(.45, .66, .74); box(.66, .69, 1.15); box(.69, .82, .42); box(.82, .84, .7);
  c.beginPath(); c.moveTo(x - w * .45, y - h * .84); c.bezierCurveTo(x - w * .9, y - h * .92, x - w * .2, y - h * .94, x, y - h * .97); c.bezierCurveTo(x + w * .2, y - h * .94, x + w * .9, y - h * .92, x + w * .45, y - h * .84); c.fill();
  c.fillStyle = al(mix(col, "#000000", .6), .6); for (const [a, k] of [[.2, .22], [.32, .22], [.53, .2]]) { c.beginPath(); c.roundRect(x - w * k, y - h * (a + .07), w * 2 * k, h * .07, [w, w, 0, 0]); c.fill(); }
  crescent(c, x, y - h * .97, w * .3, lit);
}
function palm(c, x, y, h, col, sway = 0, seed = 1) {
  const r = rng(seed * 7919 + 3), lean = (r() - .5) * .35 * h, tx = x + lean + sway * h * .05, ty = y - h;
  c.strokeStyle = mix(col, "#5a3a22", .35); c.lineCap = "round"; c.lineWidth = h * .05; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + lean * .2, y - h * .55, tx, ty); c.stroke();
  for (let i = 0; i < 15; i++) { const a = -PI + .1 + i / 14 * (PI - .2) + (r() - .5) * .2, L = h * (.42 + r() * .12), ex = tx + cos(a) * L, ey = ty + sin(a) * L * .55 + L * (.3 + .3 * abs(cos(a))) + sway * 3 * (i % 3), mx = tx + cos(a) * L * .55, my = ty + sin(a) * L * .75;
    c.fillStyle = mix(col, i % 2 ? "#9fd07a" : "#000000", i % 2 ? .16 : .1); c.beginPath(); c.moveTo(tx, ty); c.quadraticCurveTo(mx, my - h * .05, ex, ey); c.quadraticCurveTo(mx, my + h * .07, tx, ty); c.fill(); }
}
/* ---------- soft sounds ---------- */
let AC; function pluck(n, v = .07, d = .9) {
  if (!S.sound) return; try { AC ||= new AudioContext(); if (AC.state === "suspended") AC.resume(); const t = AC.currentTime, g = AC.createGain(); g.connect(AC.destination); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    for (const [m, ty] of [[1, "sine"], [2.01, "triangle"]]) { const o = AC.createOscillator(); o.type = ty; o.frequency.value = 262 * 2 ** ([0, 2, 4, 7, 9][n % 5] / 12 + floor(n / 5)) * m; o.connect(g); o.start(t); o.stop(t + d); } } catch { /* no sound here */ } }
function pourSound() { if (!S.sound) return; try { AC ||= new AudioContext(); const n = AC.sampleRate * .9, b = AC.createBuffer(1, n, AC.sampleRate), a = b.getChannelData(0); for (let i = 0; i < n; i++) a[i] = (Math.random() * 2 - 1) * sin(PI * i / n); const s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain(); f.type = "bandpass"; f.Q.value = 3; f.frequency.setValueAtTime(420, AC.currentTime); f.frequency.linearRampToValueAtTime(1300, AC.currentTime + .9); g.gain.value = .16; s.buffer = b; s.connect(f).connect(g).connect(AC.destination); s.start(); } catch { /* no sound here */ } }
