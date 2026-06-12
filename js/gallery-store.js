const GalleryStore = (() => {
  const LOCAL_KEY = 'ibr_gallery_uploads';
  let mode = null;

  function apiBase() {
    return SITE_CONFIG.gallery?.apiBase || '/.netlify/functions';
  }

  async function init() {
    if (mode) return mode;

    if (SITE_CONFIG.gallery?.useNetlify !== false) {
      try {
        const res = await fetch(`${apiBase()}/gallery-list`, { method: 'GET' });
        if (res.ok) {
          mode = 'netlify';
          return mode;
        }
      } catch {
        /* not on Netlify — fall through */
      }
    }

    mode = 'local';
    return mode;
  }

  function getMode() {
    return mode || 'local';
  }

  function readLocal() {
    try {
      return JSON.parse(localStorage.getItem(LOCAL_KEY) || '[]');
    } catch {
      return [];
    }
  }

  function writeLocal(items) {
    localStorage.setItem(LOCAL_KEY, JSON.stringify(items));
  }

  async function getUploadedPhotos() {
    await init();

    if (getMode() === 'netlify') {
      const res = await fetch(`${apiBase()}/gallery-list`);
      if (!res.ok) throw new Error('Could not load uploads');
      const data = await res.json();
      return data.photos || [];
    }

    return readLocal().sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  }

  async function getAllPhotos() {
    const uploaded = await getUploadedPhotos();
    return [...REAL_PROJECT_ITEMS, ...uploaded, ...STATIC_GALLERY_ITEMS];
  }

  async function uploadPhoto(file, category, title, subtitle, address) {
    await init();

    const record = {
      category,
      title: title || `${getCategoryLabel(category)} Project`,
      subtitle: subtitle || `${getCategoryLabel(category)} · New Upload`,
    };

    const trimmedAddress = address?.trim();
    if (trimmedAddress) {
      const coords = await geocodeAddress(trimmedAddress);
      record.address = trimmedAddress;
      if (coords) {
        record.lat = coords.lat;
        record.lng = coords.lng;
      }
    }

    if (getMode() === 'netlify') {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('category', category);
      formData.append('title', record.title);
      formData.append('subtitle', record.subtitle);
      if (record.address) formData.append('address', record.address);
      if (record.lat != null) formData.append('lat', String(record.lat));
      if (record.lng != null) formData.append('lng', String(record.lng));

      const res = await fetch(`${apiBase()}/gallery-upload`, {
        method: 'POST',
        headers: { 'X-Admin-Pin': SITE_CONFIG.adminPin },
        body: formData,
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || 'Upload failed');
      }

      return res.json();
    }

    const id = `upload-${Date.now()}`;
    const createdAt = Date.now();
    const localRecord = {
      id,
      ...record,
      alt: record.title,
      static: false,
      createdAt,
      imageUrl: await fileToDataUrl(file),
    };

    const items = readLocal();
    items.unshift(localRecord);
    writeLocal(items);
    return localRecord;
  }

  async function deletePhoto(id) {
    await init();

    if (getMode() === 'netlify') {
      const res = await fetch(`${apiBase()}/gallery-delete?id=${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: { 'X-Admin-Pin': SITE_CONFIG.adminPin },
      });
      if (!res.ok) throw new Error('Delete failed');
      return;
    }

    writeLocal(readLocal().filter(item => item.id !== id));
  }

  function fileToDataUrl(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  return { init, getMode, getAllPhotos, getUploadedPhotos, uploadPhoto, deletePhoto };
})();
