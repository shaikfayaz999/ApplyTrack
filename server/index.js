import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDatabase } from './config/database.js';
import { createApp } from './app.js';

async function start() {
  const port = Number(process.env.PORT || 5000);
  await connectDatabase(process.env.MONGO_URI);
  const server = createApp().listen(port, '127.0.0.1', () => console.log('ApplyTrack API: http://127.0.0.1:' + port));
  function shutdown() { server.close(async () => { await mongoose.disconnect(); process.exit(0); }); }
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}
start().catch(error => { console.error('Startup failed:', error.name, '- verify MONGO_URI and database access.'); process.exitCode = 1; });
