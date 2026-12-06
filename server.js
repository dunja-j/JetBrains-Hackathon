const express = require('express');
const http = require('http');
const path = require('path');
const { Server } = require('socket.io');
const Player = require('./models/Player');

const app = express();
const server = http.createServer(app);
const io = new Server(server);
const PORT = process.env.PORT || 3000;

// aktivni igraci: socket.id -> Player
const players = new Map();

app.use(express.static(path.join(__dirname, 'public')));

io.on('connection', (socket) => {
  // host stranica se prijavljuje da bi primala rezultate
  socket.on('host:join', () => socket.join('host'));

  // quiz stranica salje podatke
  socket.on('quiz:submit', (nameOrData, questionOrReply, answer, reply) => {
    let data;
    let replyToPlayer;
    if (nameOrData && typeof nameOrData === 'object') {
      data = nameOrData;
      replyToPlayer = typeof questionOrReply === 'function' ? questionOrReply : null;
    } else {
      data = { name: nameOrData, question: questionOrReply, answer };
      replyToPlayer = typeof reply === 'function' ? reply : null;
    }
    const rejectSubmission = (error) => {
      if (replyToPlayer) replyToPlayer({ ok: false, error });
    };
    // salje hostu ime i poziciju igraca
    const sendToHost = (name, x, y) => {
      io.to('host').emit('host:result', { name, x, y });
    };
    const name = String(data?.name ?? '').trim().slice(0, 30);
    if (!name) return rejectSubmission('Unesi ime.');
    if (!Number.isInteger(data?.question) || data.question < 0) {
      return rejectSubmission('Neispravan broj pitanja.');
    }
    const isPlayerStart = data.question === 0 && data.answer === '';
    if (!isPlayerStart && (data.question === 0 || typeof data.answer !== 'string' || data.answer.length !== 1)) {
      return rejectSubmission('Odgovor mora biti jedan znak.');
    }

    // start: novi igrac u centru
    if (isPlayerStart) {
      const player = new Player(name);
      players.set(socket.id, player);
      sendToHost(name, player.x, player.y);
      if (replyToPlayer) replyToPlayer({ ok: true });
      return;
    }

    const player = players.get(socket.id);
    if (!player) return rejectSubmission('Prvo se prijavi.');

    let result;
    try {
      result = player.answerQuestion(data.question, data.answer);
    } catch (e) {
      return rejectSubmission(e.message);
    }

    // nova pozicija hostu; posle 10. pitanja to su koordinate kucice kategorije
    let x = result.x;
    let y = result.y;
    if (result.done) {
      [x, y] = Player.categoryPositionMap.get(result.category);
      socket.emit('quiz:result', { name: result.name, category: result.category });
    }
    sendToHost(name, x, y);

    if (replyToPlayer) replyToPlayer({ ok: true });
  });

  socket.on('disconnect', () => players.delete(socket.id));
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Quiz: http://localhost:${PORT}/quiz.html`);
  console.log(`Host: http://localhost:${PORT}/host.html`);
});