const AdminApp = (() => {
  const SESSION_KEY = 'ibr_admin_session';
  let selectedCategory = null;
  let selectedFile = null;
  let pinBuffer = '';

  function init() {
    bindPinKeypad();
    bindAdminControls();
    GalleryStore.init().then(() => {
      showStorageNotice();
      if (hasValidSession()) {
        showAdmin();
        loadUploadedList();
      } else {
        showPin();
      }
    });
  }

  function showStorageNotice() {
    const notice = document.getElementById('storage-notice');
    if (!notice) return;

    const mode = GalleryStore.getMode();
    if (mode === 'local') {
      notice.hidden = false;
      notice.textContent = 'Local demo mode: photos save to this browser only. Deploy to Netlify (or run npm run dev) so uploads are stored on the server and visible to everyone.';
    } else {
      notice.hidden = false;
      notice.textContent = 'Photos upload to the live site — they appear in the gallery and on the map for all visitors.';
      notice.style.background = '#e8f5e9';
      notice.style.borderColor = '#a5d6a7';
      notice.style.color = '#2e7d32';
    }
  }

  function hasValidSession() {
    try {
      const raw = sessionStorage.getItem(SESSION_KEY);
      if (!raw) return false;
      const session = JSON.parse(raw);
      return session.expires > Date.now();
    } catch {
      return false;
    }
  }

  function createSession() {
    const expires = Date.now() + SITE_CONFIG.sessionHours * 60 * 60 * 1000;
    sessionStorage.setItem(SESSION_KEY, JSON.stringify({ expires }));
  }

  function clearSession() {
    sessionStorage.removeItem(SESSION_KEY);
  }

  function showPin() {
    document.getElementById('pin-screen').hidden = false;
    document.getElementById('admin-screen').hidden = true;
    pinBuffer = '';
    updatePinDots();
  }

  function showAdmin() {
    document.getElementById('pin-screen').hidden = true;
    document.getElementById('admin-screen').hidden = false;
    renderCategoryButtons();
  }

  function updatePinDots() {
    const dots = document.querySelectorAll('.pin-dot');
    dots.forEach((dot, i) => {
      dot.classList.toggle('filled', i < pinBuffer.length);
    });
  }

  function bindPinKeypad() {
    document.querySelectorAll('.pin-key').forEach(key => {
      key.addEventListener('click', () => {
        const value = key.dataset.key;
        if (value === 'clear') {
          pinBuffer = '';
        } else if (value === 'enter') {
          tryLogin();
          return;
        } else if (pinBuffer.length < 6) {
          pinBuffer += value;
        }
        updatePinDots();
        if (pinBuffer.length === 6) tryLogin();
      });
    });
  }

  function tryLogin() {
    const error = document.getElementById('pin-error');
    if (pinBuffer === SITE_CONFIG.adminPin) {
      error.textContent = '';
      createSession();
      showAdmin();
      loadUploadedList();
      return;
    }
    error.textContent = 'Wrong PIN. Try again.';
    pinBuffer = '';
    updatePinDots();
    document.getElementById('pin-screen').classList.add('shake');
    setTimeout(() => document.getElementById('pin-screen').classList.remove('shake'), 400);
  }

  function renderCategoryButtons() {
    const container = document.getElementById('category-buttons');
    container.innerHTML = GALLERY_CATEGORIES.map(cat => `
      <button type="button" class="category-btn ${selectedCategory === cat.id ? 'selected' : ''}" data-category="${cat.id}">
        ${cat.label}
      </button>
    `).join('');

    container.querySelectorAll('.category-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        selectedCategory = btn.dataset.category;
        renderCategoryButtons();
        updateUploadState();
      });
    });
  }

  function bindAdminControls() {
    const fileInput = document.getElementById('photo-input');
    const preview = document.getElementById('photo-preview');
    const uploadBtn = document.getElementById('upload-btn');
    const lockBtn = document.getElementById('lock-btn');

    document.getElementById('take-photo-btn').addEventListener('click', () => {
      fileInput.setAttribute('capture', 'environment');
      fileInput.click();
    });
    document.getElementById('choose-photo-btn').addEventListener('click', () => {
      fileInput.removeAttribute('capture');
      fileInput.click();
    });

    fileInput.addEventListener('change', async () => {
      const file = fileInput.files[0];
      if (!file) return;

      try {
        selectedFile = await compressImage(file);
        preview.src = URL.createObjectURL(selectedFile);
        preview.hidden = false;
        document.getElementById('preview-placeholder').hidden = true;
        updateUploadState();
      } catch {
        showToast('Could not load that photo. Try another one.');
      }
    });

    uploadBtn.addEventListener('click', handleUpload);
    lockBtn.addEventListener('click', () => {
      clearSession();
      selectedFile = null;
      selectedCategory = null;
      fileInput.value = '';
      showPin();
    });
  }

  function updateUploadState() {
    const uploadBtn = document.getElementById('upload-btn');
    uploadBtn.disabled = !(selectedCategory && selectedFile);
  }

  async function handleUpload() {
    if (!selectedCategory || !selectedFile) return;

    const uploadBtn = document.getElementById('upload-btn');
    const progress = document.getElementById('upload-progress');
    const title = document.getElementById('photo-title').value.trim();
    const address = document.getElementById('photo-address').value.trim();
    const categoryLabel = getCategoryLabel(selectedCategory);

    uploadBtn.disabled = true;
    progress.hidden = false;
    progress.textContent = address ? 'Looking up address & uploading…' : 'Uploading…';

    try {
      const result = await GalleryStore.uploadPhoto(
        selectedFile,
        selectedCategory,
        title,
        `${categoryLabel} · New Upload`,
        address
      );

      selectedFile = null;
      selectedCategory = null;
      document.getElementById('photo-input').value = '';
      document.getElementById('photo-title').value = '';
      document.getElementById('photo-address').value = '';
      document.getElementById('photo-preview').hidden = true;
      document.getElementById('preview-placeholder').hidden = false;
      renderCategoryButtons();
      await loadUploadedList();

      if (address && result.lat != null) {
        showToast('Uploaded! Pinned to the project map.');
      } else if (address) {
        showToast('Uploaded to gallery. Could not find that address on the map — double-check spelling.');
      } else {
        showToast('Photo uploaded! It\'s live in the gallery.');
      }
    } catch (err) {
      console.error(err);
      showToast('Upload failed. Check your connection and try again.');
    } finally {
      progress.hidden = true;
      uploadBtn.disabled = false;
      updateUploadState();
    }
  }

  async function loadUploadedList() {
    const list = document.getElementById('uploaded-list');
    const photos = await GalleryStore.getUploadedPhotos();

    if (!photos.length) {
      list.innerHTML = '<p class="admin-empty">No uploads yet. Add your first job site photo above.</p>';
      return;
    }

    list.innerHTML = photos.map(photo => `
      <div class="uploaded-item">
        <img src="${photo.imageUrl}" alt="${photo.title}">
        <div class="uploaded-info">
          <strong>${escapeHtml(photo.title)}</strong>
          <span>${photo.lat != null ? '📍 On map' : escapeHtml(getCategoryLabel(photo.category))}${photo.address && photo.lat != null ? ` · ${escapeHtml(photo.address)}` : ''}</span>
        </div>
        <button type="button" class="delete-btn" data-id="${photo.id}" aria-label="Delete photo">✕</button>
      </div>
    `).join('');

    list.querySelectorAll('.delete-btn').forEach(btn => {
      btn.addEventListener('click', async () => {
        if (!confirm('Delete this photo from the gallery?')) return;
        btn.disabled = true;
        try {
          await GalleryStore.deletePhoto(btn.dataset.id);
          await loadUploadedList();
          showToast('Photo removed.');
        } catch {
          showToast('Could not delete. Try again.');
          btn.disabled = false;
        }
      });
    });
  }

  async function compressImage(file, maxWidth = 1600, quality = 0.82) {
    if (!file.type.startsWith('image/')) throw new Error('Not an image');

    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = e => {
        const img = new Image();
        img.onload = () => {
          let { width, height } = img;
          if (width > maxWidth) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          }
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          canvas.getContext('2d').drawImage(img, 0, 0, width, height);
          canvas.toBlob(
            blob => {
              if (!blob) {
                reject(new Error('Compression failed'));
                return;
              }
              resolve(new File([blob], 'photo.jpg', { type: 'image/jpeg' }));
            },
            'image/jpeg',
            quality
          );
        };
        img.onerror = reject;
        img.src = e.target.result;
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  function showToast(message) {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 3500);
  }

  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text || '';
    return div.innerHTML;
  }

  return { init };
})();

document.addEventListener('DOMContentLoaded', () => AdminApp.init());
