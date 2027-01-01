// node build.mjs  ->  joins page.html + the scripts into one file: ../index.html
import { readFileSync as r, writeFileSync as w } from "node:fs";
const at = f => new URL(f, import.meta.url);
const js = ["data.js", "draw.js", "hero.js", "cards.js", "notes.js", "year.js", "ui.js"].map(f => r(at(f), "utf8")).join("\n");
w(at("../index.html"), r(at("page.html"), "utf8").replace('<script src="app.js"></script>', () => "<script>\n\"use strict\";\n" + js + "</script>"));
w(at("../wallpaper.html"), r(at("../index.html"), "utf8").replace('<html lang="en" dir="ltr">', '<html lang="en" dir="ltr" data-mode="wall">'));
console.log("built ../index.html and ../wallpaper.html");
