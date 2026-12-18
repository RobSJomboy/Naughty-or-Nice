/* Naughty or Nice — the knitting.
 * Everything is charted stitch by stitch (like a real Fair Isle pattern) and drawn one V at a time. */
const KNIT = (() => {
  const YARN = { R: '#ab2025', D: '#8d181d', G: '#1f5c3d', F: '#174a30', C: '#f3e8d0', Y: '#dda63f' };

  // ── big title letters, 13 rows
  const r = (s, n) => Array(n).fill(s);
  const BIG = {
    N: ['####...###','####...###','#####..###','#####..###','######.###','###.##.###','###.######','###..#####','###..#####','###...####','###...####','###....###','###....###'],
    A: ['...####...','..######..','..######..','.###..###.','.###..###.','###....###','###....###','##########','##########',...r('###....###',4)],
    U: [...r('###....###',10),'##########','.########.','..######..'],
    G: ['..#######.','.#########','####...###',...r('###.......',3),'###..#####','###..#####','###....###','###....###','####...###','.#########','..#######.'],
    H: [...r('###....###',5),...r('##########',3),...r('###....###',5)],
    T: [...r('##########',3),...r('...####...',10)],
    Y: [...r('###....###',3),'.###..###.','.###..###.','..######..','..######..',...r('...####...',6)],
    O: ['..######..','.########.','####..####',...r('###....###',7),'####..####','.########.','..######..'],
    R: ['########..','#########.','###...####','###....###','###....###','###...####','#########.','########..','###.###...','###..###..','###..####.','###...###.','###....###'],
    I: r('####',13),
    C: ['..#######.','.#########','####...###',...r('###.......',7),'####...###','.#########','..#######.'],
    E: [...r('##########',3),'###.......','###.......',...r('########..',3),'###.......','###.......',...r('##########',3)],
    ' ': r('....',13),
  };

  // ── small letters, 5×7 charts; thickened and stretched to 9 rows when knitted
  const S = {
    A: '.###. #...# #...# ##### #...# #...# #...#', B: '####. #...# #...# ####. #...# #...# ####.',
    C: '.#### #.... #.... #.... #.... #.... .####', D: '####. #...# #...# #...# #...# #...# ####.',
    E: '##### #.... #.... ####. #.... #.... #####', F: '##### #.... #.... ####. #.... #.... #....',
    G: '.#### #.... #.... #..## #...# #...# .####', H: '#...# #...# #...# ##### #...# #...# #...#',
    I: '# # # # # # #', J: '....# ....# ....# ....# ....# #...# .###.',
    K: '#...# #..#. #.#.. ##... #.#.. #..#. #...#', L: '#.... #.... #.... #.... #.... #.... #####',
    M: '#.....# ##...## #.#.#.# #..#..# #.....# #.....# #.....#', N: '#...# ##..# ##..# #.#.# #..## #..## #...#',
    O: '.###. #...# #...# #...# #...# #...# .###.', P: '####. #...# #...# ####. #.... #.... #....',
    Q: '.###. #...# #...# #...# #.#.# #..#. .##.#', R: '####. #...# #...# ####. #.#.. #..#. #...#',
    S: '.#### #.... #.... .###. ....# ....# ####.', T: '##### ..#.. ..#.. ..#.. ..#.. ..#.. ..#..',
    U: '#...# #...# #...# #...# #...# #...# .###.', V: '#...# #...# #...# #...# #...# .#.#. ..#..',
    W: '#.....# #.....# #.....# #..#..# #.#.#.# ##...## #.....#', X: '#...# #...# .#.#. ..#.. .#.#. #...# #...#',
    Y: '#...# #...# .#.#. ..#.. ..#.. ..#.. ..#..', Z: '##### ....# ...#. ..#.. .#... #.... #####',
    "'": '# # . . . . .', '-': '... ... ... ### ... ... ...', '?': '.###. #...# ....# ..##. ..#.. ..... ..#..',
    ' ': '.. .. .. .. .. .. ..',
    0: '.###. #...# #..## #.#.# ##..# #...# .###.', 1: '.#. ##. .#. .#. .#. .#. ###', 2: '.###. #...# ....# ...#. ..#.. .#... #####',
    3: '####. ....# ....# .###. ....# ....# ####.', 4: '...#. ..##. .#.#. #..#. ##### ...#. ...#.', 5: '##### #.... ####. ....# ....# #...# .###.',
    6: '.###. #.... #.... ####. #...# #...# .###.', 7: '##### ....# ...#. ..#.. .#... .#... .#...', 8: '.###. #...# #...# .###. #...# #...# .###.',
    9: '.###. #...# #...# .#### ....# ....# .###.', '.': '. . . . . . #', ',': '.. .. .. .. .. .# #.', '!': '# # # # # . #', ':': '. # . . . # .',
    '&': '.##.. #..#. #.#.. .#... #.#.# #..#. .##.#', '/': '....# ...#. ...#. ..#.. .#... .#... #....', '#': '.#.#. ##### .#.#. .#.#. .#.#. ##### .#.#.',
  };
  const SMALL = {};
  for (const k in S) {
    const rows = S[k].split(' ').map(a => [...(a + '.')].map((c, i) => (c === '#' || a[i - 1] === '#') ? '#' : '.').join(''));
    SMALL[k] = [0, 1, 1, 2, 3, 4, 5, 5, 6].map(i => rows[i]);
  }

  // ── motifs
  const star = Array.from({ length: 13 }, (_, y) => Array.from({ length: 13 }, (_, x) => {
    const a = Math.abs(x - 6), b = Math.abs(y - 6), m = Math.max(a, b), n = Math.min(a, b);
    return n >= 1 && n < m && n <= (m <= 4 ? m - 1 : 7 - m) ? '#' : '.';
  }).join(''));
  const MOTIF = {
    star,
    tree: ['.....Y.....','.....#.....','....###....','...#####...','....###....','...#####...','..##R####..','...#####...','..#######..','.####R####.','###R#######','.....D.....','.....D.....'],
    ball: ['....CCCCC....','..CCCCCCCCC..','.CRCCCCCCCRC.','.CCRCCCCCRCC.','CCCRCCCCCRCCC','CCCCRCCCRCCCC','CCCCRCCCRCCCC','CCCCRCCCRCCCC','CCCRCCCCCRCCC','.CCRCCCCCRCC.','.CRCCCCCCCRC.','..CCCCCCCCC..','....CCCCC....'],
    deer: ['.#.#.#.........','.##.##.........','..###..........','.#####.........','R#####.........','...###........#','...###########.','...###########.','....##########.','....#.#...#.#..','....#.#...#.#..','....#.#...#.#..','....#.#...#.#..'],
  };

  // ── chart helpers
  const blank = (cols, rows, c) => Array.from({ length: rows }, () => Array(cols).fill(c));
  function put(g, art, x, y, c) {
    art.forEach((row, j) => [...row].forEach((ch, i) => {
      if (ch === '.' || ch === ' ') return;
      if (g[y + j] && x + i >= 0 && x + i < g[0].length) g[y + j][x + i] = ch === '#' ? c : ch;
    }));
  }
  const widthOf = (txt, font, gap) => [...txt].reduce((w, ch) => w + font[ch][0].length + gap, -gap);
  function word(g, txt, x, y, c, font, gap) {
    for (const ch of txt) { put(g, font[ch], x, y, c); x += font[ch][0].length + gap; }
    return x - gap;
  }

  // ── one stitch, pre-drawn per yarn in a handful of slightly different tensions
  const sprites = {};
  const shade = (hex, k) => { const n = parseInt(hex.slice(1), 16); const f = v => Math.max(0, Math.min(255, Math.round(k < 1 ? v * k : v + (255 - v) * (k - 1)))); return `rgb(${f(n >> 16)},${f(n >> 8 & 255)},${f(n & 255)})`; };
  function sprite(key, w, h) {
    const id = key + w + '/' + h; if (sprites[id]) return sprites[id];
    const hex = YARN[key], out = [];
    for (let v = 0; v < 6; v++) {
      const t = .94 + v * .024, c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h * 1.7);
      const x = c.getContext('2d');
      for (const s of [-1, 1]) {
        x.save(); x.translate(w / 2 + s * w * .235, h * .82); x.rotate(s * -.42);
        const leaf = (rx, ry) => { x.beginPath(); x.ellipse(0, 0, rx, ry, 0, 0, 7); x.fill(); };
        x.fillStyle = shade(hex, t * .62); leaf(w * .285, h * .78);
        x.fillStyle = shade(hex, t); leaf(w * .225, h * .7);
        x.strokeStyle = shade(hex, 1.2); x.globalAlpha = .55; x.lineWidth = w * .075; x.lineCap = 'round';
        x.beginPath(); x.moveTo(-w * .05, -h * .42); x.quadraticCurveTo(-w * .13, 0, -w * .03, h * .36); x.stroke();
        x.restore();
      }
      out.push(c);
    }
    return sprites[id] = out;
  }
  // stitch size in stage px; drawn at 2× so it holds up when the preview or OBS scales it
  function draw(g, sw, sh, seed = 1) {
    const K = 2, cols = g[0].length, rows = g.length, c = document.createElement('canvas');
    c.width = Math.round(cols * sw * K); c.height = Math.round(rows * sh * K);
    c.style.width = c.width / K + 'px'; c.style.height = c.height / K + 'px';
    const x = c.getContext('2d'), w = sw * K, h = sh * K; let q = seed * 7919 % 2147483647;
    const rnd = () => (q = q * 16807 % 2147483647) / 2147483647;
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { x.fillStyle = shade(YARN[g[j][i]], .42); x.fillRect(i * w, j * h, w + 1, h + 1); }
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) x.drawImage(sprite(g[j][i], w, h)[rnd() * 6 | 0], i * w, j * h - h * .32);
    return c;
  }

  // ── the sweater: 88 × 167 stitches = the 528 × 1004 column
  function sweater() {
    const W = 88, H = 167, g = blank(W, H, 'R');
    const rib = (a, b) => { for (let y = a; y < b; y++) for (let x = 0; x < W; x++) g[y][x] = x % 4 < 2 ? 'G' : 'F'; };
    const line = (y, c) => g[y].fill(c);
    const check = (y, a, b) => { for (let x = 0; x < W; x++) g[y][x] = (x >> 1) % 2 ? a : b; };
    const ground = (a, b, c) => { for (let y = a; y < b; y++) g[y].fill(c); };
    const repeat = (art, y, c, step) => { const n = Math.floor((W + step - art[0].length) / step), x0 = Math.round((W - ((n - 1) * step + art[0].length)) / 2); for (let i = 0; i < n; i++) put(g, art, x0 + i * step, y, c); };
    const lice = (a, b) => { for (let y = a; y < b; y += 3) for (let x = (y - a) % 2 ? 4 : 1; x < W; x += 6) g[y][x] = 'C'; };
    rib(0, 4); line(4, 'C');
    word(g, 'NAUGHTY', 3, 7, 'C', BIG, 2);
    const w2 = widthOf('OR NICE', BIG, 2);
    word(g, 'OR NICE', Math.round((W - w2) / 2), 22, 'C', BIG, 2);
    line(43, 'C'); check(44, 'G', 'C'); ground(45, 62, 'C'); repeat(MOTIF.tree, 47, 'G', 15); check(61, 'G', 'C'); line(62, 'C');
    lice(65, 76);
    line(77, 'Y'); ground(78, 97, 'G'); repeat(MOTIF.ball, 81, 'C', 17); line(97, 'Y');
    lice(100, 111);
    line(112, 'C'); check(113, 'R', 'C'); repeat(MOTIF.star, 116, 'C', 15); check(131, 'R', 'C'); line(132, 'C');
    ground(135, 152, 'G'); line(134, 'Y'); repeat(MOTIF.deer, 137, 'C', 18); line(152, 'Y');
    check(155, 'C', 'R'); check(157, 'R', 'C');
    line(160, 'C'); rib(161, H);
    return draw(g, 6, 1004 / H, 3);
  }

  // ── scarf pieces: 16 stitches tall, 5px each = 80px
  const SW = 5, ROWS = 16;
  function scarf(cols, list) {
    const base = list === 'nice' ? 'G' : 'R', g = blank(cols, ROWS, base);
    for (let x = 0; x < cols; x++) { if ((x >> 1) % 2) g[1][x] = g[14][x] = 'C'; }
    return g;
  }
  const even = n => Math.ceil(n / 4) * 4;        // keeps the checked edge in step from piece to piece
  // `lead` = stitches left clear for the logo patch
  function scarfWord(txt, list, o = {}) {
    const lead = o.lead || 0, cols = even(lead + widthOf(txt, SMALL, 1) + (o.tail ?? 8)), g = scarf(cols, list);
    word(g, txt, lead, 4, o.color || 'C', SMALL, 1);
    return draw(g, SW, SW, txt.length + 2);
  }
  function scarfHead(txt, list) {
    const tw = widthOf(txt, SMALL, 1), cols = even(tw + 60), g = scarf(cols, list), sm = MOTIF.star.slice(1, 12).map(r => r.slice(1, 12));
    const x0 = Math.round((cols - tw) / 2);
    put(g, sm, x0 - 15, 3, 'Y'); put(g, sm, x0 - 28, 3, 'C'); put(g, sm, x0 + tw + 4, 3, 'Y'); put(g, sm, x0 + tw + 17, 3, 'C');
    word(g, txt, x0, 4, 'Y', SMALL, 1);
    return draw(g, SW, SW, 11);
  }
  // anything typed in: accents dropped, curly quotes straightened, other characters become spaces
  const clean = t => String(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[\u2018\u2019`]/g, "'").toUpperCase()
    .split('').map(c => SMALL[c] ? c : ' ').join('').replace(/ +/g, ' ').trim() || '?';
  return { YARN, sweater, scarfWord, scarfHead, clean, SW };
})();
