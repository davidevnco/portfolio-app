'use strict';

const fs = require('node:fs');
const os = require('node:os');

const UNKNOWN = 'unknown';

function readJson(filePath) {
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch {
    return null;
  }
}

// Build metadata is fixed when the image is built:
// version comes from package.json, commit and build date from build-info.json.
function loadBuildInfo({ packageJsonPath, buildInfoPath }) {
  const pkg = readJson(packageJsonPath) || {};
  const build = readJson(buildInfoPath) || {};

  return Object.freeze({
    version: pkg.version || UNKNOWN,
    commit: build.commit || UNKNOWN,
    builtAt: build.builtAt || UNKNOWN,
  });
}

// Server data is read on every request: it changes while the service runs.
function getServerInfo() {
  return {
    hostname: os.hostname(),
    uptimeSeconds: Math.floor(os.uptime()),
  };
}

function getDeploymentInfo(buildInfo) {
  return {
    ...buildInfo,
    ...getServerInfo(),
  };
}

module.exports = { loadBuildInfo, getServerInfo, getDeploymentInfo };
