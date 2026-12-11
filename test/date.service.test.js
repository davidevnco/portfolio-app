'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const { getCurrentDate } = require('../src/services/date.service');

test('returns the date and time in UTC', () => {
  const result = getCurrentDate(new Date('2026-12-15T19:42:05Z'));
  assert.deepEqual(result, {
    date: '2026-12-15',
    time: '19:42:05',
    timezone: 'UTC',
    timestamp: '2026-12-15T19:42:05.000Z',
  });
});
