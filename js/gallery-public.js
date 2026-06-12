document.addEventListener('DOMContentLoaded', async () => {
  const grid = document.getElementById('gallery-grid');
  if (!grid) return;

  grid.innerHTML = '<p class="gallery-loading">Loading projects…</p>';

  GalleryStore.init();

  try {
    const photos = await GalleryStore.getAllPhotos();
    renderGalleryGrid(grid, photos);
    if (window.GalleryUI) window.GalleryUI.refresh();
  } catch (err) {
    grid.innerHTML = '<p class="gallery-loading">Unable to load gallery. Please refresh the page.</p>';
    console.error(err);
  }
});

function renderGalleryGrid(grid, photos) {
  if (!photos.length) {
    grid.innerHTML = '<p class="gallery-loading">No projects yet. Check back soon!</p>';
    return;
  }

  const fallbackImg = 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&q=80';

  grid.innerHTML = photos.map(photo => `
    <div class="gallery-item" data-category="${photo.category}">
      <img src="${photo.imageUrl}" alt="${photo.alt || photo.title}" loading="lazy" onerror="this.onerror=null;this.src='${fallbackImg}'">
      <div class="gallery-overlay">
        <h4>${escapeHtml(photo.title)}</h4>
        <span>${escapeHtml(photo.subtitle)}</span>
      </div>
    </div>
  `).join('');
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text || '';
  return div.innerHTML;
}
