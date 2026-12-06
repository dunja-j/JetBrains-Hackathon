const express = require('express');
const http = require('http');
const path = require('path');
const { Server } = require('socket.io');
const PlayerQuiz = require('./models/PlayerQuiz');
const PlayerHost = require('./models/PlayerHost');

const app = express();
const server = http.createServer(app);
const io = new Server(server);
const PORT = process.env.PORT || 3000;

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
    const name = String(data?.name ?? '').trim().slice(0, 30);
    if (!name) return rejectSubmission('Unesi ime.');
    if (!Number.isInteger(data?.question) || data.question < 0) {
      return rejectSubmission('Neispravan broj pitanja.');
    }
    const isPlayerStart = data.question === 0 && data.answer === '';
    if (!isPlayerStart && (data.question === 0 || typeof data.answer !== 'string' || data.answer.length !== 1)) {
      return rejectSubmission('Odgovor mora biti jedan znak.');
    }

    const playerQuiz = new PlayerQuiz(name, data.question, data.answer);
    const playerHost = new PlayerHost(playerQuiz.name, 0, 0);
    // ovde kasnije ide obrada (npr. bodovanje)
    io.to('host').emit('host:result', {
      playerId: socket.id,
      ...playerQuiz,
      playerHost,
      answers: playerQuiz.answer ? [playerQuiz.answer] : [],
      sentAt: Date.now(),
    });
    if (replyToPlayer) replyToPlayer({ ok: true });
  });
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Quiz: http://localhost:${PORT}/quiz.html`);
  console.log(`Host: http://localhost:${PORT}/host.html`);
});
