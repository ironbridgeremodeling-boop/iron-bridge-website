/**
 * Look up lat/lng for a street address (free, no API key).
 * Used when Gus optionally enters a job address on upload.
 */
async function geocodeAddress(address) {
  const query = address?.trim();
  if (!query) return null;

  const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json&limit=1&countrycodes=us`;

  const response = await fetch(url, {
    headers: {
      Accept: 'application/json',
      'User-Agent': 'IronBridgeRemodeling/1.0',
    },
  });

  if (!response.ok) return null;

  const results = await response.json();
  if (!results.length) return null;

  const hit = results[0];
  return {
    lat: parseFloat(hit.lat),
    lng: parseFloat(hit.lon),
  };
}
