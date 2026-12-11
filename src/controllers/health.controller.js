'use strict';

function createHealthController() {
  return {
    check(_req, res) {
      res.json({ status: 'ok' });
    },
  };
}

module.exports = { createHealthController };
