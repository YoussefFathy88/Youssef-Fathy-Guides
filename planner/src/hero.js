/* ---------- the big scene ---------- */
const cv = $("sky"), cx = cv.getContext("2d");
let W = 0, H = 0, Dp = 1, bg, fg, bgKey = "", objs = [], parts = [], rockets = [], sparks = [], floats = [], party = 0, fade = null, fadeT = 0, wins = [], clouds = [], birds = [];
const FLOW = {};
function flowers() {     // blossom stamps, drawn once
  for (const [k, a, b, m] of [["g0", "#ffd9ea", "#ff8fc2", "#ffe27a"], ["g1", "#ffeaf4", "#ffb0d6", "#ffd24d"], ["g2", "#f7a6d0", "#d95c9c", "#ffcf6b"], ["g3", "#ffffff", "#ffd3e6", "#ffd24d"]]) {
    const c = mk(48, 48), x = c.getContext("2d"); x.translate(24, 24);
    for (let i = 0; i < 5; i++) { x.save(); x.rotate(i * TAU / 5); x.fillStyle = lg(x, 0, 0, 0, -22, [0, b], [.6, a], [1, a]); x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(-14, -8, -11, -23, -2, -21); x.lineTo(0, -18); x.lineTo(2, -21); x.bezierCurveTo(11, -23, 14, -8, 0, 0); x.fill(); x.restore(); }
    dot(x, 0, 0, 4, m); FLOW[k] = c;
  }
}
flowers();
function ridge(c, seed, base, amp, scale, col, low, step = 3) { c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W + step; x += step) c.lineTo(x, base - amp * (fbm(x / W * scale + seed, seed * 3.1, 5) - .25) * 1.6); c.lineTo(W, H); c.fillStyle = lg(c, 0, base - amp, 0, base + amp * .5, [0, col], [1, low]); c.fill(); }
function mountains(c, P, y0) {     // real-looking rock and snow: light from a height field
  const peaks = [[.635, .41, .25], [.5, .25, .17], [.79, .3, .2], [.33, .2, .2], [.95, .22, .2], [.1, .15, .22]], w = Math.round(W), h = Math.round(H * .5), im = c.createImageData(w, h), d = im.data, oy = Math.round(y0) - h;
  const rock = hx(P.rock), dark = hx(mix(P.rock, P.top, .55)), snow = hx(P.snow), shade = hx(mix(P.snow, P.mid, .6)), haze = hx(mix(P.low, P.land[0], .35)), side = P.sx < .6 ? 1 : -1;
  for (let x = 0; x < w; x++) {
    const u = x / w; let t = 0; for (const [a, b, q] of peaks) t = max(t, b * max(0, 1 - abs(u - a) / q) ** 1.18);
    const top = h - (t + (fbm(u * 26, 3, 5) - .5) * .07 * min(1, t * 9)) * H;
    for (let y = max(0, floor(top)); y < h; y++) {
      const s = 300 / H, X = x * .021 * s, Y = y * .012 * s, f = fbm(X + Y * .5, Y, 4), L = clamp(.5 + side * (fbm(X + .09 + Y * .5, Y, 4) - f) * 9 + side * .1 * sin(u * 30)), a = (h - y) / H;
      const sn = clamp((a + (f - .5) * .22 - .15) * 26), hz = clamp(1 - a * 6.5) * .9, i = (y * w + x) * 4;
      for (let k = 0; k < 3; k++) { const q = lerp(lerp(dark[k], rock[k], L), lerp(shade[k], snow[k], L), sn); d[i + k] = lerp(q, haze[k], hz); }
      d[i + 3] = y - top < 1 ? 255 * clamp(y - top) : 255;
    }
  }
  const m = mk(w, h); m.getContext("2d").putImageData(im, 0, 0); c.drawImage(m, 0, oy, W, h);
}
function pines(c, y, hgt, col, seed, gap) { const r = rng(seed); c.fillStyle = col; for (let x = -10; x < W + 10; x += gap * (.5 + r())) { const h = hgt * (.55 + r() * .75), w = h * .24; c.beginPath(); c.moveTo(x, y - h); for (let i = 1; i <= 4; i++) { c.lineTo(x + w * i / 4, y - h + h * i / 4.4); c.lineTo(x + w * i / 7, y - h + h * i / 4.4); } for (let i = 4; i >= 1; i--) { c.lineTo(x - w * i / 7, y - h + h * i / 4.4); c.lineTo(x - w * i / 4, y - h + h * i / 4.4); } c.fill(); c.fillRect(x - 1, y - h * .2, 2, h * .25); } }
function house(c, x, y, s, P) {
  const wall = mix("#8a5a3c", P.tint, P.ta * .8), roof = mix("#4a2f3a", P.tint, P.ta), lit = P.n > .2 ? "#ffd27a" : "#5c4a50";
  c.fillStyle = wall; c.fillRect(x, y - s * .5, s, s * .5); c.strokeStyle = al("#000000", .18); c.lineWidth = 1; for (let i = 1; i < 6; i++) { c.beginPath(); c.moveTo(x, y - s * .5 + i * s * .085); c.lineTo(x + s, y - s * .5 + i * s * .085); c.stroke(); }
  poly(c, [[x - s * .12, y - s * .46], [x + s * .28, y - s * .92], [x + s * .78, y - s * .92], [x + s * 1.12, y - s * .46]], roof); c.fillStyle = mix(roof, "#000000", .2); c.fillRect(x + s * .72, y - s * 1.08, s * .1, s * .26);
  for (const a of [.14, .66]) { rr(c, x + s * a, y - s * .36, s * .2, s * .18, 2, lit); c.fillStyle = wall; c.fillRect(x + s * (a + .09), y - s * .36, s * .02, s * .18); if (P.n > .2) glow(c, x + s * (a + .1), y - s * .27, s * .45, "#ffb44d", .5 * P.n); }
  rr(c, x + s * .42, y - s * .34, s * .16, s * .34, [s * .08, s * .08, 0, 0], mix(roof, "#000000", .1));
}
function pyramid(c, x, y, h, P) {
  const w = h * .8, k = w * .22, lit = P.sx < .6 ? 0 : 1, A = lg(c, 0, y - h, 0, y, [0, P.snow], [1, P.rock]), B = lg(c, 0, y - h, 0, y, [0, mix(P.rock, P.top, .38)], [1, mix(P.rock, P.low, .15)]);
  poly(c, [[x, y - h], [x - w, y], [x + k, y]], lit ? B : A); poly(c, [[x, y - h], [x + k, y], [x + w, y]], lit ? A : B);
  c.save(); c.beginPath(); c.moveTo(x, y - h); c.lineTo(x - w, y); c.lineTo(x + w, y); c.clip(); const r = rng(floor(h * 7 + 5));
  for (let i = 0; i < h / 2.6; i++) { const Y = y - h + i * 2.6; c.strokeStyle = al(r() > .5 ? "#000000" : "#ffffff", r() * .11); c.lineWidth = 1; c.beginPath(); for (let q = x - w; q < x + w; q += 9) c.lineTo(q, Y + r() * 1.2); c.stroke(); } c.restore();
  if (P.n > .9) { c.save(); c.beginPath(); c.moveTo(x, y - h); c.lineTo(x - w, y); c.lineTo(x + w, y); c.clip(); glow(c, x - w * .3, y, h * .95, "#ffab4a", .6); glow(c, x + w * .5, y, h * .7, "#ff8a3a", .4); c.restore(); }
}
function building(c, x, y, w, h, col, P, r, near) {
  const dk = mix(col, "#000000", .32), lt = mix(col, P.snow, .3);
  c.fillStyle = lg(c, x, 0, x + w, 0, [0, lt], [.5, col], [1, dk]); c.fillRect(x, y - h, w, h + 4);
  if (near) { c.globalAlpha = .1; c.fillStyle = "#fff"; for (let i = 0; i < h / 16; i += 2) c.fillRect(x, y - h + i * 16, w, 16); c.globalAlpha = 1; }   // ablaq stripes
  const cr = max(3, w * .07); c.fillStyle = col; for (let i = 0; i < w / cr / 1.6; i++) { c.beginPath(); c.moveTo(x + i * cr * 1.6, y - h); c.lineTo(x + i * cr * 1.6 + cr * .5, y - h - cr); c.lineTo(x + i * cr * 1.6 + cr, y - h); c.fill(); }
  const ww = near ? H * .042 : H * .018, gap = ww * 2.1;
  for (let Y = y - h + ww * 1.3; Y < y - ww * 1.6; Y += ww * 2.9) for (let X = x + gap * .45; X < x + w - ww; X += gap) { const q = r(); if (q < .18) continue;
    c.fillStyle = mix(dk, "#000000", .35); c.beginPath(); c.roundRect(X, Y, ww, ww * 1.7, [ww / 2, ww / 2, 0, 0]); c.fill(); wins.push({ x: X, y: Y, w: ww, r: r(), near });
    if (near && q > .68) { const b = mix("#6b4128", P.tint, P.ta); rr(c, X - ww * .25, Y + ww * .1, ww * 1.5, ww * 1.75, 2, b); wins.at(-1).mash = 1; c.fillStyle = mix(b, "#000000", .3); c.fillRect(X - ww * .35, Y + ww * 1.8, ww * 1.7, ww * .2); c.fillRect(X - ww * .35, Y, ww * 1.7, ww * .16); } }
}
function papyrus(c, x, y, h, lean, P) { const col = mix("#4f9a4a", P.tint, P.ta), tx = x + lean * h, ty = y - h; c.strokeStyle = col; c.lineWidth = h * .022; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + lean * h * .2, y - h * .6, tx, ty); c.stroke(); c.lineWidth = 1; for (let i = 0; i < 34; i++) { const a = -PI * .5 + (i / 33 - .5) * 3.5, L = h * (.2 + .05 * sin(i * 5)); c.strokeStyle = i % 3 ? col : mix(col, "#e8f0a0", .5); c.beginPath(); c.moveTo(tx, ty); c.quadraticCurveTo(tx + cos(a) * L * .6, ty + sin(a) * L * .9, tx + cos(a) * L, ty + sin(a) * L * .7 + L * .18); c.stroke(); } }
const Y0 = () => S.tpl === "garden" ? H * .63 : S.tpl === "nile" ? H * .6 : H;
const bankY = u => H * (.855 + .075 * sin(PI * clamp(u)) + .012 * sin(u * 23));
function buildHero() {
  const P = pal(), y0 = Y0(), g = S.tpl; bg = mk(W * Dp, H * Dp); fg = mk(W * Dp, H * Dp); wins = [];
  const c = bg.getContext("2d"), f = fg.getContext("2d"); c.scale(Dp, Dp); f.scale(Dp, Dp);
  skyFill(c, W, g === "cairo" ? H * .72 : y0, P); if (g === "cairo") { c.fillStyle = P.low; c.fillRect(0, H * .72, W, H); }
  if (P.n > .2) { const r = rng(11); for (let i = 0; i < W / 4; i++) dot(c, r() * W, r() ** 1.4 * y0 * .8, .4 + r() ** 4 * 1.5, al("#ffffff", (.25 + r() * .7) * P.n)); if (P.n > .9) for (let i = 0; i < 16; i++) { const u = i / 16; glow(c, W * (.02 + u * .55), H * (.5 - u * .42) + sin(i) * 14, H * .2, mix(P.mid, "#9a8cff", .5), .07); } }
  moonOrSun(c, P.sx * W, P.sy * H, H * (P.n > .9 ? .05 : .046), P);
  if (g === "garden") {
    mountains(c, P, y0); pines(c, y0 + 2, H * .075, mix(P.land[1], P.low, .25), 5, 9); pines(c, y0 + 2, H * .055, P.land[2], 9, 11); c.fillStyle = P.land[2]; c.fillRect(0, y0 - 4, W, 6); house(c, W * .85, y0 + 1, H * .1, P);
    f.beginPath(); f.moveTo(0, H); for (let x = 0; x <= W + 6; x += 6) f.lineTo(x, bankY(x / W)); f.lineTo(W, H); f.fillStyle = lg(f, 0, H * .84, 0, H, [0, mix(P.land[3], "#8fd06a", .25 * (1 - P.n * .7))], [1, mix(P.land[3], "#000000", .35)]); f.fill();
    const r = rng(21); for (let i = 0; i < W * .9; i++) { const u = r(), x = u * W, y = bankY(u) + r() ** 2 * H * .14 + 2, h = H * (.01 + r() * .022); f.strokeStyle = al(mix(P.land[3], r() > .5 ? "#c4ee8a" : "#000000", r() * .35 * (1 - P.n * .5)), .9); f.lineWidth = 1.2; f.beginPath(); f.moveTo(x, y); f.quadraticCurveTo(x, y - h * .6, x + (r() - .5) * h, y - h); f.stroke(); }
    for (let i = 0; i < W / 16; i++) { const u = r(), y = bankY(u) + r() * H * .1, z = H * (.014 + r() * .013); f.globalAlpha = 1 - P.n * .45; f.drawImage(FLOW["g" + floor(r() * 4)], u * W, y, z, z); } f.globalAlpha = 1;
  } else if (g === "nile") {
    ridge(c, 2, y0 - H * .03, H * .09, 4, mix(P.land[0], P.low, .55), P.low); pyramid(c, W * .74, y0 - H * .02, H * .2, P); pyramid(c, W * .6, y0 - H * .015, H * .28, P); pyramid(c, W * .44, y0 - H * .01, H * .33, P); for (let i = 0; i < 3; i++) pyramid(c, W * (.33 - i * .027), y0 - H * .01, H * .055, P);
    ridge(c, 6, y0 + H * .01, H * .05, 3, P.land[1], P.land[1]); const r = rng(31); c.fillStyle = P.land[2]; c.beginPath(); c.moveTo(0, y0 + 3); for (let x = 0; x <= W; x += 5) c.lineTo(x, y0 - H * .012 - H * .02 * noise(x * .05, 2)); c.lineTo(W, y0 + 3); c.fill();
    for (let i = 0; i < 9; i++) { const x = W * (.03 + i * .018 + r() * .01), h = H * (.03 + r() * .03); c.fillStyle = mix("#f4ead6", P.tint, P.ta * 1.5); c.fillRect(x, y0 - h, H * .05, h); if (i % 3 === 1) { c.beginPath(); c.arc(x + H * .025, y0 - h, H * .021, PI, 0); c.fill(); } rr(c, x + H * .018, y0 - h * .6, H * .012, h * .35, [4, 4, 0, 0], P.n > .3 ? "#ffd27a" : "#7a5a44"); if (P.n > .3) glow(c, x + H * .024, y0 - h * .45, H * .04, "#ffb44d", .6); }
    for (let i = 0; i < 26; i++) { const x = W * ((i / 26 + r() * .03 + .17) % 1); palm(c, x, y0, H * (.07 + r() * .07), mix(P.land[2], P.land[3], r()), 0, i + 1); }
    for (const [x, d] of [[0, 1], [W, -1]]) for (let i = 0; i < 9; i++) papyrus(f, x + d * i * H * .022, H * 1.02, H * (.47 - i * .04 + .05 * sin(i * 9)), d * (.05 + i * .035), P);
  } else {
    const r = rng(41), line = (y, col, k, n) => { for (let i = 0; i < n; i++) { const x = W * ((i + .2 + r() * .6) / n), q = r(); const lt = mix(col, P.snow, .45); if (q < .42) minaret(c, x, y, H * (.24 + r() * .17) * k, col, lt); else dome(c, x, y - H * .05 * k, H * (.045 + r() * .04) * k, col, lt); } for (let x = -10; x < W;) { const w = W * (.02 + r() * .035), h = H * (.04 + r() * .09) * k; c.fillStyle = lg(c, x, 0, x + w, 0, [0, mix(col, P.snow, .25)], [1, col]); c.fillRect(x, y - h, w + 1, H); x += w; } };
    line(H * .66, mix(P.land[0], P.low, .45), .8, 12); c.fillStyle = al(P.low, .3); c.fillRect(0, 0, W, H); line(H * .76, P.land[1], 1, 7);
    dome(c, W * .5, H * .66, H * .125, P.land[1], mix(P.land[1], P.snow, .6)); minaret(c, W * .405, H * .74, H * .52, P.land[1], mix(P.land[1], P.snow, .6)); minaret(c, W * .595, H * .74, H * .52, P.land[1], mix(P.land[1], P.snow, .6)); building(c, W * .375, H * .8, W * .25, H * .15, P.land[1], P, r);
    glow(c, W * .5, H * .8, H * .5, P.low, .22 + .2 * P.n);
    for (let x = -W * .01; x < W;) { const w = W * (.055 + r() * .05), u = (x + w / 2) / W, h = H * (.1 + .17 * abs(u - .5) * 2 + r() * .07); building(c, x, H * .97, w, h, mix(P.land[2], P.land[1], r() * .4), P, r); x += w; }
    building(c, -W * .02, H * 1.02, W * .125, H * .6, P.land[2], P, r, 1); building(c, W * .9, H * 1.02, W * .13, H * .64, P.land[2], P, r, 1); building(c, W * .095, H * 1.02, W * .07, H * .36, mix(P.land[2], P.land[3], .5), P, r, 1); building(c, W * .845, H * 1.02, W * .065, H * .32, mix(P.land[2], P.land[3], .5), P, r, 1);
    f.fillStyle = lg(f, 0, H * .93, 0, H, [0, P.land[3]], [1, mix(P.land[3], "#000000", .4)]); f.fillRect(0, H * .95, W, H * .05); for (let x = 0; x < W; x += H * .05) { f.beginPath(); f.moveTo(x, H * .952); f.lineTo(x + H * .008, H * .925); f.lineTo(x + H * .018, H * .915); f.lineTo(x + H * .028, H * .925); f.lineTo(x + H * .036, H * .952); f.fill(); }
    for (const u of [.2, .36, .7, .8]) { const x = W * u; f.fillStyle = mix("#b8603a", P.tint, P.ta); f.beginPath(); f.moveTo(x - H * .02, H * .9); f.lineTo(x + H * .02, H * .9); f.lineTo(x + H * .014, H * .945); f.lineTo(x - H * .014, H * .945); f.fill(); for (let i = 0; i < 12; i++) { f.fillStyle = mix(i % 2 ? "#3f8a4a" : "#62b058", P.tint, P.ta); f.beginPath(); f.ellipse(x + (r() - .5) * H * .05, H * (.885 - r() * .03), H * .012, H * .006, r() * 3, 0, TAU); f.fill(); } }
  }
  const r = rng(77), cn = P.n > .9 ? .16 : .75; clouds = Array.from({ length: 5 }, (_, i) => { const s = mk(H * .8, H * .2), q = s.getContext("2d"), col = mix(P.low, "#ffffff", P.n < .3 ? .7 : .2); for (let k = 0; k < 46; k++) { const u = r(), R = H * (.02 + .05 * sin(PI * u) * r()); const gg = q.createRadialGradient(u * s.width * .8 + s.width * .1, s.height * (.72 - r() * .35 * sin(PI * u)), 0, u * s.width * .8 + s.width * .1, s.height * .6, R * 1.5); gg.addColorStop(0, al(col, .28)); gg.addColorStop(1, al(col, 0)); q.fillStyle = gg; q.fillRect(0, 0, s.width, s.height); } return { s, x: r() * 1.3, y: .07 + r() * .25, k: .7 + r() * .9, a: cn, v: .002 + r() * .003 }; });
  birds = Array.from({ length: g === "cairo" ? 22 : 9 }, (_, i) => ({ a: r() * TAU, d: r(), f: r() * 9 }));
}
/* ---- one living thing per habit ---- */
function makeTree(seed) {
  const r = rng(seed * 991 + 7), br = [], tips = [], go = (x, y, a, l, w, d) => { const x2 = x + cos(a) * l, y2 = y + sin(a) * l, b = (r() - .5) * .35; br.push([x, y, x + cos(a + b) * l * .5, y + sin(a + b) * l * .5, x2, y2, w]); if (d < 4) tips.push([x2, y2]); if (d < 3) tips.push([(x + x2) / 2, (y + y2) / 2]); if (!d) return; for (let i = 0, n = d > 3 ? 3 : 2; i < n; i++) go(x2, y2, a + (i - (n - 1) / 2) * (.62 + r() * .3) + (r() - .5) * .3 - (a + PI / 2) * .06, l * (.68 + r() * .14), w * .64, d - 1); };
  go(0, 0, -PI / 2 + (r() - .5) * .22, .27, .062, 5);
  const fl = []; for (let i = 0; i < 430; i++) { const t = tips[floor(r() * tips.length)]; fl.push({ x: t[0] + (r() - .5) * .15, y: t[1] + (r() - .5) * .13, z: .05 + r() * .05, k: r() < .22 ? "g3" : r() < .5 ? "g1" : r() < .75 ? "g0" : "g2", a: r() * TAU, o: 0 }); }
  fl.sort((a, b) => b.y - a.y); const ord = fl.map((_, i) => i).sort(() => r() - .5); ord.forEach((j, i) => fl[j].o = i / fl.length); return { br, fl };
}
const TREES = {};
function paintTree(o, P) {
  const s = o.s * Dp, c = o.c ||= mk(s * 1.7, s * 1.45); if (c.width !== Math.round(s * 1.7)) { c.width = s * 1.7; c.height = s * 1.45; } const x = c.getContext("2d"); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, c.width, c.height); x.setTransform(s, 0, 0, s, s * .85, s * 1.4);
  const t = TREES[o.i] ||= makeTree(o.i + 3); x.lineCap = "round"; for (const [a, b, e, f, g, h, w] of t.br) { x.strokeStyle = "#4d2f3a"; x.lineWidth = w; x.beginPath(); x.moveTo(a, b); x.quadraticCurveTo(e, f, g, h); x.stroke(); if (w > .02) { x.strokeStyle = "#8a5a5c88"; x.lineWidth = w * .3; x.beginPath(); x.moveTo(a - w * .2, b); x.quadraticCurveTo(e - w * .2, f, g - w * .2, h); x.stroke(); } }
  for (const f of t.fl) { const q = clamp((o.p ** 1.6 * 1.12 - f.o) * 9), z = q > 0 ? f.z * back(q) : f.o < .25 ? .014 : 0; if (z <= 0) continue; x.save(); x.translate(f.x, f.y); x.rotate(f.a); x.drawImage(FLOW[f.k], -z / 2, -z / 2, z, z); x.restore(); }
  x.globalCompositeOperation = "source-atop"; x.fillStyle = lg(x, 0, -1.3, 0, 0, [0, al(P.tint, 0)], [.5, al(P.tint, P.ta * .5)], [1, al(mix(P.tint, "#000000", .2), P.ta + .12)]); x.fillRect(-1, -1.5, 2, 1.6); x.globalCompositeOperation = "source-over"; o.cp = o.p; o.ck = bgKey;
}
function petal(c, L, w, a, c0, c1) { c.save(); c.rotate(a); c.fillStyle = lg(c, 0, 0, 0, -L, [0, c0], [.55, mix(c0, c1, .5)], [1, c1]); c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-w, -L * .25, -w * .85, -L * .75, 0, -L); c.bezierCurveTo(w * .85, -L * .75, w, -L * .25, 0, 0); c.fill(); c.strokeStyle = "#ffffff30"; c.lineWidth = L * .012; c.stroke(); c.restore(); }
function lotus(c, o, P, t) {      // painted once per change, then only moved
  const s = o.s, w = s * 2.7, h = s * 1.5, bob = sin(t * 1.1 + o.i) * s * .02, key = [bgKey, o.p, s, o.i].join();
  if (o.lk !== key) { o.lk = key; const q = o.lc ||= mk(1, 1); q.width = w * Dp; q.height = h * Dp; const x = q.getContext("2d"); x.setTransform(Dp, 0, 0, Dp, w / 2 * Dp, h * .68 * Dp); paintLotus(x, o, P); }
  c.save(); c.translate(o.x, o.y + bob); c.rotate((o.kick || 0) * sin(t * 8) * .05); c.drawImage(o.lc, -w / 2, -h * .68, w, h); c.restore();
  if (o.p > .02) glow(c, o.x, o.y - s * .3, s * (1 + .08 * sin(t * 2 + o.i)), o.i % 2 ? "#ff8ab8" : "#8fa0ff", o.p * (.16 + .4 * P.n));
}
function paintLotus(c, o, P) {
  const s = o.s, p = ease(clamp(o.p)), blue = o.i % 2 === 0, A = blue ? "#eef0ff" : "#fff3f6", B = blue ? "#5a6cf0" : "#ff5f9e"; c.save();
  for (const [dx, k] of [[-.55, .8], [.6, .7], [.05, 1]]) { const pc = mix("#3f8f57", P.tint, P.ta); c.fillStyle = lg(c, 0, -s * .1, 0, s * .2, [0, mix(pc, "#b5e38a", .25)], [1, mix(pc, "#000000", .35)]); c.beginPath(); c.ellipse(dx * s, s * .05 + k * s * .05, s * .5 * k, s * .13 * k, 0, .2, TAU - .12); c.lineTo(dx * s, s * .05); c.fill(); }
  for (const flip of [1, 0]) { c.save(); if (flip) { c.translate(0, s * .1); c.scale(1, -.4); c.globalAlpha = .28; } c.translate(0, flip ? 0 : s * .07);
    const set = (n, L, w, sp, off, m) => { for (let j = 0; j < n; j++) { const q = (j % 2 ? 1 : -1) * ceil2(j) / floor(n / 2), a = q * sp; petal(c, s * L * (1 - .12 * abs(q) * p), s * w, a + off, mix(A, B, m * .3), mix(B, A, m === 1 ? 0 : .12 * (3 - m))); } };
    const ceil2 = j => Math.ceil((n0 - 1 - j) / 2); let n0; n0 = 9; set(9, .62, .13, lerp(.14, 1.42, p), 0, 1); n0 = 7; set(7, .64, .13, lerp(.1, .98, p), 0, 2);
    if (p > .05) { glow(c, 0, -s * .24, s * .55 * p, "#ffcf4d", .85 * p); for (let i = 0; i < 13; i++) { c.strokeStyle = "#ffcf3d"; c.lineWidth = s * .018; c.beginPath(); const a = (i / 12 - .5) * 1.5 * p; c.moveTo(0, -s * .1); c.lineTo(sin(a) * s * .32, -s * .1 - cos(a) * s * .26); c.stroke(); dot(c, sin(a) * s * .32, -s * .1 - cos(a) * s * .26, s * .018, "#fff0a0"); } }
    n0 = 5; set(5, .46, .13, lerp(.07, 1.15, p), 0, 1); c.restore(); }
  c.restore();
}
function fanous(c, o, P, t) {
  const s = o.s, col = LAMP[o.i % LAMP.length], p = o.p, sw = sin(t * .9 + o.i * 1.7) * .05 + (o.kick || 0) * sin(t * 7) * .18; c.save(); c.translate(o.x, o.y); c.rotate(sw);
  const gold = lg(c, -s * .3, 0, s * .3, 0, [0, "#8a5a1c"], [.3, "#ffdf8a"], [.6, "#c98a2c"], [1, "#6b4214"]), fl = p * (.93 + .07 * sin(t * 9 + o.i * 3)), body = s * .48;
  c.strokeStyle = gold; c.lineWidth = s * .025; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, s * .1); c.stroke(); c.beginPath(); c.arc(0, s * .13, s * .045, 0, TAU); c.stroke();
  c.fillStyle = gold; c.beginPath(); c.moveTo(0, s * .15); c.bezierCurveTo(s * .05, s * .24, s * .2, s * .24, s * .25, s * .36); c.lineTo(-s * .25, s * .36); c.bezierCurveTo(-s * .2, s * .24, -s * .05, s * .24, 0, s * .15); c.fill(); c.fillRect(-s * .28, s * .355, s * .56, s * .03);
  const q = [[-.25, -.31, -.1, -.13], [-.1, -.13, .1, .13], [.1, .13, .25, .31]];
  q.forEach(([a, b, d, e], i) => { const y = s * .385, m = y + body * .45, z = y + body; c.beginPath(); c.moveTo(a * s, y); c.lineTo(d * s, y); c.lineTo(e * s, m); c.lineTo(d * s * .8, z); c.lineTo(a * s * .8, z); c.lineTo(b * s, m); c.closePath(); const dk = mix(col, "#0b0a1a", i === 1 ? .5 : .62); c.fillStyle = lg(c, 0, y, 0, z, [0, mix(dk, col, fl)], [.5, mix(dk, i === 1 ? "#fff3c0" : mix(col, "#fff3c0", .45), fl)], [1, mix(dk, col, fl)]); c.fill(); c.strokeStyle = gold; c.lineWidth = s * .018; c.stroke(); });
  c.strokeStyle = gold; c.lineWidth = s * .012; for (let i = 0; i < 2; i++) { c.save(); c.translate(0, s * .385 + body * .45); c.rotate(i * PI / 4); c.strokeRect(-s * .06, -s * .06, s * .12, s * .12); c.restore(); }
  c.fillStyle = gold; c.fillRect(-s * .24, s * .385 + body, s * .48, s * .035); c.fillRect(-s * .17, s * .42 + body, s * .34, s * .035); for (const x of [-.14, 0, .14]) { c.fillRect(x * s - 1, s * .45 + body, 2, s * .06); dot(c, x * s, s * .52 + body, s * .018, "#ffdf8a"); }
  if (fl > .02) { glow(c, 0, s * .385 + body * .5, s * 1.5, col, fl * (.3 + .45 * P.n)); glow(c, 0, s * .385 + body * .5, s * .45, "#fff0c0", fl * .7); } c.restore();
}
function syncObjs() { const Hb = habits(); objs = Hb.map((h, i) => { const o = objs.find(o => o.h === h) || { h, p: prog(h) }; o.i = i; return o; }); place(); }
const hang = () => WALL && S.tpl === "cairo" ? .14 : 0;      // lanterns hang lower, under the sticky notes
const wallPart = () => WALL && W > 700 ? 1 - (2 * clamp(W * .15, 200, 330) + 46) / W : 1;      // the part of the scene the cards leave free
function place() {
  const sp = wallPart(), n = objs.length, small = W < 700; objs.forEach((o, i) => { const u = n > 1 ? i / (n - 1) : .5;
    if (S.tpl === "garden") { const e = abs(u - .5) * 2, v = (.065 + u * .87) * sp; o.x = v * W; o.y = bankY(v) + H * (.005 + .03 * (i % 2)); o.s = min(H * (.33 + .1 * e), W * sp / n * 1.35); o.hx = o.x; o.hy = o.y - o.s * .75; o.hr = o.s * .5; }
    else if (S.tpl === "nile") { o.x = W * sp * (.1 + u * .8); o.y = H * (i % 2 ? .905 : .775); o.s = min(H * (i % 2 ? .27 : .21), W * sp / n * (small ? 1 : 1.15)); o.hx = o.x; o.hy = o.y - o.s * .3; o.hr = o.s * .6; }
    else { o.x = W * sp * (.13 + u * .74); const half = u < .5 ? u * 2 : (u - .5) * 2; o.y = H * (.4 + hang() + .11 * sin(PI * half) + (i % 2 ? .07 : 0)); o.s = min(H * .27, W * sp / n * .95); o.hx = o.x; o.hy = o.y + o.s * .6; o.hr = o.s * .55; } });
}
function felucca(c, x, y, s, P, t, d) {
  const draw = a => { c.save(); c.globalAlpha = a; c.scale(d, 1); const sail = mix("#fff6e6", P.tint, P.ta * 1.2); c.fillStyle = lg(c, 0, 0, s * .8, 0, [0, sail], [1, mix(sail, P.land[1], .35)]); c.beginPath(); c.moveTo(-s * .12, -s * .1); c.quadraticCurveTo(s * .3, -s * .7, s * .42, -s * 1.35); c.quadraticCurveTo(s * .62, -s * .6, s * .5, -s * .14); c.fill(); c.strokeStyle = mix("#5a3a26", P.tint, P.ta); c.lineWidth = s * .03; c.beginPath(); c.moveTo(0, 0); c.lineTo(s * .02, -s * .85); c.moveTo(-s * .18, -s * .04); c.lineTo(s * .44, -s * 1.4); c.stroke(); c.fillStyle = mix("#7d4b2c", P.tint, P.ta); c.beginPath(); c.moveTo(-s * .55, -s * .16); c.quadraticCurveTo(0, -s * .02, s * .62, -s * .18); c.quadraticCurveTo(s * .4, s * .09, 0, s * .09); c.quadraticCurveTo(-s * .4, s * .08, -s * .55, -s * .16); c.fill(); c.restore(); };
  c.save(); c.translate(x, y + sin(t + x) * 1.5); c.save(); c.scale(1, -.8); c.translate(0, -s * .12); draw(.22); c.restore(); draw(1); if (P.n > .3) glow(c, -s * .3 * d, -s * .25, s * .6, "#ffb44d", .8 * P.n); c.restore();
}
function drawHero(c, t, dt) {
  const P = pal(), y0 = Y0(), g = S.tpl, tot = total(); c.setTransform(Dp, 0, 0, Dp, 0, 0); c.drawImage(bg, 0, 0, W, H);
  c.save(); c.beginPath(); c.rect(0, 0, W, g === "cairo" ? H * .5 : y0); c.clip();
  for (const q of clouds) { const x = ((q.x + t * q.v) % 1.35 - .25) * W; c.globalAlpha = q.a; c.drawImage(q.s, x, q.y * H, H * .8 * q.k, H * .2 * q.k); } c.globalAlpha = 1;
  if (P.n > .4) for (let i = 0; i < 26; i++) { const a = max(0, sin(t * (1 + hash(i, 3)) + i * 2)) ** 3; dot(c, hash(i, 1) * W, hash(i, 2) * H * .4, 1.5, al("#ffffff", a * P.n)); }
  if (P.n < .9) birds.forEach((b, i) => { const k = g === "cairo" ? 1 : .6, a = b.a + t * .25 * k, x = g === "cairo" ? W * .74 + cos(a) * W * .13 * (.5 + b.d) : ((b.d * .25 + t * .012 + i * .012) % 1.2 - .1) * W, y = g === "cairo" ? H * .3 + sin(a * 2) * H * .05 + b.d * H * .1 : H * (.3 + abs(i - 4) * .012) + sin(t + i) * 2, w = H * .013, fl = sin(t * 9 + b.f) * w * .7; c.strokeStyle = g === "cairo" ? "#ffffffdd" : al(P.land[3], .8); c.lineWidth = 1.6; c.beginPath(); c.moveTo(x - w, y - fl); c.quadraticCurveTo(x - w * .4, y - w * .2, x, y); c.quadraticCurveTo(x + w * .4, y - w * .2, x + w, y - fl); c.stroke(); });
  c.restore();
  if (g !== "cairo") {          // water: the sky and hills mirrored in moving strips
    const wh = H - y0, st = 3, k = y0 / wh * .8; for (let y = 0; y < wh; y += st) { const d = y / wh, off = sin(y * .33 + t * 1.5) * d * 6 + sin(y * .11 - t * .8) * d * 9, sy = max(0, y0 - (y + st) * k); c.drawImage(bg, 0, sy * Dp, W * Dp, st * k * Dp, off - 14, y0 + y, W + 28, st + .6); }
    c.fillStyle = lg(c, 0, y0, 0, H, [0, al(mix(P.top, P.mid, .6), .18)], [.5, al(P.top, .42)], [1, al(mix(P.top, "#000000", .25), .72)]); c.fillRect(0, y0, W, wh); c.save(); c.globalCompositeOperation = "lighter";
    for (let i = 0; i < 90; i++) { const d = hash(i, 5) ** .8, tw = max(0, sin(t * (1 + hash(i, 7) * 2) + i * 7)), x = P.sx * W + (hash(i, 6) - .5) * W * (.05 + d * .22), w = (4 + d * 26) * tw; c.fillStyle = al(P.sun, .5 * tw * (1 - d * .5)); c.fillRect(x - w / 2, y0 + 3 + d * wh * .95, w, 1 + d * 1.6); }
    for (let i = 0; i < 60; i++) { const d = hash(i, 8), a = max(0, sin(t * .7 + i * 3)) * .13, w = 20 + d * 90; c.fillStyle = al("#ffffff", a); c.fillRect((hash(i, 9) * 1.2 * W + t * 5) % (W * 1.1) - w, y0 + d * wh, w, 1); } c.restore();
  }
  if (g === "nile") { for (let i = 0; i < 3; i++) { const d = i % 2 ? -1 : 1, x = ((hash(i, 21) + t * .004 * (1 + i * .3)) % 1.2 - .1) * W; felucca(c, d > 0 ? x : W - x, y0 + H * [.05, .095, .16][i], H * [.085, .12, .17][i], P, t, d); } }
  if (g === "garden") { const x = W * .5 + sin(t * .1) * W * .03, y = y0 + H * .12, s = H * .1; c.fillStyle = mix("#6b4030", P.tint, P.ta); c.beginPath(); c.moveTo(x - s, y - s * .18); c.quadraticCurveTo(x, y + s * .02, x + s, y - s * .22); c.quadraticCurveTo(x + s * .7, y + s * .2, x, y + s * .2); c.quadraticCurveTo(x - s * .7, y + s * .2, x - s, y - s * .18); c.fill(); c.strokeStyle = "#3b2422"; c.lineWidth = 2; c.beginPath(); c.moveTo(x + s * .75, y - s * .2); c.lineTo(x + s * .75, y - s * .62); c.stroke(); dot(c, x + s * .75, y - s * .55, s * .07, "#ffe2a0"); glow(c, x + s * .75, y - s * .55, s * (.9 + P.n), "#ffb44d", .3 + .6 * P.n); glow(c, x + s * .75, y + s * .6, s, "#ffb44d", .35 * P.n); }
  if (g === "cairo") { const lim = P.n * .35 + tot * .65; for (const w of wins) if (w.r < lim) { const a = clamp((lim - w.r) * 8); c.globalAlpha = a; c.fillStyle = w.near ? "#ffca6a" : "#ffdc92"; if (w.mash) { for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) c.fillRect(w.x - w.w * .12 + i * w.w * .34, w.y + w.w * .25 + j * w.w * .31, w.w * .2, w.w * .2); } else { c.beginPath(); c.roundRect(w.x, w.y, w.w, w.w * 1.7, [w.w / 2, w.w / 2, 0, 0]); c.fill(); } c.globalAlpha = 1; if (w.near || w.r < .2) glow(c, w.x + w.w / 2, w.y + w.w, w.w * (w.near ? 3 : 4), "#ffab3d", .35 * a); }
    c.strokeStyle = mix("#2b1a1a", P.tint, .2); c.lineWidth = 2; if (objs.length) { const L = [[W * .1, H * (.36 + hang())], ...objs.map(o => [o.x, o.y]), [W * (WALL ? wallPart() : .9), H * (.34 + hang())]]; c.beginPath(); c.moveTo(...L[0]); for (let i = 1; i < L.length; i++) { const [a, b] = L[i - 1], [d, e] = L[i]; c.quadraticCurveTo((a + d) / 2, (b + e) / 2 + H * .02, d, e); } c.stroke(); for (let i = 1; i < L.length; i++) for (let k = 1; k < 5; k++) { const u = k / 5, x = lerp(L[i - 1][0], L[i][0], u), y = lerp(L[i - 1][1], L[i][1], u) + H * .04 * u * (1 - u), q = LAMP[(i + k) % 9]; poly(c, [[x - 5, y], [x + 5, y], [x, y + 12]], mix(q, P.tint, P.ta)); } } }
  c.fillStyle = lg(c, 0, 0, 0, H * .34, [0, al(mix(P.top, "#000000", .45), P.n < .2 ? .22 : .5)], [1, al(mix(P.top, "#000000", .45), 0)]); c.fillRect(0, 0, W, H * .34);
  c.drawImage(fg, 0, 0, W, H);
  for (const o of objs) { const to = prog(o.h); if (abs(to - o.p) > .001) o.p += clamp(to - o.p, -dt * 1.1, dt * (.25 + abs(to - o.p) * 1.1)); else o.p = to; o.kick = max(0, (o.kick || 0) - dt * .6);
    if (g === "garden") { if (!o.c || abs(o.p - (o.cp ?? -1)) > .002 || o.ck !== bgKey) paintTree(o, P); c.fillStyle = "#00000030"; c.beginPath(); c.ellipse(o.x, o.y, o.s * .3, o.s * .035, 0, 0, TAU); c.fill(); const lx = o.x + o.s * .2; c.save(); c.translate(o.x, o.y); c.transform(1, 0, (sin(t * .8 + o.i) * .012 + o.kick * sin(t * 9) * .03), 1, 0, 0); c.drawImage(o.c, -o.s * .85, -o.s * 1.4, o.s * 1.7, o.s * 1.45); c.restore();
      if (o.p > .01) glow(c, o.x, o.y - o.s * .7, o.s * .85, "#ff8fc8", o.p * (.07 + .34 * P.n)); rr(c, lx - o.s * .035, o.y - o.s * .1, o.s * .07, o.s * .1, 2, mix("#4a3340", "#ffdb8a", o.p)); poly(c, [[lx - o.s * .055, o.y - o.s * .1], [lx + o.s * .055, o.y - o.s * .1], [lx, o.y - o.s * .145]], "#3a2733"); glow(c, lx, o.y - o.s * .05, o.s * .42, "#ffb44d", o.p * (.3 + .6 * P.n));
      if (o.p > .5 && Math.random() < dt * 1.1 * o.p) parts.push({ x: o.x + (Math.random() - .5) * o.s, y: o.y - o.s * (.6 + Math.random() * .6), vx: 12 + Math.random() * 16, vy: 14 + Math.random() * 12, l: 7, k: "petal", s: 5 + Math.random() * 5, a: Math.random() * 6 }); }
    else if (g === "nile") lotus(c, o, P, t); else fanous(c, o, P, t); }
  c.font = `500 ${W < 700 ? 10 : 13}px ${getComputedStyle(document.body).fontFamily}`; c.textAlign = "center"; c.save(); c.shadowColor = "#000000cc"; c.shadowBlur = 7;      // a name under each living thing
  for (const o of objs) { c.fillStyle = al("#ffffff", .8 + .2 * o.p); c.fillText(label(o.h), o.x, g === "cairo" ? o.y + o.s * 1.17 : min(H - 9, o.y + (g === "garden" ? 17 : o.s * .31)), W / objs.length); } c.restore();
  if (P.n > .4) for (let i = 0; i < 8 + tot * 34; i++) { const x = (hash(i, 31) + sin(t * .13 + i) * .03) * W, y = H * (.6 + hash(i, 32) * .36) + sin(t * .7 + i * 2) * 12, a = max(0, sin(t * 1.4 + i * 1.9)); glow(c, x, y, 9, "#ffe78a", a * .9); dot(c, x, y, 1.1, al("#fffbd0", a)); }
  for (const q of parts) { q.l -= dt; q.x += (q.vx + sin(t * 2 + q.a) * 14) * dt; q.y += q.vy * dt; q.vy += (q.g || 0) * dt; c.save(); c.globalAlpha = clamp(q.l); c.translate(q.x, q.y); c.rotate(q.a + t * 1.5); if (q.k === "petal") { c.fillStyle = q.c || "#ffc4de"; c.beginPath(); c.ellipse(0, 0, q.s, q.s * .55, 0, 0, TAU); c.fill(); } else { dot(c, 0, 0, q.s, q.c); } c.restore(); } parts = parts.filter(q => q.l > 0 && q.y < H + 20);
  finale(c, t, dt, P);
}
function celebrate() { party = still.matches ? 0 : 9; for (let i = 0; i < 16; i++) pluck(5 + (i * 2) % 11, .05, 1.6); floats = Array.from({ length: 34 }, (_, i) => ({ x: Math.random(), y: 1.02 + Math.random() * .7, s: .018 + Math.random() * .024, v: .05 + Math.random() * .05, a: Math.random() * 6 })); }
function finale(c, t, dt, P) {
  for (const f of floats) { f.y -= f.v * dt; const x = f.x * W + sin(t * .6 + f.a) * 14, y = f.y * H, s = f.s * H; if (y > H * 1.05) continue; glow(c, x, y, s * 3.4, "#ffa03d", .55); c.fillStyle = lg(c, 0, y - s, 0, y + s, [0, "#ff8a3d"], [1, "#fff0b0"]); c.beginPath(); c.moveTo(x - s * .55, y + s * .8); c.bezierCurveTo(x - s * .95, y - s * .6, x - s * .5, y - s, x, y - s); c.bezierCurveTo(x + s * .5, y - s, x + s * .95, y - s * .6, x + s * .55, y + s * .8); c.fill(); } floats = floats.filter(f => f.y > -.1);
  if (party > 0) { party -= dt; if (Math.random() < dt * 2.6) rockets.push({ x: W * (.15 + Math.random() * .7), y: H * .7, ty: H * (.12 + Math.random() * .25), c: LAMP[floor(Math.random() * 9)] }); }
  for (const r of rockets) { r.y += (r.ty - r.y) * dt * 3.2; glow(c, r.x, r.y, 12, "#fff0c0", .9); if (r.y - r.ty < 9) { r.x0 = 1; const n = 130, v = H * (.34 + Math.random() * .22), two = LAMP[floor(Math.random() * 9)]; for (let i = 0; i < n; i++) { const a = Math.random() * TAU, q = v * sqrtR(); sparks.push({ x: r.x, y: r.y, vx: cos(a) * q, vy: sin(a) * q, l: 1, d: .5 + Math.random() * .35, c: i % 3 ? r.c : two }); } glow(c, r.x, r.y, H * .5, r.c, .6); pluck(10 + floor(Math.random() * 5), .03, 1.2); } } rockets = rockets.filter(r => !r.x0);
  c.save(); c.globalCompositeOperation = P.n < .2 ? "source-over" : "lighter"; c.lineCap = "round"; for (const s of sparks) { const px = s.x, py = s.y; s.vx *= 1 - dt * 1.5; s.vy = s.vy * (1 - dt * 1.5) + 55 * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.l -= s.d * dt; c.strokeStyle = al(s.c, clamp(s.l)); c.lineWidth = 2.4 * clamp(s.l + .2); c.beginPath(); c.moveTo(px - s.vx * .06, py - s.vy * .06); c.lineTo(s.x, s.y); c.stroke(); } c.restore(); sparks = sparks.filter(s => s.l > 0);
}
const sqrtR = () => Math.sqrt(Math.random()) * .6 + .4;
function sizeHero() { const b = $("hero").getBoundingClientRect(); W = b.width; H = b.height; Dp = min(devicePixelRatio || 1, 2); cv.width = W * Dp; cv.height = H * Dp; bgKey = ""; }
function heroFrame(t, dt) {
  const k = [S.tpl, phase(), W, H].join(); if (k !== bgKey) { if (bgKey && !still.matches) { fade = mk(cv.width, cv.height); fade.getContext("2d").drawImage(cv, 0, 0); fadeT = 1; } bgKey = k; buildHero(); place(); skin(); }
  drawHero(cx, t, dt); if (fadeT > 0) { fadeT -= dt * .9; cx.globalAlpha = ease(clamp(fadeT)); cx.drawImage(fade, 0, 0, W, H); cx.globalAlpha = 1; }
}
/* a still picture of today's scene, for the desktop or the phone */
async function wallpaper() {
  const keep = [W, H, Dp, fade], phone = innerWidth < innerHeight; W = phone ? 1290 / 2 : max(1920, screen.width) / 1.5; H = phone ? 2796 / 2 : max(1080, screen.height) / 1.5; Dp = phone ? 2 : 1.5; const k = bgKey, c = mk(W * Dp, H * Dp); bgKey = "wall"; parts = []; let blob;
  try { buildHero(); place(); drawHero(c.getContext("2d"), 12, 0); blob = await new Promise(r => c.toBlob(r, "image/png")); } finally { [W, H, Dp, fade] = keep; bgKey = ""; fadeT = 0; objs.forEach(o => o.ck = ""); }
  give(blob, `planner-2027-${S.tpl}.png`);
}
