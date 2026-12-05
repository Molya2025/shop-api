const path = require('path');
const express = require('express');
const routes = require('./routes');
const { dbReady, dbState } = require('./middleware/dbReady');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const app = express();

app.use(express.json({ limit: '100kb' }));
app.use(express.static(path.join(__dirname, '..', 'public')));

app.get('/api/health', (req, res) => {
  res.status(dbState.ready ? 200 : 503).json({ status: dbState.ready ? 'ok' : 'db_unavailable' });
});

app.use('/api', dbReady, routes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
