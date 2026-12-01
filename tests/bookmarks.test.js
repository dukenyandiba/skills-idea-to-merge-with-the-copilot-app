import assert from 'node:assert/strict';
import test from 'node:test';
import { formatBookmark, loadBookmarks, normalizeUrl } from '../src/lib/bookmarks.js';

test('normalizes web addresses with and without https to the same value', () => {
  assert.equal(
    normalizeUrl('https://www.example.com'),
    normalizeUrl('www.example.com')
  );
});

test('recovers empty, corrupted, legacy, and non-array storage values', () => {
  for (const value of ['', null, '{broken json', '["https://example.com"]', '{"url":"https://example.com"}']) {
    assert.doesNotThrow(() => loadBookmarks(value));
    assert.deepEqual(loadBookmarks(value), []);
  }
});

test('drops malformed entries from stored bookmark arrays', () => {
  assert.deepEqual(
    loadBookmarks(JSON.stringify([
      { url: 'www.example.com', slug: 'mona-7fk2' },
      { url: 'javascript:alert(1)', slug: 'mona-bad1' },
      { url: 'https://example.com', slug: 'not-a-mona-slug' },
      null
    ])),
    [{ url: 'https://www.example.com/', slug: 'mona-7fk2' }]
  );
});

test('formats a saved bookmark with the exact visible separator', () => {
  assert.equal(
    formatBookmark({ url: 'https://www.example.com', slug: 'mona-7fk2' }),
    'https://www.example.com :: mona-7fk2'
  );
});
