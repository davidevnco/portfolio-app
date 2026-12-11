'use strict';

const fs = require('node:fs');

const REQUIRED_STRING_FIELDS = ['name', 'role', 'about'];
const OPTIONAL_STRING_FIELDS = ['location', 'github', 'linkedin'];
const REQUIRED_PROJECT_FIELDS = ['title', 'description'];

class ProfileError extends Error {
  constructor(message, details = {}) {
    super(message);
    this.name = 'ProfileError';
    this.details = details;
  }
}

// Turns a character position into a line/column pair, so a syntax error
// points to the exact place in profile.json.
function positionToLineColumn(text, position) {
  const before = text.slice(0, position);
  const lines = before.split('\n');
  return { line: lines.length, column: lines[lines.length - 1].length + 1 };
}

function parseProfile(text, source = 'profile.json') {
  try {
    return JSON.parse(text);
  } catch (err) {
    const match = /position (\d+)/.exec(err.message);
    if (match) {
      const { line, column } = positionToLineColumn(text, Number(match[1]));
      throw new ProfileError(
        `${source}, line ${line}, column ${column}: invalid JSON (check for a missing or extra comma, quote or bracket near this line)`,
        { line, column },
      );
    }
    throw new ProfileError(`${source}: invalid JSON (${err.message})`);
  }
}

function validateProfile(profile) {
  const errors = [];

  if (profile === null || typeof profile !== 'object' || Array.isArray(profile)) {
    return ['profile must be a JSON object'];
  }

  for (const field of REQUIRED_STRING_FIELDS) {
    if (typeof profile[field] !== 'string' || profile[field].trim() === '') {
      errors.push(`"${field}" is required and must be a non-empty string`);
    }
  }

  for (const field of OPTIONAL_STRING_FIELDS) {
    if (profile[field] !== undefined && typeof profile[field] !== 'string') {
      errors.push(`"${field}" must be a string`);
    }
  }

  if (!Array.isArray(profile.stack) || profile.stack.length === 0) {
    errors.push('"stack" is required and must be a non-empty list');
  } else if (!profile.stack.every((item) => typeof item === 'string' && item.trim() !== '')) {
    errors.push('"stack" must only contain non-empty strings');
  }

  if (!Array.isArray(profile.projects)) {
    errors.push('"projects" is required and must be a list');
  } else {
    profile.projects.forEach((project, index) => {
      for (const field of REQUIRED_PROJECT_FIELDS) {
        if (!project || typeof project[field] !== 'string' || project[field].trim() === '') {
          errors.push(`"projects[${index}].${field}" is required and must be a non-empty string`);
        }
      }
    });
  }

  return errors;
}

function loadProfile(filePath) {
  let text;
  try {
    text = fs.readFileSync(filePath, 'utf8');
  } catch (err) {
    throw new ProfileError(`cannot read profile file at ${filePath} (${err.code})`);
  }

  const profile = parseProfile(text);
  const errors = validateProfile(profile);
  if (errors.length > 0) {
    throw new ProfileError(`profile.json is not valid: ${errors.join('; ')}`, { errors });
  }

  return Object.freeze(profile);
}

module.exports = { ProfileError, parseProfile, validateProfile, loadProfile };
