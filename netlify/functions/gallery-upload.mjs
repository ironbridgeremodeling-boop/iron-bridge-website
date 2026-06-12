import {
  checkAdminPin,
  jsonResponse,
  readManifest,
  writeManifest,
  writeImage,
  imagePublicUrl,
} from './_gallery-store.mjs';

export default async (req) => {
  if (req.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed' }, 405);
  }

  const auth = checkAdminPin(req);
  if (!auth.ok) {
    return jsonResponse({ error: auth.error }, 401);
  }

  try {
    const form = await req.formData();
    const file = form.get('file');
    const category = String(form.get('category') || '').trim();

    if (!file || typeof file.arrayBuffer !== 'function') {
      return jsonResponse({ error: 'Photo file is required.' }, 400);
    }
    if (!category) {
      return jsonResponse({ error: 'Category is required.' }, 400);
    }

    const id = `upload-${Date.now()}`;
    const title = String(form.get('title') || '').trim() || `${category} Project`;
    const subtitle = String(form.get('subtitle') || '').trim() || `${category} · New Upload`;
    const address = String(form.get('address') || '').trim();
    const latRaw = form.get('lat');
    const lngRaw = form.get('lng');

    const buffer = await file.arrayBuffer();
    const contentType = file.type || 'image/jpeg';

    await writeImage(id, buffer, contentType);

    const record = {
      id,
      category,
      title,
      subtitle,
      alt: title,
      static: false,
      createdAt: Date.now(),
    };

    if (address) record.address = address;
    if (latRaw && lngRaw) {
      record.lat = parseFloat(latRaw);
      record.lng = parseFloat(lngRaw);
    }

    const manifest = await readManifest();
    manifest.unshift(record);
    await writeManifest(manifest);

    return jsonResponse({
      ...record,
      imageUrl: imagePublicUrl(id),
    });
  } catch (err) {
    console.error('gallery-upload error:', err);
    return jsonResponse({ error: 'Upload failed.' }, 500);
  }
};
