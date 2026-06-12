import {
  checkAdminPin,
  jsonResponse,
  readManifest,
  writeManifest,
  removeImage,
} from './_gallery-store.mjs';

export default async (req) => {
  if (req.method !== 'POST' && req.method !== 'DELETE') {
    return jsonResponse({ error: 'Method not allowed' }, 405);
  }

  const auth = checkAdminPin(req);
  if (!auth.ok) {
    return jsonResponse({ error: auth.error }, 401);
  }

  try {
    let id = null;

    if (req.method === 'DELETE') {
      const url = new URL(req.url);
      id = url.searchParams.get('id');
    } else {
      const body = await req.json();
      id = body?.id;
    }

    if (!id) {
      return jsonResponse({ error: 'Photo id is required.' }, 400);
    }

    const manifest = await readManifest();
    const next = manifest.filter(item => item.id !== id);

    if (next.length === manifest.length) {
      return jsonResponse({ error: 'Photo not found.' }, 404);
    }

    await writeManifest(next);
    await removeImage(id);

    return jsonResponse({ ok: true });
  } catch (err) {
    console.error('gallery-delete error:', err);
    return jsonResponse({ error: 'Delete failed.' }, 500);
  }
};
