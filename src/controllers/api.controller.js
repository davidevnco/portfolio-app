'use strict';

const { getDeploymentInfo } = require('../services/build-info.service');
const { getCurrentDate } = require('../services/date.service');

function createApiController({ buildInfo }) {
  return {
    version(_req, res) {
      res.json(getDeploymentInfo(buildInfo));
    },

    date(_req, res) {
      res.json(getCurrentDate());
    },
  };
}

module.exports = { createApiController };
