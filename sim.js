// Gulpberry, the rules without any drawing. A drop of jam eats everything that walks up to it.
// Ten steps make an area, the tenth holds a boss; five kinds of places follow each other and get harder every time around.
'use strict';
const SIM = (() => {
const KINDS = ['bee', 'crab', 'mush', 'snail', 'chili', 'pop', 'ice', 'mochi', 'ghost', 'bat'], BOSSES = ['toast', 'cheese', 'egg', 'cone', 'flan'], CREW = ['toasty', 'cheddy', 'sunny', 'scoopy', 'flanny'], FORMS = ['queen', 'knight', 'dragon'];
const PLACES = ['crumb', 'spore', 'pepper', 'frost', 'night'], STEPS = 10, PACK = 5, LIMIT = 30, AWAY = 8 * 3600, HAND = .4, RUSH = .15; // foes in a step, seconds for a boss; a held finger bites every RUSH seconds with this part of the strength
const EATEN = [10, 30, 75, 150, 300, 600, 1200, 2500, 5000, 10000], POWER = { bee: .05, crab: .03, mush: .006, snail: .035, chili: .1, pop: .07, ice: .035, mochi: .1, ghost: .02, bat: .1 }; // one level of each trait
const place = a => a % 5, foesOf = a => [KINDS[place(a) * 2], KINDS[place(a) * 2 + 1]], stage = g => g.area * STEPS + g.step - 1, isBoss = g => g.step === STEPS;
const foeHp = s => 12 * 1.18 ** s * 2.4 ** Math.floor(s / STEPS) * Math.min(1, .7 + .03 * s), foeHit = s => 2.2 * 1.15 ** s * 1.6 ** Math.floor(s / STEPS) * Math.min(1, .3 + .07 * s), foePay = s => 3 * 1.14 ** s * 1.5 ** Math.floor(s / STEPS), BOSSY = 11;
function fresh() { return { v: 1, coins: 0, goo: 0, bite: 0, jelly: 0, area: 0, step: 1, top: 0, best: 0, stay: 0, wall: 0, ate: {}, food: 0, forms: [], star: 0, look: '', skin: '', auto: 0, crew: {}, batch: 0, sugar: 0, boost: 0, last: 0, seed: 7, day: '', streak: 0, gift: 0, tasks: [], count: { eat: 0, boss: 0, up: 0, form: 0, tap: 0, wear: 0 } }; }
const rnd = g => { g.seed = (g.seed * 16807 + 11) % 2147483647; return g.seed / 2147483647; };

// ---------- how strong the jam is ----------
const level = n => { let k = 0; while (k < EATEN.length && n >= EATEN[k]) k++; return k; }, trait = (g, k) => level(g.ate[k] || 0), nextAt = n => EATEN[level(n)] || 0, known = g => KINDS.filter(k => g.ate[k]);
const pow = (g, k) => trait(g, k) * POWER[k] * (g.look === k ? 2 : 1), forms = (g, k) => g.forms.filter(f => f === k).length, sweet = g => 1 + g.sugar * .1, helps = (g, k) => g.crew[k] ? 1 + (g.crew[k] - 1) * .35 : 0;
const STAR = { coin: 1.25, hit: 1.1 }; // what the body of the shop gives: a little of everything, less than one more form
const damage = g => 4 * 1.055 ** g.bite * (g.star ? STAR.hit : 1) * (1 + pow(g, 'chili')) * 1.35 ** g.forms.length * 1.2 ** forms(g, 'dragon') * sweet(g), health = g => 60 * 1.06 ** g.jelly * (g.star ? STAR.hit : 1) * (1 + pow(g, 'mochi')) * 1.35 ** g.forms.length * 1.25 ** forms(g, 'knight') * sweet(g);
const every = g => .6 / (1 + pow(g, 'bee') + .06 * forms(g, 'queen')), crit = g => Math.min(.75, .05 + pow(g, 'crab')), armor = g => 1 / (1 + pow(g, 'snail') + .08 * forms(g, 'knight')), dodge = g => Math.min(.5, pow(g, 'ghost')), chill = g => 1 / (1 + pow(g, 'ice') + .06 * helps(g, 'scoopy')), splash = g => Math.min(1, pow(g, 'pop')), gulp = g => .035 + pow(g, 'mush') + .01 * helps(g, 'sunny');
const greed = g => (g.star ? STAR.coin : 1) * (1 + pow(g, 'bat')) * 1.25 ** forms(g, 'queen') * (1 + .15 * helps(g, 'cheddy')) * sweet(g), squad = (g, k) => g.crew[k] ? damage(g) * .22 * helps(g, k) * (k === 'toasty' ? 1.6 : 1) : 0, brave = g => 1 + .12 * helps(g, 'flanny'); // flanny is good against bosses
const crewHit = g => CREW.reduce((s, k) => s + squad(g, k), 0), dps = g => damage(g) / every(g) * (1 + crit(g) * 2) + crewHit(g) / 1.5;

// ---------- buying ----------
const BASE = { bite: 8, jelly: 8 }, GROW = 1.075, price = (g, k, n = 1) => Math.ceil(BASE[k] * GROW ** g[k] * (GROW ** n - 1) / (GROW - 1)), most = (g, k) => Math.max(0, Math.floor(Math.log(1 + g.coins * (GROW - 1) / (BASE[k] * GROW ** g[k])) / Math.log(GROW)));
function buy(g, k, n = 1) { const c = price(g, k, n); if (n < 1 || g.coins < c) return false; g.coins -= c; g[k] += n; g.count.up += n; note(g, 'up', n); return true; }
const cheaper = g => price(g, 'bite') <= price(g, 'jelly') ? 'bite' : 'jelly', selfBuy = g => { let n = 0; for (let k; n < 25 && g.coins >= price(g, k = cheaper(g)); n++) buy(g, k); return n; }; // the auto button: always the cheaper one
const crewPrice = (g, k) => g.crew[k] || 0, train = (g, k) => { const c = crewPrice(g, k); if (!c || g.goo < c) return false; g.goo -= c; g.crew[k]++; return true; };
const need = g => Math.round(50 * 1.6 ** g.forms.length), canForm = g => g.food >= need(g), evolve = (g, f) => { if (!canForm(g) || !FORMS.includes(f)) return false; g.food -= need(g); g.forms.push(f); if (g.skin !== 'unicorn') g.skin = f; g.count.form++; note(g, 'form'); return true; };
const form = g => g.skin === 'slime' ? '' : g.skin === 'unicorn' && g.star ? 'unicorn' : g.forms.includes(g.skin) ? g.skin : g.forms[g.forms.length - 1] || '', dress = (g, f) => { if (f === 'unicorn' ? !g.star : f !== 'slime' && !g.forms.includes(f)) return false; g.skin = f; return true; }; // the body: any form it ever took. The trait it wears sits on top of it
const wear = (g, k) => { if (k && !trait(g, k)) return false; g.look = g.look === k ? '' : k; g.count.wear++; return true; };

// ---------- the fight ---------- F lives only while the game is open. Foes stand in a row, x = 0 at the mouth, 1 at the right edge
function field(g) { const F = { hp: health(g), foes: [], sent: 0, dead: 0, bite: .4, crew: 1, time: LIMIT, wait: .3, walk: 0, out: 0 }; return F; }
function send(g, F) {
  const s = stage(g), boss = isBoss(g), pool = foesOf(g.area), k = boss ? BOSSES[place(g.area)] : pool[rnd(g) < (g.step < 3 && g.area < 5 ? .2 : .5) ? 1 : 0], hp = foeHp(s) * (boss ? BOSSY : .85 + rnd(g) * .3); F.sent++; const f = { id: ++uid, k, boss, hp, max: hp, x: 1.12, hit: .9, hurt: 0 }; F.foes.push(f); return f;
}
let uid = 0; const slot = i => i * .2;
// one slice of time; returns what happened so that the screen can show it
function tick(g, F, dt, out = []) {
  if (F.wait > 0) { F.wait -= dt; return out; } const boss = isBoss(g), n = boss ? 1 : PACK, H = health(g);
  if (F.sent < n && F.foes.length < 3 && (F.out -= dt) <= 0) { F.out = .55; const f = send(g, F); out.push({ e: 'come', f }); if (boss) F.time = LIMIT; }
  if (boss && F.foes.length && (F.time -= dt) <= 0) return lose(g, F, out, 'late');
  const near = []; F.foes.forEach((f, i) => { const to = slot(i); if (f.x > to) f.x = Math.max(to, f.x - dt * .95); if (f.x <= to + .001) near.push([f, i]); });
  for (const [f, i] of near) if (i < 2 && (f.hit -= dt * chill(g)) <= 0) { f.hit = f.boss ? 1.5 : 1.25; if (rnd(g) < dodge(g)) out.push({ e: 'miss', f }); else { const d = foeHit(stage(g)) * (f.boss ? 2.6 : 1) * armor(g); F.hp -= d; out.push({ e: 'ouch', f, n: d }); if (F.hp <= 0) return lose(g, F, out, 'down'); } }
  if (near.length && (F.bite -= dt) <= 0) { F.bite = every(g); bite(g, F, 1, out); }
  if ((F.crew -= dt) <= 0) { F.crew = 1.5; if (near.length) for (const k of CREW) if (g.crew[k] && F.foes.length) strike(g, F, F.foes[0], squad(g, k), out, { by: k }); }
  if (F.sent >= n && !F.foes.length) { if (F.wait <= 0) win(g, F, out); } return out;
}
function bite(g, F, part, out = []) { const f = F.foes[0]; if (!f || f.x > .5) return out; const big = rnd(g) < crit(g), d = damage(g) * part * (big ? 3 : 1), second = F.foes[1], sp = splash(g); strike(g, F, f, d, out, { big, tap: part < 1 }); if (sp && second && second.x < .5) strike(g, F, second, d * sp, out, { side: 1 }); return out; }
function strike(g, F, f, d, out, o) {
  if (f.boss) d *= brave(g); f.hp -= d; f.hurt = 1; out.push({ e: 'hit', f, n: d, ...o }); if (f.hp > 0 || f.gone) return; f.gone = 1; F.foes.splice(F.foes.indexOf(f), 1); const pay = foePay(stage(g)) * (f.boss ? 9 : 1) * greed(g); g.coins += pay; F.dead++; F.hp = Math.min(health(g), F.hp + health(g) * gulp(g)); eat(g, f.boss ? foesOf(g.area)[0] : f.k, f.boss ? 5 : 1); out.push({ e: 'eat', f, pay });
}
function eat(g, k, n = 1) { const was = trait(g, k); g.ate[k] = (g.ate[k] || 0) + n; g.food += n; g.count.eat += n; note(g, 'eat', n); return trait(g, k) > was; }
function win(g, F, out) {
  const s = stage(g), first = s >= g.best; if (isBoss(g)) { g.count.boss++; note(g, 'boss'); const k = CREW[place(g.area)], joins = !g.crew[k], goo = first ? 3 + Math.floor(g.area / 5) : rnd(g) < .5 ? 1 : 0; if (joins) g.crew[k] = 1; g.goo += goo; if (first) g.best = s + 1; g.area++; g.step = 1; g.stay = 0; out.push({ e: 'boss', k, joins, goo, area: g.area }); }
  else { if (first) g.best = s + 1; if (g.stay && might(g) < g.wall * 1.35) out.push({ e: 'again' }); else { g.stay = 0; g.step++; out.push({ e: 'step' }); } } g.top = Math.max(g.top, g.area); reset(g, F, .9); F.hp = Math.min(health(g), F.hp + health(g) * .25);
}
const might = g => dps(g) * health(g); // after a defeat the step repeats until both together have grown a third
function lose(g, F, out, why) { const boss = isBoss(g); g.wall = might(g); g.stay = 1; if (g.step > 1) g.step--; else if (g.area) { g.area--; g.step = STEPS - 1; } reset(g, F, 1.5); F.hp = health(g); out.push({ e: 'lost', why, boss }); return out; }
function reset(g, F, wait) { F.foes = []; F.sent = F.dead = F.out = 0; F.wait = wait; F.time = LIMIT; F.bite = .3; F.crew = 1; }
const onward = (g, F) => { if (!g.stay) return false; g.stay = 0; if (F) { if (g.step < STEPS) g.step++; reset(g, F, .7); F.hp = health(g); } return true; }, travel = (g, F, a) => { if (a < 0 || a > g.top || a === g.area) return false; g.area = a; g.step = a < g.top ? STEPS - 1 : 1; g.stay = a < g.top ? 1 : 0; g.wall = a < g.top ? 1e300 : 0; reset(g, F, .8); F.hp = health(g); return true; }; // an older area is eaten again and again until the player moves on

// ---------- a new batch ---------- everything is cooked down to sugar: traits, crew and goo stay
const sugarFor = g => g.best < 30 ? 0 : Math.floor(((g.best - 20) / 10) ** 1.7 * 1.5), batch = g => { const n = sugarFor(g); if (!n) return 0; g.sugar += n; g.batch++; Object.assign(g, { coins: 0, bite: 0, jelly: 0, area: 0, step: 1, top: 0, best: 0, stay: 0, wall: 0, food: 0, forms: [], skin: g.skin === 'unicorn' ? 'unicorn' : '' }); return n; };

// ---------- while the game is closed ----------
const rate = g => { const s = Math.max(0, stage(g) - (isBoss(g) ? 1 : 0)), one = foeHp(s) / Math.max(.01, dps(g)); return 1 / Math.max(.75, one + .5); }, income = g => rate(g) * foePay(Math.max(0, stage(g) - (isBoss(g) ? 1 : 0))) * greed(g); // foes and coins a second, about
function back(g, now) { if (!g.last) { g.last = now; return null; } const sec = Math.max(0, Math.min(AWAY, (now - g.last) / 1000)); g.last = now; if (sec < 60) return null; const n = income(g) * sec * .5, food = Math.floor(rate(g) * sec * .2); g.coins += n; const [a, b] = foesOf(g.area); eat(g, a, Math.ceil(food / 2)); if (food > 1) eat(g, b, Math.floor(food / 2)); return { sec, n, food }; }

// ---------- a gift every day and three small jobs ----------
const JOBS = { eat: [60, 120], boss: [1, 2], up: [15, 30], tap: [150, 300], form: [1, 1] }, DAY = d => { const t = new Date(d); return t.getFullYear() + '-' + (t.getMonth() + 1) + '-' + t.getDate(); };
function daily(g, now) { const d = DAY(now); if (g.day === d) return false; const y = DAY(now - 864e5); g.streak = g.day === y ? g.streak % 7 + 1 : 1; g.day = d; g.gift = 0; g.tasks = []; const all = Object.keys(JOBS).filter(k => k !== 'form' || g.food > need(g) * .4); while (g.tasks.length < 3 && all.length) { const k = all.splice(Math.floor(rnd(g) * all.length), 1)[0], [a, b] = JOBS[k], z = a >= 60 ? 10 : a >= 15 ? 5 : 1; g.tasks.push({ k, n: 0, need: a + Math.floor(rnd(g) * ((b - a) / z + 1)) * z, got: 0 }); } return true; }
const note = (g, k, n = 1) => { for (const t of g.tasks) if (t.k === k && t.n < t.need) t.n = Math.min(t.need, t.n + n); }, claimJob = (g, i) => { const t = g.tasks[i]; if (!t || t.got || t.n < t.need) return 0; t.got = 1; g.goo += 2; return 2; }, giftGoo = g => 2 + g.streak + (g.streak === 7 ? 5 : 0), claimGift = (g, twice) => { if (g.gift) return 0; g.gift = 1; const n = giftGoo(g) * (twice ? 2 : 1); g.goo += n; return n; };

// a saved game: anything odd is dropped piece by piece
function read(o, now) {
  const g = fresh(); if (!o || typeof o !== 'object') return g; const n = (v, d, a, b) => typeof v === 'number' && Number.isFinite(v) ? Math.max(a, Math.min(b, v)) : d, w = (...q) => Math.floor(n(...q)), obj = v => v && typeof v === 'object' ? v : {}, list = v => Array.isArray(v) ? v : [];
  g.coins = n(o.coins, 0, 0, 1e200); g.goo = w(o.goo, 0, 0, 1e7); g.bite = w(o.bite, 0, 0, 5000); g.jelly = w(o.jelly, 0, 0, 5000); g.area = w(o.area, 0, 0, 200); g.top = Math.max(g.area, w(o.top, 0, 0, 200)); g.step = w(o.step, 1, 1, STEPS); g.best = Math.max(stage(g), w(o.best, 0, 0, 2010)); g.stay = o.stay ? 1 : 0; g.wall = n(o.wall, 0, 0, 1e300);
  for (const k of KINDS) { const v = w(obj(o.ate)[k], 0, 0, 1e9); if (v) g.ate[k] = v; } for (const k of CREW) { const v = w(obj(o.crew)[k], 0, 0, 999); if (v) g.crew[k] = v; } g.food = w(o.food, 0, 0, 1e9); g.forms = list(o.forms).filter(f => FORMS.includes(f)).slice(0, 60); g.look = KINDS.includes(o.look) && trait(g, o.look) ? o.look : ''; g.star = o.star ? 1 : 0; g.skin = o.skin === 'slime' || o.skin === 'unicorn' && g.star || g.forms.includes(o.skin) ? o.skin : ''; g.auto = o.auto ? 1 : 0;
  for (const k of ['batch', 'gift']) g[k] = w(o[k], 0, 0, 1e6); g.sugar = w(o.sugar, 0, 0, 1e6); g.streak = w(o.streak, 0, 0, 7); g.last = n(o.last, now, 0, now); g.boost = n(o.boost, 0, 0, now + 36e5); g.seed = w(o.seed, 7, 1, 2147483646); g.day = typeof o.day === 'string' ? o.day.slice(0, 12) : ''; for (const k in g.count) g.count[k] = w(obj(o.count)[k], 0, 0, 1e9);
  g.tasks = list(o.tasks).filter(t => t && Object.hasOwn(JOBS, t.k)).slice(0, 3).map(t => ({ k: t.k, n: w(t.n, 0, 0, 999), need: w(t.need, 1, 1, 999), got: t.got ? 1 : 0 })); return g;
}
return { KINDS, BOSSES, CREW, FORMS, PLACES, STEPS, PACK, LIMIT, HAND, RUSH, EATEN, POWER, AWAY, place, foesOf, stage, isBoss, foeHp, foeHit, foePay, fresh, rnd, level, trait, nextAt, known, pow, forms, damage, health, every, crit, armor, dodge, chill, splash, gulp, greed, squad, helps, brave, dps, price, most, buy, crewPrice, train, need, canForm, evolve, form, dress, cheaper, selfBuy, wear, field, tick, bite, eat, onward, travel, sugarFor, batch, rate, income, back, daily, claimJob, giftGoo, claimGift, read };
})();
if (typeof module !== 'undefined') module.exports = SIM;
// Browsers from before 2022 (Chrome 98, iOS 15 and older) lack these two: the game would not open there, or would draw without its panels.
if (!Object.hasOwn) Object.hasOwn = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
if (typeof window !== 'undefined') for (const C of [window.Path2D, window.CanvasRenderingContext2D, window.OffscreenCanvasRenderingContext2D]) if (C && !C.prototype.roundRect) C.prototype.roundRect = function (x, y, w, h, r = 0) {
  if (w < 0) { x += w; w = -w; } if (h < 0) { y += h; h = -h; } r = Math.min(r, w / 2, h / 2);
  this.moveTo(x + r, y); this.arcTo(x + w, y, x + w, y + h, r); this.arcTo(x + w, y + h, x, y + h, r); this.arcTo(x, y + h, x, y, r); this.arcTo(x, y, x + w, y, r); this.closePath(); this.moveTo(x, y);
};
