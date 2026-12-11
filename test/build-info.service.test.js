'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { loadBuildInfo, getDeploymentInfo } = require('../src/services/build-info.service');

const packageJsonPath = path.join(__dirname, '..', 'package.json');

test('version comes from package.json', () => {
  const { version } = require('../package.json');
  const info = loadBuildInfo({ packageJsonPath, buildInfoPath: '/nonexistent/build-info.json' });
  assert.equal(info.version, version);
});

test('commit and build date come from build-info.json', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'build-info-'));
  const buildInfoPath = path.join(dir, 'build-info.json');
  fs.writeFileSync(buildInfoPath, JSON.stringify({ commit: 'a3f9c2e', builtAt: '2026-12-15T19:42:00Z' }));

  const info = loadBuildInfo({ packageJsonPath, buildInfoPath });
  assert.equal(info.commit, 'a3f9c2e');
  assert.equal(info.builtAt, '2026-12-15T19:42:00Z');
});

test('missing build data falls back to "unknown"', () => {
  const info = loadBuildInfo({ packageJsonPath, buildInfoPath: '/nonexistent/build-info.json' });
  assert.equal(info.commit, 'unknown');
  assert.equal(info.builtAt, 'unknown');
});

test('deployment info includes the server data', () => {
  const info = getDeploymentInfo({ version: '1.0.0', commit: 'abc', builtAt: 'x' });
  assert.equal(typeof info.hostname, 'string');
  assert.equal(typeof info.uptimeSeconds, 'number');
});
