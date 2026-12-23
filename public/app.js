import { Chess } from './vendor/chess.js';

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];
const files = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
const initialFen = new Chess().fen();
let START_SECONDS = 600;
const PLACEMENT_BOT = 2;
let placing = false;
<<<<<<< HEAD
=======
<<<<<<< HEAD
=======
<<<<<<< HEAD
>>>>>>> bb4b9c93135b7efa7d25cfb7cbc1e900f88b7124
>>>>>>> e4a21432bc85fb8d783bf001ab21cc41b75193d9
let gameId = Date.now();
let viewing = null; // partida guardada abierta para analizar

function savedGames() {
  try { return JSON.parse(localStorage.getItem('novachess_games')) || []; } catch { return []; }
}
function storeGame(entry) {
  const list = savedGames();
  const i = list.findIndex((g) => g.id === entry.id);
  if (i >= 0) list[i] = entry; else list.unshift(entry);
  try { localStorage.setItem('novachess_games', JSON.stringify(list.slice(0, 200))); } catch { toast('No queda espacio para guardar la partida.'); }
}
function saveGame() {
  if (viewing) return storeGame({ ...viewing, moves });
  if (moves.length < 2 || (online && playerColor === 'spectator')) return;
  const mine = ownColor();
  const names = online ? [profiles.white?.name || 'Blancas', profiles.black?.name || 'Negras'] : [myName(), BOT_LEVELS[botLevel].label];
  const outcome = !result ? 'other' : !result.winner ? 'draw' : result.winner === mine ? 'win' : 'loss';
  const old = savedGames().find((g) => g.id === gameId);
  storeGame({ id: gameId, date: old?.date || Date.now(), white: names[0], black: names[1], outcome, result, moves });
}
<<<<<<< HEAD
=======
<<<<<<< HEAD
=======
=======
>>>>>>> fdcc3ed6c45fe9f307b2f6fd83b9ab7dc6b6a795
>>>>>>> bb4b9c93135b7efa7d25cfb7cbc1e900f88b7124
>>>>>>> e4a21432bc85fb8d783bf001ab21cc41b75193d9
let assisted = false; // se deshizo una jugada: la partida no puntúa
let myElo = Number(localStorage.getItem('novachess_elo')) || null;

/* Niveles del bot. El motor se limita de forma real con UCI_Elo; antes los tres
   niveles solo cambiaban la profundidad y el nivel "Suave" seguía jugando a nivel de máster. */
const BOT_LEVELS = [
  { name: 'Pip', label: 'Pip 400', elo: 400, rating: 400, depth: 1, movetime: 50, err: 0.7, mood: 'Acaba de aprender a mover.' },
  { name: 'Lola', label: 'Lola 700', elo: 700, rating: 700, depth: 2, movetime: 80, err: 0.45, mood: 'Se deja piezas, pero aprovecha las tuyas.' },
  { name: 'Bruno', label: 'Bruno 1000', elo: 1000, rating: 1000, depth: 4, movetime: 150, err: 0.25, mood: 'Juega con ganas y algún despiste.' },
  { name: 'Vera', label: 'Vera 1350', elo: 1350, rating: 1350, depth: 6, movetime: 500, err: 0, mood: 'Sólida y tranquila.' },
  { name: 'Iker', label: 'Iker 1600', elo: 1600, rating: 1600, depth: 8, movetime: 700, err: 0, mood: 'Le gusta atacar al rey.' },
  { name: 'Orion', label: 'Orion 1900', elo: 1900, rating: 1900, depth: 12, movetime: 1000, err: 0, mood: 'Observa, calcula y contraataca.' },
  { name: 'Nadia', label: 'Nadia 2300', elo: 2300, rating: 2300, depth: 14, movetime: 1500, err: 0, mood: 'Precisa en los finales.' },
  { name: 'Titán', label: 'Titán máx.', elo: null, rating: 3000, depth: 16, movetime: 2000, err: 0, mood: 'No regala casillas.' },
];
const PIECE_NAMES = {
  p: ['peón blanco', 'peón negro'], n: ['caballo blanco', 'caballo negro'], b: ['alfil blanco', 'alfil negro'],
  r: ['torre blanca', 'torre negra'], q: ['dama blanca', 'dama negra'], k: ['rey blanco', 'rey negro']
};
const PIECE_VALUE = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };

let game = new Chess();
let moves = [];
let reviewIndex = 0;
let selectedSquare = null;
let legalMoves = [];
let flipped = false;
let soundOn = true;
let analysisOn = true;
let analysisDepth = 16;
let botLevel = 3;
let engine = null;
let engineReady = false;
let engineBusy = false;
let activeEngineJob = null;
let queuedEngineJob = null;
let analysisTimer = null;
let botThinking = false;
let online = false;
let roomId = null;
let playerColor = 'w';
let roomPresence = { white: false, black: false, spectators: 0 };
let lastEvaluation = 0;
let pendingPromotion = null;
let result = null; // { winner: 'w' | 'b' | null, reason: string }
let bannerDismissed = false;
let resignArmedUntil = 0;
let epoch = 0; // se incrementa cuando una partida se reinicia/cancela: invalida respuestas antiguas del motor
let clock = { w: START_SECONDS, b: START_SECONDS, running: null, stamp: Date.now() };
let audioContext = null;
let drag = null;
let suppressClick = false;
let reviewState = null;
let reviewJobSerial = 0;

let token = localStorage.getItem('novachess_token');
if (!token) { token = [...crypto.getRandomValues(new Uint8Array(16))].map((n) => n.toString(16).padStart(2, '0')).join(''); localStorage.setItem('novachess_token', token); }
const myName = () => localStorage.getItem('novachess_name') || 'Invitado';
let profiles = {};
let searching = false;
const socket = window.io ? window.io({ auth: { token } }) : null;

/* ---------- Utilidades de posición ---------- */

function boardFen() {
  if (reviewIndex === moves.length) return game.fen();
  if (reviewIndex === 0) return initialFen;
  return moves[reviewIndex - 1]?.fen || initialFen;
}

function squareName(fileIndex, rankIndex) {
  return `${files[fileIndex]}${8 - rankIndex}`;
}

function readFen(fen) {
  const rows = fen.split(' ')[0].split('/');
  const positions = {};
  rows.forEach((row, rowIndex) => {
    let fileIndex = 0;
    for (const char of row) {
      if (/\d/.test(char)) fileIndex += Number(char);
      else {
        positions[squareName(fileIndex, rowIndex)] = char;
        fileIndex += 1;
      }
    }
  });
  return positions;
}

function gameOutcome(g) {
  if (g.isCheckmate()) return { winner: g.turn() === 'w' ? 'b' : 'w', reason: 'jaque mate' };
  if (g.isStalemate()) return { winner: null, reason: 'ahogado' };
  if (g.isThreefoldRepetition()) return { winner: null, reason: 'triple repetición' };
  if (g.isInsufficientMaterial()) return { winner: null, reason: 'material insuficiente' };
  if (g.isDrawByFiftyMoves()) return { winner: null, reason: 'regla de los 50 movimientos' };
  if (g.isDraw()) return { winner: null, reason: 'tablas' };
  return null;
}

function ownColor() {
  return online && playerColor !== 'spectator' ? playerColor : 'w';
}

function playerCanMove() {
  if (reviewIndex !== moves.length || result || botThinking) return false;
  if (online) return playerColor === game.turn();
  return game.turn() === 'w';
}

/* ---------- Tablero ---------- */

function renderBoard() {
  const board = $('#board');
  const fen = boardFen();
  const position = readFen(fen);
  const order = [...Array(8).keys()];
  const rows = flipped ? [...order].reverse() : order;
  const cols = flipped ? [...order].reverse() : order;
  const previous = reviewIndex > 0 ? moves[reviewIndex - 1] : null;
  const turn = fen.split(' ')[1];
  let checkSquare = null;
  if (new Chess(fen).inCheck()) {
    checkSquare = Object.keys(position).find((sq) => position[sq] === (turn === 'w' ? 'K' : 'k')) || null;
  }
  const fragment = document.createDocumentFragment();

  rows.forEach((rankIndex, visualRow) => cols.forEach((fileIndex, visualCol) => {
    const square = squareName(fileIndex, rankIndex);
    const piece = position[square];
    const legal = legalMoves.find((move) => move.to === square);
    const isLight = (fileIndex + rankIndex) % 2 === 0;
    const cell = document.createElement('button');
    cell.type = 'button';
    cell.className = [
      'square', isLight ? 'light' : 'dark',
      selectedSquare === square ? 'selected' : '',
      legal ? 'legal' : '', legal && (legal.isCapture() || legal.isEnPassant()) ? 'capture' : '',
      previous?.from === square ? 'last-from' : '', previous?.to === square ? 'last-to' : '',
      checkSquare === square ? 'check' : ''
    ].filter(Boolean).join(' ');
    cell.dataset.square = square;
    const pieceName = piece ? PIECE_NAMES[piece.toLowerCase()][piece === piece.toUpperCase() ? 0 : 1] : null;
    cell.setAttribute('aria-label', pieceName ? `${square}, ${pieceName}` : `${square}, vacía`);
    if (piece) {
      const figure = document.createElement('img');
      const color = piece === piece.toUpperCase() ? 'w' : 'b';
      figure.className = 'piece';
      figure.src = `/pieces/${color}${piece.toUpperCase()}.svg`;
      figure.alt = '';
      figure.draggable = false;
      cell.append(figure);
    }
    if (visualCol === 0) {
      const rank = document.createElement('span');
      rank.className = 'rank';
      rank.textContent = String(8 - rankIndex);
      cell.append(rank);
    }
    if (visualRow === 7) {
      const file = document.createElement('span');
      file.className = 'file';
      file.textContent = files[fileIndex];
      cell.append(file);
    }
    fragment.append(cell);
  }));
  board.replaceChildren(fragment);
  $('.evaluation-bar').classList.toggle('flipped', flipped);
  $('.board-zone').classList.toggle('game-over', Boolean(result));
  renderResultBanner();
}

function squareFromPoint(x, y) {
  return document.elementFromPoint(x, y)?.closest?.('.square')?.dataset.square || null;
}

function isOwnPiece(square) {
  const piece = game.get(square);
  return Boolean(piece) && piece.color === game.turn();
}

function clearSelection() {
  selectedSquare = null;
  legalMoves = [];
}

function handleSquare(square) {
  if (!playerCanMove()) {
    if (reviewIndex !== moves.length) toast('Estás revisando una posición anterior. Vuelve a directo para jugar.');
    else if (result) toast('La partida ha terminado. Empieza una nueva para seguir jugando.');
    else if (online && playerColor === 'spectator') toast('Estás observando la sala.');
    else if (online && !botThinking) toast('Es el turno de tu rival.');
    return;
  }
  const target = legalMoves.filter((move) => move.to === square);
  if (selectedSquare && target.length) {
    if (target.some((candidate) => candidate.promotion)) openPromotion(square);
    else commitMove(selectedSquare, square);
    return;
  }
  if (isOwnPiece(square) && selectedSquare !== square) {
    selectedSquare = square;
    legalMoves = game.moves({ square, verbose: true });
  } else {
    clearSelection();
  }
  renderBoard();
}

function openPromotion(to) {
  pendingPromotion = { from: selectedSquare, to };
  const holder = $('#promotionChoices');
  holder.replaceChildren();
  const label = { q: 'Dama', r: 'Torre', b: 'Alfil', n: 'Caballo' };
  ['q', 'r', 'b', 'n'].forEach((promotion) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'promotion-choice';
    button.setAttribute('aria-label', label[promotion]);
    const image = document.createElement('img');
    image.src = `/pieces/${game.turn()}${promotion.toUpperCase()}.svg`;
    image.alt = label[promotion];
    button.append(image);
    button.addEventListener('click', () => {
      $('#promotionModal').classList.add('hidden');
      const pending = pendingPromotion;
      pendingPromotion = null;
      if (pending) commitMove(pending.from, pending.to, promotion);
    });
    holder.append(button);
  });
  $('#promotionModal').classList.remove('hidden');
  holder.firstElementChild?.focus();
}

function closePromotion() {
  pendingPromotion = null;
  $('#promotionModal').classList.add('hidden');
  clearSelection();
  renderBoard();
}

function commitMove(from, to, promotion) {
  if (reviewState?.running) { reviewState.running = false; reviewJobSerial += 1; stopEngine(); }
  clearSelection();
  if (online) {
    socket?.emit('room:move', { from, to, promotion }, (reply) => {
      if (!reply?.ok) toast(reply?.message || 'No se pudo enviar la jugada.');
    });
    renderBoard();
    return;
  }
  let move;
  try { move = game.move({ from, to, promotion }); } catch { move = null; }
  if (!move) { renderBoard(); return toast('Movimiento no válido.'); }
  pushMove(move);
  afterMove();
  if (!result) requestBotMove();
}

function pushMove(move) {
  moves.push({
    san: move.san, from: move.from, to: move.to, color: move.color,
    promotion: move.promotion || null, fen: game.fen()
  });
  reviewIndex = moves.length;
  moveSound(move.isCapture() || move.isEnPassant());
  // El reloj de quien acaba de mover se detiene y arranca el del rival.
  if (!online) {
    freezeClock();
    if (moves.length >= 1) { clock.running = game.turn(); clock.stamp = Date.now(); }
  }
}

function afterMove() {
  clearSelection();
  const outcome = gameOutcome(game);
  if (outcome && !online) finishGame(outcome);
  else renderAll();
}

/* ---------- Final de partida ---------- */

function resultMessage(outcome) {
  const detail = outcome.reason.charAt(0).toUpperCase() + outcome.reason.slice(1);
  if (!outcome.winner) return { title: 'Tablas', detail };
  if (online && playerColor === 'spectator') return { title: `Ganan las ${outcome.winner === 'w' ? 'blancas' : 'negras'}`, detail };
  return { title: outcome.winner === ownColor() ? '¡Has ganado!' : 'Has perdido', detail };
}

function finishGame(outcome) {
  freezeClock();
  clock.running = null;
  result = outcome;
<<<<<<< HEAD
  saveGame();
  window.setTimeout(finishPlacement, 50);
=======
<<<<<<< HEAD
  saveGame();
  window.setTimeout(finishPlacement, 50);
=======
<<<<<<< HEAD
  saveGame();
=======
>>>>>>> fdcc3ed6c45fe9f307b2f6fd83b9ab7dc6b6a795
>>>>>>> bb4b9c93135b7efa7d25cfb7cbc1e900f88b7124
>>>>>>> e4a21432bc85fb8d783bf001ab21cc41b75193d9
  if (!placing && myElo && !assisted && moves.length >= 2) {
    const score = outcome.winner === 'w' ? 1 : outcome.winner === 'b' ? 0 : 0.5;
    const delta = Math.round(24 * (score - 1 / (1 + 10 ** ((BOT_LEVELS[botLevel].rating - myElo) / 400))));
    saveElo(myElo + delta);
    window.setTimeout(() => toast(`ELO contra bots: ${myElo} (${delta >= 0 ? '+' : ''}${delta})`), 3200);
  }
  bannerDismissed = false;
  epoch += 1;
  botThinking = false;
  stopEngine();
  const { title, detail } = resultMessage(outcome);
  toast(`${title} ${detail}`);
  renderAll();
  window.setTimeout(startGameReview, 600);
}

function renderResultBanner() {
  const zone = $('.board-zone');
  let banner = $('#resultBanner');
  if (!result || bannerDismissed || reviewIndex !== moves.length) {
    banner?.remove();
    return;
  }
  const { title, detail } = resultMessage(result);
  if (!banner) {
    banner = document.createElement('div');
    banner.id = 'resultBanner';
    banner.className = 'result-banner';
    banner.setAttribute('role', 'alertdialog');
    zone.append(banner);
  }
  banner.style.left = 'calc(50% + 12px)';
  banner.innerHTML = '<strong></strong><span></span><button type="button" id="bannerNew"></button> <button type="button" id="bannerClose" style="background:#ffffff22"></button>';
  banner.querySelector('strong').textContent = title;
  banner.querySelector('span').textContent = detail;
  banner.querySelector('#bannerNew').textContent = online ? 'Revancha' : 'Nueva partida';
  banner.querySelector('#bannerClose').textContent = 'Ver tablero';
  banner.querySelector('#bannerNew').addEventListener('click', newGame);
  banner.querySelector('#bannerClose').addEventListener('click', () => { bannerDismissed = true; renderResultBanner(); });
}

/* ---------- ELO y calibración ---------- */

function saveElo(value) {
  myElo = Math.max(100, Math.round(value));
  localStorage.setItem('novachess_elo', myElo);
<<<<<<< HEAD
=======
<<<<<<< HEAD
>>>>>>> e4a21432bc85fb8d783bf001ab21cc41b75193d9
  const history = JSON.parse(localStorage.getItem('novachess_elo_history') || '[]');
  history.push(myElo);
  localStorage.setItem('novachess_elo_history', JSON.stringify(history.slice(-100)));
}

const PLACEMENT_GAMES = 3;
const placementScores = () => JSON.parse(localStorage.getItem('novachess_placement') || '[]');

// Tres partidas: si ganas, el siguiente rival es más fuerte; si pierdes, más flojo.
function startPlacement() {
  if (online) leaveRoom();
  let done = placementScores();
  if (done.length >= PLACEMENT_GAMES) { done = []; localStorage.removeItem('novachess_placement'); }
  const last = done.at(-1);
  const level = last ? Math.max(0, Math.min(7, last.level + (last.score === 1 ? 2 : last.score === 0 ? -2 : 0))) : PLACEMENT_BOT;
  resetLocalGame();
  selectBotLevel(level);
  placing = true;
  renderAll();
  toast(`Calibración, partida ${done.length + 1} de ${PLACEMENT_GAMES}: contra ${BOT_LEVELS[level].name}.`);
}

function finishPlacement() {
  if (!placing || !result) return;
  placing = false;
  if (result.reason !== 'jaque mate' && moves.filter((m) => m.color === 'w').length < 5) return toast('Partida demasiado corta: no cuenta. Repítela.');
  const score = result.winner === 'w' ? 1 : result.winner === 'b' ? 0 : 0.5;
  const done = [...placementScores(), { level: botLevel, score }];
  localStorage.setItem('novachess_placement', JSON.stringify(done));
  if (done.length < PLACEMENT_GAMES) return toast(`Partida ${done.length} de ${PLACEMENT_GAMES} completada. Pulsa «Calibrar mi ELO» para seguir.`);
  // Rendimiento: rating del rival +400 si ganas, -400 si pierdes.
  saveElo(Math.min(2400, done.reduce((sum, g) => sum + BOT_LEVELS[g.level].rating + (g.score - 0.5) * 800, 0) / done.length));
  socket?.emit('profile:placement', { rating: myElo, name: myName() });
  renderAll();
  toast(`Calibración completada. Tu ELO inicial es ${myElo}.`);
<<<<<<< HEAD
=======
=======
}

function startPlacement() {
  if (online) leaveRoom();
  resetLocalGame();
  placing = true;
  botLevel = PLACEMENT_BOT;
  selectBotLevel(PLACEMENT_BOT);
  renderAll();
  toast('Calibración: juega al menos 10 jugadas. Sin ayudas ni deshacer.');
}

// Mezcla el resultado con la precisión de tus jugadas según la review.
function finishPlacement() {
  if (!placing || !result) return;
  if (moves.filter((m) => m.color === 'w').length < 10) return toast('Partida demasiado corta para calibrar. Inténtalo de nuevo.');
  const accuracy = estimateAccuracy('w');
  if (accuracy === null) return;
  const score = result.winner === 'w' ? 1 : result.winner === 'b' ? 0 : 0.5;
  const byResult = BOT_LEVELS[PLACEMENT_BOT].rating + (score - 0.5) * 600;
  const byAccuracy = Math.max(300, Math.min(2200, 400 + (accuracy - 50) * 36));
  saveElo((byResult + byAccuracy) / 2);
  placing = false;
  socket?.emit('profile:placement', { rating: myElo, name: myName() });
  renderAll();
  toast(`Tu ELO inicial es ${myElo}.`);
>>>>>>> bb4b9c93135b7efa7d25cfb7cbc1e900f88b7124
>>>>>>> e4a21432bc85fb8d783bf001ab21cc41b75193d9
}

/* ---------- Bot ---------- */

function requestBotMove() {
  if (result) return;
  botThinking = true;
  renderStatus();
  const fen = game.fen();
  if (Math.random() < BOT_LEVELS[botLevel].err) window.setTimeout(() => fallbackBotMove(fen, epoch), 600);
  else if (engineReady) queueEngine({ type: 'bot', fen, epoch, level: botLevel, requestedAt: Date.now() });
  else window.setTimeout(() => fallbackBotMove(fen, epoch), 450);
}

/* Si Stockfish no está disponible, el bot prefiere capturas rentables en vez de jugar al azar. */
function fallbackBotMove(fen, jobEpoch) {
  if (!botThinking || jobEpoch !== epoch || game.fen() !== fen) return;
  const available = game.moves({ verbose: true });
  if (!available.length) { botThinking = false; return afterMove(); }
  const scored = available.map((move) => ({
    move,
    score: (move.captured ? PIECE_VALUE[move.captured] * 10 - PIECE_VALUE[move.piece] : 0) + (move.promotion ? 8 : 0) + Math.random() * 4
  })).sort((a, b) => b.score - a.score);
  const chosen = scored[0].move;
  const played = game.move({ from: chosen.from, to: chosen.to, promotion: chosen.promotion });
  botThinking = false;
  pushMove(played);
  afterMove();
}

function applyBotMove(job, best) {
  if (job.epoch !== epoch || result || game.fen() !== job.fen) return;
  botThinking = false;
  if (best && best !== '(none)' && best !== '0000') {
    try {
      const move = game.move({ from: best.slice(0, 2), to: best.slice(2, 4), promotion: best[4] });
      if (move) pushMove(move);
    } catch { /* el motor devolvió un movimiento que ya no es legal */ }
  }
  afterMove();
}

/* ---------- Lista de jugadas y revisión ---------- */

function moveVisual(move) {
  const san = move.san || '';
  if (san.includes('#')) return { symbol: '♛', label: 'Mate', kind: 'mate', detail: 'Jaque mate' };
  if (san.includes('+')) return { symbol: '＋', label: 'Jaque', kind: 'check', detail: 'Ataque al rey' };
  if (san.includes('x')) return { symbol: '×', label: 'Captura', kind: 'capture', detail: 'Intercambio de material' };
  if (san.startsWith('O-O')) return { symbol: '↔', label: 'Enroque', kind: 'castle', detail: 'Rey a salvo' };
  if (san.includes('=')) return { symbol: '♕', label: 'Promoción', kind: 'promotion', detail: 'Peón transformado' };
  return { symbol: '·', label: 'Movimiento', kind: 'quiet', detail: 'Desarrollo / maniobra' };
}

function renderMoves() {
  const list = $('#moveList');
  $('#moveCount').textContent = moves.length;
  const captures = moves.filter((move) => move.san.includes('x')).length;
  const checks = moves.filter((move) => move.san.includes('+') || move.san.includes('#')).length;
  $('#reviewMoveTotal').textContent = moves.length;
  $('#reviewCaptureTotal').textContent = captures;
  $('#reviewCheckTotal').textContent = checks;
  updateReviewReport();
  if (!moves.length) {
    list.innerHTML = '<div class="empty-review"><span>♘</span><strong>La partida empieza aquí</strong><p>Cuando hagas tus primeras jugadas, aparecerán en esta línea de tiempo.</p></div>';
    return;
  }
  const fragment = document.createDocumentFragment();
  for (let i = 0; i < moves.length; i += 2) {
    const row = document.createElement('div');
    row.className = 'move-row';
    const number = document.createElement('span');
    number.className = 'move-number';
    number.textContent = `${Math.floor(i / 2) + 1}.`;
    row.append(number);
    [i, i + 1].forEach((index) => {
      const move = moves[index];
      if (!move) { const empty = document.createElement('span'); empty.className = 'move-empty'; row.append(empty); return; }
      const visual = moveVisual(move);
      const button = document.createElement('button');
      button.type = 'button';
      button.className = `move-san move-visual ${visual.kind}${reviewIndex === index + 1 ? ' active' : ''}`;
      button.setAttribute('aria-label', `${move.san}, ${visual.label}. Ir a esta posición.`);
      const san = document.createElement('strong');
      san.className = 'move-notation';
      san.textContent = move.san;
      const badge = document.createElement('span');
      badge.className = 'move-classification';
      badge.innerHTML = `<i>${visual.symbol}</i><span>${visual.label}</span>`;
      const automatic = document.createElement('span');
      automatic.className = `automatic-rating ${move.review?.kind || 'pending'}`;
      automatic.textContent = move.review ? `${move.review.symbol} ${move.review.label}` : (reviewState?.running ? 'Analizando…' : 'Pendiente');
      automatic.title = move.review
        ? `${move.review.label}. Pérdida estimada: ${move.review.loss.toFixed(2)} peones. Mejor alternativa: ${move.review.bestMove || 'no disponible'}.`
        : 'Esta jugada todavía no se ha analizado.';
      button.append(san, badge, automatic);
      button.addEventListener('click', () => setReview(index + 1));
      row.append(button);
    });
    fragment.append(row);
  }
  list.replaceChildren(fragment);
  const active = list.querySelector('.move-san.active');
  if (active) active.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  else list.scrollTop = list.scrollHeight;
}

function setReview(index) {
  reviewIndex = Math.max(0, Math.min(moves.length, index));
  clearSelection();
  renderAll();
}

function renderStatus() {
  const live = reviewIndex === moves.length;
  const connected = Boolean(socket?.connected);
  $('#reviewStatus').textContent = live ? (online ? `SALA ${roomId || '—'}` : 'EN DIRECTO') : `JUGADA ${reviewIndex}/${moves.length}`;
  const playerActive = playerCanMove();
  let turnText = 'EN PAUSA';
  if (result) turnText = 'FIN DE PARTIDA';
  else if (!live) turnText = 'REVISIÓN';
  else if (online && playerColor === 'spectator') turnText = 'OBSERVANDO';
  else if (playerActive) turnText = 'TU TURNO';
  else if (botThinking) turnText = 'ESPERA';
  else if (online) turnText = 'TURNO RIVAL';
  $('#playerTurn').textContent = turnText;
  $('#playerTurn').classList.toggle('your-turn', playerActive);
  $('#gameTitle').textContent = online ? `SALA ${roomId || 'PRIVADA'}` : (botThinking ? `${BOT_LEVELS[botLevel].name.toUpperCase()} ESTÁ PENSANDO` : 'PARTIDA DE PRÁCTICA');
  let status = 'Análisis local activo';
  if (!engineReady) status = engine ? 'Cargando motor local…' : 'Motor no disponible — juego local activo';
  else if (!analysisOn) status = 'Análisis detenido';
  else if (result) status = 'Partida terminada';
  else if (engineBusy) status = 'Calculando variantes…';
  $('#engineStatus').textContent = status;
  const thinking = engineReady && analysisOn && engineBusy && !result;
  const tag = $('.live-tag');
  tag.lastChild.textContent = thinking ? ' PENSANDO' : (analysisOn && engineReady && !result ? ' LISTO' : ' EN PAUSA');
  $('#connectionLabel').textContent = online ? (connected ? 'EN SALA' : 'SIN CONEXIÓN') : (connected ? 'LISTO' : 'LOCAL');
  $('#undoButton').disabled = online;
  $('#undoButton').style.opacity = online ? '.4' : '';
  $$('.game-tab').forEach((tab) => tab.classList.remove('selected'));
  (online ? $('#roomFocus') : $('#quickFocus')).classList.add('selected');
}

function renderPlayers() {
  const level = BOT_LEVELS[botLevel];
  if (!online) {
    $('#opponentName').textContent = level.name;
    $('#opponentMeta').textContent = engineReady ? `Bot · ${level.elo || 'fuerza máxima'}` : 'Bot local · preparando motor';
    $('#playerName').textContent = myName();
    $('#playerMeta').textContent = placing ? 'Calibrando…' : (myElo ? `ELO ${myElo}` : 'Sin calibrar');
    $('.bot-copy h2').textContent = level.name;
    $('#botMood').textContent = level.mood;
    return;
  }
  const spectator = playerColor === 'spectator';
  const isBlack = playerColor === 'b';
  const label = (p) => p ? `${p.name} · ${p.rating}${p.delta === null ? '' : ` (${p.delta >= 0 ? '+' : ''}${p.delta})`}` : 'Esperando rival';
  const mine = isBlack ? profiles.black : profiles.white;
  const theirs = isBlack ? profiles.white : profiles.black;
  $('#playerName').textContent = label(mine);
  $('#playerMeta').textContent = spectator ? 'Observando · blancas' : (isBlack ? 'Negras' : 'Blancas');
  $('#opponentName').textContent = label(theirs);
  $('#opponentMeta').textContent = (isBlack ? roomPresence.white : roomPresence.black) ? 'Conectado' : 'Desconectado';
}

/* ---------- Relojes ---------- */

function formatTime(total) {
  const seconds = Math.max(0, Math.ceil(total));
  return `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
}

function currentClock() {
  const values = { w: clock.w, b: clock.b };
  if (clock.running && !result) values[clock.running] = Math.max(0, values[clock.running] - (Date.now() - clock.stamp) / 1000);
  return values;
}

function freezeClock() {
  if (clock.running) {
    clock[clock.running] = Math.max(0, clock[clock.running] - (Date.now() - clock.stamp) / 1000);
  }
  clock.stamp = Date.now();
}

function renderClocks() {
  const own = ownColor();
  const other = own === 'w' ? 'b' : 'w';
  const values = currentClock();
  const mine = $('#whiteClock');
  const theirs = $('#blackClock');
  mine.textContent = formatTime(values[own]);
  theirs.textContent = formatTime(values[other]);
  [[mine, own], [theirs, other]].forEach(([element, color]) => {
    element.classList.toggle('active', clock.running === color && !result);
    element.classList.toggle('low', values[color] <= 30 && (clock.running === color || values[color] === 0));
  });
}

function tickClock() {
  renderClocks();
  if (online || result || !clock.running) return;
  const values = currentClock();
  if (values[clock.running] <= 0) {
    const loser = clock.running;
    clock[loser] = 0;
    finishGame({ winner: loser === 'w' ? 'b' : 'w', reason: 'tiempo agotado' });
  }
}

function renderAll() {
  renderBoard();
  renderMoves();
  renderPlayers();
  renderClocks();
  renderStatus();
  renderAnalysisIdle();
  scheduleAnalysis();
}

/* ---------- Motor (Stockfish) ---------- */

function setupEngine() {
  try {
    engine = new Worker('/vendor/stockfish-19-lite-single.js');
    engine.onmessage = ({ data }) => handleEngineLine(String(data));
    engine.onerror = () => engineFailed();
    engine.postMessage('uci');
    window.setTimeout(() => { if (engine && !engineReady) engineFailed(); }, 10000);
  } catch {
    engineFailed();
  }
}

function engineFailed() {
  engineReady = false;
  engineBusy = false;
  activeEngineJob = null;
  queuedEngineJob = null;
  try { engine?.terminate(); } catch { /* ya estaba detenido */ }
  engine = null;
  $('#engineStatus').textContent = 'Motor no disponible — juego local activo';
  $('#pvLine').textContent = 'Instala las dependencias y abre la web con npm start para activar Stockfish.';
  // Si el bot estaba pensando cuando el motor cayó, que juegue igualmente.
  if (botThinking && !online) fallbackBotMove(game.fen(), epoch);
  renderPlayers();
  renderStatus();
}

function stopEngine() {
  queuedEngineJob = null;
  if (engine && engineBusy && activeEngineJob && !activeEngineJob.stopping) {
    activeEngineJob.stopping = true;
    engine.postMessage('stop');
  }
}

function handleEngineLine(line) {
  if (line === 'uciok') {
    engine?.postMessage('setoption name MultiPV value 1');
    engine?.postMessage('isready');
    return;
  }
  if (line === 'readyok') {
    if (!engineReady) {
      engineReady = true;
      renderPlayers();
      renderStatus();
      scheduleAnalysis();
    }
    return;
  }
  if (line.startsWith('info ') && activeEngineJob?.type === 'analysis' && !activeEngineJob.stopping) {
    parseEngineInfo(line, activeEngineJob.fen);
    return;
  }
  if (line.startsWith('info ') && activeEngineJob?.type === 'review' && !activeEngineJob.stopping) {
    captureReviewInfo(line, activeEngineJob);
    return;
  }
  if (line.startsWith('bestmove')) {
    const job = activeEngineJob;
    engineBusy = false;
    activeEngineJob = null;
    if (job?.type === 'review') completeReviewStage(job, line.split(/\s+/)[1]);
    if (job?.type === 'bot' && job.epoch === epoch) {
      const best = line.split(/\s+/)[1];
      const wait = Math.max(0, 450 - (Date.now() - job.requestedAt));
      window.setTimeout(() => applyBotMove(job, best), wait);
    }
    runQueuedEngineJob();
    renderStatus();
  }
}

function startEngineJob(job) {
  activeEngineJob = job;
  engineBusy = true;
  engine.postMessage(`position fen ${job.fen}`);
  if (job.type === 'review') {
    engine.postMessage('setoption name UCI_LimitStrength value false');
    engine.postMessage(`go depth ${job.depth || 13}`);
  } else if (job.type === 'bot') {
    const level = BOT_LEVELS[job.level];
    if (level.elo) {
      engine.postMessage('setoption name UCI_LimitStrength value true');
      engine.postMessage(`setoption name UCI_Elo value ${Math.max(1320, level.elo)}`);
    } else {
      engine.postMessage('setoption name UCI_LimitStrength value false');
    }
    engine.postMessage(`go depth ${level.depth} movetime ${level.movetime}`);
  } else {
    // El análisis siempre usa el motor a plena fuerza, aunque el bot esté limitado.
    engine.postMessage('setoption name UCI_LimitStrength value false');
    engine.postMessage(`go depth ${job.depth}`);
  }
  renderStatus();
}

function queueEngine(job) {
  if (!engineReady || !engine) return;
  if (engineBusy) {
    queuedEngineJob = job;
    const active = activeEngineJob;
    // El análisis o un trabajo obsoleto ceden el paso inmediatamente.
    if (active && !active.stopping && (active.type === 'analysis' || active.epoch !== epoch)) {
      active.stopping = true;
      engine.postMessage('stop');
    }
    return;
  }
  startEngineJob(job);
}

function runQueuedEngineJob() {
  if (!queuedEngineJob || engineBusy) return;
  const next = queuedEngineJob;
  queuedEngineJob = null;
  if (next.type === 'bot' && next.epoch !== epoch) return;
  queueEngine(next);
}

function scheduleAnalysis() {
  if (placing && !result) { $('#pvLine').textContent = 'Sin ayudas durante la calibración.'; return; }
  window.clearTimeout(analysisTimer);
  if (!analysisOn || !engineReady || botThinking || result || reviewState?.running) return;
  const fen = boardFen();
  analysisTimer = window.setTimeout(() => {
    if (boardFen() === fen && !botThinking && !result) queueEngine({ type: 'analysis', fen, depth: analysisDepth, epoch });
  }, 150);
}

function evalToPercent(cp) {
  return Math.max(3, Math.min(97, 100 / (1 + Math.exp(-cp / 250))));
}

function paintEvaluation({ cp, mate, depth, pv, fen }) {
  const isMate = mate !== null;
  const shown = isMate
    ? (mate === 0 ? 'Mate' : `${mate > 0 ? '#' : '#-'}${Math.abs(mate)}`)
    : `${cp >= 0 ? '+' : ''}${(cp / 100).toFixed(2)}`;
  lastEvaluation = isMate ? Math.sign(mate || 1) * 1000 : cp;
  const percent = evalToPercent(lastEvaluation);
  const description = lastEvaluation > 85 ? 'ventaja blanca' : lastEvaluation < -85 ? 'ventaja negra' : 'posición equilibrada';
  $('#analysisDepth').textContent = depth ? `PROF. ${depth}` : 'PROF. —';
  $('#evalValue').textContent = shown;
  $('#bigEval').textContent = shown;
  if (pv) $('#pvLine').textContent = pvToSan(fen, pv);
  $('#evalFill').style.height = `${percent}%`;
  $('#whitePercent').style.width = `${percent}%`;
  $('#evalCaption').textContent = description.toUpperCase();
  $('#evalDetail').textContent = description;
  $('#scoreText').textContent = isMate ? 'Secuencia forzada detectada' : description[0].toUpperCase() + description.slice(1);
}

function parseEngineInfo(line, fen) {
  if (fen !== boardFen()) return; // el usuario ya cambió de posición
  if (/\b(lowerbound|upperbound)\b/.test(line)) return; // puntuaciones parciales inestables
  const depth = line.match(/\bdepth (\d+)/)?.[1];
  const score = line.match(/\bscore (cp|mate) (-?\d+)/);
  const pv = line.match(/\bpv (.+)$/)?.[1];
  if (!score || !pv) return;
  let value = Number(score[2]);
  if (fen.split(' ')[1] === 'b') value *= -1; // el motor puntúa desde el bando que mueve
  paintEvaluation(score[1] === 'mate' ? { cp: 0, mate: value, depth, pv, fen } : { cp: value, mate: null, depth, pv, fen });
}


/* ---------- Revisión automática de partida ---------- */
function captureReviewInfo(line, job) {
  const score = line.match(/\bscore (cp|mate) (-?\d+)/);
  const depth = line.match(/\bdepth (\d+)/)?.[1];
  if (!score || !reviewState || job.reviewId !== reviewState.id) return;
  let value = Number(score[2]);
  if (score[1] === 'mate') value = value > 0 ? 10000 : -10000; // "mate 0" = el que mueve está mateado
  if (job.fen.split(' ')[1] === 'b') value *= -1; // siempre perspectiva de blancas
  job.latestScore = value;
  job.latestDepth = Number(depth || 0);
}

function reviewUci(move) { return `${move.from}${move.to}${move.promotion || ''}`; }

function materialBalance(fen, color) {
  const board = fen.split(' ')[0];
  let balance = 0;
  for (const char of board) {
    if (!/[pnbrqk]/i.test(char)) continue;
    const value = PIECE_VALUE[char.toLowerCase()] || 0;
    balance += (char === char.toUpperCase() ? 1 : -1) * value;
  }
  return balance * (color === 'w' ? 1 : -1);
}

// Líneas de apertura comunes incorporadas como reconocimiento básico local.
const OPENING_LINES = [
  ['e4','e5','Nf3','Nc6','Bc4','Bc5'],
  ['e4','e5','Nf3','Nc6','Bb5','a6'],
  ['e4','c5','Nf3','d6','d4','cxd4','Nxd4','Nf6'],
  ['d4','d5','c4','e6','Nc3','Nf6'],
  ['d4','Nf6','c4','g6','Nc3','Bg7'],
  ['e4','e6','d4','d5','Nc3','Bb4'],
  ['e4','c6','d4','d5','Nc3','dxe4']
];
function isRecognizedBookMove(index) {
  const prefix = moves.slice(0, index + 1).map((entry) => entry.san.replace(/[+#?!]+$/g, ''));
  return OPENING_LINES.some((line) => prefix.length <= line.length && prefix.every((san, i) => san === line[i]));
}

function startGameReview() {
  if (!moves.length) return toast('Necesitas realizar algunas jugadas antes de analizarlas.');
  if (!engineReady) return toast('Stockfish todavía se está cargando. Inténtalo en unos segundos.');
  if (online && !result) return toast('El análisis completo estará disponible cuando termine la partida.');
  if (reviewState?.running) return toast('El análisis ya está en curso.');
  reviewState = { id: ++reviewJobSerial, running: true, index: 0, stage: 'before', current: null, startedAt: Date.now() };
  moves.forEach((move) => { move.review = null; });
  queuedEngineJob = null;
  if (activeEngineJob && !activeEngineJob.stopping) { activeEngineJob.stopping = true; engine.postMessage('stop'); }
  $('#reviewRun').disabled = true;
  $('#reviewRun').textContent = 'Analizando…';
  renderMoves();
  updateReviewReport();
  launchReviewStage();
}

function launchReviewStage() {
  if (!reviewState?.running || !engineReady) return;
  if (reviewState.index >= moves.length) return finishGameReview();
  const move = moves[reviewState.index];
  const beforeFen = reviewState.index === 0 ? initialFen : moves[reviewState.index - 1].fen;
  const fen = reviewState.stage === 'before' ? beforeFen : move.fen;
  const job = { type: 'review', fen, depth: 13, epoch, reviewId: reviewState.id, reviewIndex: reviewState.index, stage: reviewState.stage, latestScore: null, latestDepth: 0 };
  reviewState.current = job;
  queueEngine(job);
  const progress = Math.round((reviewState.index * 2 + (reviewState.stage === 'after' ? 1 : 0)) / (moves.length * 2) * 100);
  $('#reviewProgress').style.width = `${progress}%`;
  $('#reviewProgressText').textContent = `Analizando ${reviewState.index + 1} de ${moves.length} · ${progress}%`;
}

function completeReviewStage(job, bestMove) {
  if (!reviewState?.running || job.reviewId !== reviewState.id || job.reviewIndex !== reviewState.index) return;
  const score = job.latestScore ?? 0;
  if (job.stage === 'before') {
    reviewState.beforeScore = score;
    reviewState.bestMove = bestMove;
    reviewState.stage = 'after';
    launchReviewStage();
    return;
  }
  const move = moves[reviewState.index];
  const moverSign = move.color === 'w' ? 1 : -1;
  const beforeForMover = reviewState.beforeScore * moverSign;
  const afterForMover = score * moverSign; // ambas notas ya están en perspectiva de blancas
  const win = (cp) => 100 / (1 + Math.exp(-0.00368208 * cp));
  const drop = Math.max(0, win(beforeForMover) - win(afterForMover));
  const rivalErred = ['mistake', 'blunder', 'miss'].includes(moves[reviewState.index - 1]?.review?.kind);
  const loss = Math.max(0, (beforeForMover - afterForMover) / 100);
  const playedBest = reviewUci(move) === reviewState.bestMove;
  let kind, label, symbol;
  const beforeFen = reviewState.index === 0 ? initialFen : moves[reviewState.index - 1].fen;
  const materialSacrifice = materialBalance(beforeFen, move.color) - materialBalance(move.fen, move.color);
  if (isRecognizedBookMove(reviewState.index)) [kind, label, symbol] = ['book', 'Book Move', '▣'];
  else if (playedBest && materialSacrifice >= 2.5 && drop <= 2) [kind, label, symbol] = ['brilliant', 'Brilliant', '‼'];
  else if (playedBest && rivalErred) [kind, label, symbol] = ['great', 'Great', '!'];
  else if (playedBest) [kind, label, symbol] = ['best', 'Best Move', '★'];
  else if (drop <= 2) [kind, label, symbol] = ['excellent', 'Excellent', '✓'];
  else if (drop <= 5) [kind, label, symbol] = ['good', 'Good', '·'];
  else if (rivalErred && drop > 10) [kind, label, symbol] = ['miss', 'Miss', '×'];
  else if (drop <= 10) [kind, label, symbol] = ['inaccuracy', 'Inaccuracy', '?!'];
  else if (drop <= 20) [kind, label, symbol] = ['mistake', 'Mistake', '?'];
  else [kind, label, symbol] = ['blunder', 'Blunder', '??'];
  move.review = { drop, kind, label, symbol, loss, bestMove: reviewState.bestMove, before: reviewState.beforeScore, after: score, depth: job.latestDepth };
  reviewState.index += 1;
  reviewState.stage = 'before';
  reviewState.current = null;
  renderMoves();
  updateReviewReport();
  launchReviewStage();
}

function estimateAccuracy(color) {
  const reviewed = moves.filter((move) => move.color === color && move.review);
  if (!reviewed.length) return null;
  // Modelo transparente propio: penaliza de forma exponencial la pérdida de evaluación.
  const scores = reviewed.map((move) => Math.max(0, Math.min(100, 103.17 * Math.exp(-0.04354 * move.review.drop) - 3.17)));
  return scores.reduce((sum, value) => sum + value, 0) / scores.length;
}

function estimateGameRating(accuracy, count) {
  if (accuracy === null) return null;
  // Estimación orientativa de NovaChess, no rating FIDE ni fórmula oficial de Chess.com.
  const experienceAdjustment = Math.min(90, count * 2.2);
  return Math.round(Math.max(500, Math.min(2800, 650 + accuracy * 15.2 + experienceAdjustment)) / 10) * 10;
}

function updateReviewReport() {
  const white = estimateAccuracy('w');
  const black = estimateAccuracy('b');
  const reviewed = moves.filter((move) => move.review);
  const accuracyValue = (move) => Math.max(0, Math.min(100, 103.17 * Math.exp(-0.04354 * move.review.drop) - 3.17));
  const avg = reviewed.length ? reviewed.reduce((sum, move) => sum + accuracyValue(move), 0) / reviewed.length : null;
  const categories = ['brilliant','great','best','excellent','good','book','inaccuracy','mistake','miss','blunder'];
  categories.forEach((kind) => {
    ['w','b'].forEach((color) => {
      const count = moves.filter((move) => move.color === color && move.review?.kind === kind).length;
      const node = document.getElementById(`review${kind[0].toUpperCase()}${kind.slice(1)}${color === 'w' ? 'White' : 'Black'}`);
      if (node) node.textContent = count;
    });
  });
  const set = (id, value) => { const node = document.getElementById(id); if (node) node.textContent = value; };
  set('reviewWhiteAccuracy', white === null ? 'Precisión —' : `Precisión ${white.toFixed(1)}%`);
  set('reviewBlackAccuracy', black === null ? 'Precisión —' : `Precisión ${black.toFixed(1)}%`);
  set('reviewOverallAccuracy', avg === null ? '—' : `${avg.toFixed(1)}%`);
  set('reviewWhiteElo', white === null ? '—' : String(estimateGameRating(white, moves.filter(m => m.color === 'w').length)));
  set('reviewBlackElo', black === null ? '—' : String(estimateGameRating(black, moves.filter(m => m.color === 'b').length)));
  const setBar = (id, value) => {
    const node = document.getElementById(id);
    if (node) node.style.width = value === null ? '0%' : `${Math.max(0, Math.min(100, value))}%`;
  };
  setBar('reviewWhiteAccuracyBar', white);
  setBar('reviewBlackAccuracyBar', black);
  const phaseValue = (phaseMoves) => {
    const list = phaseMoves.filter((move) => move.review);
    return list.length ? list.reduce((sum, move) => sum + accuracyValue(move), 0) / list.length : null;
  };
  const openingValue = phaseValue(moves.slice(0, 20));
  const middleValue = phaseValue(moves.slice(20, 60));
  const endgameValue = phaseValue(moves.slice(60));
  const phaseText = (value) => value === null ? '—' : `${value.toFixed(0)}%`;
  set('reviewOpeningPhase', phaseText(openingValue));
  set('reviewMiddlePhase', phaseText(middleValue));
  set('reviewEndgamePhase', phaseText(endgameValue));
  setBar('reviewOpeningBar', openingValue);
  setBar('reviewMiddleBar', middleValue);
  setBar('reviewEndgameBar', endgameValue);
  set('reviewBestCount', reviewed.filter(m => m.review.kind === 'best').length);
  set('reviewInaccuracyCount', reviewed.filter(m => m.review.kind === 'inaccuracy').length);
  set('reviewMistakeCount', reviewed.filter(m => m.review.kind === 'mistake').length);
  set('reviewBlunderCount', reviewed.filter(m => m.review.kind === 'blunder').length);
  const summary = $('#reviewSummary');
  if (summary) {
    if (reviewState?.running) {
      summary.textContent = `Stockfish está revisando ${reviewState.index + 1} de ${moves.length} jugadas y comparando cada decisión con su mejor continuación.`;
    } else if (reviewed.length) {
      const mistakes = reviewed.filter((move) => ['inaccuracy','mistake','blunder'].includes(move.review.kind)).length;
      const best = reviewed.filter((move) => ['best','brilliant'].includes(move.review.kind)).length;
      summary.textContent = `Análisis completado: ${reviewed.length} jugadas revisadas, ${best} decisiones destacadas y ${mistakes} errores que merece la pena estudiar. Selecciona una jugada para volver a esa posición.`;
    } else {
      summary.textContent = 'Analiza la partida para recibir una explicación clara de tus decisiones y descubrir dónde puedes mejorar.';
    }
  }
}

function finishGameReview() {
  reviewState.running = false;
  $('#reviewRun').disabled = false;
  $('#reviewRun').textContent = 'Volver a analizar';
  $('#reviewProgress').style.width = '100%';
  $('#reviewProgressText').textContent = `Análisis completo · ${moves.length} jugadas`;
  updateReviewReport();
  renderMoves();
  toast('Análisis de NovaChess completado.');
<<<<<<< HEAD
  saveGame();
=======
<<<<<<< HEAD
  saveGame();
=======
<<<<<<< HEAD
  saveGame();
=======
>>>>>>> fdcc3ed6c45fe9f307b2f6fd83b9ab7dc6b6a795
  finishPlacement();
>>>>>>> bb4b9c93135b7efa7d25cfb7cbc1e900f88b7124
>>>>>>> e4a21432bc85fb8d783bf001ab21cc41b75193d9
}

function renderAnalysisIdle() {
  if (result) {
    const percent = result.winner === 'w' ? 97 : result.winner === 'b' ? 3 : 50;
    $('#evalFill').style.height = `${percent}%`;
    $('#whitePercent').style.width = `${percent}%`;
    const label = result.winner === 'w' ? '1-0' : result.winner === 'b' ? '0-1' : '½-½';
    $('#evalValue').textContent = label;
    $('#bigEval').textContent = label;
    $('#pvLine').textContent = `Partida terminada: ${result.reason}.`;
    $('#analysisDepth').textContent = 'FINAL';
    $('#scoreText').textContent = 'Partida terminada';
    $('#evalCaption').textContent = 'FINAL';
    $('#evalDetail').textContent = result.reason;
    return;
  }
  if (!analysisOn) $('#pvLine').textContent = 'El análisis está desactivado.';
  else if (engineReady && !activeEngineJob) $('#pvLine').textContent = 'Calculando la mejor idea…';
}

/** Convierte la variante UCI del motor en SAN con números de jugada: "1. e4 e5 2. Nf3". */
function pvToSan(fen, pv) {
  const preview = new Chess(fen);
  const readable = [];
  pv.split(' ').slice(0, 8).forEach((uci, index) => {
    try {
      const number = preview.moveNumber();
      const white = preview.turn() === 'w';
      const move = preview.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] });
      if (!move) return;
      if (white) readable.push(`${number}.`);
      else if (index === 0) readable.push(`${number}...`);
      readable.push(move.san);
    } catch { /* línea incompleta */ }
  });
  return readable.length ? readable.join(' ') : pv;
}

/* ---------- Acciones ---------- */

function resetLocalGame() {
  epoch += 1;
  stopEngine();
  game = new Chess();
  moves = [];
  reviewState = null;
  placing = false;
  assisted = false;
<<<<<<< HEAD
  viewing = null;
  gameId = Date.now();
=======
<<<<<<< HEAD
  viewing = null;
  gameId = Date.now();
=======
<<<<<<< HEAD
  viewing = null;
  gameId = Date.now();
=======
>>>>>>> fdcc3ed6c45fe9f307b2f6fd83b9ab7dc6b6a795
>>>>>>> bb4b9c93135b7efa7d25cfb7cbc1e900f88b7124
>>>>>>> e4a21432bc85fb8d783bf001ab21cc41b75193d9
  $('#reviewRun').disabled = false;
  $('#reviewRun').textContent = 'Analizar partida';
  $('#reviewProgress').style.width = '0%';
  reviewIndex = 0;
  result = null;
  bannerDismissed = false;
  botThinking = false;
  clearSelection();
  clock = { w: START_SECONDS, b: START_SECONDS, running: null, stamp: Date.now() };
}

function newGame() {
  if (!online) saveGame();
  if (online) {
    socket?.emit('room:reset', (reply) => { if (!reply?.ok) toast('Solo un jugador puede reiniciar esta sala.'); });
    return;
  }
  resetLocalGame();
  renderAll();
  toast('Nueva partida preparada. Tú llevas blancas.');
}

function undoMove() {
  if (online) return toast('En salas en directo no se puede deshacer. Habla con tu rival.');
  if (!moves.length) return;
<<<<<<< HEAD
  if (viewing) return toast('Esta partida guardada es solo para analizar.');
=======
<<<<<<< HEAD
  if (viewing) return toast('Esta partida guardada es solo para analizar.');
=======
<<<<<<< HEAD
  if (viewing) return toast('Esta partida guardada es solo para analizar.');
=======
>>>>>>> fdcc3ed6c45fe9f307b2f6fd83b9ab7dc6b6a795
>>>>>>> bb4b9c93135b7efa7d25cfb7cbc1e900f88b7124
>>>>>>> e4a21432bc85fb8d783bf001ab21cc41b75193d9
  if (placing) return toast('En la calibración no se puede deshacer.');
  assisted = true;
  // Cancela al bot si estaba pensando y devuelve el turno a las blancas.
  epoch += 1;
  botThinking = false;
  stopEngine();
  result = null;
  bannerDismissed = false;
  do {
    if (!game.undo()) break;
    moves.pop();
  } while (game.turn() !== 'w' && moves.length);
  reviewIndex = moves.length;
  clearSelection();
  freezeClock();
  // Si se deshizo tras agotarse el tiempo, damos un margen para no perder al instante.
  ['w', 'b'].forEach((color) => { if (clock[color] <= 0) clock[color] = 60; });
  clock.running = moves.length ? game.turn() : null;
  clock.stamp = Date.now();
  renderAll();
  toast('Última decisión retirada.');
}

function resign() {
  if (result) return toast('La partida ya ha terminado.');
  if (!moves.length) return toast('Aún no hay una partida en curso.');
  if (Date.now() > resignArmedUntil) {
    resignArmedUntil = Date.now() + 3500;
    return toast('Pulsa «Abandonar» otra vez para confirmar.');
  }
  resignArmedUntil = 0;
  if (online) {
    if (playerColor === 'spectator') return toast('Los espectadores no pueden abandonar.');
    socket?.emit('room:resign', (reply) => { if (!reply?.ok) toast('No se pudo abandonar la partida.'); });
    return;
  }
  finishGame({ winner: 'b', reason: 'abandono' });
}

function flipBoard() { flipped = !flipped; renderBoard(); }

function moveSound(capture) {
  if (!soundOn) return;
  const Context = window.AudioContext || window.webkitAudioContext;
  if (!Context) return;
  try {
    audioContext ||= new Context();
    if (audioContext.state === 'suspended') audioContext.resume();
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    const now = audioContext.currentTime;
    oscillator.type = capture ? 'triangle' : 'sine';
    oscillator.frequency.value = capture ? 300 : 420;
    gain.gain.setValueAtTime(capture ? 0.05 : 0.03, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);
    oscillator.connect(gain).connect(audioContext.destination);
    oscillator.start(now);
    oscillator.stop(now + 0.09);
  } catch { /* el audio es opcional */ }
}

function toast(message) {
  const target = $('#toast');
  target.textContent = message;
  target.classList.remove('hidden');
  window.clearTimeout(target.timer);
  target.timer = window.setTimeout(() => target.classList.add('hidden'), 3100);
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const area = document.createElement('textarea');
    area.value = text;
    area.style.cssText = 'position:fixed;opacity:0';
    document.body.append(area);
    area.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch { ok = false; }
    area.remove();
    return ok;
  }
}

/* ---------- Salas online ---------- */

function generateCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  return Array.from({ length: 7 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
}

function joinRoom() {
  const code = $('#roomCode').value.trim().toUpperCase() || generateCode();
  if (!socket?.connected) return toast('Conecta el servidor con “npm start” antes de crear una sala.');
  socket.emit('room:join', { roomId: code, name: myName() }, async (reply) => {
    if (!reply?.ok) return toast(reply?.message || 'No se pudo abrir la sala.');
    enterRoom(reply);
    $('#onlineModal').classList.add('hidden');
    history.replaceState({}, '', `?room=${reply.roomId}`);
    const copied = reply.color !== 'spectator' && await copyText(location.href);
    toast(reply.color === 'spectator' ? `Sala ${reply.roomId}: estás observando.` : `Sala ${reply.roomId} lista.${copied ? ' Enlace copiado.' : ' Comparte el enlace.'}`);
  });
}

function enterRoom(reply) {
  if (!online) { epoch += 1; botThinking = false; stopEngine(); }
  online = true;
  roomId = reply.roomId;
  playerColor = reply.color === 'black' ? 'b' : reply.color === 'white' ? 'w' : 'spectator';
  flipped = playerColor === 'b';
  clearSelection();
  syncRoomState(reply.state, true);
}

function leaveRoom() {
  if (!online) return;
  socket?.emit('room:leave');
  online = false;
  roomId = null;
  playerColor = 'w';
  flipped = false;
  roomPresence = { white: false, black: false, spectators: 0 };
  history.replaceState({}, '', location.pathname);
  resetLocalGame();
  renderAll();
  toast('Has salido de la sala. Vuelves a jugar contra Orion.');
}

function syncRoomState(state, silent = false) {
  if (!state) return;
  const previousLength = moves.length;
  const previousResult = result;
  const previousPresence = roomPresence;
  game.load(state.fen);
  const reviews = new Map(moves.map((m, i) => [`${i} ${m.fen}`, m.review]));
  moves = (state.history || []).map((m, i) => ({ ...m, review: reviews.get(`${i} ${m.fen}`) }));
  profiles = state.profiles || {};
  if (!state.result && previousResult) reviewState = null;
  if (reviewIndex === previousLength || silent) reviewIndex = moves.length; // no arrastra al usuario si está revisando
  reviewIndex = Math.min(reviewIndex, moves.length);
  roomPresence = state.presence || roomPresence;
  result = state.result || null;
  if (!moves.length) gameId = Date.now();
  if (result) saveGame();
  if (!result) bannerDismissed = false;
  if (state.clock) {
    clock = { w: state.clock.w / 1000, b: state.clock.b / 1000, running: state.clock.running, stamp: Date.now() };
  }
  clearSelection();
  if (!silent && moves.length > previousLength) {
    const last = moves.at(-1);
    if (last && last.color !== ownColor()) moveSound(/x/.test(last.san));
  }
  if (!silent && !previousPresence.black && roomPresence.black && playerColor === 'w') toast('Tu rival se ha conectado.');
  if (!silent && !previousPresence.white && roomPresence.white && playerColor === 'b') toast('Tu rival se ha conectado.');
  if (result && !previousResult) {
    bannerDismissed = false;
    const { title, detail } = resultMessage(result);
    toast(`${title} ${detail}`);
    window.setTimeout(startGameReview, 600);
  }
  renderAll();
}

/* ---------- PGN ---------- */

function exportPgn() {
  if (!moves.length) return toast('Todavía no hay jugadas que exportar.');
  const replay = new Chess();
  moves.forEach((move) => {
    try { replay.move({ from: move.from, to: move.to, promotion: move.promotion || undefined }); } catch { /* no-op */ }
  });
  const now = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  const level = BOT_LEVELS[botLevel];
  replay.setHeader('Event', online ? `Sala ${roomId}` : 'Partida de práctica');
  replay.setHeader('Site', 'NovaChess');
  replay.setHeader('Date', `${now.getFullYear()}.${pad(now.getMonth() + 1)}.${pad(now.getDate())}`);
  replay.setHeader('White', online ? 'Blancas' : 'Alex Reyes');
  replay.setHeader('Black', online ? 'Negras' : `Bot ${level.label}`);
  replay.setHeader('Result', result ? (result.winner === 'w' ? '1-0' : result.winner === 'b' ? '0-1' : '1/2-1/2') : '*');
  const blob = new Blob([replay.pgn({ maxWidth: 80 })], { type: 'application/x-chess-pgn' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `novachess-${now.getTime()}.pgn`;
  document.body.append(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/* ---------- Interacción con el tablero: clic y arrastre ---------- */

function bindBoard() {
  const board = $('#board');

  board.addEventListener('pointerdown', (event) => {
    if (event.button !== 0 || pendingPromotion) return;
    const square = squareFromPoint(event.clientX, event.clientY);
    if (!square) return;
    drag = { square, id: event.pointerId, x: event.clientX, y: event.clientY, active: false, ghost: null, wasSelected: selectedSquare === square, canDrag: false };
    if (playerCanMove() && isOwnPiece(square)) {
      drag.canDrag = true;
      if (!drag.wasSelected) {
        selectedSquare = square;
        legalMoves = game.moves({ square, verbose: true });
        renderBoard();
      }
      try { board.setPointerCapture(event.pointerId); } catch { /* sin captura */ }
    }
  });

  board.addEventListener('pointermove', (event) => {
    if (!drag || event.pointerId !== drag.id || !drag.canDrag) return;
    if (!drag.active) {
      if (Math.hypot(event.clientX - drag.x, event.clientY - drag.y) < 6) return;
      const source = board.querySelector(`[data-square="${drag.square}"] .piece`);
      if (!source) return;
      drag.active = true;
      const ghost = source.cloneNode();
      ghost.className = 'drag-ghost';
      const size = source.getBoundingClientRect().width;
      ghost.style.width = `${size}px`;
      ghost.style.height = `${size}px`;
      document.body.append(ghost);
      drag.ghost = ghost;
      source.parentElement.classList.add('dragging-origin');
    }
    drag.ghost.style.left = `${event.clientX}px`;
    drag.ghost.style.top = `${event.clientY}px`;
  });

  const finish = (event, cancelled) => {
    if (!drag || event.pointerId !== drag.id) return;
    const current = drag;
    drag = null;
    current.ghost?.remove();
    try { board.releasePointerCapture(event.pointerId); } catch { /* ya liberado */ }
    if (cancelled) { if (current.active) renderBoard(); return; }
    const target = squareFromPoint(event.clientX, event.clientY);
    suppressClick = true;
    window.setTimeout(() => { suppressClick = false; }, 0);
    if (current.active) {
      if (target && target !== current.square) handleSquare(target);
      else renderBoard();
      return;
    }
    // Clic simple
    if (!target || target !== current.square) return;
    if (current.canDrag) {
      if (current.wasSelected) { clearSelection(); renderBoard(); } // segundo clic sobre la pieza: deselecciona
      return; // la selección ya se hizo al pulsar
    }
    handleSquare(target);
  };
  board.addEventListener('pointerup', (event) => finish(event, false));
  board.addEventListener('pointercancel', (event) => finish(event, true));

  // Teclado (Enter / Espacio sobre una casilla enfocada)
  board.addEventListener('click', (event) => {
    if (suppressClick || event.detail !== 0) return;
    const square = event.target.closest('.square')?.dataset.square;
    if (square) handleSquare(square);
  });
  board.addEventListener('contextmenu', (event) => event.preventDefault());
}

/* ---------- Interfaz ---------- */

function selectBotLevel(level) {
  const next = BOT_LEVELS[level] ? Number(level) : 3;
  if (next !== botLevel && !online && moves.length && !result) return toast('Termina la partida o empieza otra para cambiar de rival.');
  if (placing && next !== PLACEMENT_BOT) placing = false;
  botLevel = next;
  $$('#botLevels button').forEach((item) => item.classList.toggle('selected', Number(item.dataset.botDepth) === botLevel));
  $('#botMood').textContent = BOT_LEVELS[botLevel].mood;
  renderPlayers();
}

function selectAnalysisDepth(depth) {
  analysisDepth = Number(depth);
  $$('.depth-buttons button').forEach((item) => item.classList.toggle('selected', Number(item.dataset.depth) === analysisDepth));
  if (activeEngineJob?.type === 'analysis') stopEngine();
  scheduleAnalysis();
}

function bindUI() {
  bindBoard();
  $('#flipBoard').addEventListener('click', flipBoard);
  $('#miniFlip').addEventListener('click', flipBoard);
  $('#newGameButton').addEventListener('click', newGame);
  $('#undoButton').addEventListener('click', undoMove);
  $('#resignButton').addEventListener('click', resign);
  $('#soundButton').addEventListener('click', () => {
    soundOn = !soundOn;
    $('#soundButton').textContent = soundOn ? '♬' : '×';
    $('#soundButton').setAttribute('aria-label', soundOn ? 'Silenciar sonidos' : 'Activar sonidos');
  });
  $('#reviewRun')?.addEventListener('click', startGameReview);
  $('#previousMove').addEventListener('click', () => setReview(reviewIndex - 1));
  $('#nextMove').addEventListener('click', () => setReview(reviewIndex + 1));
  $('#copyFen').addEventListener('click', async () => toast(await copyText(boardFen()) ? 'FEN copiado al portapapeles.' : 'No se pudo copiar el FEN.'));
  $('#reviewButton').addEventListener('click', () => {
    $$('.panel-tab').find((tab) => tab.dataset.panel === 'moves').click();
    if (moves.length && reviewIndex === moves.length) setReview(moves.length - 1);
  });
  $('#exportPgn').addEventListener('click', exportPgn);
  $('#engineToggle').addEventListener('click', () => {
    analysisOn = !analysisOn;
    $('#engineToggle').classList.toggle('on', analysisOn);
    $('#engineToggle').setAttribute('aria-checked', String(analysisOn));
    if (!analysisOn && activeEngineJob?.type === 'analysis') stopEngine();
    renderAnalysisIdle();
    renderStatus();
    if (analysisOn) scheduleAnalysis();
  });
  $$('.depth-buttons button').forEach((button) => button.addEventListener('click', () => selectAnalysisDepth(button.dataset.depth)));
  $('#botLevels').replaceChildren(...BOT_LEVELS.map((bot, i) => {
    const b = Object.assign(document.createElement('button'), { type: 'button', textContent: bot.label, className: i === botLevel ? 'selected' : '' });
    b.dataset.botDepth = i;
    return b;
  }));
  $('#placement').addEventListener('click', startPlacement);
  $('#timeControl').addEventListener('change', (event) => {
    if (online || (moves.length && !result)) { event.target.value = START_SECONDS; return toast('Cambia el ritmo antes de empezar una partida local.'); }
    START_SECONDS = Number(event.target.value);
    newGame();
  });
  $$('#botLevels button').forEach((button) => button.addEventListener('click', () => selectBotLevel(button.dataset.botDepth)));
  $$('.panel-tab').forEach((tab) => tab.addEventListener('click', () => {
    $$('.panel-tab').forEach((item) => { item.classList.toggle('active', item === tab); item.setAttribute('aria-selected', String(item === tab)); });
    $('#analysisPanel').classList.toggle('hidden', tab.dataset.panel !== 'analysis');
    $('#movesPanel').classList.toggle('hidden', tab.dataset.panel !== 'moves');
  }));
  $('#onlineButton').addEventListener('click', () => { $('#onlineModal').classList.remove('hidden'); $('#roomCode').focus(); });
  $('#closeModal').addEventListener('click', () => $('#onlineModal').classList.add('hidden'));
  $('#onlineModal').addEventListener('click', (event) => { if (event.target.id === 'onlineModal') event.currentTarget.classList.add('hidden'); });
  $('#promotionModal').addEventListener('click', (event) => { if (event.target.id === 'promotionModal') closePromotion(); });
  $('#randomRoom').addEventListener('click', () => { $('#roomCode').value = generateCode(); });
  $('#joinRoom').addEventListener('click', joinRoom);
  $('#findMatch').addEventListener('click', () => {
    if (!socket?.connected) return toast('Sin conexión con el servidor.');
    searching = !searching;
    if (searching && online) leaveRoom();
    socket.emit(searching ? 'match:find' : 'match:cancel', { name: myName() });
    $('#findMatch').textContent = searching ? 'Buscando rival… (cancelar)' : 'Buscar rival con ELO';
  });
  $('#onlineButton').addEventListener('click', async () => {
    try {
      const top = await (await fetch('/api/leaderboard')).json();
      $('#leaderboard').replaceChildren(...top.map((p) => Object.assign(document.createElement('li'), { textContent: `${p.name} · ${p.rating}` })));
    } catch { /* la clasificación es opcional */ }
  });
  $('#roomCode').addEventListener('keydown', (event) => { if (event.key === 'Enter') joinRoom(); });
  $('#quickNew').addEventListener('click', () => { if (online) leaveRoom(); else newGame(); });
  $('#quickReview').addEventListener('click', () => $('#reviewButton').click());
  $('#quickRoom').addEventListener('click', () => $('#onlineButton').click());
  $('#quickFocus').addEventListener('click', () => { if (online) leaveRoom(); });
  $('#botFocus').addEventListener('click', () => { if (online) leaveRoom(); else toast('Elige tu rival. Tú llevas blancas.'); });
  $('#roomFocus').addEventListener('click', () => $('#onlineButton').click());
  $$('.nav-link').forEach((item) => item.addEventListener('click', () => {
    $$('.nav-link').forEach((link) => link.classList.toggle('active', link === item));
    if (item.dataset.view === 'review') $('#reviewButton').click();
    else if (item.dataset.view === 'learn') toast('Próximamente: lecciones y retos diarios.');
  }));

  document.addEventListener('keydown', (event) => {
    if (event.target.closest?.('input, textarea')) return;
    if (event.key === 'Escape') {
      if (pendingPromotion) closePromotion();
      $('#onlineModal').classList.add('hidden');
      clearSelection();
      renderBoard();
      return;
    }
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    if (event.key === 'ArrowLeft') { event.preventDefault(); setReview(reviewIndex - 1); }
    else if (event.key === 'ArrowRight') { event.preventDefault(); setReview(reviewIndex + 1); }
    else if (event.key.toLowerCase() === 'f') flipBoard();
  });

  const day = new Date().toLocaleDateString('es-ES', { weekday: 'long' });
  $('.welcome-bar .eyebrow').textContent = `${day.toUpperCase()} · ENTRENAMIENTO`;
}

function bindSocket() {
  if (!socket) return;
  socket.on('connect', () => {
    renderStatus();
    if (online && roomId) {
      // Reconexión: volvemos a entrar en la sala donde estábamos.
      socket.emit('room:join', { roomId, name: myName() }, (reply) => {
        if (reply?.ok) { enterRoom(reply); toast('Conexión recuperada.'); }
        else { leaveRoom(); toast('No se pudo volver a la sala.'); }
      });
      return;
    }
    const requested = new URLSearchParams(location.search).get('room');
    if (requested && !online) {
      $('#roomCode').value = requested;
      socket.emit('room:join', { roomId: requested, name: myName() }, (reply) => {
        if (reply?.ok) {
          enterRoom(reply);
          toast(reply.color === 'spectator' ? `Sala ${reply.roomId}: estás observando.` : `Has entrado en la sala ${reply.roomId}.`);
        } else toast(reply?.message || 'No se pudo abrir la sala del enlace.');
      });
    }
  });
  socket.on('match:found', (reply) => {
    searching = false;
    $('#findMatch').textContent = 'Buscar rival con ELO';
    $('#onlineModal').classList.add('hidden');
    enterRoom(reply);
    history.replaceState({}, '', `?room=${reply.roomId}`);
    toast('¡Rival encontrado! Partida clasificatoria.');
  });
  socket.on('room:color', (color) => { playerColor = color === 'white' ? 'w' : 'b'; flipped = color === 'black'; });
  socket.on('disconnect', () => {
    if (searching) { searching = false; $('#findMatch').textContent = 'Buscar rival con ELO'; }
    renderStatus();
    if (online) toast('Conexión perdida. Reintentando…');
  });
  socket.on('room:state', (state) => { if (online && state.roomId === roomId) syncRoomState(state); });
  socket.on('room:move', ({ state }) => { if (online && state.roomId === roomId) syncRoomState(state); });
}

window.setInterval(tickClock, 250);

bindUI();
bindSocket();
renderAll();
setupEngine();

/* ---------- Historial y menú ---------- */
window.nova = {
  bots: BOT_LEVELS,
<<<<<<< HEAD
=======
<<<<<<< HEAD
>>>>>>> e4a21432bc85fb8d783bf001ab21cc41b75193d9
  remove(id) { localStorage.setItem('novachess_games', JSON.stringify(savedGames().filter((g) => g.id !== id))); },
  exportAll() {
    const text = savedGames().map((g) => {
      const c = new Chess();
      g.moves.forEach((m) => c.move({ from: m.from, to: m.to, promotion: m.promotion || undefined }));
      c.setHeader('White', g.white);
      c.setHeader('Black', g.black);
      c.setHeader('Result', !g.result ? '*' : g.result.winner === 'w' ? '1-0' : g.result.winner === 'b' ? '0-1' : '1/2-1/2');
      return c.pgn();
    }).join('\n\n');
    const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([text])), download: 'novachess-partidas.pgn' });
    a.click();
  },
<<<<<<< HEAD
=======
=======
>>>>>>> bb4b9c93135b7efa7d25cfb7cbc1e900f88b7124
>>>>>>> e4a21432bc85fb8d783bf001ab21cc41b75193d9
  saved: savedGames,
  playBot(level) {
    if (online) leaveRoom();
    saveGame();
    resetLocalGame();
    selectBotLevel(level);
    renderAll();
    return true;
  },
  open(entry) {
    if (online && !result && moves.length) { toast('Termina primero la partida online.'); return false; }
    if (online) leaveRoom();
    saveGame();
    resetLocalGame();
    entry.moves.forEach((m) => game.move({ from: m.from, to: m.to, promotion: m.promotion || undefined }));
    moves = entry.moves.map((m) => ({ ...m }));
    gameId = entry.id;
    viewing = entry;
    result = entry.result || { winner: null, reason: 'sin terminar' };
    bannerDismissed = true;
    reviewIndex = 0;
    renderAll();
    $$('.panel-tab').find((tab) => tab.dataset.panel === 'moves').click();
    if (!moves[0]?.review) window.setTimeout(startGameReview, 300);
    return true;
  },
  importPgn(text) {
    const source = new Chess();
    try { source.loadPgn(text.trim()); } catch { toast('Ese PGN no es válido.'); return false; }
    const list = source.history({ verbose: true }).map((m) => ({ san: m.san, from: m.from, to: m.to, color: m.color, promotion: m.promotion || null, fen: m.after }));
    if (!list.length || source.history({ verbose: true })[0].before !== initialFen) { toast('Necesito una partida desde la posición inicial.'); return false; }
    const h = source.getHeaders();
    const entry = { id: Date.now(), date: Date.now(), white: h.White || 'Blancas', black: h.Black || 'Negras', outcome: 'other', result: null, moves: list };
    storeGame(entry);
    return this.open(entry);
  }
};
