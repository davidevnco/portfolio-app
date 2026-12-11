'use strict';

const express = require('express');
const { createPortfolioController } = require('../controllers/portfolio.controller');
const { createApiController } = require('../controllers/api.controller');
const { createHealthController } = require('../controllers/health.controller');

function createRouter({ profile, buildInfo }) {
  const router = express.Router();

  const portfolio = createPortfolioController({ profile, buildInfo });
  const api = createApiController({ buildInfo });
  const health = createHealthController();

  router.get('/', portfolio.show);
  router.get('/api/version', api.version);
  router.get('/api/date', api.date);
  router.get('/health', health.check);

  return router;
}

module.exports = { createRouter };
