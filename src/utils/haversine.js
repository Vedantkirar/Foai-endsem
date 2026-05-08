/**
 * Calculates the great-circle distance between two points on the Earth's surface
 * given their latitude and longitude in degrees using the Haversine formula.
 *
 * @param {number} lat1 - Latitude of the first point
 * @param {number} lon1 - Longitude of the first point
 * @param {number} lat2 - Latitude of the second point
 * @param {number} lon2 - Longitude of the second point
 * @returns {number} Distance in kilometers
 */
export function calculateDistance(lat1, lon1, lat2, lon2) {
  const toRadian = (angle) => (Math.PI / 180) * angle;

  const R = 6371; // Earth's radius in kilometers
  const dLat = toRadian(lat2 - lat1);
  const dLon = toRadian(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadian(lat1)) *
      Math.cos(toRadian(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c;

  return distance;
}

/**
 * Calculates speed in km/h given two positions and the time difference in seconds.
 */
export function calculateSpeed(lat1, lon1, lat2, lon2, timeDiffSeconds) {
  if (timeDiffSeconds <= 0) return 0;
  const distance = calculateDistance(lat1, lon1, lat2, lon2);
  // speed = distance / time (in hours)
  const timeInHours = timeDiffSeconds / 3600;
  return distance / timeInHours;
}
