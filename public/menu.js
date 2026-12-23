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
      card('wB', 'Analizar partidas', 'Tu historial y la review de Stockfish', 't3', showGames),
      card('wQ', 'Calibrar mi ELO', 'Una partida para saber tu nivel', 't4', () => { close(); $('#placement').click(); })),
    el('button', { type: 'button', className: 'back', textContent: 'Volver al tablero', onclick: close }));
}

function showBots() {
  screen('Elige rival', el('div', { className: 'tiles bots' }, ...nova.bots.map((bot, i) =>
    card(['wP', 'wP', 'wN', 'wB', 'wN', 'wR', 'wQ', 'wK'][i], bot.label, bot.mood, `t${(i % 4) + 1}`, () => { if (nova.playBot(i)) close(); }))), back());
}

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
  el('button', { type: 'button', className: 'nav-link', onclick: action }, el('span', { className: 'nav-icon', textContent: icon }), text)));
showHome();
