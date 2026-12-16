import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { LocateFixed, Loader2, MapPin } from 'lucide-react';

const PICKER_PIN_ICON = L.divIcon({
  className: 'pakjai-picker-pin',
  html: `
    <div style="
      width: 32px;
      height: 32px;
      border-radius: 9999px 9999px 9999px 4px;
      transform: rotate(-45deg);
      background: #E68A2E;
      border: 3px solid #FFFFFF;
      box-shadow: 0 4px 12px rgba(31, 41, 55, 0.35);
      display: flex;
      align-items: center;
      justify-content: center;
    ">
      <div style="width: 9px; height: 9px; border-radius: 9999px; background: #FFFFFF; transform: rotate(45deg);"></div>
    </div>
  `,
  iconSize: [32, 32],
  iconAnchor: [16, 32],
});

export default function LocationPickerMap({ lat, lng, onChange }) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const markerRef = useRef(null);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [gpsError, setGpsError] = useState('');

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [lat, lng],
      zoom: 14,
      zoomControl: false,
      attributionControl: false,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
    }).addTo(map);

    L.control.zoom({ position: 'bottomright' }).addTo(map);

    const marker = L.marker([lat, lng], {
      icon: PICKER_PIN_ICON,
      draggable: true,
    }).addTo(map);

    marker.on('dragend', () => {
      const pos = marker.getLatLng();
      onChange(Number(pos.lat.toFixed(6)), Number(pos.lng.toFixed(6)));
    });

    map.on('click', (e) => {
      const { lat: nextLat, lng: nextLng } = e.latlng;
      marker.setLatLng([nextLat, nextLng]);
      onChange(Number(nextLat.toFixed(6)), Number(nextLng.toFixed(6)));
    });

    mapRef.current = map;
    markerRef.current = marker;

    const timer = setTimeout(() => map.invalidateSize(), 120);

    return () => {
      clearTimeout(timer);
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
  }, []);

  // Keep marker synced if parent updates lat/lng (e.g. via GPS button)
  useEffect(() => {
    if (!mapRef.current || !markerRef.current) return;
    const current = markerRef.current.getLatLng();
    if (
      Math.abs(current.lat - lat) > 0.00001 ||
      Math.abs(current.lng - lng) > 0.00001
    ) {
      markerRef.current.setLatLng([lat, lng]);
      mapRef.current.flyTo([lat, lng], 15, { duration: 0.5 });
    }
  }, [lat, lng]);

  const handleUseMyLocation = () => {
    if (!navigator.geolocation) {
      setGpsError('เบราว์เซอร์นี้ไม่รองรับ GPS กรุณาแตะหรือลากหมุดบนแผนที่แทน');
      return;
    }

    setGpsLoading(true);
    setGpsError('');

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const nextLat = Number(pos.coords.latitude.toFixed(6));
        const nextLng = Number(pos.coords.longitude.toFixed(6));
        onChange(nextLat, nextLng);
        setGpsLoading(false);
      },
      () => {
        setGpsLoading(false);
        setGpsError('ไม่สามารถเข้าถึงตำแหน่ง GPS ได้ ลองแตะหรือลากหมุดบนแผนที่แทนนะ');
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1 text-[11px] text-[#5B6472]">
          <MapPin className="h-3.5 w-3.5 text-[#E68A2E]" />
          แตะแผนที่หรือลากหมุดสีส้มเพื่อปรับพิกัด
        </span>
        <button
          type="button"
          onClick={handleUseMyLocation}
          disabled={gpsLoading}
          className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-[#2E6F40]/30 bg-[#E8F2EB] px-2.5 py-1.5 text-[11px] font-semibold text-[#2E6F40] transition-colors hover:bg-[#d8ebde] disabled:opacity-60"
        >
          {gpsLoading ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <LocateFixed className="h-3.5 w-3.5" />
          )}
          <span>ใช้ตำแหน่งปัจจุบันของฉัน</span>
        </button>
      </div>

      <div
        ref={containerRef}
        className="h-48 w-full overflow-hidden rounded-2xl border border-[#E8E2D6] bg-[#F4EFE6]"
      />

      <div className="flex items-center justify-between text-[11px] text-[#5B6472]">
        <span>
          พิกัดที่ปัก: <strong className="text-[#1F2937]">{lat.toFixed(5)}, {lng.toFixed(5)}</strong>
        </span>
      </div>

      {gpsError && (
        <p className="rounded-xl bg-[#FDF1E4] px-3 py-1.5 text-[11px] text-[#9A5311]">
          {gpsError}
        </p>
      )}
    </div>
  );
}
