import { readFileSync, existsSync, writeFileSync, mkdirSync, renameSync } from 'node:fs';
import express from 'express';
import { createHash, randomBytes } from 'node:crypto';
import { createServer } from 'node:http';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { Server } from 'socket.io';
import { Chess } from 'chess.js';

// Carga .env sin dependencias adicionales. Las variables del sistema tienen prioridad.
const envPath = path.join(path.dirname(fileURLToPath(import.meta.url)), '.env');
if (existsSync(envPath)) {
  for (const line of readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
    if (!match || match[1] in process.env) continue;
    process.env[match[1]] = match[2].replace(/^(['\"])(.*)\1$/, '$2').replace(/\s+#.*$/, '');
  }
}

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const publicDir = path.join(__dirname, 'public');

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, { transports: ['websocket', 'polling'] });
const rooms = new Map();
const port = Number(process.env.PORT || 3002);

const INITIAL_TIME_MS = Math.max(1, Number(process.env.CLOCK_SECONDS) || 600) * 1000;
const MAX_ROOMS = 500;
const MOVE_RATE = { windowMs: 2000, max: 8 };
const ABANDON_MS = Number(process.env.ABANDON_SECONDS || 60) * 1000;

// Perfiles y ELO. La clave es el hash del token secreto de cada navegador.
const dataDir = process.env.DATA_DIR || path.join(__dirname, 'data');
const dbFile = path.join(dataDir, 'players.json');
const players = existsSync(dbFile) ? JSON.parse(readFileSync(dbFile, 'utf8')) : {};
let queue = [];
function save() {
  mkdirSync(dataDir, { recursive: true });
  writeFileSync(dbFile + '.tmp', JSON.stringify(players));
  renameSync(dbFile + '.tmp', dbFile);
}
function profile(socket, name) {
  const p = (players[socket.data.pid] ||= { name: 'Invitado', rating: 1200, games: 0, wins: 0, draws: 0, losses: 0 });
  if (typeof name === 'string' && name.trim()) p.name = name.trim().slice(0, 24);
  return p;
}
function applyElo(room) {
  const result = outcome(room);
  if (!room.rated || room.scored || !result || room.history.length < 2) return;
  room.scored = true;
  const w = players[room.seats.white], b = players[room.seats.black];
  const score = result.winner === 'w' ? 1 : result.winner === 'b' ? 0 : 0.5;
  const expected = 1 / (1 + 10 ** ((b.rating - w.rating) / 400));
  room.delta = {};
  for (const [color, p, s, e] of [['white', w, score, expected], ['black', b, 1 - score, 1 - expected]]) {
    const d = Math.round((p.games < 30 ? 40 : 20) * (s - e));
    p.rating = Math.max(100, p.rating + d);
    p.games += 1;
    p[s === 1 ? 'wins' : s === 0 ? 'losses' : 'draws'] += 1;
    room.delta[color] = d;
  }
  save();
}

app.disable('x-powered-by');
app.get('/api/config', (_req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.json({
    supabaseUrl: process.env.SUPABASE_URL || '',
    supabaseAnonKey: process.env.SUPABASE_ANON_KEY || ''
  });
});
app.get('/api/leaderboard', (_req, res) => {
  res.json(Object.values(players).filter((p) => p.games).sort((a, b) => b.rating - a.rating).slice(0, 10));
});
app.use(express.static(publicDir, { index: 'index.html' }));
// Solo las rutas "de aplicación" (sin extensión) vuelven a index.html.
// Así un recurso que falta (p. ej. un .wasm) devuelve 404 real en lugar de HTML.
app.get('/{*splat}', (req, res, next) => {
  if (path.extname(req.path)) return next();
  res.sendFile('index.html', { root: publicDir });
});

function safeRoomId(value) {
  return String(value || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10);
}

const isSquare = (value) => typeof value === 'string' && /^[a-h][1-8]$/.test(value);

function liveClock(room) {
  const clock = { ...room.clock };
  if (room.turnStartedAt && !room.result && !room.game.isGameOver()) {
    const turn = room.game.turn();
    clock[turn] = Math.max(0, clock[turn] - (Date.now() - room.turnStartedAt));
  }
  return clock;
}

function outcome(room) {
  if (room.result) return room.result;
  const g = room.game;
  if (g.isCheckmate()) return { winner: g.turn() === 'w' ? 'b' : 'w', reason: 'jaque mate' };
  if (g.isStalemate()) return { winner: null, reason: 'ahogado' };
  if (g.isThreefoldRepetition()) return { winner: null, reason: 'triple repetición' };
  if (g.isInsufficientMaterial()) return { winner: null, reason: 'material insuficiente' };
  if (g.isDrawByFiftyMoves()) return { winner: null, reason: 'regla de los 50 movimientos' };
  if (g.isDraw()) return { winner: null, reason: 'tablas' };
  return null;
}

<<<<<<< HEAD
// Ligas online (en memoria: se borran al reiniciar).
const cups = new Map();
function scoreCup(room) {
  const res = outcome(room);
  if (!res || room.history.length < 2) return;
  for (const cup of cups.values()) {
    const g = cup.games.find((x) => x.room === room.id && x.score === null);
    if (!g) continue;
    const w = room.seats.white, b = room.seats.black;
    if (![g.a, g.b].includes(w) || ![g.a, g.b].includes(b)) return;
    g.score = !res.winner ? 0.5 : (res.winner === 'w' ? w : b) === g.a ? 1 : 0;
    for (const pid of cup.players.keys()) io.to('p:' + pid).emit('cup:state', viewCup(cup, pid));
  }
}
function viewCup(cup, pid) {
  const name = (p) => cup.players.get(p);
  const points = (p) => cup.games.reduce((n, g) => n + (g.score === null ? 0 : g.a === p ? g.score : g.b === p ? 1 - g.score : 0), 0);
  return {
    id: cup.id, host: cup.host === pid, started: cup.games.length > 0,
    players: [...cup.players.keys()].map((p) => ({ name: name(p), points: points(p) })).sort((x, y) => y.points - x.points),
    games: cup.games.map((g) => ({ white: name(g.a), black: name(g.b), room: g.room, mine: g.a === pid || g.b === pid, result: g.score === null ? null : g.score === 0.5 ? '½-½' : g.score ? '1-0' : '0-1' }))
  };
}

function serialize(room) {
  applyElo(room);
  scoreCup(room);
  const result = outcome(room);
  const info = (c) => room.seats[c] && { name: players[room.seats[c]].name, rating: players[room.seats[c]].rating, delta: room.delta?.[c] ?? null };
  return {
=======
function serialize(room) {
  applyElo(room);
  const result = outcome(room);
  const info = (c) => room.seats[c] && { name: players[room.seats[c]].name, rating: players[room.seats[c]].rating, delta: room.delta?.[c] ?? null };
  return {
>>>>>>> e4a21432bc85fb8d783bf001ab21cc41b75193d9
    rated: room.rated,
    profiles: { white: info('white'), black: info('black') },
    roomId: room.id,
    fen: room.game.fen(),
    history: room.history,
    turn: room.game.turn(),
    status: result ? 'finished' : 'playing',
    result,
    clock: { ...liveClock(room), running: room.turnStartedAt && !result ? room.game.turn() : null },
    presence: {
      white: Boolean(room.players.white),
      black: Boolean(room.players.black),
      spectators: room.spectators.size
    }
  };
}

function announce(room) {
  io.to(room.id).emit('room:state', serialize(room));
}

function freezeClock(room) {
  if (room.turnStartedAt) {
    const turn = room.game.turn();
    room.clock[turn] = Math.max(0, room.clock[turn] - (Date.now() - room.turnStartedAt));
    room.turnStartedAt = null;
  }
  clearTimeout(room.flagTimer);
  room.flagTimer = null;
}

function armFlagTimer(room) {
  clearTimeout(room.flagTimer);
  if (!room.turnStartedAt || room.result) return;
  const turn = room.game.turn();
  const remaining = room.clock[turn];
  room.flagTimer = setTimeout(() => {
    if (room.result || room.game.isGameOver()) return;
    freezeClock(room);
    const loser = room.game.turn();
    room.clock[loser] = 0;
    room.result = { winner: loser === 'w' ? 'b' : 'w', reason: 'tiempo agotado' };
    announce(room);
  }, remaining + 30);
}

function createRoom(id) {
  return {
    id,
    game: new Chess(),
    history: [],
    players: { white: null, black: null },
    spectators: new Set(),
    seats: { white: null, black: null },
    abandon: {},
    rated: false,
    scored: false,
    delta: null,
    clock: { w: INITIAL_TIME_MS, b: INITIAL_TIME_MS },
    turnStartedAt: null,
    flagTimer: null,
    result: null
  };
}

function resetRoom(room) {
  clearTimeout(room.flagTimer);
  room.game = new Chess();
  room.history = [];
  room.clock = { w: INITIAL_TIME_MS, b: INITIAL_TIME_MS };
  room.turnStartedAt = null;
  room.flagTimer = null;
  room.result = null;
  // Revancha: se cambian los colores.
  room.scored = false;
  room.delta = null;
  for (const key of ['players', 'seats']) [room[key].white, room[key].black] = [room[key].black, room[key].white];
  for (const color of ['white', 'black']) {
    const s = io.sockets.sockets.get(room.players[color]);
    if (s) { s.data.color = color; s.emit('room:color', color); }
  }
}

function destroyIfEmpty(room) {
  if (!room.players.white && !room.players.black && room.spectators.size === 0 && !(room.history.length && !outcome(room))) {
    clearTimeout(room.flagTimer);
    rooms.delete(room.id);
  }
}

function leaveCurrentRoom(socket) {
  if (!socket.data.roomId) return;
  const room = rooms.get(socket.data.roomId);
  socket.data.roomId = null;
  const color = socket.data.color;
  socket.data.color = null;
  if (!room) return;
  if (color === 'white' || color === 'black') {
    if (room.players[color] === socket.id) {
      room.players[color] = null;
      // Partida en curso: el asiento se reserva; si no vuelve, pierde.
      if (room.history.length && !outcome(room)) {
        room.abandon[color] = setTimeout(() => {
          if (outcome(room)) return;
          freezeClock(room);
          room.result = { winner: color === 'white' ? 'b' : 'w', reason: 'abandono por desconexión' };
          announce(room);
          destroyIfEmpty(room);
        }, ABANDON_MS);
      } else if (!room.history.length) room.seats[color] = null;
    }
  } else {
    room.spectators.delete(socket.id);
  }
  socket.leave(room.id);
  announce(room);
  destroyIfEmpty(room);
}

function tooFast(socket) {
  const now = Date.now();
  const bucket = (socket.data.moveTimes ||= []);
  while (bucket.length && now - bucket[0] > MOVE_RATE.windowMs) bucket.shift();
  if (bucket.length >= MOVE_RATE.max) return true;
  bucket.push(now);
  return false;
}

io.use((socket, next) => {
  const token = String(socket.handshake.auth?.token || socket.id);
  socket.data.pid = createHash('sha256').update(token).digest('hex').slice(0, 24);
  next();
});

function seat(socket, room) {
  const mine = ['white', 'black'].find((c) => room.seats[c] === socket.data.pid && !room.players[c]);
  const color = mine || ['white', 'black'].find((c) => !room.seats[c] && !Object.values(room.seats).includes(socket.data.pid)) || 'spectator';
  if (color === 'spectator') room.spectators.add(socket.id);
  else {
    room.players[color] = socket.id;
    room.seats[color] = socket.data.pid;
    clearTimeout(room.abandon[color]);
  }
  socket.join(room.id);
  socket.data.roomId = room.id;
  socket.data.color = color;
  return color;
}

io.on('connection', (socket) => {
<<<<<<< HEAD
  const pid = socket.data.pid;
  socket.join('p:' + pid);
  const cupEvent = (event, run) => socket.on(event, (data, reply) => {
    if (typeof reply !== 'function') return;
    const cup = run(data || {});
    if (typeof cup === 'string') return reply({ ok: false, message: cup });
    reply({ ok: true, cup: viewCup(cup, pid) });
    for (const p of cup.players.keys()) if (p !== pid) io.to('p:' + p).emit('cup:state', viewCup(cup, p));
  });
  const nameOf = (d) => String(d.name || '').trim().slice(0, 24) || 'Invitado';
  cupEvent('cup:create', (d) => {
    if (cups.size >= 200) return 'Hay demasiadas ligas abiertas.';
    const cup = { id: randomBytes(3).toString('hex').toUpperCase(), host: pid, players: new Map([[pid, nameOf(d)]]), games: [] };
    cups.set(cup.id, cup);
    return cup;
  });
  cupEvent('cup:join', (d) => {
    const cup = cups.get(safeRoomId(d.id));
    if (!cup) return 'No existe esa liga.';
    if (!cup.players.has(pid)) {
      if (cup.games.length || cup.players.size >= 10) return 'La liga ya está cerrada.';
      cup.players.set(pid, nameOf(d));
    }
    return cup;
  });
  cupEvent('cup:start', (d) => {
    const cup = cups.get(safeRoomId(d.id));
    if (!cup || cup.host !== pid || cup.games.length || cup.players.size < 3) return 'Se necesitan 3 jugadores y ser el anfitrión.';
    const ids = [...cup.players.keys()];
    // El primero que entra en la sala juega con blancas.
    ids.forEach((a, i) => ids.slice(i + 1).forEach((b) => cup.games.push({ a, b, score: null, room: 'T' + randomBytes(4).toString('hex').toUpperCase() })));
    return cup;
  });
=======
>>>>>>> e4a21432bc85fb8d783bf001ab21cc41b75193d9
  socket.on('match:find', (payload) => {
    leaveCurrentRoom(socket);
    const me = profile(socket, payload?.name);
    queue = queue.filter((s) => s.connected && s.data.pid !== socket.data.pid);
    const rival = [...queue].sort((a, b) => Math.abs(players[a.data.pid].rating - me.rating) - Math.abs(players[b.data.pid].rating - me.rating))[0];
    if (!rival) return queue.push(socket);
    queue = queue.filter((s) => s !== rival);
    leaveCurrentRoom(rival);
    const room = createRoom('R' + randomBytes(4).toString('hex').toUpperCase());
    room.rated = true;
    rooms.set(room.id, room);
    for (const s of Math.random() < 0.5 ? [socket, rival] : [rival, socket]) seat(s, room);
    for (const s of [socket, rival]) s.emit('match:found', { ok: true, roomId: room.id, color: s.data.color, state: serialize(room) });
  });
  socket.on('profile:placement', (payload) => {
    const rating = Number(payload?.rating);
    const p = profile(socket, payload?.name);
    if (p.games || !Number.isFinite(rating)) return; // solo antes de la primera partida clasificatoria
    p.rating = Math.round(Math.max(100, Math.min(2200, rating)));
    save();
  });
  socket.on('match:cancel', () => { queue = queue.filter((s) => s !== socket); });
  socket.on('room:join', (payload, reply) => {
    const respond = typeof reply === 'function' ? reply : () => {};
    const id = safeRoomId(payload?.roomId);
    if (id.length < 4) return respond({ ok: false, message: 'El código debe tener al menos 4 caracteres.' });
    if (socket.data.roomId === id) {
      const current = rooms.get(id);
      if (current) return respond({ ok: true, roomId: id, color: socket.data.color, state: serialize(current) });
    }
    leaveCurrentRoom(socket);

    let room = rooms.get(id);
    if (!room) {
      if (rooms.size >= MAX_ROOMS) return respond({ ok: false, message: 'El servidor tiene demasiadas salas abiertas. Inténtalo más tarde.' });
      room = createRoom(id);
      rooms.set(id, room);
    }
    profile(socket, payload?.name);
    queue = queue.filter((s) => s !== socket);
    const color = seat(socket, room);
    respond({ ok: true, roomId: id, color, state: serialize(room) });
    announce(room);
  });

  socket.on('room:leave', (reply) => {
    leaveCurrentRoom(socket);
    if (typeof reply === 'function') reply({ ok: true });
  });

  socket.on('room:move', (payload, reply) => {
    const respond = typeof reply === 'function' ? reply : () => {};
    const room = rooms.get(socket.data.roomId);
    const color = socket.data.color;
    if (!room || !['white', 'black'].includes(color)) return respond({ ok: false, message: 'No estás en una partida activa.' });
    if (tooFast(socket)) return respond({ ok: false, message: 'Demasiadas jugadas seguidas.' });
    if (outcome(room)) return respond({ ok: false, message: 'La partida ya ha terminado.' });
    if ((room.game.turn() === 'w' ? 'white' : 'black') !== color) return respond({ ok: false, message: 'No es tu turno.' });

    const { from, to, promotion } = payload || {};
    if (!isSquare(from) || !isSquare(to)) return respond({ ok: false, message: 'Movimiento no válido.' });
    if (promotion != null && !['q', 'r', 'b', 'n'].includes(promotion)) return respond({ ok: false, message: 'Promoción no válida.' });

    // Descuenta el tiempo consumido por quien mueve.
    const mover = room.game.turn();
    if (room.turnStartedAt) {
      room.clock[mover] = Math.max(0, room.clock[mover] - (Date.now() - room.turnStartedAt));
      if (room.clock[mover] <= 0) {
        freezeClock(room);
        room.result = { winner: mover === 'w' ? 'b' : 'w', reason: 'tiempo agotado' };
        announce(room);
        return respond({ ok: false, message: 'Tiempo agotado.' });
      }
    }

    let move;
    try { move = room.game.move({ from, to, promotion: promotion || 'q' }); } catch { move = null; }
    if (!move) {
      if (room.turnStartedAt) room.turnStartedAt = Date.now();
      return respond({ ok: false, message: 'Movimiento no válido.' });
    }

    room.history.push({
      san: move.san,
      from: move.from,
      to: move.to,
      color: move.color,
      promotion: move.promotion || null,
      fen: room.game.fen()
    });
    // El reloj empieza a correr tras la primera jugada de las blancas.
    if (outcome(room)) freezeClock(room);
    else { room.turnStartedAt = Date.now(); armFlagTimer(room); }

    io.to(room.id).emit('room:move', { move: room.history.at(-1), state: serialize(room) });
    respond({ ok: true });
  });

  socket.on('room:resign', (reply) => {
    const respond = typeof reply === 'function' ? reply : () => {};
    const room = rooms.get(socket.data.roomId);
    const color = socket.data.color;
    if (!room || !['white', 'black'].includes(color)) return respond({ ok: false });
    if (outcome(room)) return respond({ ok: false });
    freezeClock(room);
    room.result = { winner: color === 'white' ? 'b' : 'w', reason: 'abandono' };
    announce(room);
    respond({ ok: true });
  });

  socket.on('room:reset', (reply) => {
    const respond = typeof reply === 'function' ? reply : () => {};
    const room = rooms.get(socket.data.roomId);
    if (!room || !['white', 'black'].includes(socket.data.color)) return respond({ ok: false });
    if (!outcome(room)) return respond({ ok: false });
    if (room.rated && !(room.players.white && room.players.black)) return respond({ ok: false });
    resetRoom(room);
    announce(room);
    respond({ ok: true });
  });

  socket.on('disconnect', () => { queue = queue.filter((s) => s !== socket); leaveCurrentRoom(socket); });
});

httpServer.listen(port, () => {
  console.log(`NovaChess listo en http://localhost:${port}`);
});

function shutdown() {
  io.close();
  httpServer.close(() => process.exit(0));
  setTimeout(() => process.exit(0), 1500).unref();
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
