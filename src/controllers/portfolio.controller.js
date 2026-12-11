'use strict';

const { renderPortfolio } = require('../views/portfolio.view');
const { getDeploymentInfo } = require('../services/build-info.service');

function createPortfolioController({ profile, buildInfo }) {
  return {
    show(_req, res) {
      const html = renderPortfolio({
        profile,
        deployment: getDeploymentInfo(buildInfo),
      });
      res.type('html').send(html);
    },
  };
}

module.exports = { createPortfolioController };
