import { readImage } from './_gallery-store.mjs';

export default async (req) => {
  const url = new URL(req.url);
  const id = url.searchParams.get('id');

  if (!id || !/^upload-[a-z0-9-]+$/i.test(id)) {
    return new Response('Not found', { status: 404 });
  }

  try {
    const result = await readImage(id);
    if (!result || !result.data) {
      return new Response('Not found', { status: 404 });
    }

    const contentType = result.metadata?.contentType || 'image/jpeg';
    return new Response(result.data, {
      status: 200,
      headers: {
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=31536000, immutable',
      },
    });
  } catch (err) {
    console.error('gallery-image error:', err);
    return new Response('Error loading image', { status: 500 });
  }
};
