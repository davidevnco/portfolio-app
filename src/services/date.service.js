'use strict';

function getCurrentDate(now = new Date()) {
  return {
    date: now.toISOString().slice(0, 10),
    time: now.toISOString().slice(11, 19),
    timezone: 'UTC',
    timestamp: now.toISOString(),
  };
}

module.exports = { getCurrentDate };
