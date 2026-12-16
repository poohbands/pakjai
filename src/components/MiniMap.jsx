import { useEffect, useRef } from 'react';
import L from 'leaflet';
import { CATEGORY_COLOR_MAP } from '../data/mockPlaces';

export default function MiniMap({ place }) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);

  useEffect(() => {
    if (!containerRef.current || !place) return;

    const map = L.map(containerRef.current, {
      center: [place.lat, place.lng],
      zoom: 15,
      zoomControl: false,
      attributionControl: false,
      dragging: false,
      scrollWheelZoom: false,
      doubleClickZoom: false,
      boxZoom: false,
      keyboard: false,
      tap: false,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
    }).addTo(map);

    const color = CATEGORY_COLOR_MAP[place.category] ?? '#2E6F40';
    const pinIcon = L.divIcon({
      className: 'pakjai-mini-pin',
      html: `
        <div style="
          width: 26px;
          height: 26px;
          border-radius: 9999px 9999px 9999px 4px;
          transform: rotate(-45deg);
          background: ${color};
          border: 2.5px solid #FFFFFF;
          box-shadow: 0 3px 8px rgba(31, 41, 55, 0.3);
          display: flex;
          align-items: center;
          justify-content: center;
        ">
          <div style="width: 7px; height: 7px; border-radius: 9999px; background: #FFFFFF; transform: rotate(45deg);"></div>
        </div>
      `,
      iconSize: [26, 26],
      iconAnchor: [13, 26],
    });

    L.marker([place.lat, place.lng], { icon: pinIcon }).addTo(map);
    mapRef.current = map;

    const timer = setTimeout(() => map.invalidateSize(), 120);

    return () => {
      clearTimeout(timer);
      map.remove();
      mapRef.current = null;
    };
  }, [place.id, place.lat, place.lng, place.category]);

  return (
    <div
      ref={containerRef}
      aria-label={`แผนที่ย่อยของ ${place.name}`}
      className="h-36 w-full overflow-hidden rounded-xl border border-[#E8E2D6] bg-[#F4EFE6]"
    />
  );
}
