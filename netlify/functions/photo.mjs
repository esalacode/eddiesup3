import { getStore } from '@netlify/blobs';
const STORE = 'photos-final';

export default async (req) => {
  try {
    const url = new URL(req.url);
    const prefix = '/.netlify/functions/photo/';
    let key = url.pathname.startsWith(prefix) ? url.pathname.slice(prefix.length) : '';
    key = decodeURIComponent(key);
    console.log('[photo] key =', key);

    if (!key) return new Response('Not found', { status: 404 });

    const store = getStore(STORE);
    const got = await store.getWithMetadata(key, { type: 'arrayBuffer' });
    if (!got || !got.value) {
      console.warn('[photo] not found for key', key);
      return new Response('Not found', { status: 404 });
    }
    const buf = Buffer.from(got.value);
    const ct = got?.metadata?.contentType || 'application/octet-stream';
    return new Response(buf, {
      status: 200,
      headers: {
        'Content-Type': ct,
        'Cache-Control': 'public, max-age=31536000, immutable',
        'Content-Disposition': `inline; filename="${key}"`,
      },
    });
  } catch (err) {
    console.error('[photo] error', err);
    return new Response('Server error', { status: 500 });
  }
};