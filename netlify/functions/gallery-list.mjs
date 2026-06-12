import { jsonResponse, readManifest, imagePublicUrl } from './_gallery-store.mjs';

export default async () => {
  try {
    const items = await readManifest();
    const photos = items
      .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))
      .map(photo => ({
        ...photo,
        imageUrl: imagePublicUrl(photo.id),
      }));

    return jsonResponse({ photos });
  } catch (err) {
    console.error('gallery-list error:', err);
    return jsonResponse({ error: 'Could not load gallery.' }, 500);
  }
};
