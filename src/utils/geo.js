/**
 * Geolocation helpers, preset Bangkok zones, and Haversine distance calculations
 */

export const PRESET_ZONES = [
  { id: 'siam', label: 'สยาม / ปทุมวัน', lat: 13.7462, lng: 100.5347 },
  { id: 'asok', label: 'อโศก / คลองเตย', lat: 13.7367, lng: 100.5603 },
  { id: 'chatuchak', label: 'จตุจักร / หมอชิต', lat: 13.8025, lng: 100.5535 },
  { id: 'phranakhon', label: 'พระนคร / ราชดำเนิน', lat: 13.7563, lng: 100.5018 },
  { id: 'bangrak', label: 'บางรัก / เจริญกรุง', lat: 13.7262, lng: 100.5156 },
  { id: 'thonburi', label: 'ฝั่งธนฯ / อิสรภาพ', lat: 13.7432, lng: 100.4900 },
  { id: 'plk-mueang', label: 'ตัวเมืองพิษณุโลก (ริมน้ำน่าน)', lat: 16.8211, lng: 100.2608 },
  { id: 'plk-wangthong', label: 'วังทอง / บึงราชนก (พิษณุโลก)', lat: 16.8172, lng: 100.4310 },
  { id: 'plk-noenmaprang', label: 'เนินมะปราง / บ้านมุง (พิษณุโลก)', lat: 16.5623, lng: 100.7074 },
];

export const DEFAULT_LOCATION = {
  ...PRESET_ZONES[0],
  isGps: false,
};

/**
 * Calculate great-circle distance between two coordinates in kilometers (Haversine formula)
 */
export function haversineDistanceKm(lat1, lng1, lat2, lng2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371; // Earth radius in km
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/**
 * Format distance in Thai (meters if < 1 km, kilometers otherwise)
 */
export function formatDistance(km) {
  if (km == null || Number.isNaN(km)) return '';
  if (km < 1) {
    const meters = Math.max(50, Math.round((km * 1000) / 10) * 10);
    return `${meters} ม.`;
  }
  return `${km.toFixed(1)} กม.`;
}

/**
 * Estimate walking time at ~4.8 km/h (80 meters/min)
 */
export function estimateWalkTime(km) {
  if (km == null || Number.isNaN(km)) return '';
  const mins = Math.max(1, Math.round((km / 4.8) * 60));
  if (mins <= 25) {
    return `เดิน ~${mins} นาที`;
  }
  if (mins < 60) {
    return `เดิน ~${mins} นาที`;
  }
  const hrs = Math.floor(mins / 60);
  const rem = mins % 60;
  return rem > 0 ? `เดิน ~${hrs} ชม. ${rem} นาที` : `เดิน ~${hrs} ชม.`;
}

/**
 * Build Google Maps navigation URL
 */
export function getGoogleMapsDirectionsUrl(place, origin) {
  const params = new URLSearchParams({
    api: '1',
    destination: `${place.lat},${place.lng}`,
  });
  if (origin && origin.isGps) {
    params.set('origin', `${origin.lat},${origin.lng}`);
  }
  return `https://www.google.com/maps/dir/?${params.toString()}`;
}

/**
 * Reverse geocode coordinates into a concise Thai area/address label via OpenStreetMap Nominatim.
 * Returns null gracefully if offline, blocked, or timed out.
 */
export async function reverseGeocodeThai(lat, lng, signal) {
  try {
    const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(
      lat
    )}&lon=${encodeURIComponent(lng)}&accept-language=th&zoom=16`;
    const res = await fetch(url, {
      signal,
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) return null;
    const data = await res.json();
    const addr = data?.address;
    if (!addr) return null;

    const parts = [
      addr.suburb || addr.quarter || addr.neighbourhood || addr.village || addr.road,
      addr.city_district || addr.district || addr.county || addr.town,
      addr.city || addr.state || addr.province,
    ].filter(Boolean);

    const uniqueParts = [...new Set(parts)];
    if (uniqueParts.length > 0) {
      return uniqueParts.slice(0, 2).join(', ');
    }
    return data.display_name
      ? data.display_name.split(',').slice(0, 2).join(', ').trim()
      : null;
  } catch {
    return null;
  }
}
