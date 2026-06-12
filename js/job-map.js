const JobMap = (() => {
  let map = null;
  let markers = [];
  let mapConfigRef = null;

  async function init() {
    const container = document.getElementById('job-map');
    if (!container) return;

    const fallback = document.getElementById('job-map-fallback');
    mapConfigRef = SITE_CONFIG.map || {};

    try {
      await GalleryStore.init();
      const photos = await GalleryStore.getAllPhotos();
      const jobs = assignPhotoLocations(photos, mapConfigRef);

      if (!jobs.length) {
        if (fallback) {
          fallback.hidden = false;
          fallback.textContent = 'No project photos yet. Upload jobs via admin to see them on the map.';
        }
        return;
      }

      await initMap(container, jobs, mapConfigRef, fallback);

      const fitBtn = document.getElementById('map-fit-jobs');
      if (fitBtn) fitBtn.addEventListener('click', () => fitMapToJobs(mapConfigRef));
    } catch (err) {
      console.error(err);
      if (fallback) {
        fallback.hidden = false;
        fallback.textContent = 'Could not load the map. Please refresh the page.';
      }
    }
  }

  function hideFallback(fallback) {
    if (!fallback) return;
    fallback.hidden = true;
    fallback.style.display = 'none';
  }

  async function initMap(container, jobs, mapConfig, fallback) {
    await loadLeaflet();
    hideFallback(fallback);
    container.classList.add('job-map--leaflet');

    map = L.map(container, {
      zoomControl: true,
      scrollWheelZoom: true,
    });

    L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/">CARTO</a>',
      subdomains: 'abcd',
      maxZoom: 19,
    }).addTo(map);

    markers = jobs.map(job => {
      const icon = L.divIcon({
        className: 'job-map-marker-wrap',
        html: `<div class="job-map-marker"><img src="${escapeAttr(job.imageUrl)}" alt="${escapeAttr(job.title)}"></div>`,
        iconSize: [72, 72],
        iconAnchor: [36, 72],
      });

      const marker = L.marker([job.position.lat, job.position.lng], { icon }).addTo(map);
      marker.bindPopup(buildJobPopupHtml(job), { maxWidth: 320, className: 'job-map-popup' });
      return { marker, job };
    });

    fitMapToJobs(mapConfig);

    requestAnimationFrame(() => {
      map.invalidateSize();
      fitMapToJobs(mapConfig);
    });
  }

  function buildJobPopupHtml(job) {
    const addressLine = job.address
      ? `<p class="job-info-address">${escapeHtml(job.address)}</p>`
      : '';

    return `
      <div class="job-info-window">
        <img src="${job.imageUrl}" alt="${escapeAttr(job.title)}">
        <h4>${escapeHtml(job.title)}</h4>
        <p>${escapeHtml(job.subtitle)}</p>
        ${addressLine}
        <span class="job-info-category">${escapeHtml(getCategoryLabel(job.category))}</span>
      </div>
    `;
  }

  function fitMapToJobs(mapConfig) {
    if (!map || !markers.length) return;

    const serviceBounds = getServiceBoundsLiteral(mapConfig);

    if (serviceBounds) {
      map.fitBounds(
        [[serviceBounds.south, serviceBounds.west], [serviceBounds.north, serviceBounds.east]],
        { padding: [60, 60] }
      );
    } else {
      map.setView([mapConfig.center.lat, mapConfig.center.lng], mapConfig.zoom || 11);
    }

    const maxZoom = mapConfig.maxFitZoom || 12;
    if (map.getZoom() > maxZoom) map.setZoom(maxZoom);
  }

  function loadLeaflet() {
    if (window.L) return Promise.resolve();

    return new Promise((resolve, reject) => {
      const loadScript = () => {
        const script = document.createElement('script');
        script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
        script.async = true;
        script.onload = resolve;
        script.onerror = () => reject(new Error('Leaflet failed to load'));
        document.head.appendChild(script);
      };

      if (document.getElementById('leaflet-css')) {
        loadScript();
        return;
      }

      const link = document.createElement('link');
      link.id = 'leaflet-css';
      link.rel = 'stylesheet';
      link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
      link.onload = loadScript;
      link.onerror = () => reject(new Error('Leaflet CSS failed to load'));
      document.head.appendChild(link);
    });
  }

  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text || '';
    return div.innerHTML;
  }

  function escapeAttr(text) {
    return escapeHtml(text).replace(/"/g, '&quot;');
  }

  return { init };
})();

document.addEventListener('DOMContentLoaded', () => JobMap.init());
