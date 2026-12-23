const $ = (s, r = document) => r.querySelector(s);
const nova = window.nova;
const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
const home = el('div', { id: 'home' });
document.body.append(home);

const card = (piece, title, text, tone, action) => el('button', { type: 'button', className: `tile ${tone}`, onclick: action },
  el('img', { src: `/pieces/${piece}.svg`, alt: '' }), el('strong', { textContent: title }), el('span', { textContent: text }));
const close = () => home.classList.add('closed');
const screen = (title, ...content) => {
  home.classList.remove('closed');
  home.replaceChildren(el('div', { className: 'home-inner' }, el('h1', { textContent: title }), ...content));
};
const back = () => el('button', { type: 'button', className: 'back', textContent: '← Inicio', onclick: showHome });

function showHome() {
  const games = nova.saved();
  const elo = localStorage.getItem('novachess_elo');
  const wins = games.filter((g) => g.outcome === 'win').length;
  screen('¿Qué quieres jugar?',
    el('p', { className: 'stats', textContent: `ELO ${elo || 'sin calibrar'}, ${games.length} partidas guardadas, ${wins} victorias` }),
    el('div', { className: 'tiles' },
      card('bN', 'Contra bots', 'Ocho rivales de 400 a máxima fuerza', 't1', showBots),
      card('wK', 'Jugar online', 'Busca rival o invita a un amigo', 't2', () => { close(); $('#onlineButton').click(); }),
<<<<<<< HEAD
=======
<<<<<<< HEAD
>>>>>>> e4a21432bc85fb8d783bf001ab21cc41b75193d9
      card('wB', 'Analizar partidas', 'Tu historial y la review de Stockfish', 't3', () => showGames()),
      card('wQ', 'Calibrar mi ELO', 'Tres partidas que se adaptan a ti', 't4', () => { close(); $('#placement').click(); }),
      card('wR', 'Estadísticas', 'Tu ELO y resultados', 't2', showStats),
      card('wP', 'Ajustes', 'Temas y opciones del tablero', 't1', showSettings)),
<<<<<<< HEAD
=======
=======
      card('wB', 'Analizar partidas', 'Tu historial y la review de Stockfish', 't3', showGames),
      card('wQ', 'Calibrar mi ELO', 'Una partida para saber tu nivel', 't4', () => { close(); $('#placement').click(); })),
>>>>>>> bb4b9c93135b7efa7d25cfb7cbc1e900f88b7124
>>>>>>> e4a21432bc85fb8d783bf001ab21cc41b75193d9
    el('button', { type: 'button', className: 'back', textContent: 'Volver al tablero', onclick: close }));
}

function showBots() {
  screen('Elige rival', el('div', { className: 'tiles bots' }, ...nova.bots.map((bot, i) =>
    card(['wP', 'wP', 'wN', 'wB', 'wN', 'wR', 'wQ', 'wK'][i], bot.label, bot.mood, `t${(i % 4) + 1}`, () => { if (nova.playBot(i)) close(); }))), back());
}

<<<<<<< HEAD
=======
<<<<<<< HEAD
>>>>>>> e4a21432bc85fb8d783bf001ab21cc41b75193d9
const button = (text, onclick, className = 'back') => el('button', { type: 'button', className, textContent: text, onclick });
const names = { win: 'Victoria', loss: 'Derrota', draw: 'Tablas', other: 'Partida' };

function showGames(filter = 'all') {
  const games = nova.saved().filter((g) => filter === 'all' || g.outcome === filter);
  const input = el('textarea', { placeholder: 'Pega aquí un PGN (de chess.com, lichess…)', rows: 4 });
  const filters = [['all', 'Todas'], ['win', 'Victorias'], ['loss', 'Derrotas'], ['draw', 'Tablas']]
    .map(([key, text]) => button(text, () => showGames(key), key === filter ? 'back on' : 'back'));
  screen('Mis partidas', el('div', {}, ...filters),
    el('div', { className: 'games' }, ...(games.length ? games.map((g) => el('div', { className: 'game-line' },
      el('button', { type: 'button', className: `game ${g.outcome}`, onclick: () => { if (nova.open(g)) close(); } },
        el('strong', { textContent: names[g.outcome] }), el('span', { textContent: `${g.white} contra ${g.black}` }),
        el('small', { textContent: `${new Date(g.date).toLocaleString('es-ES')}, ${g.moves.length} jugadas${g.moves[0]?.review ? ', analizada' : ''}` })),
      button('Borrar', () => { if (confirm('¿Borrar esta partida?')) { nova.remove(g.id); showGames(filter); } })))
      : [el('p', { textContent: 'No hay partidas en esta lista.' })])),
    input, button('Analizar PGN', () => { if (nova.importPgn(input.value)) close(); }), button('Descargar todas', nova.exportAll), back());
}

function showStats() {
  const games = nova.saved();
  const history = JSON.parse(localStorage.getItem('novachess_elo_history') || '[]');
  const count = (key) => games.filter((g) => g.outcome === key).length;
  const box = (label, value) => el('div', { className: 'stat' }, el('strong', { textContent: value }), el('span', { textContent: label }));
  const chart = el('div', { className: 'chart' });
  if (history.length > 1) {
    const min = Math.min(...history), span = Math.max(...history) - min || 1;
    const points = history.map((v, i) => `${(i / (history.length - 1)) * 600},${180 - ((v - min) / span) * 160}`).join(' ');
    chart.innerHTML = `<svg viewBox="0 0 600 200" role="img" aria-label="Evolución del ELO"><polyline points="${points}"/></svg>`;
  } else chart.textContent = 'La gráfica aparecerá cuando tu ELO cambie.';
  const total = count('win') + count('loss') + count('draw');
  screen('Estadísticas', el('div', { className: 'stat-row' },
    box('ELO actual', history.at(-1) || '—'), box('Mejor ELO', history.length ? Math.max(...history) : '—'),
    box('Victorias', count('win')), box('Derrotas', count('loss')), box('Tablas', count('draw')),
    box('% de victorias', total ? `${Math.round((count('win') / total) * 100)}%` : '—')), chart, back());
}

const prefs = JSON.parse(localStorage.getItem('novachess_prefs') || '{}');
const OPTIONS = [['coords', 'Ocultar coordenadas'], ['hints', 'Ocultar jugadas posibles'], ['still', 'Sin animaciones'], ['noeval', 'Ocultar barra de evaluación'], ['big', 'Tablero a pantalla ancha']];
const THEMES = [['', 'Según el rival'], ['wood', 'Madera'], ['ice', 'Hielo'], ['neon', 'Neón']];
function applyPrefs() {
  OPTIONS.forEach(([key]) => document.body.classList.toggle(`opt-${key}`, Boolean(prefs[key])));
  THEMES.forEach(([key]) => key && document.body.classList.toggle(`th-${key}`, prefs.theme === key));
  localStorage.setItem('novachess_prefs', JSON.stringify(prefs));
}
function showSettings() {
  const toggles = OPTIONS.map(([key, text]) => el('label', { className: 'option' },
    el('input', { type: 'checkbox', checked: Boolean(prefs[key]), onchange: (e) => { prefs[key] = e.target.checked; applyPrefs(); } }), text));
  const themes = THEMES.map(([key, text]) => button(text, () => { prefs.theme = key; applyPrefs(); showSettings(); }, (prefs.theme || '') === key ? 'back on' : 'back'));
  screen('Ajustes', el('h2', { textContent: 'Tablero' }), el('div', {}, ...themes), el('div', { className: 'games' }, ...toggles), back());
}
applyPrefs();

const nav = $('.sidebar nav');
nav.replaceChildren(...[['♜', 'Inicio', showHome], ['♟', 'Tablero', close], ['⌁', 'Mis partidas', () => showGames()], ['◔', 'Estadísticas', showStats], ['⚙', 'Ajustes', showSettings]].map(([icon, text, action]) =>
<<<<<<< HEAD
=======
=======
function showGames() {
  const games = nova.saved();
  const input = el('textarea', { placeholder: 'Pega aquí un PGN (de chess.com, lichess…)', rows: 4 });
  const names = { win: 'Victoria', loss: 'Derrota', draw: 'Tablas', other: 'Partida' };
  screen('Mis partidas',
    el('div', { className: 'games' }, ...(games.length ? games.map((g) => el('button', { type: 'button', className: `game ${g.outcome}`, onclick: () => { if (nova.open(g)) close(); } },
      el('strong', { textContent: names[g.outcome] }), el('span', { textContent: `${g.white} contra ${g.black}` }),
      el('small', { textContent: `${new Date(g.date).toLocaleString('es-ES')}, ${g.moves.length} jugadas${g.moves[0]?.review ? ', analizada' : ''}` })))
      : [el('p', { textContent: 'Aún no hay partidas. Juega una y aparecerá aquí.' })])),
    input,
    el('button', { type: 'button', className: 'back', textContent: 'Analizar PGN', onclick: () => { if (nova.importPgn(input.value)) close(); } }),
    back());
}

const nav = $('.sidebar nav');
nav.replaceChildren(...[['♜', 'Inicio', showHome], ['♟', 'Tablero', close], ['⌁', 'Mis partidas', showGames]].map(([icon, text, action]) =>
>>>>>>> bb4b9c93135b7efa7d25cfb7cbc1e900f88b7124
>>>>>>> e4a21432bc85fb8d783bf001ab21cc41b75193d9
  el('button', { type: 'button', className: 'nav-link', onclick: action }, el('span', { className: 'nav-icon', textContent: icon }), text)));
showHome();
