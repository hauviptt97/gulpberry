// The tunes of Gulpberry, read by music.js. Numbers are steps of the scale, ' an octave up, - holds, . rests, | bar.
const SONGS = {
  field: { // eating about: plucked strings that hop like the slime
    bpm: 112, key: 61, swing: .24, sing: 12, lead: ['marimba', 'pizz', 'reed'], form: ['I', 'A', 'A+', 'B', 'A', 'B+'],
    parts: {
      I: { ch: '1 5', mel: '. . . . . . . . | . . . . . . . .' },
      A: { ch: '1 1 4 4 5 5 1 5', mel: "1 . 3 . 5 . 3 . | 1' . 5 . 3 - - . | 4 . 6 . 1' . 6 . | 4' . 1' . 6 - - . | 5 . 7 . 2' . 7 . | 4' . 2' . 7 - 5 . | 3' . 1' . 5 . 3 . | 2 - 5 - 7 - . ." },
      B: { ch: '6 3 4 1 2 5 1 1', mel: "6 - 1' - 3' - 1' - | 7 - 5 - 3 - 5 - | 6 - 4 - 6 - 1' - | 5 - - . 3 . 5 . | 6 . 2' . 1' . 6 . | 7 . 5 . 7 . 2' . | 1' . 1' . 5 . 3 . | 1' - - . . . . ." },
    },
    comp: { ins: 'pizz', pat: '. . x . . . x .', oct: 0, v: .065 }, bass: { pat: '0 . . . 5 . . .', v: .23, len: 1.3 }, pad: { ins: 'soft', v: .011 },
    drums: { kick: 'x...x...x...x...', brush: '..x...x...x...xo', block: '...o......o....o' },
  },
  boss: { // the big one shows its teeth
    bpm: 134, key: 62, lead: ['reed', 'square'], form: ['A', 'A+', 'B', 'A'],
    parts: {
      A: { ch: '1 1 6 V 1 4 V 1', mel: "1 . 1 3 - 1 5 - | 1' - 7 5 - 3 5 - | 6 . 6 1' - 6 3 - | 5 . 7# 2' - 7# 5 - | 1' . 1' 3' - 1' 5 - | 4 . 6 1' - 6 4 - | 5 - 7# - 2' - 7# - | 1' - - - . . . ." },
      B: { ch: '4 1 4 1 6 4 V V', mel: "1' - 6 - 4 - 6 - | 5 - 3 - 1 - 3 - | 4' - 1' - 6 - 1' - | 3' - 1' - 5 - 3 - | 3' - - 1' 6 - 1' - | 4' - - 1' 6 - 4 - | 5 5 7# 7# 2' 2' 7# 7# | 5' - 2' - 7# - 5 -" },
    }, scale: 'minor',
    comp: { ins: 'pizz', pat: 'x . 2 x . 2 x .', oct: 0, v: .055 }, bass: { pat: '0 0 . 0 0 . 5 .', v: .22, len: 1 },
    drums: { kick: 'x..x..x.x..x..x.', snare: '....x.......x.xo', hat: 'x.x.x.x.x.x.x.x.', tom: '..............xx' },
  },
};
