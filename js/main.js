document.addEventListener('DOMContentLoaded', () => {
  initHeader();
  initMobileNav();
  initGalleryFilters();
  initLightbox();
  initContactForm();
});

window.GalleryUI = {
  refresh() {
    initGalleryFilters();
    initLightbox();
  },
};

function initHeader() {
  const header = document.querySelector('.site-header');
  if (!header) return;

  const onScroll = () => {
    header.classList.toggle('scrolled', window.scrollY > 20);
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

function initMobileNav() {
  const toggle = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.nav-mobile');
  if (!toggle || !nav) return;

  toggle.addEventListener('click', () => {
    toggle.classList.toggle('active');
    nav.classList.toggle('open');
    document.body.style.overflow = nav.classList.contains('open') ? 'hidden' : '';
  });

  nav.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      toggle.classList.remove('active');
      nav.classList.remove('open');
      document.body.style.overflow = '';
    });
  });
}

function applyGalleryFilter(category) {
  const grid = document.getElementById('gallery-grid');
  if (!grid) return;

  grid.querySelectorAll('.gallery-item').forEach(item => {
    const match = category === 'all' || item.dataset.category === category;
    item.style.display = match ? '' : 'none';
  });
}

function initGalleryFilters() {
  const filters = document.querySelectorAll('.filter-btn');
  const grid = document.getElementById('gallery-grid');
  if (!filters.length || !grid) return;

  if (grid.dataset.filtersBound) {
    const active = document.querySelector('.filter-btn.active');
    applyGalleryFilter(active?.dataset.filter || 'all');
    return;
  }

  grid.dataset.filtersBound = 'true';

  filters.forEach(btn => {
    btn.addEventListener('click', () => {
      filters.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      applyGalleryFilter(btn.dataset.filter);
    });
  });
}

function initLightbox() {
  const lightbox = document.querySelector('.lightbox');
  const grid = document.getElementById('gallery-grid');
  if (!lightbox || !grid) return;

  const lightboxImg = lightbox.querySelector('img');
  const lightboxCaption = lightbox.querySelector('.lightbox-caption');
  const closeBtn = lightbox.querySelector('.lightbox-close');

  if (!grid.dataset.lightboxBound) {
    grid.dataset.lightboxBound = 'true';
    grid.addEventListener('click', e => {
      const item = e.target.closest('.gallery-item');
      if (!item) return;

      const img = item.querySelector('img');
      const title = item.querySelector('h4')?.textContent || '';
      const subtitle = item.querySelector('span')?.textContent || '';

      lightboxImg.src = img.src;
      lightboxImg.alt = img.alt;
      lightboxCaption.innerHTML = title
        ? `<strong>${title}</strong>${subtitle ? `<br><span>${subtitle}</span>` : ''}`
        : '';
      lightbox.classList.add('open');
      document.body.style.overflow = 'hidden';
    });
  }

  if (lightbox.dataset.bound) return;
  lightbox.dataset.bound = 'true';

  const close = () => {
    lightbox.classList.remove('open');
    document.body.style.overflow = '';
  };

  closeBtn?.addEventListener('click', close);
  lightbox.addEventListener('click', e => {
    if (e.target === lightbox) close();
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && lightbox.classList.contains('open')) close();
  });
}

function initContactForm() {
  const form = document.getElementById('contact-form');
  if (!form) return;

  const wrapper = form.closest('.contact-form');
  const success = wrapper?.querySelector('.form-success');
  const error = wrapper?.querySelector('.form-error');
  const submitBtn = form.querySelector('button[type="submit"]');

  form.addEventListener('submit', async e => {
    e.preventDefault();
    error?.classList.remove('show');
    success?.classList.remove('show');

    if (typeof isFormspreeConfigured === 'function' && !isFormspreeConfigured()) {
      if (error) {
        error.textContent = 'Online form is being set up. Please call (936) 206-6428 or email ironbridgeremodeling@gmail.com for now.';
        error.classList.add('show');
      }
      return;
    }

    const originalText = submitBtn?.textContent;
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Sending…';
    }

    try {
      const response = await fetch(`https://formspree.io/f/${SITE_CONFIG.contact.formspreeFormId}`, {
        method: 'POST',
        body: new FormData(form),
        headers: { Accept: 'application/json' },
      });

      if (response.ok) {
        success?.classList.add('show');
        form.reset();
        setTimeout(() => success?.classList.remove('show'), 8000);
      } else {
        throw new Error('Submit failed');
      }
    } catch {
      error?.classList.add('show');
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = originalText;
      }
    }
  });
}
