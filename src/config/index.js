'use strict';

const path = require('node:path');

const rootDir = path.resolve(__dirname, '..', '..');

const config = Object.freeze({
  env: process.env.NODE_ENV || 'development',
  port: Number.parseInt(process.env.PORT, 10) || 3000,
  host: process.env.HOST || '0.0.0.0',
  shutdownTimeoutMs: 10000,
  paths: Object.freeze({
    profile: process.env.PROFILE_PATH || path.join(rootDir, 'data', 'profile.json'),
    packageJson: path.join(rootDir, 'package.json'),
    buildInfo: path.join(rootDir, 'build-info.json'),
  }),
});

module.exports = config;
