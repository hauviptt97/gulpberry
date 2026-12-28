// Gulpberry, what the guided tour teaches: eating, the first new form, bosses, wearing a trait. How a step works stands in tour.js.
'use strict';
TOUR = (() => {
  const css = (x0, y0, x1, y1) => { const a = X(x0) / V.p, b = Y(y0) / V.p; return [a, b, X(x1) / V.p - a, Y(y1) / V.p - b]; }, n = () => g.count, foe = () => F.foes[0], clear = () => $('#card').hidden && !cards.length && !g.batch, grow1 = () => tab === 'grow' && clear(), mid = q => { const e = $(q); if (!e) return [0, 0]; const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height * .55]; }, box = q => { const e = $(q); if (!e) return null; const r = e.getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; };
  const me = more => css(S.me - 120 * S.k, GROUND - 300 * S.k, S.me + 120 * S.k + (more || 0), GROUND + 26), cheap = () => Math.min(SIM.price(g, 'bite'), SIM.price(g, 'jelly')), wearIt = '#page [data-wear]:not(:disabled)'; let had = 0, near = false;
  const room = () => { const a = $('#scene').getBoundingClientRect(), b = $('#sign').getBoundingClientRect(); return [a.left, b.bottom + 4, a.width, a.height * .22]; }; // for the first words: in the sky
  return Tour({ T, mem: save.tour, keep: persist, tongues: { all: () => Object.keys(LANG).map(k => [k, LANG[k].name]), now: () => save.lang, pick: k => { speak(k); persist(); } }, busy: () => mode !== 'play' || dead || !!$('#load'), tap: () => { wake(); sfx.tap(); }, hand: () => icon('hand'), lessons: {
    eat: { here: grow1, gone: () => n().up > 4, steps: [
      { k: 'u_hi', soft: true, room, wait: .3, skip: () => !!foe() && foe().x < .3 || n().tap > 0, set: () => { near = false; } },
      { k: 'tTap', soft: true, room, here: () => grow1() && (near || n().tap >= 5 || !!foe() && foe().x < .3), at: () => me(S.hit + S.span * .3 + 70 * S.k - S.me - 120 * S.k), set: () => { near = true; had = n().tap; }, can: () => n().tap < 5, hand: () => [X(S.hit + S.span * .1) / V.p, Y(GROUND - 90) / V.p], done: () => n().tap >= had + 5 },
      { k: 'tBuy', soft: true, room, here: () => grow1() && (n().up > 0 || g.coins >= cheap()), wait: .5, at: '#up-bite, #up-jelly', set: () => { had = n().up; }, can: () => !n().up && g.coins >= cheap(), hand: () => mid(`[data-up=${g.coins >= SIM.price(g, 'bite') ? 'bite' : 'jelly'}]`), done: () => n().up > had },
      { k: 'u_form', soft: true, room, wait: 1.5 },
      { k: 'u_road', soft: true, room, wait: 4 },
      { k: 'u_tabs', soft: true, room, wait: 4 }] },
    form: { here: () => grow1() && SIM.canForm(g), gone: () => g.forms.length > 0, steps: [{ k: 'tForm', at: '#evo', set: () => { had = g.forms.length; }, hand: () => mid('[data-evolve]'), done: () => g.forms.length > had || !$('#card').hidden }] },
    boss: { here: () => clear() && SIM.isBoss(g) && !!foe(), gone: () => n().boss > 0, steps: [{ k: 'tBoss', at: '#boss', wait: .6, on: 'u_play' }] },
    wear: { here: () => (tab === 'grow' || tab === 'traits') && clear() && !g.look && g.forms.length > 0 && SIM.KINDS.some(k => SIM.trait(g, k)), gone: () => n().wear > 0 || !!g.look, steps: [
      { k: 'tWear', at: '#tabs [data-tab=traits]', wait: .8, done: () => tab === 'traits' },
      { k: 'traitSay', here: () => tab === 'traits' && clear() && !!$(wearIt), at: () => box(wearIt), done: () => !!g.look || n().wear > 0 }] },
  } });
})();
