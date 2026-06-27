const express = require('express');
require('dotenv').config();

const { initDatabase } = require('./config/db');
const profileRoutes = require('./routes/profileRoutes');

const app = express();
app.use(express.json());

app.use('/api', profileRoutes);

app.get('/', (req, res) => {
  res.json({
    message: 'GitHub Profile Analyzer API is running',
    endpoints: {
      analyze: 'POST /api/analyze/:username',
      listAll: 'GET /api/profiles',
      getOne: 'GET /api/profiles/:username',
    },
  });
});

app.get('/health', (req, res) => res.json({ ok: true }));

async function start() {
  await initDatabase(); 
  const port = process.env.PORT || 3000;
  app.listen(port, () => {
    console.log(`[server] running on http://localhost:${port}`);
  });
}

if (require.main === module) {
  start().catch((err) => {
    console.error('[server] failed to start:', err);
    process.exit(1);
  });
}

module.exports = { app, start };
