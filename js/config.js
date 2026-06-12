/**
 * Site configuration — update these values before going live.
 * ADMIN PIN: Change adminPin to any 6-digit number Gus can remember.
 */
const SITE_CONFIG = {
  adminPin: '111111',
  sessionHours: 24,

  contact: {
    phone: '9362066428',
    phoneDisplay: '(936) 206-6428',
    email: 'ironbridgeremodeling@gmail.com',
    formspreeFormId: 'xzdqjwae',
  },

  // Gallery uploads — stored on Netlify via serverless functions (see netlify/functions/)
  gallery: {
    apiBase: '/.netlify/functions',
    useNetlify: true,
  },

  // Project map — centered on Conroe / The Woodlands service area
  map: {
    center: { lat: 30.234, lng: -95.473 },
    zoom: 11,
    bounds: {
      north: 30.36,
      south: 30.12,
      west: -95.56,
      east: -95.38,
    },
  },
};

function isFormspreeConfigured() {
  const id = SITE_CONFIG.contact?.formspreeFormId;
  return id && !id.startsWith('YOUR_');
}
