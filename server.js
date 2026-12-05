const express = require('express');
const http = require('http');
const path = require('path');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server);
const PORT = process.env.PORT || 3000;

app.use(express.static(path.join(__dirname, 'public')));

io.on('connection', (socket) => {
  // host stranica se prijavljuje da bi primala rezultate
  socket.on('host:join', () => socket.join('host'));

  // quiz stranica salje podatke
  socket.on('quiz:submit', (data, reply) => {
    if (typeof reply !== 'function') return;
    const name = String(data?.name ?? '').trim().slice(0, 30);
    if (!name) return reply({ ok: false, error: 'Unesi ime.' });

    // ovde kasnije ide obrada (npr. bodovanje)
    io.to('host').emit('host:result', {
      playerId: socket.id,
      name,
      answers: data.answers ?? [],
      sentAt: Date.now(),
    });
    reply({ ok: true });
  });
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Quiz: http://localhost:${PORT}/quiz.html`);
  console.log(`Host: http://localhost:${PORT}/host.html`);
});
