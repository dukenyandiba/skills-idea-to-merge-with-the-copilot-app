import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatBookmark,
  loadBookmarks,
  normalizeUrl,
} from '../src/lib/bookmarks.ts';

test('normalizes URLs with and without https', () => {
  assert.equal(normalizeUrl('www.example.com'), 'https://www.example.com/');
  assert.equal(normalizeUrl('https://www.example.com'), 'https://www.example.com/');
  assert.equal(normalizeUrl('localhost:4321/path'), 'https://localhost:4321/path');
});

test('loads empty storage safely', () => {
  assert.deepEqual(loadBookmarks(null), []);
  assert.deepEqual(loadBookmarks(''), []);
});

test('recovers from corrupted storage safely', () => {
  assert.deepEqual(loadBookmarks('{broken'), []);
});

test('recovers from legacy and non-array storage safely', () => {
  assert.deepEqual(loadBookmarks('"https://example.com"'), []);
  assert.deepEqual(loadBookmarks(JSON.stringify(['https://example.com'])), []);
  assert.deepEqual(loadBookmarks(JSON.stringify({ url: 'https://example.com', slug: 'mona-1' })), []);
});

test('drops malformed array entries', () => {
  const raw = JSON.stringify([
    { url: 'https://example.com', slug: 'mona-7fk2' },
    { url: 'not a url', slug: 'mona-bad' },
    { url: 'https://example.org' },
  ]);

  assert.deepEqual(loadBookmarks(raw), [
    { url: 'https://example.com', slug: 'mona-7fk2' },
  ]);
});

test('formats a bookmark with the exact separator', () => {
  assert.equal(
    formatBookmark({ url: 'https://www.example.com', slug: 'mona-7fk2' }),
    'https://www.example.com :: mona-7fk2',
  );
});
