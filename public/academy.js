import { Chess } from '/vendor/chess.js';
const h = (s) => String(s).replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const keep = (k, v) => localStorage.setItem(k, JSON.stringify(v));
const themes = { Madera:['#f0d9b5','#b58863'], Bosque:['#eeeed2','#769656'], Océano:['#dee3e6','#5d86a8'], Amatista:['#e9e3f2','#8566a8'], Pizarra:['#cfd4da','#5a6472'], Coral:['#fbe4dc','#c9705c'], Torneo:['#f2f2e6','#3f7d5c'], Noche:['#8b98a8','#3a4656'] };
function theme(n) { const [l, d] = themes[n] || themes.Madera; document.body.dataset.board = n; document.body.style.setProperty('--l', l); document.body.style.setProperty('--d', d); keep('nc_board', n); }

const root = document.body.appendChild(Object.assign(document.createElement('div'), { className: 'ac', hidden: true }));
root.innerHTML = '<div class="ac-in"><header></header><main></main></div>';
const head = root.querySelector('header'), main = root.querySelector('main');
const $ = (s) => main.querySelector(s);
const btn = (label, fn, on) => Object.assign(document.createElement('button'), { textContent: label, onclick: fn, className: on ? 'on' : '' });

function board(el, game, onMove) {
  let sel = null;
  const flip = game.turn() === 'b';
  const draw = () => {
    el.className = 'mb'; el.replaceChildren();
    for (let i = 0; i < 64; i++) {
      const n = flip ? 63 - i : i, sq = 'abcdefgh'[n % 8] + (8 - Math.floor(n / 8)), p = game.get(sq);
      const b = btn('', () => {
        if (p && p.color === game.turn()) { sel = sq; return draw(); }
        const m = sel && game.moves({ square: sel, verbose: true }).find((x) => x.to === sq);
        sel = null; if (m) onMove(m); else draw();
      });
      b.className = ((n % 8 + Math.floor(n / 8)) % 2 ? 'd' : '') + (sel === sq ? ' s' : '');
      b.ariaLabel = sq;
      if (p) b.innerHTML = `<img alt="" src="/pieces/${p.color}${p.type.toUpperCase()}.svg">`;
      el.append(b);
    }
  };
  draw();
}

// ---- Puzzles: posiciones generadas y verificadas, sin límite
const rnd = (a) => a[Math.random() * a.length | 0];
const mates = (g) => g.moves().filter((m) => m.endsWith('#'));
function forcesMate2(g, san) {
  g.move(san);
  const replies = g.moves();
  const ok = replies.length > 0 && replies.every((r) => { g.move(r); const m = mates(g).length > 0; g.undo(); return m; });
  g.undo(); return ok;
}
function generate(depth) {
  const end = Date.now() + 8000;
  while (Date.now() < end) {
    const g = new Chess();
    for (let i = 0; i < 160 && !g.isGameOver(); i++) {
      if (i > 20) {
        if (depth === 1 && mates(g).length) return g.fen();
        if (depth === 2 && !mates(g).length && g.moves().some((m) => m.endsWith('+') && forcesMate2(g, m))) return g.fen();
      }
      const all = g.moves(), caps = all.filter((m) => m.includes('x'));
      const safe = all.filter((m) => !m.endsWith('#'));
      g.move(caps.length && Math.random() < 0.6 ? rnd(caps) : rnd(safe.length ? safe : all));
    }
  }
  return null;
}
let depth = 1, streak = 0;
function puzzles() {
  main.innerHTML = `<div class="row"></div><div class="cols"><div id="b"></div><div><h2 id="t">Buscando posición…</h2><p id="m"></p><p>Racha: <b id="r">${streak}</b> · Récord: ${load('nc_best', 0)}</p></div></div>`;
  const bar = $('.row');
  bar.append(btn('Mate en 1', () => { depth = 1; puzzles(); }, depth === 1), btn('Mate en 2 (con jaque)', () => { depth = 2; puzzles(); }, depth === 2), btn('Siguiente', puzzles));
  const el = $('#b'), title = $('#t'), msg = $('#m');
  setTimeout(() => {
    if (!el.isConnected) return;
    const fen = generate(depth);
    if (!fen) { title.textContent = 'No salió ninguna. Pulsa Siguiente.'; return; }
    const g = new Chess(fen); let left = depth;
    title.textContent = `Juegan ${g.turn() === 'w' ? 'blancas' : 'negras'}: mate en ${depth}`;
    const step = () => board(el, g, (m) => {
      const good = left === 1 ? m.san.endsWith('#') : forcesMate2(g, m.san);
      if (!good) { streak = 0; $('#r').textContent = 0; msg.textContent = 'Esa no fuerza el mate. Prueba otra.'; return step(); }
      g.move(m.san); left--;
      if (!left) { streak++; keep('nc_best', Math.max(streak, load('nc_best', 0))); $('#r').textContent = streak; msg.textContent = '¡Resuelto!'; return board(el, g, () => {}); }
      g.move(rnd(g.moves())); msg.textContent = 'Bien. Ahora remata.'; step();
    });
    step();
  }, 30);
}

// ---- Cursos de aperturas
const openings = [
  ['Italiana', 'e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d3 d6 O-O O-O', 'Desarrolla rápido, apunta a f7 y prepara d4.'],
  ['Española', 'e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 d6', 'Presiona el caballo que defiende e5.'],
  ['Siciliana Najdorf', 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6', 'Las negras cambian un peón de flanco por uno central.'],
  ['Francesa', 'e4 e6 d4 d5 Nc3 Nf6 Bg5 Be7 e5 Nfd7', 'Las negras atacan el centro con c5.'],
  ['Caro-Kann', 'e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5 Ng3 Bg6', 'Sólida: el alfil sale antes de jugar e6.'],
  ['Gambito de dama', 'd4 d5 c4 e6 Nc3 Nf6 Bg5 Be7 e3 O-O Nf3', 'Ofrece c4 para dominar el centro.'],
  ['India de rey', 'd4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2 e5', 'Cede el centro y contraataca con e5.'],
  ['Londres', 'd4 d5 Bf4 Nf6 e3 c5 c3 Nc6 Nd2 e6 Ngf3', 'Un esquema repetible y fácil de aprender.']
];
function courses(k = 0) {
  const [name, line, idea] = openings[k], moves = line.split(' '), g = new Chess(), done = load('nc_done', []);
  main.innerHTML = `<div class="row"></div><div class="cols"><div id="b"></div><div><h2>${name}</h2><p>${idea}</p><p id="m"></p><p id="l"></p></div></div>`;
  openings.forEach((o, i) => $('.row').append(btn(o[0] + (done.includes(o[0]) ? ' ✓' : ''), () => courses(i), i === k)));
  let i = 0, hint = false;
  const step = () => {
    $('#l').textContent = g.history().join(' ');
    if (i === moves.length) { keep('nc_done', [...new Set([...done, name])]); $('#m').textContent = 'Curso completado.'; }
    else $('#m').textContent = `Juega para ${g.turn() === 'w' ? 'blancas' : 'negras'}: jugada ${i + 1} de ${moves.length}${hint ? `. Es ${moves[i]}` : ''}`;
    board($('#b'), g, (m) => { if (m.san.replace(/[+#]/, '') === moves[i]) { g.move(m.san); i++; hint = false; } else hint = true; step(); });
  };
  step();
}

// ---- Torneo offline (liga en un mismo dispositivo)
function offline() {
  const t = load('nc_cup', null);
  if (!t) {
    main.innerHTML = '<h2>Liga local</h2><div class="row"><input id="n" size="40" placeholder="Ana, Luis, Marta"><button id="go">Crear liga</button></div><p>Entre 3 y 10 nombres separados por comas.</p>';
    $('#go').onclick = () => { const p = [...new Set($('#n').value.split(',').map((x) => x.trim()).filter(Boolean))].slice(0, 10); if (p.length < 3) return; keep('nc_cup', { p, g: p.flatMap((a, i) => p.slice(i + 1).map((b, j) => j % 2 ? [b, a, null] : [a, b, null])) }); offline(); };
    return;
  }
  const pts = (n) => t.g.reduce((s, [w, b, r]) => s + (r === null ? 0 : w === n ? r : b === n ? 1 - r : 0), 0);
  main.innerHTML = `<div class="cols"><div id="b"></div><div><table>${[...t.p].sort((a, b) => pts(b) - pts(a)).map((n) => `<tr><td>${h(n)}</td><td>${pts(n)}</td></tr>`).join('')}</table><div id="g"></div></div></div>`;
  const set = (x, r) => { x[2] = r; keep('nc_cup', t); offline(); };
  t.g.forEach((x) => {
    const row = Object.assign(document.createElement('div'), { className: 'row' });
    row.append(`${x[0]} – ${x[1]}`);
    if (x[2] === null) row.append(btn('Jugar', () => {
      const g = new Chess();
      const step = () => board($('#b'), g, (m) => { g.move(m.san); if (g.isGameOver()) set(x, g.isCheckmate() ? (g.turn() === 'b' ? 1 : 0) : 0.5); else step(); });
      step();
    }), btn('1-0', () => set(x, 1)), btn('½', () => set(x, 0.5)), btn('0-1', () => set(x, 0)));
    else row.append(x[2] === 0.5 ? '½-½' : x[2] ? '1-0' : '0-1');
    $('#g').append(row);
  });
  $('#g').append(btn('Nueva liga', () => { localStorage.removeItem('nc_cup'); offline(); }));
}

// ---- Torneo online
let socket, cup = null;
function online() {
  if (!window.io) { main.textContent = 'Arranca el servidor con npm start.'; return; }
  socket ||= window.io({ auth: { token: localStorage.getItem('novachess_token') } }).on('cup:state', (s) => { cup = s; if (view === 'Online') online(); });
  const send = (ev, data) => socket.emit(ev, { name: localStorage.getItem('novachess_name') || '', ...data }, (r) => { if (!r.ok) return alert(r.message); cup = r.cup; keep('nc_code', cup.id); online(); });
  if (!cup) {
    main.innerHTML = '<h2>Liga online</h2><div class="row"><input id="n" placeholder="Tu nombre"><input id="c" placeholder="Código"><button id="j">Unirme</button><button id="k">Crear liga</button></div>';
    $('#j').onclick = () => send('cup:join', { id: $('#c').value, name: $('#n').value });
    $('#k').onclick = () => send('cup:create', { name: $('#n').value });
    const last = load('nc_code', null); if (last) { $('#c').value = last; send('cup:join', { id: last }); }
    return;
  }
  main.innerHTML = `<h2>Código: ${h(cup.id)}</h2><table>${cup.players.map((p) => `<tr><td>${h(p.name)}</td><td>${p.points}</td></tr>`).join('')}</table><table>${cup.games.map((g) => `<tr><td>${h(g.white)} – ${h(g.black)}</td><td>${g.result ?? (g.mine ? `<a style="color:#e8b84b" href="/?room=${g.room}">Jugar</a>` : 'Pendiente')}</td></tr>`).join('')}</table>`;
  const bar = Object.assign(document.createElement('div'), { className: 'row' });
  if (!cup.started && cup.host) bar.append(btn('Empezar (mínimo 3)', () => send('cup:start', { id: cup.id })));
  bar.append(btn('Actualizar', () => send('cup:join', { id: cup.id })), btn('Salir de la vista', () => { cup = null; localStorage.removeItem('nc_code'); online(); }));
  main.append(bar);
}

function boards() {
  main.innerHTML = '<h2>Elige tu tablero</h2><div class="row"></div>';
  for (const [n, [l, d]] of Object.entries(themes)) { const b = btn(n, () => { theme(n); boards(); }, document.body.dataset.board === n); b.insertAdjacentHTML('afterbegin', `<span class="sw" style="--l:${l};--d:${d}"></span>`); $('.row').append(b); }
}
const views = { Puzzles: puzzles, Aperturas: () => courses(), 'Liga local': offline, Online: online, Tableros: boards };
let view = 'Puzzles';
function show(v) { view = v; head.replaceChildren(...Object.keys(views).map((n) => btn(n, () => show(n), n === v)), btn('Cerrar', () => { root.hidden = true; })); views[v](); }
theme(load('nc_board', 'Madera'));
const open = btn('✦ Academia y torneos', () => { root.hidden = false; show(view); });
open.className = 'nav-link';
(document.querySelector('nav[aria-label="Navegación principal"]') || document.body).append(open);
