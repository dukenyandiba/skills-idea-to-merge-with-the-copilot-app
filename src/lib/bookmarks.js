const slugAlphabet = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
const validSlug = /^mona-[0-9a-zA-Z]{4,8}$/;
const webScheme = /^https?:\/\//i;
const explicitScheme = /^[a-z][a-z0-9+.-]*:\/\//i;

export function normalizeUrl(value) {
  if (typeof value !== 'string' || value.trim() === '') {
    throw new Error('Enter a web address to save.');
  }

  const trimmed = value.trim();
  if (explicitScheme.test(trimmed) && !webScheme.test(trimmed)) {
    throw new Error('Use an http:// or https:// web address.');
  }
  const candidate = webScheme.test(trimmed)
    ? trimmed
    : trimmed.startsWith('//')
      ? `https:${trimmed}`
      : `https://${trimmed}`;

  try {
    const url = new URL(candidate);
    if (url.protocol !== 'http:' && url.protocol !== 'https:') {
      throw new Error();
    }
    return url.href;
  } catch {
    throw new Error('Enter a valid http:// or https:// web address.');
  }
}

export function generateSlug(random = Math.random) {
  let suffix = '';
  for (let index = 0; index < 6; index += 1) {
    suffix += slugAlphabet[Math.floor(random() * slugAlphabet.length)];
  }
  return `mona-${suffix}`;
}

export function loadBookmarks(serialized) {
  if (typeof serialized !== 'string' || serialized.trim() === '') return [];

  try {
    const parsed = JSON.parse(serialized);
    if (!Array.isArray(parsed)) return [];

    return parsed.flatMap((entry) => {
      if (
        entry === null ||
        typeof entry !== 'object' ||
        Array.isArray(entry) ||
        typeof entry.url !== 'string' ||
        typeof entry.slug !== 'string' ||
        !validSlug.test(entry.slug)
      ) {
        return [];
      }

      try {
        return [{ url: normalizeUrl(entry.url), slug: entry.slug }];
      } catch {
        return [];
      }
    });
  } catch {
    return [];
  }
}

export function formatBookmark(bookmark) {
  return `${bookmark.url} :: ${bookmark.slug}`;
}
