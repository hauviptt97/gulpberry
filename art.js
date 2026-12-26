// Gulpberry: every picture. The jam, its food, the bosses and the five places were made in 3D and baked into img/*.webp by hinh3d/nuong_gulp.py; atlas.js says where each one sits.
// ATLAS[sheet][name] = [x, y, w, h, offset x, offset y, dots per unit]; the origin of a creature is the ground between its feet.
'use strict';
const ART = (() => {
const TAU = Math.PI * 2, INK = '#4a2333', sheets = {}, going = new Set(), hooks = [];
const load = n => sheets[n] ? Promise.resolve(sheets[n]) : new Promise(ok => {
  hooks.push(m => m === n && ok(sheets[n])); if (going.has(n)) return; going.add(n); let tries = 0; const i = new Image(); i.onload = async () => { try { await i.decode(); } catch {} sheets[n] = i; for (const f of [...hooks]) f(n); }; i.onerror = () => { if (++tries < 6) setTimeout(() => { i.src = `img/${n}.webp?${tries}`; }, 400 * tries); else { going.delete(n); setTimeout(() => load(n), 8000); } }; i.src = `img/${n}.webp`;
});

const dark = c => { const g = c.getContext('2d'); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#3d2a44'; g.fillRect(0, 0, c.width, c.height); return c; };

// ---------- ready pictures ---------- cut to the size they are shown at; look: '' | 'd' only a shadow of it
const store = new Map(), ROOM = 12e6; let used = 0; const paper = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); const g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high'; return [c, g]; };
const FIX = typeof OffscreenCanvas === 'function' && !!OffscreenCanvas.prototype.transferToImageBitmap, still = c => { if (!FIX) return c; const o = new OffscreenCanvas(c.width, c.height); o.getContext('2d').drawImage(c, 0, 0); return o.transferToImageBitmap(); }; // a still picture stays on the graphics card, a canvas is copied there again and again
const STEP = 1.14, size = u => Math.pow(STEP, Math.ceil(Math.log(u) / Math.log(STEP)));
function cut(n, k, u, look = '') { // u: dots on the screen for one unit of the 3D world
  const at = ATLAS[n]?.[k], img = sheets[n]; if (!at) return null; if (!img) { load(n); return null; } const s = Math.min(at[6], size(u)), id = `${n}|${k}|${s.toFixed(2)}|${look}`, old = store.get(id); if (old) { store.delete(id); store.set(id, old); return old; }
  const z = s / at[6], [c, g] = paper(at[2] * z, at[3] * z); g.drawImage(img, at[0], at[1], at[2], at[3], 0, 0, c.width, c.height); if (look === 'd') dark(c); const o = { c: still(c), x: at[4] * z, y: at[5] * z, s }; store.set(id, o); used += c.width * c.height; for (const [q, b] of store) { if (used <= ROOM || b === o) break; store.delete(q); used -= b.c.width * b.c.height; } return o;
}
const fresh = () => { store.clear(); used = 0; }; // the phone may throw the pictures away while the game sleeps
function put(g, n, k, x, y, u, o = {}) { // x, y and u in dots; sx, sy squash it
  const q = cut(n, k, u, o.look); if (!q) return false; const z = u / q.s; g.save(); g.translate(x, y); if (o.rot) g.rotate(o.rot); g.scale(z * (o.sx ?? 1), z * (o.sy ?? 1)); if (o.a != null) g.globalAlpha *= o.a; g.drawImage(q.c, q.x, q.y); g.restore(); return true;
}

// ---------- small pictures for buttons and lists ----------
const urls = new Map(), BLANK = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';
function url(n, k, look = '') { const id = `${n}|${k}|${look}`; let u = urls.get(id); if (u) return u; const at = ATLAS[n]?.[k], i = sheets[n]; if (!i || !at) { if (at) load(n); return BLANK; } const [c, g] = paper(at[2], at[3]); g.drawImage(i, at[0], at[1], at[2], at[3], 0, 0, at[2], at[3]); urls.set(id, u = c.toDataURL()); return u; }

// ---------- the places ---------- things that slide by, colours for bursts, and the key of the tune
const PLACE = {
  crumb: { sky: '#8fd0ff', low: '#ffdcb8', deco: ['cane', 'donut', 'keo'], key: 0 }, spore: { sky: '#6cc0a8', low: '#8fce6c', deco: ['nam1', 'nam2', 'nam3', 'cuon'], key: 3 }, pepper: { sky: '#d8486a', low: '#ef8450', deco: ['otnui', 'dalua'], key: -2 },
  frost: { sky: '#a8caff', low: '#e6ebfd', deco: ['occ', 'keo', 'keo2'], key: 5 }, night: { sky: '#3e3288', low: '#8a68b8', deco: ['quy', 'cane', 'donut'], key: -4 },
};
return { TAU, INK, sheets, load, onload: f => hooks.push(f), cut, still, put, url, fresh, BLANK, PLACE, get used() { return used; } };
})();
