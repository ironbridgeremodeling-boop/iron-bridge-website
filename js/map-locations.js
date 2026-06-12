/**
 * Assigns each gallery photo a stable random position inside the service area.
 * Same photo ID always lands in the same spot.
 */
function hashString(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) - hash) + str.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

function photoToLatLngInBounds(photoId, bounds) {
  const h1 = hashString(`${photoId}-lat`);
  const h2 = hashString(`${photoId}-lng`);

  const latFrac = (h1 % 10000) / 10000;
  const lngFrac = (h2 % 10000) / 10000;

  return {
    lat: bounds.south + latFrac * (bounds.north - bounds.south),
    lng: bounds.west + lngFrac * (bounds.east - bounds.west),
  };
}

function photoToLatLng(photoId, center, spreadMiles) {
  const h1 = hashString(`${photoId}-lat`);
  const h2 = hashString(`${photoId}-lng`);

  const angle = (h1 % 360) * (Math.PI / 180);
  const distance = ((h2 % 1000) / 1000) * spreadMiles;

  const latOffset = (distance / 69) * Math.cos(angle);
  const lngOffset = (distance / (69 * Math.cos((center.lat * Math.PI) / 180))) * Math.sin(angle);

  return {
    lat: center.lat + latOffset,
    lng: center.lng + lngOffset,
  };
}

function assignPhotoLocations(photos, mapConfig) {
  const bounds = mapConfig.bounds;

  return photos.map(photo => {
    if (photo.lat != null && photo.lng != null) {
      return {
        ...photo,
        position: { lat: photo.lat, lng: photo.lng },
      };
    }

    return {
      ...photo,
      position: bounds
        ? photoToLatLngInBounds(photo.id, bounds)
        : photoToLatLng(photo.id, mapConfig.center, mapConfig.spreadMiles || 12),
    };
  });
}

function getServiceBoundsLiteral(mapConfig) {
  const bounds = mapConfig.bounds;
  if (!bounds) return null;

  return {
    north: bounds.north,
    south: bounds.south,
    east: bounds.east,
    west: bounds.west,
  };
}
