import { getStore } from '@netlify/blobs';

const STORE_NAME = 'ibr-gallery';
const MANIFEST_KEY = 'manifest.json';

function getGalleryStore() {
  return getStore(STORE_NAME);
}

export function imagePublicUrl(id, baseUrl) {
  const prefix = baseUrl || '/.netlify/functions/gallery-image';
  return `${prefix}?id=${encodeURIComponent(id)}`;
}

export async function readManifest() {
  const store = getGalleryStore();
  const raw = await store.get(MANIFEST_KEY, { type: 'text' });
  if (!raw) return [];
  try {
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

export async function writeManifest(items) {
  const store = getGalleryStore();
  await store.set(MANIFEST_KEY, JSON.stringify(items), {
    metadata: { contentType: 'application/json' },
  });
}

export async function readImage(id) {
  const store = getGalleryStore();
  return store.getWithMetadata(`images/${id}.jpg`, { type: 'arrayBuffer' });
}

export async function writeImage(id, data, contentType = 'image/jpeg') {
  const store = getGalleryStore();
  await store.set(`images/${id}.jpg`, data, {
    metadata: { contentType },
  });
}

export async function removeImage(id) {
  const store = getGalleryStore();
  await store.delete(`images/${id}.jpg`);
}

export function jsonResponse(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store',
    },
  });
}

export function checkAdminPin(req) {
  const pin = req.headers.get('x-admin-pin');
  const expected = process.env.ADMIN_PIN;
  if (!expected) {
    return { ok: false, error: 'ADMIN_PIN is not configured on the server.' };
  }
  if (!pin || pin !== expected) {
    return { ok: false, error: 'Invalid admin PIN.' };
  }
  return { ok: true };
}
