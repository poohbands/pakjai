import { MapPin, Footprints, ChevronRight } from 'lucide-react';
import {
  CATEGORIES,
  CATEGORY_COLOR_MAP,
  MOOD_TAG_LABELS,
  AMENITY_LABELS,
} from '../data/mockPlaces';
import { formatDistance, estimateWalkTime } from '../utils/geo';

export default function PlaceCard({ place, onSelect }) {
  const categoryLabel =
    CATEGORIES.find((c) => c.id === place.category)?.label ?? place.category;
  const categoryColor = CATEGORY_COLOR_MAP[place.category] ?? '#2E6F40';

  return (
    <article
      onClick={() => onSelect?.(place)}
      className="cursor-pointer overflow-hidden rounded-2xl border border-[#E8E2D6] bg-white shadow-[0_2px_10px_rgba(31,41,55,0.04)] transition-all hover:border-[#2E6F40]/40 hover:shadow-[0_4px_16px_rgba(31,41,55,0.08)]"
    >
      <div className="relative h-36 w-full overflow-hidden bg-[#F4EFE6]">
        <img
          src={place.photo_url}
          alt={place.name}
          loading="lazy"
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />

        <div className="absolute top-3 left-3 flex flex-wrap items-center gap-1.5">
          <span
            className="rounded-full px-2.5 py-0.5 text-[11px] font-semibold text-white shadow-sm"
            style={{ backgroundColor: categoryColor }}
          >
            {categoryLabel}
          </span>
          <span className="rounded-full bg-[#FBF9F5]/95 px-2.5 py-0.5 text-[11px] font-semibold text-[#2E6F40] shadow-sm">
            ฟรี 0 บาท
          </span>
          {place.display_status === 'warned' && (
            <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-semibold text-amber-900 shadow-sm ring-1 ring-amber-300">
              ⚠️ มีข้อควรระวัง
            </span>
          )}
        </div>

        <div className="absolute right-3 bottom-2.5 rounded-full bg-black/60 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-xs">
          👍 ตรงปก {place.verified_count} คน
        </div>
      </div>

      <div className="space-y-2.5 p-3.5">
        <div>
          <h3 className="text-[15px] font-semibold leading-snug text-[#1F2937]">
            {place.name}
          </h3>
          <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#5B6472]">
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5 text-[#2E6F40]" />
              {place.zone_label}
            </span>
            {place.distanceKm != null && (
              <span className="inline-flex items-center gap-1 font-medium text-[#1F2937]">
                <Footprints className="h-3.5 w-3.5 text-[#E68A2E]" />
                {formatDistance(place.distanceKm)} · {estimateWalkTime(place.distanceKm)}
              </span>
            )}
          </div>
        </div>

        {/* Mood Tags */}
        <div className="flex flex-wrap gap-1.5">
          {place.mood_tags.map((tag) => (
            <span
              key={tag}
              className="rounded-full bg-[#E8F2EB] px-2.5 py-0.5 text-[11px] font-medium text-[#2E6F40]"
            >
              {MOOD_TAG_LABELS[tag] ?? tag}
            </span>
          ))}
        </div>

        {/* Free Amenities */}
        <div className="flex flex-wrap gap-1">
          {place.amenities.slice(0, 4).map((amenity) => (
            <span
              key={amenity}
              className="rounded-md border border-[#E8E2D6] bg-[#FBF9F5] px-2 py-0.5 text-[10px] text-[#5B6472]"
            >
              {AMENITY_LABELS[amenity] ?? amenity}
            </span>
          ))}
          {place.amenities.length > 4 && (
            <span className="rounded-md bg-[#F4EFE6] px-2 py-0.5 text-[10px] font-medium text-[#5B6472]">
              +{place.amenities.length - 4}
            </span>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-[#E8E2D6]/80 pt-2 text-[11px]">
          <span className="truncate pr-2 text-[#5B6472]">{place.cost_note}</span>
          <span className="inline-flex shrink-0 items-center font-semibold text-[#2E6F40]">
            ดูรายละเอียด
            <ChevronRight className="h-3.5 w-3.5" />
          </span>
        </div>
      </div>
    </article>
  );
}
