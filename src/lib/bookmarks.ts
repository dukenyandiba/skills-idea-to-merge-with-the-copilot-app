export type Bookmark = {
  url: string;
  slug: string;
};

export const STORAGE_KEY = 'mona-bookmarks';
export const COUNTER_KEY = 'mona-bookmark-counter';

export function normalizeUrl(input: string): string {
  const trimmed = input.trim();
  if (!trimmed) {
    throw new Error('Enter a URL');
  }

  const protocol = /^([a-z][a-z\d+\-.]*):/i.exec(trimmed);
  const isHostAndPort = /^[^/?#]+:\d+(?:[/?#]|$)/.test(trimmed);
  const withProtocol = /^https?:\/\//i.test(trimmed) ||
      (protocol && !isHostAndPort)
    ? trimmed
    : `https://${trimmed.replace(/^\/\//, '')}`;

  const parsed = new URL(withProtocol);
  if (!['http:', 'https:'].includes(parsed.protocol)) {
    throw new Error('Enter a valid HTTP or HTTPS URL');
  }

  return parsed.href;
}

export function encodeBase62(value: number): string {
  const alphabet = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
  if (!Number.isSafeInteger(value) || value < 0) {
    return '0';
  }

  let remaining = value;
  let encoded = '';
  do {
    encoded = alphabet[remaining % 62] + encoded;
    remaining = Math.floor(remaining / 62);
  } while (remaining > 0);

  return encoded;
}

export function nextSlug(counter: number): string {
  return `mona-${encodeBase62(counter)}`;
}

export function isBookmark(value: unknown): value is Bookmark {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const bookmark = value as Record<string, unknown>;
  if (typeof bookmark.url !== 'string' || typeof bookmark.slug !== 'string') {
    return false;
  }

  try {
    const parsed = new URL(bookmark.url);
    return ['http:', 'https:'].includes(parsed.protocol) &&
      /^mona-[A-Za-z0-9]+$/.test(bookmark.slug);
  } catch {
    return false;
  }
}

export function loadBookmarks(raw: string | null): Bookmark[] {
  if (!raw) {
    return [];
  }

  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed.filter(isBookmark);
  } catch {
    return [];
  }
}

export function formatBookmark(bookmark: Bookmark): string {
  return `${bookmark.url} :: ${bookmark.slug}`;
}
