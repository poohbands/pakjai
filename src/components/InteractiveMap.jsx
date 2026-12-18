import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { Maximize2, Minimize2, Crosshair } from 'lucide-react';
import { CATEGORIES, CATEGORY_COLOR_MAP } from '../data/mockPlaces';
import { formatDistance } from '../utils/geo';

function createCategoryPinIcon(color) {
  return L.divIcon({
    className: 'pakjai-map-pin',
    html: `
      <div style="
        width: 28px;
        height: 28px;
        border-radius: 9999px 9999px 9999px 4px;
        transform: rotate(-45deg);
        background: ${color};
        border: 2.5px solid #FFFFFF;
        box-shadow: 0 3px 8px rgba(31, 41, 55, 0.28);
        display: flex;
        align-items: center;
        justify-content: center;
      ">
        <div style="
          width: 8px;
          height: 8px;
          border-radius: 9999px;
          background: #FFFFFF;
          transform: rotate(45deg);
        "></div>
      </div>
    `,
    iconSize: [28, 28],
    iconAnchor: [14, 28],
    popupAnchor: [0, -28],
  });
}

const USER_DOT_ICON = L.divIcon({
  className: '',
  html: '<div class="pakjai-user-dot"></div>',
  iconSize: [16, 16],
  iconAnchor: [8, 8],
});

const LEGEND_CATEGORIES = CATEGORIES.filter((c) => c.id !== 'all');

export default function InteractiveMap({
  places,
  userLocation,
  onSelectPlace,
}) {
  const mapContainerRef = useRef(null);
  const mapRef = useRef(null);
  const markersLayerRef = useRef(null);
  const userMarkerRef = useRef(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Initialize Leaflet map once
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: [userLocation.lat, userLocation.lng],
      zoom: 13,
      zoomControl: false,
      attributionControl: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap',
      maxZoom: 19,
    }).addTo(map);

    L.control.zoom({ position: 'bottomright' }).addTo(map);

    markersLayerRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      markersLayerRef.current = null;
      userMarkerRef.current = null;
    };
  }, []);

  // Update user origin marker & smoothly pan when location changes
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !userLocation) return;

    const tooltipLabel = userLocation.isGps
      ? `ตำแหน่งของคุณ: ${userLocation.label}`
      : `ย่าน: ${userLocation.label}`;

    if (userMarkerRef.current) {
      userMarkerRef.current.setLatLng([userLocation.lat, userLocation.lng]);
      userMarkerRef.current.setTooltipContent(tooltipLabel);
    } else {
      userMarkerRef.current = L.marker([userLocation.lat, userLocation.lng], {
        icon: USER_DOT_ICON,
        zIndexOffset: 500,
      })
        .bindTooltip(tooltipLabel, { direction: 'top', offset: [0, -8] })
        .addTo(map);
    }

    map.setView([userLocation.lat, userLocation.lng], map.getZoom(), {
      animate: true,
    });
  }, [userLocation]);

  // Render filtered place markers (only is_active && display_status !== 'hidden_auto')
  useEffect(() => {
    const layer = markersLayerRef.current;
    if (!layer) return;

    layer.clearLayers();

    const visiblePlaces = places.filter(
      (p) => p.is_active === true && p.display_status !== 'hidden_auto'
    );

    visiblePlaces.forEach((place) => {
      const color = CATEGORY_COLOR_MAP[place.category] ?? '#2E6F40';
      const categoryLabel =
        CATEGORIES.find((c) => c.id === place.category)?.label ?? place.category;

      const marker = L.marker([place.lat, place.lng], {
        icon: createCategoryPinIcon(color),
      });

      // Build popup DOM safely so button click invokes React callback
      const popupEl = document.createElement('div');
      popupEl.style.minWidth = '185px';
      popupEl.style.maxWidth = '230px';

      const badge = document.createElement('span');
      badge.textContent = categoryLabel;
      badge.style.display = 'inline-block';
      badge.style.fontSize = '10px';
      badge.style.fontWeight = '600';
      badge.style.color = '#FFFFFF';
      badge.style.background = color;
      badge.style.padding = '2px 8px';
      badge.style.borderRadius = '9999px';
      badge.style.marginBottom = '5px';

      const title = document.createElement('div');
      title.textContent = place.name;
      title.style.fontSize = '13px';
      title.style.fontWeight = '600';
      title.style.color = '#1F2937';
      title.style.marginBottom = '4px';

      const meta = document.createElement('div');
      const distText =
        place.distanceKm != null ? ` · ${formatDistance(place.distanceKm)}` : '';
      meta.textContent = `${place.zone_label}${distText}`;
      meta.style.fontSize = '11px';
      meta.style.color = '#5B6472';
      meta.style.marginBottom = '8px';

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = 'ดูรายละเอียด';
      btn.style.width = '100%';
      btn.style.background = '#2E6F40';
      btn.style.color = '#FFFFFF';
      btn.style.border = 'none';
      btn.style.borderRadius = '8px';
      btn.style.padding = '6px 10px';
      btn.style.fontSize = '12px';
      btn.style.fontWeight = '600';
      btn.style.cursor = 'pointer';
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        onSelectPlace?.(place);
      });

      popupEl.appendChild(badge);
      popupEl.appendChild(title);
      popupEl.appendChild(meta);
      popupEl.appendChild(btn);

      marker.bindPopup(popupEl);
      marker.addTo(layer);
    });
  }, [places, onSelectPlace]);

  // Recalculate Leaflet container dimensions when toggling fullscreen or resizing window
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const handleResize = () => map.invalidateSize();
    const timer = setTimeout(handleResize, 120);
    window.addEventListener('resize', handleResize);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('resize', handleResize);
    };
  }, [isFullscreen]);

  const handleRecenter = () => {
    if (!mapRef.current || !userLocation) return;
    mapRef.current.flyTo([userLocation.lat, userLocation.lng], 13, {
      duration: 0.6,
    });
  };

  return (
    <section
      aria-label="แผนที่พิกัดนั่งพักฟรี"
      className={
        isFullscreen
          ? 'fixed inset-0 z-50 flex flex-col bg-[#FBF9F5]'
          : 'overflow-hidden rounded-2xl border border-[#E8E2D6] bg-white shadow-xs'
      }
    >
      {/* Map Top Controls Bar */}
      <div className="flex items-center justify-between border-b border-[#E8E2D6] bg-[#FBF9F5] px-3 py-2">
        <div className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-[#2E6F40]" />
          <span className="text-xs font-semibold text-[#1F2937]">
            แผนที่พิกัดพักใจ ({places.length} จุด)
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleRecenter}
            title="กลับไปตำแหน่งปัจจุบัน"
            aria-label="กลับไปตำแหน่งปัจจุบัน"
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1 rounded-xl border border-[#E8E2D6] bg-white px-2.5 py-1.5 text-[11px] font-medium text-[#5B6472] hover:text-[#1F2937]"
          >
            <Crosshair className="h-4 w-4 text-[#2E6F40]" />
            <span className="hidden sm:inline">จุดเริ่มต้น</span>
          </button>

          <button
            type="button"
            onClick={() => setIsFullscreen((prev) => !prev)}
            className="inline-flex min-h-[44px] items-center gap-1 rounded-xl bg-[#2E6F40] px-3 py-1.5 text-[11px] font-semibold text-white transition-colors hover:bg-[#235731]"
          >
            {isFullscreen ? (
              <>
                <Minimize2 className="h-3.5 w-3.5" />
                <span>ย่อแผนที่</span>
              </>
            ) : (
              <>
                <Maximize2 className="h-3.5 w-3.5" />
                <span>เปิดดูแผนที่เต็มจอ</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Leaflet Map Canvas */}
      <div
        ref={mapContainerRef}
        className={isFullscreen ? 'w-full flex-1' : 'h-60 w-full md:h-80 lg:h-[520px]'}
      />

      {/* Category Color Legend */}
      <div className="no-scrollbar flex items-center gap-2.5 overflow-x-auto border-t border-[#E8E2D6] bg-[#FBF9F5] px-3 py-2">
        {LEGEND_CATEGORIES.map((cat) => (
          <span
            key={cat.id}
            className="inline-flex shrink-0 items-center gap-1.5 text-[11px] text-[#5B6472]"
          >
            <span
              className="h-2.5 w-2.5 rounded-full border border-white shadow-xs"
              style={{ backgroundColor: cat.color }}
            />
            {cat.label}
          </span>
        ))}
      </div>
    </section>
  );
}
