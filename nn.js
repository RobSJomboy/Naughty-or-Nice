/* Naughty or Nice — teams, the sweater graphic, the scarf ticker, and the relay. */
const NN = (() => {
  const HUB = 'https://jomboy-relay.jomboymedia.workers.dev', ROOM = 'naughty-nice', CH = 'nn-';
  // same column as Savant Spotlight's right-hand (All-JM) frame
  const FRAME = { l: 1392, t: 38, w: 528, h: 1004 };
  const TICK_BOTTOM = 92;   // sits just over the TB title bar, same as the All-JM ticker

  const TEAMS = [
    ['AL East', [[110, 'Orioles'], [111, 'Red Sox'], [147, 'Yankees'], [139, 'Rays'], [141, 'Blue Jays']]],
    ['AL Central', [[145, 'White Sox'], [114, 'Guardians'], [116, 'Tigers'], [118, 'Royals'], [142, 'Twins']]],
    ['AL West', [[117, 'Astros'], [108, 'Angels'], [133, 'Athletics'], [136, 'Mariners'], [140, 'Rangers']]],
    ['NL East', [[144, 'Braves'], [146, 'Marlins'], [121, 'Mets'], [143, 'Phillies'], [120, 'Nationals']]],
    ['NL Central', [[112, 'Cubs'], [113, 'Reds'], [158, 'Brewers'], [134, 'Pirates'], [138, 'Cardinals']]],
    ['NL West', [[109, 'D-backs'], [115, 'Rockies'], [119, 'Dodgers'], [135, 'Padres'], [137, 'Giants']]],
  ];
  const T = {}; TEAMS.forEach(([, l]) => l.forEach(([id, n]) => T[id] = n));
  const logo = id => `https://www.mlbstatic.com/team-logos/team-cap-on-light/${id}.svg`;
  const EMPTY = { custom: {}, nice: [], naughty: [], up: null, last: null, show: false, ticker: false, speed: 60, full: false, nudge: 0, seq: 0 };
  const $el = (cls, html = '', tag = 'div') => { const d = document.createElement(tag); d.className = cls; d.innerHTML = html; return d; };
  // write-ins live in S.custom {id: {name, pic}}; team ids are numbers, write-in ids are strings
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const nameOf = (id, S) => T[id] ?? S?.custom?.[id]?.name ?? '?';
  const picOf = (id, S) => T[id] ? logo(id) : (/^https?:\/\//.test(S?.custom?.[id]?.pic || '') ? S.custom[id].pic : '');
  const HOLLY = `<svg class="holly" viewBox="0 0 60 50"><path d="M30 26C22 14 9 13 2 18c6 1 7 6 5 10 5-2 9 1 9 6 4-5 10-6 14-8Z" fill="#2c7a50"/><path d="M30 26c8-12 21-13 28-8-6 1-7 6-5 10-5-2-9 1-9 6-4-5-10-6-14-8Z" fill="#1f5c3d"/><circle cx="24" cy="31" r="6" fill="#c42a2a"/><circle cx="36" cy="31" r="6" fill="#b32428"/><circle cx="30" cy="39" r="6" fill="#d23a30"/><circle cx="22" cy="29" r="1.800" fill="#fff" opacity=".6"/></svg>`;
  const img = (id, S) => { const p = picOf(id, S); return p ? `<img src="${esc(p)}" alt="" onerror="this.outerHTML=this.dataset.f" data-f="${esc(HOLLY)}">` : HOLLY; };
  // shrink a line of type until it fits its box
  // shrink a line of type until it fits its box; with `wrap`, a long name goes to two (or more) lines first
  function fit(el, wrap) {
    el.style.fontSize = ''; el.classList.remove('wrap');
    const W = el.clientWidth, base = parseFloat(getComputedStyle(el).fontSize); if (!W) return;
    let f = base; const over = () => el.scrollWidth > W + 1 || (wrap && el.scrollHeight > wrap + 1);
    if (el.scrollWidth <= W + 1) return;
    if (wrap && base * W / el.scrollWidth < base * .6) el.classList.add('wrap');
    while (over() && f > 8) { f *= .94; el.style.fontSize = f + 'px'; }
  }
  const refit = els => requestAnimationFrame(() => els.forEach(([el, wrap]) => fit(el, wrap)));

  // ── little drawings ────────────────────────────────────────────────────
  const BUTTON = c => `<svg class="btn4" viewBox="0 0 40 40"><circle cx="20" cy="21.5" r="17" fill="rgba(40,10,5,.35)"/><circle cx="20" cy="20" r="17" fill="${c}"/><circle cx="20" cy="20" r="12.5" fill="none" stroke="rgba(0,0,0,.28)" stroke-width="2"/><g fill="rgba(0,0,0,.55)"><circle cx="16" cy="16" r="2.1"/><circle cx="24" cy="16" r="2.1"/><circle cx="16" cy="24" r="2.1"/><circle cx="24" cy="24" r="2.1"/></g><path d="M16 16 24 24M24 16 16 24" stroke="#f3e8d0" stroke-width="2.4" stroke-linecap="round"/></svg>`;
  const CHECKS = `<svg class="mk" viewBox="0 0 44 34"><path pathLength="1" d="M3 19C6 21 8 25 10 29 14 18 19 10 27 3"/><path pathLength="1" d="M18 21C21 23 23 27 24 31 28 20 33 12 42 5"/></svg>`;
  const COAL = `<svg class="mk coal" viewBox="0 0 44 34"><path d="M4 22 9 9 21 3 34 7 41 18 37 29 21 32 8 30Z" fill="#26221f"/><path d="M9 9 21 3 24 13 14 18Z" fill="#57504a"/><path d="M21 3 34 7 24 13Z" fill="#453f3a"/><path d="M34 7 41 18 30 21 24 13Z" fill="#332e2a"/><path d="M14 18 24 13 30 21 21 32Z" fill="#3b3531"/><path d="M4 22 14 18 21 32 8 30Z" fill="#1b1816"/></svg>`;
  const BULBS = ['#d8372f', '#e7b23c', '#3f9a5f', '#e8e0cf', '#3a78b5'];
  function lights() {
    const n = 11, pts = []; for (let i = 0; i < n; i++) { const x = 14 + i * 50; pts.push([x, 10 + (i % 2 ? 9 : 0)]); }
    const wire = 'M-6 4 ' + pts.map(([x, y]) => `Q${x - 25} ${y + 6} ${x} ${y}`).join(' ') + ' T540 6';
    return `<svg class="lights" viewBox="0 0 528 54"><path d="${wire}" fill="none" stroke="#10331f" stroke-width="4"/>` + pts.map(([x, y], i) => {
      const c = BULBS[i % 5], a = [-9, 6, -4, 10, -7, 3, 8, -6, 5, -10, 7][i];
      return `<g transform="translate(${x} ${y}) rotate(${a})"><rect x="-5" y="-3" width="10" height="10" rx="1.5" fill="#123c25"/><g class="bulb b${i % 3}"><path d="M-6.5 7C-11 15-7 25 0 33 7 25 11 15 6.5 7Z" fill="${c}"/><path d="M-4 11C-6 16-4.500 21-2 25" stroke="#fff" stroke-opacity=".65" stroke-width="2.200" fill="none" stroke-linecap="round"/></g></g>`;
    }).join('') + '</svg>';
  }
  const DEFS = `<svg width="0" height="0" style="position:absolute"><filter id="ink" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="3.500" result="d"/><feTurbulence type="fractalNoise" baseFrequency=".045 .07" numOctaves="3" seed="9"/><feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -9 6.700" result="worn"/><feComposite in="d" in2="worn" operator="in"/></filter><filter id="edge" x="-2%" y="-2%" width="104%" height="104%"><feTurbulence type="fractalNoise" baseFrequency=".05" numOctaves="3" seed="12"/><feDisplacementMap in="SourceGraphic" scale="5"/></filter></svg>`;

  // ── the sweater graphic ────────────────────────────────────────────────
  const PAPER_TOP = 262, PAPER_MAX = 724, HEAD = 66, FOOT = 14;
  function createGraphic(stage) {
    const root = $el('nn-panel off', DEFS + '<div class="knit"></div>' + lights() +
      ['nice', 'naughty'].map(k => `<div class="paper ${k}"><div class="sheet"></div>${BUTTON(k === 'nice' ? '#2c7a50' : '#b32428')}<h2>${k}</h2><div class="rows"></div></div>`).join('') +
      `<div class="hang"><svg class="twine" viewBox="0 0 60 300" preserveAspectRatio="none"><path d="M30 0V300" stroke="#f3e8d0" stroke-width="7"/><path d="M30 0V300" stroke="#b32428" stroke-width="7" stroke-dasharray="7 9"/></svg>
        <div class="tag"><div class="tagface"><i class="hole"></i><div class="to"><em>To:</em><span class="who"></span></div><div class="to from"><em>From:</em><span>Santa</span></div><div class="biglogo"></div>
        <div class="boxes"><span data-k="naughty"><i></i>Naughty</span><span data-k="nice"><i></i>Nice</span></div></div><div class="stamp"></div></div></div>`);
    Object.assign(root.style, { left: FRAME.l + 'px', top: FRAME.t + 'px' });
    root.querySelector('.knit').appendChild(KNIT.sweater());
    stage.appendChild(root);
    const hang = root.querySelector('.hang'), stamp = root.querySelector('.stamp');
    const rows = { nice: new Map(), naughty: new Map() };
    let curUp = null, latest = null, busy = false, wasOn = false, seenLast = null, first = true;

    function drawLists(S, how) {            // how: 'write' new names in, 'all' = write the whole list, 'none' = already there
      const most = Math.max(S.nice.length, S.naughty.length, 1), rh = Math.min(60, (PAPER_MAX - HEAD - FOOT) / most);
      let k = 0;
      for (const key of ['nice', 'naughty']) {
        const P = root.querySelector('.paper.' + key), box = P.querySelector('.rows'), M = rows[key], ids = S[key];
        P.style.height = HEAD + FOOT + Math.max(ids.length, 4) * rh + 'px';
        P.style.setProperty('--rh', rh + 'px'); P.style.setProperty('--fs', Math.min(36, rh * .74) + 'px');
        for (const [id, el] of M) if (!ids.includes(id)) { M.delete(id); el.classList.add('gone'); setTimeout(() => el.remove(), 350); }
        ids.forEach((id, i) => {
          let el = M.get(id), fresh = !el;
          if (fresh) { el = $el('row', `<span class="lg">${img(id, S)}</span><b>${esc(nameOf(id, S))}</b>${key === 'nice' ? CHECKS : COAL}`); M.set(id, el); box.appendChild(el); }
          el.style.top = i * rh + 'px';
          if (how === 'all' || (fresh && how === 'write')) {
            el.classList.remove('in'); el.style.setProperty('--d', (how === 'all' ? .55 + k * .07 : .25) + 's'); void el.offsetWidth; el.classList.add('in');
          } else if (fresh) el.classList.add('done');
          k++;
        });
      }
      refit([...root.querySelectorAll('.row b')].map(b => [b, rh * .96]));
    }
    function dropTag(id, S) {
      curUp = id; const who = root.querySelector('.who'), p = picOf(id, S);
      who.textContent = nameOf(id, S);
      root.querySelector('.biglogo').innerHTML = p ? img(id, S) : `<div class="bigname">${esc(nameOf(id, S))}</div>${HOLLY}`;
      stamp.className = 'stamp'; stamp.textContent = ''; hang.querySelectorAll('.boxes span').forEach(s => s.classList.remove('on'));
      hang.classList.remove('up', 'down'); void hang.offsetWidth; hang.classList.add('down');
      refit([[who], ...[...root.querySelectorAll('.bigname')].map(b => [b, 190])]);
    }
    function liftTag() { if (curUp != null) { curUp = null; hang.classList.remove('down'); hang.classList.add('up'); } }
    const wait = ms => new Promise(r => setTimeout(r, ms));

    async function run() {
      if (busy) return; busy = true;
      try {
        while (latest) {
          const S = latest; latest = null;
          const on = !!S.show, arriving = on && !wasOn, L = S.last, isNew = L && L.t !== seenLast; seenLast = L ? L.t : null;
          root.classList.toggle('off', !on);
          if (!first && on && isNew && curUp === L.id && !arriving) {   // a verdict on the team that's hanging there
            hang.querySelector(`[data-k=${L.list}]`).classList.add('on');
            await wait(420);
            stamp.textContent = L.list; stamp.className = 'stamp hit ' + L.list;
            await wait(1900);
            liftTag(); await wait(380);
            drawLists(S, 'write');
          } else {
            if (S.up == null) liftTag();
            drawLists(S, arriving ? 'all' : on && !first ? 'write' : 'none');
          }
          if (S.up != null && S.up !== curUp) { if (curUp != null) { liftTag(); await wait(380); } else if (arriving) await wait(650); if (on) dropTag(S.up, S); }
          if (!on) { liftTag(); }
          wasOn = on; first = false;
        }
      } finally { busy = false; }
    }
    return { el: root, render(S) { latest = S; run(); } };
  }

  // ── the scarf ticker ───────────────────────────────────────────────────
  // A conveyor: pieces are knitted on just off the right edge, so list changes never make it jump.
  function createTicker(stage) {
    const root = $el('nn-tick off', `<div class="belt"></div><div class="pin"><div class="flip"><span></span></div>${BUTTON('#dda63f')}</div>`);
    stage.appendChild(root);
    const belt = root.querySelector('.belt'), flip = root.querySelector('.flip'), label = flip.querySelector('span');
    let S = { ...EMPTY }, queue = [], at = 0, sig = '', tiles = [], off = 0, prev = 0, width = 1920, on = false, section = '';
    const cache = new Map();
    const canvasFor = it => { if (!cache.has(it.key)) cache.set(it.key, it.make()); const src = cache.get(it.key), c = document.createElement('canvas'); c.width = src.width; c.height = src.height; c.style.cssText = src.style.cssText; c.getContext('2d').drawImage(src, 0, 0); return c; };
    function build() {
      const out = [];
      for (const k of ['nice', 'naughty']) if (S[k].length) {
        out.push({ key: 'h' + k, list: k, make: () => KNIT.scarfHead(k.toUpperCase() + ' LIST', k) });
        S[k].forEach(id => { const n = KNIT.clean(nameOf(id, S)); out.push({ key: k + id + '|' + n, list: k, id, make: () => KNIT.scarfWord(n, k, { lead: 19 }) }); });
      }
      if (!out.length) { out.push({ key: 'e1', list: 'nice', make: () => KNIT.scarfHead("WHO'S NICE?", 'nice') }, { key: 'e2', list: 'naughty', make: () => KNIT.scarfHead("WHO'S NAUGHTY?", 'naughty') }); }
      return out;
    }
    function add() {
      const it = queue[at % queue.length]; at = (at + 1) % queue.length;
      const d = $el('piece'), c = canvasFor(it), w = parseFloat(c.style.width), last = tiles[tiles.length - 1];
      d.appendChild(c); if (it.id) d.appendChild($el('patch', img(it.id, S)));
      const x = last ? last.x + last.w : 0; d.style.transform = `translate3d(${x}px,0,0)`; belt.appendChild(d);
      tiles.push({ el: d, x, w, it });
    }
    const right = () => tiles.length ? tiles[tiles.length - 1].x + tiles[tiles.length - 1].w : 0;
    const fill = () => { while (right() - off < 1920 + 60) add(); };
    function restart() { tiles.forEach(t => t.el.remove()); tiles = []; off = 0; at = 0; fill(); }
    function setSection(list) {
      if (!list || list === section) return; const had = section; section = list;
      const go = () => { label.textContent = list; root.dataset.list = list; };
      if (!had) return go();
      flip.classList.remove('turn'); void flip.offsetWidth; flip.classList.add('turn'); setTimeout(go, 190);
    }
    function frame(now) {
      let dt = Math.min(100, now - prev); prev = now;
      if (dt > 12) dt = Math.round(dt * .06) / .06;      // whole 60ths, so the knit moves in even pixel steps
      if (on || tiles.length) {
        off += (Number(S.speed) || 60) * dt / 1000;
        belt.style.transform = `translate3d(${-Math.round(off)}px,0,0)`;
        while (tiles.length > 1 && tiles[0].x + tiles[0].w < off - 20) tiles.shift().el.remove();
        fill();
        const u = tiles.find(t => t.x + t.w > off + 250); if (u) setSection(u.it.list);
      }
      requestAnimationFrame(frame);
    }
    function render(n) {
      S = { ...EMPTY, ...n };
      const s2 = JSON.stringify([S.nice, S.naughty, [...S.nice, ...S.naughty].map(id => nameOf(id, S) + picOf(id, S))]);
      if (s2 !== sig) {
        sig = s2; const old = tiles.length ? tiles[tiles.length - 1].it.key : null; queue = build();
        // drop what hasn't come on screen yet, then carry on from the last team that has
        if (on && tiles.length) {
          while (tiles.length > 1 && tiles[tiles.length - 1].x - off > width + 20) tiles.pop().el.remove();
          const i = queue.findIndex(q => q.key === tiles[tiles.length - 1].it.key); at = i < 0 ? 0 : (i + 1) % queue.length;
        } else restart();
      }
      width = S.show && !S.full ? FRAME.l : 1920;
      root.style.width = width + 'px'; root.style.bottom = TICK_BOTTOM + (Number(S.nudge) || 0) + 'px';
      if (S.ticker && !on) { restart(); section = ''; setSection(queue[0].list); }
      on = !!S.ticker; root.classList.toggle('off', !on);
    }
    queue = build(); requestAnimationFrame(t => { prev = t; frame(t); });
    return { el: root, render };
  }

  // ── stage + relay ──────────────────────────────────────────────────────
  function fitStage(stage, box) {
    const go = () => { const w = box.clientWidth, h = box.clientHeight; if (w && h) stage.style.transform = `scale(${Math.min(w / 1920, h / 1080)})`; };
    new ResizeObserver(go).observe(box); go();
  }
  async function fetchRoom(room) {
    const r = await fetch(`${HUB}/r/${encodeURIComponent(room)}?t=${Date.now()}`, { cache: 'no-store', signal: AbortSignal.timeout(6000) });
    const t = await r.text(); return t && t !== 'null' ? JSON.parse(t) : null;
  }
  async function publish(room, state) {
    const r = await fetch(`${HUB}/r/${encodeURIComponent(room)}`, { method: 'POST', body: JSON.stringify(state), signal: AbortSignal.timeout(6000) });
    if (!r.ok) throw new Error('HTTP ' + r.status); return r.json().catch(() => ({}));
  }
  function subscribe(room, apply) {
    const url = `${HUB}/r/${encodeURIComponent(room)}`; let back = 2000;
    const open = () => {
      try {
        const ws = new WebSocket(url.replace(/^http/, 'ws'));
        ws.onopen = () => { back = 2000; };
        ws.onmessage = e => { try { apply(JSON.parse(e.data)); } catch {} };
        ws.onclose = () => { setTimeout(open, back); back = Math.min(back * 2, 30000); };
      } catch { setTimeout(open, back); }
    };
    open();
    const poll = () => fetchRoom(room).then(apply).catch(() => {}); poll(); setInterval(poll, 30000);
  }
  // used by graphic.html and ticker.html
  async function display(make) {
    const q = new URLSearchParams(location.search), stage = document.getElementById('stage');
    if (q.get('bg')) document.body.classList.add('bg');
    fitStage(stage, document.getElementById('fit'));
    await Promise.race([Promise.all(['40px "Covered By Your Grace"', '40px "Alfa Slab One"'].map(f => document.fonts.load(f))), new Promise(r => setTimeout(r, 2500))]).catch(() => {});
    const g = make(stage); let seq = 0;
    const apply = s => { if (s && s.seq > seq) { seq = s.seq; g.render({ ...EMPTY, ...s }); } };
    if (q.get('preview')) {      // inside the control page: fed directly, so it shows even with no internet
      addEventListener('message', e => { if (e.source === parent && e.data && e.data.nn) apply(e.data.nn); });
      parent.postMessage({ nnReady: 1 }, '*');
    } else subscribe(q.get('room') || ROOM, apply);
  }
  return { TEAMS, T, logo, nameOf, picOf, esc, HOLLY, EMPTY, ROOM, createGraphic, createTicker, display, fetchRoom, publish, COAL, CHECKS };
})();
