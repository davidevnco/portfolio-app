'use strict';

// Display helpers for the portfolio page. Output is in Spanish because the page is.

function formatUptime(totalSeconds) {
  const seconds = Math.max(0, Math.floor(totalSeconds));
  const days = Math.floor(seconds / 86400);
  const hours = Math.floor((seconds % 86400) / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);

  if (days > 0) return `${days} d ${hours} h encendido`;
  if (hours > 0) return `${hours} h encendido`;
  return `${minutes} min encendido`;
}

function formatBuildDate(isoDate) {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return 'sin dato';
  return `${date.toISOString().slice(0, 16).replace('T', ' ')} UTC`;
}

module.exports = { formatUptime, formatBuildDate };
