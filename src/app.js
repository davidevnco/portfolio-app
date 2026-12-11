'use strict';

const express = require('express');
const { createRouter } = require('./routes');
const { requestLogger } = require('./middleware/request-logger');
const { notFound, errorHandler } = require('./middleware/error-handler');

// Builds the Express application without opening a port.
// server.js starts it; tests use it directly.
function createApp({ profile, buildInfo, logRequests = true }) {
  const app = express();

  app.disable('x-powered-by');

  if (logRequests) {
    app.use(requestLogger);
  }

  app.use(createRouter({ profile, buildInfo }));
  app.use(notFound);
  app.use(errorHandler);

  return app;
}

module.exports = { createApp };
