'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const {
  ProfileError,
  parseProfile,
  validateProfile,
  loadProfile,
} = require('../src/services/profile.service');

const validProfile = {
  name: 'Ana Gómez',
  role: 'Backend developer',
  about: 'I build APIs.',
  stack: ['JavaScript'],
  projects: [{ title: 'Portfolio', description: 'This site.' }],
};

test('the profile.json shipped with the service is valid', () => {
  const profile = loadProfile(path.join(__dirname, '..', 'data', 'profile.json'));
  assert.equal(typeof profile.name, 'string');
});

test('a complete profile has no validation errors', () => {
  assert.deepEqual(validateProfile(validProfile), []);
});

test('missing required fields are reported', () => {
  const errors = validateProfile({ ...validProfile, name: '', stack: [] });
  assert.ok(errors.some((e) => e.includes('"name"')));
  assert.ok(errors.some((e) => e.includes('"stack"')));
});

test('a project without a title is reported', () => {
  const errors = validateProfile({ ...validProfile, projects: [{ description: 'x' }] });
  assert.ok(errors.some((e) => e.includes('projects[0].title')));
});

test('a JSON syntax error points to the line', () => {
  const broken = '{\n  "name": "Ana"\n  "role": "Dev"\n}';
  assert.throws(
    () => parseProfile(broken),
    (err) => err instanceof ProfileError && err.details.line === 3,
  );
});
