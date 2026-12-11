'use strict';

const logger = require('../lib/logger');

function notFound(req, res) {
  res.status(404).json({ error: 'Not Found', path: req.originalUrl });
}

// Express recognizes error handlers by their four arguments.
function errorHandler(err, req, res, _next) {
  logger.error('unhandled error', {
    method: req.method,
    path: req.originalUrl,
    error: err.message,
  });
  res.status(500).json({ error: 'Internal Server Error' });
}

module.exports = { notFound, errorHandler };
