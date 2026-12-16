import {
  X,
  MapPin,
  Clock,
  Sparkles,
  Train,
  ShieldCheck,
  Sun,
  Navigation,
  Footprints,
} from 'lucide-react';
import {
  CATEGORIES,
  MOOD_TAG_LABELS,
  AMENITY_LABELS,
  SAFETY_LEVEL_LABELS,
} from '../data/mockPlaces';
import {
  formatDistance,
  estimateWalkTime,
  getGoogleMapsDirectionsUrl,
} from '../utils/geo';

export default function PlaceDetailModal({ place, userLocation, onClose }) {
  if (!place) return null;

  const categoryLabel =
    CATEGORIES.find((c) => c.id === place.category)?.label ?? place.category;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={place.name}
      onClick={onClose}
    >
      <div
        className="max-h-[88dvh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-[#FBF9F5] shadow-xl sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative h-48 w-full bg-[#F4EFE6]">
          <img
            src={place.photo_url}
            alt={place.name}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/20" />

          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่าง"
            className="absolute top-3 right-3 flex h-9 w-9 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur-xs hover:bg-black/75"
          >
            <X className="h-5 w-5" />
          </button>

          <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between gap-2">
            <div>
              <span className="inline-block rounded-full bg-[#2E6F40] px-2.5 py-0.5 text-[11px] font-semibold text-white">
                {categoryLabel} · ฟรี 0 บาท
              </span>
              <h2 className="mt-1.5 text-base font-bold leading-snug text-white drop-shadow-xs">
                {place.name}
              </h2>
            </div>
          </div>
        </div>

        <div className="space-y-3.5 p-4 text-xs text-[#1F2937]">
          {/* Location, Distance & Vote */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white p-3 shadow-xs">
            <div className="space-y-1">
              <div className="flex items-center gap-1.5 font-medium text-[#1F2937]">
                <MapPin className="h-3.5 w-3.5 text-[#2E6F40]" />
                <span>{place.zone_label}</span>
              </div>
              {place.distanceKm != null && (
                <div className="flex items-center gap-1.5 text-[11px] text-[#5B6472]">
                  <Footprints className="h-3.5 w-3.5 text-[#E68A2E]" />
                  <span>
                    ห่าง {formatDistance(place.distanceKm)} ({estimateWalkTime(place.distanceKm)})
                  </span>
                </div>
              )}
            </div>
            <span className="rounded-full bg-[#E8F2EB] px-3 py-1 text-xs font-semibold text-[#2E6F40]">
              👍 ตรงปก {place.verified_count} คน
            </span>
          </div>

          {/* Mood Tags */}
          <div className="flex flex-wrap gap-1.5">
            {place.mood_tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full bg-[#E8F2EB] px-2.5 py-1 text-[11px] font-medium text-[#2E6F40]"
              >
                #{MOOD_TAG_LABELS[tag] ?? tag}
              </span>
            ))}
          </div>

          {/* Cost Note */}
          <p className="rounded-xl border border-[#E8E2D6] bg-white px-3 py-2.5 leading-relaxed">
            <span className="font-semibold text-[#2E6F40]">ค่าใช้จ่าย: </span>
            {place.cost_note}
          </p>

          {/* Solo Tip */}
          <div className="flex items-start gap-2.5 rounded-xl bg-[#FDF1E4] p-3">
            <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[#E68A2E]" />
            <div>
              <p className="font-semibold text-[#9A5311]">เหมาะกับวันนี้ยังไง (ทิปส์มาคนเดียว)</p>
              <p className="mt-0.5 leading-relaxed text-[#1F2937]">{place.solo_tip}</p>
            </div>
          </div>

          {/* Transit & Hours & Safety */}
          <div className="space-y-2 rounded-xl border border-[#E8E2D6] bg-white p-3">
            <div className="flex items-start gap-2">
              <Train className="mt-0.5 h-4 w-4 shrink-0 text-[#2E6F40]" />
              <div>
                <span className="font-semibold">วิธีเดินทางประหยัด: </span>
                <span className="text-[#5B6472]">{place.transit_hint}</span>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#5B6472]" />
              <div>
                <span className="font-semibold">เวลาเปิด-ปิด: </span>
                <span className="text-[#5B6472]">{place.open_hours_text}</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {place.safety_level === 'safe_day_evening' ? (
                <ShieldCheck className="h-4 w-4 shrink-0 text-[#2E6F40]" />
              ) : (
                <Sun className="h-4 w-4 shrink-0 text-[#E68A2E]" />
              )}
              <span className="font-medium">
                {SAFETY_LEVEL_LABELS[place.safety_level]} · ช่วงน่าไป: {place.best_time_tag}
              </span>
            </div>
          </div>

          {/* Free Amenities */}
          <div>
            <p className="mb-1.5 text-[11px] font-semibold text-[#5B6472]">
              สิ่งอำนวยความสะดวกฟรี
            </p>
            <div className="flex flex-wrap gap-1.5">
              {place.amenities.map((amenity) => (
                <span
                  key={amenity}
                  className="rounded-lg border border-[#E8E2D6] bg-white px-2.5 py-1 text-[11px] text-[#1F2937]"
                >
                  {AMENITY_LABELS[amenity] ?? amenity}
                </span>
              ))}
            </div>
          </div>

          {/* Google Maps Navigation CTA */}
          <a
            href={getGoogleMapsDirectionsUrl(place, userLocation)}
            target="_blank"
            rel="noopener noreferrer"
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#E68A2E] py-3 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#CC741E]"
          >
            <Navigation className="h-4 w-4" />
            <span>นำทางไปที่นี่ (Google Maps)</span>
          </a>
        </div>
      </div>
    </div>
  );
}
