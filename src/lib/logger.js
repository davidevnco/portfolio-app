'use strict';

// Minimal structured logger: one JSON object per line on stdout/stderr.
// Readable with `docker logs` and ready for any log collector.

function write(level, message, fields = {}) {
  const entry = {
    time: new Date().toISOString(),
    level,
    msg: message,
    ...fields,
  };
  const line = JSON.stringify(entry);
  if (level === 'error') {
    process.stderr.write(`${line}\n`);
  } else {
    process.stdout.write(`${line}\n`);
  }
}

module.exports = {
  info: (message, fields) => write('info', message, fields),
  warn: (message, fields) => write('warn', message, fields),
  error: (message, fields) => write('error', message, fields),
};
