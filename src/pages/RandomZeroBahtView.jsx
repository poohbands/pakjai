import { useState, useMemo, useEffect } from 'react';
import {
  Sparkles,
  Shuffle,
  Navigation,
  MapPin,
  Footprints,
  Train,
  Clock,
  ShieldCheck,
  Sun,
} from 'lucide-react';
import {
  CATEGORIES,
  CATEGORY_COLOR_MAP,
  QUICK_MOODS,
  MOOD_TAG_LABELS,
  AMENITY_LABELS,
  SAFETY_LEVEL_LABELS,
} from '../data/mockPlaces';
import {
  formatDistance,
  estimateWalkTime,
  getGoogleMapsDirectionsUrl,
} from '../utils/geo';

function pickRandomExcluding(list, excludeId) {
  if (list.length === 0) return null;
  if (list.length === 1) return list[0];
  const pool = list.filter((p) => p.id !== excludeId);
  const target = pool.length > 0 ? pool : list;
  return target[Math.floor(Math.random() * target.length)];
}

export default function RandomZeroBahtView({
  places,
  userLocation,
  selectedMood,
  onSelectMood,
  onSelectPlace,
}) {
  // Strictly eligible: is_active === true, display_status === 'normal' (never warned or hidden_auto), and matches active mood
  const eligiblePlaces = useMemo(() => {
    return places.filter((place) => {
      if (place.is_active !== true) return false;
      if (place.display_status !== 'normal') return false;
      if (selectedMood && !place.mood_tags.includes(selectedMood)) {
        return false;
      }
      return true;
    });
  }, [places, selectedMood]);

  const [pickedId, setPickedId] = useState(() => {
    const initial = pickRandomExcluding(eligiblePlaces, null);
    return initial?.id ?? null;
  });

  // If mood filter changes and current pick is no longer eligible, pick a new eligible one
  useEffect(() => {
    const stillValid = eligiblePlaces.some((p) => p.id === pickedId);
    if (!stillValid) {
      const next = pickRandomExcluding(eligiblePlaces, pickedId);
      setPickedId(next?.id ?? null);
    }
  }, [eligiblePlaces, pickedId]);

  const currentPlace = useMemo(
    () => eligiblePlaces.find((p) => p.id === pickedId) ?? eligiblePlaces[0] ?? null,
    [eligiblePlaces, pickedId]
  );

  const handleReroll = () => {
    const next = pickRandomExcluding(eligiblePlaces, currentPlace?.id ?? null);
    if (next) {
      setPickedId(next.id);
    }
  };

  const categoryLabel = currentPlace
    ? CATEGORIES.find((c) => c.id === currentPlace.category)?.label ??
      currentPlace.category
    : '';
  const categoryColor = currentPlace
    ? CATEGORY_COLOR_MAP[currentPlace.category] ?? '#2E6F40'
    : '#2E6F40';

  return (
    <div className="space-y-4">
      {/* Header */}
      <header className="space-y-1">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-[#FDF1E4] px-3 py-1 text-xs font-semibold text-[#E68A2E]">
          <Sparkles className="h-3.5 w-3.5" />
          <span>สุ่มพิกัด 0 บาท (คัดเฉพาะสถานะปกติ)</span>
        </div>
        <h1 className="text-xl font-bold text-[#1F2937]">
          วันนี้ไปนั่งพักที่นี่กันไหม?
        </h1>
        <p className="text-xs leading-relaxed text-[#5B6472]">
          สุ่มจากสถานที่นั่งฟรีที่ตรงกับอารมณ์ของคุณ ({eligiblePlaces.length} แห่งที่พร้อมให้พักใจ)
        </p>
      </header>

      {/* Mood Filter Pills (synced with Home screen) */}
      <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-0.5">
        <button
          type="button"
          onClick={() => onSelectMood(null)}
          className={`shrink-0 rounded-full px-3 py-1.5 text-[11px] font-semibold transition-colors ${
            selectedMood === null
              ? 'bg-[#2E6F40] text-white'
              : 'border border-[#E8E2D6] bg-white text-[#5B6472]'
          }`}
        >
          ทุกอารมณ์
        </button>
        {QUICK_MOODS.map((mood) => {
          const active = selectedMood === mood.id;
          return (
            <button
              key={mood.id}
              type="button"
              onClick={() => onSelectMood(active ? null : mood.id)}
              className={`shrink-0 rounded-full px-3 py-1.5 text-[11px] font-semibold transition-colors ${
                active
                  ? 'bg-[#2E6F40] text-white'
                  : 'border border-[#E8E2D6] bg-white text-[#5B6472]'
              }`}
            >
              {mood.label}
            </button>
          );
        })}
      </div>

      {/* Large Result Card */}
      {!currentPlace ? (
        <div className="rounded-2xl border border-[#E8E2D6] bg-white p-6 text-center text-xs text-[#5B6472]">
          ไม่มีสถานที่สถานะปกติในอารมณ์ที่เลือก ลองกดเลือก "ทุกอารมณ์" ดูนะ
        </div>
      ) : (
        <article className="overflow-hidden rounded-3xl border border-[#E8E2D6] bg-white shadow-[0_6px_24px_rgba(31,41,55,0.07)] lg:grid lg:grid-cols-12">
          {/* Hero Photo */}
          <div className="relative h-52 w-full bg-[#F4EFE6] lg:col-span-6 lg:h-auto lg:min-h-[420px]">
            <img
              src={currentPlace.photo_url}
              alt={currentPlace.name}
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/15 to-transparent" />

            <div className="absolute top-3 left-3 flex items-center gap-1.5">
              <span
                className="rounded-full px-3 py-1 text-[11px] font-semibold text-white shadow-sm"
                style={{ backgroundColor: categoryColor }}
              >
                {categoryLabel}
              </span>
              <span className="rounded-full bg-[#FBF9F5]/95 px-2.5 py-1 text-[11px] font-semibold text-[#2E6F40]">
                ฟรี 0 บาท
              </span>
            </div>

            <div className="absolute right-3 top-3 rounded-full bg-black/55 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-xs">
              👍 ตรงปก {currentPlace.verified_count} คน
            </div>

            <div className="absolute right-4 bottom-3 left-4 text-white">
              <h2 className="text-lg font-bold leading-snug drop-shadow-xs">
                {currentPlace.name}
              </h2>
              <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-white/90">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5" />
                  {currentPlace.zone_label}
                </span>
                <span className="inline-flex items-center gap-1 font-medium text-[#FDE68A]">
                  <Footprints className="h-3.5 w-3.5" />
                  {formatDistance(currentPlace.distanceKm)} ·{' '}
                  {estimateWalkTime(currentPlace.distanceKm)}
                </span>
              </div>
            </div>
          </div>

          {/* Details Body */}
          <div className="space-y-3.5 p-4 text-xs text-[#1F2937] lg:col-span-6 lg:p-6">
            {/* Why it fits today (solo_tip) */}
            <div className="rounded-2xl bg-[#FDF1E4] p-3.5">
              <p className="flex items-center gap-1.5 text-xs font-bold text-[#9A5311]">
                <Sparkles className="h-4 w-4 text-[#E68A2E]" />
                ทำไมที่นี่ถึงเหมาะกับวันนี้
              </p>
              <p className="mt-1.5 leading-relaxed text-[#1F2937]">
                {currentPlace.solo_tip}
              </p>
            </div>

            {/* Budget transit */}
            <div className="flex items-start gap-2.5 rounded-2xl border border-[#E8E2D6] bg-[#FBF9F5] p-3">
              <Train className="mt-0.5 h-4 w-4 shrink-0 text-[#2E6F40]" />
              <div>
                <p className="font-semibold text-[#1F2937]">วิธีเดินทางประหยัด</p>
                <p className="mt-0.5 leading-relaxed text-[#5B6472]">
                  {currentPlace.transit_hint}
                </p>
              </div>
            </div>

            {/* Open hours & safety */}
            <div className="grid grid-cols-1 gap-2 rounded-2xl border border-[#E8E2D6] p-3">
              <div className="flex items-start gap-2">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#5B6472]" />
                <div>
                  <span className="font-semibold">เวลาเปิด-ปิด: </span>
                  <span className="text-[#5B6472]">{currentPlace.open_hours_text}</span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {currentPlace.safety_level === 'safe_day_evening' ? (
                  <ShieldCheck className="h-4 w-4 shrink-0 text-[#2E6F40]" />
                ) : (
                  <Sun className="h-4 w-4 shrink-0 text-[#E68A2E]" />
                )}
                <span className="font-medium text-[#1F2937]">
                  {SAFETY_LEVEL_LABELS[currentPlace.safety_level]} · ช่วงดี:{' '}
                  {currentPlace.best_time_tag}
                </span>
              </div>
            </div>

            {/* Mood & Amenities */}
            <div className="flex flex-wrap gap-1.5">
              {currentPlace.mood_tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full bg-[#E8F2EB] px-2.5 py-0.5 text-[11px] font-medium text-[#2E6F40]"
                >
                  {MOOD_TAG_LABELS[tag] ?? tag}
                </span>
              ))}
              {currentPlace.amenities.map((amenity) => (
                <span
                  key={amenity}
                  className="rounded-full border border-[#E8E2D6] bg-[#FBF9F5] px-2.5 py-0.5 text-[11px] text-[#5B6472]"
                >
                  {AMENITY_LABELS[amenity] ?? amenity}
                </span>
              ))}
            </div>

            {/* Action Buttons */}
            <div className="space-y-2 pt-1">
              <a
                href={getGoogleMapsDirectionsUrl(currentPlace, userLocation)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#2E6F40] py-3 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#235731]"
              >
                <Navigation className="h-4 w-4" />
                <span>นำทางไปที่นี่ (Google Maps)</span>
              </a>

              <button
                type="button"
                onClick={handleReroll}
                disabled={eligiblePlaces.length <= 1}
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#E68A2E] py-3 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#CC741E] active:scale-[0.99] disabled:opacity-50"
              >
                <Shuffle className="h-4 w-4" />
                <span>สุ่มใหม่อีกครั้ง</span>
              </button>

              {onSelectPlace && (
                <button
                  type="button"
                  onClick={() => onSelectPlace(currentPlace)}
                  className="w-full rounded-2xl border border-[#E8E2D6] bg-[#FBF9F5] py-2.5 text-xs font-semibold text-[#2E6F40] transition-colors hover:bg-[#E8F2EB]"
                >
                  ดูรายละเอียดเต็ม &amp; โหวตเช็กอินชุมชน
                </button>
              )}
            </div>
          </div>
        </article>
      )}
    </div>
  );
}
