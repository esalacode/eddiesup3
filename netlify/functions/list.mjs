import { getStore } from '@netlify/blobs';
const STORE = 'photos-final';

export default async () => {
  const store = getStore(STORE);
  const { items } = await store.list();
  return Response.json({ count: items?.length || 0, keys: items?.map(i => i.key) });
};