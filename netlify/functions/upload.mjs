import { getStore } from '@netlify/blobs';
const STORE = 'photos-final';

export default async (req) => {
  try {
    if (req.method !== 'POST') return new Response('Method Not Allowed', { status: 405 });

    const form = await req.formData();
    const file = form.get('file');
    if (!file || typeof file === 'string') {
      return new Response('No file', { status: 400 });
    }

    const rand = Math.random().toString(36).slice(2, 8);
    const ext  = (file.name?.split('.').pop() || 'bin').toLowerCase().replace(/[^a-z0-9]/g,'');
    const key  = `${new Date().toISOString().slice(0,10)}-${rand}.${ext}`;

    const store = getStore(STORE);
    await store.set(key, await file.arrayBuffer(), {
      metadata: { originalName: file.name || '', size: String(file.size || 0) },
      contentType: file.type || 'application/octet-stream',
    });

    return Response.json({ url: `/p/${encodeURIComponent(key)}`, key });
  } catch (err) {
    return new Response(`Error: ${err?.message || err}`, { status: 500 });
  }
};