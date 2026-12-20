const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const http = require('http');
const { Server } = require('socket.io');
const app = require('./src/app');
const { connectDB } = require('./src/config/database');
const { seedIfEmpty } = require('./src/seeds/seedData');

const PORT = process.env.PORT || 5000;

const start = async () => {
  await connectDB();
  if (process.env.SEED_ON_EMPTY !== 'false') {
    await seedIfEmpty();
  }

  const server = http.createServer(app);
  const io = new Server(server, {
    cors: {
      origin: [process.env.CLIENT_ORIGIN || 'http://localhost:3000', 'http://localhost:5173'],
      credentials: true,
    },
  });
  app.set('io', io);

  io.on('connection', (socket) => {
    socket.emit('notification', {
      title: 'Live updates',
      message: 'Connected to the garage notification channel',
      type: 'system',
      createdAt: new Date().toISOString(),
    });
  });

  server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    console.log(`API docs at http://localhost:${PORT}/api-docs`);
  });
};

if (require.main === module) {
  start().catch((error) => {
    console.error('Failed to start server', error);
    process.exit(1);
  });
}

module.exports = { start };
