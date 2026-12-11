'use strict';

const config = require('./config');
const logger = require('./lib/logger');
const { createApp } = require('./app');
const { loadProfile } = require('./services/profile.service');
const { loadBuildInfo } = require('./services/build-info.service');

function start() {
  let profile;
  try {
    profile = loadProfile(config.paths.profile);
  } catch (err) {
    logger.error('startup failed', { error: err.message });
    process.exit(1);
  }

  const buildInfo = loadBuildInfo({
    packageJsonPath: config.paths.packageJson,
    buildInfoPath: config.paths.buildInfo,
  });

  const app = createApp({ profile, buildInfo });

  const server = app.listen(config.port, config.host, () => {
    logger.info('server started', {
      port: config.port,
      env: config.env,
      version: buildInfo.version,
      commit: buildInfo.commit,
    });
  });

  // Graceful shutdown: `docker stop` sends SIGTERM. Stop accepting new
  // connections, let current requests finish, then exit.
  function shutdown(signal) {
    logger.info('shutdown requested', { signal });
    server.close(() => {
      logger.info('server stopped');
      process.exit(0);
    });
    setTimeout(() => {
      logger.warn('forced shutdown after timeout', { timeoutMs: config.shutdownTimeoutMs });
      process.exit(1);
    }, config.shutdownTimeoutMs).unref();
  }

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}

start();
