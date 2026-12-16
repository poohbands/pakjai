import { useState, useMemo } from 'react';
import {
  Leaf,
  MapPin,
  LocateFixed,
  Sparkles,
  ArrowRight,
  Wind,
  BookOpen,
  Users,
  ChevronDown,
  Loader2,
  ShieldCheck,
} from 'lucide-react';
import { QUICK_MOODS } from '../data/mockPlaces';
import { PRESET_ZONES } from '../utils/geo';
import InteractiveMap from '../components/InteractiveMap';
import PlaceCard from '../components/PlaceCard';
import InstallGuideBanner from '../components/InstallGuideBanner';

const MOOD_ICONS = {
  breezy: Wind,
  quiet: BookOpen,
  solo_friendly: Users,
};

export default function ExploreView({
  places,
  userLocation,
  onLocationChange,
  selectedMood,
  onSelectMood,
  onGoRandom,
  onSelectPlace,
  onOpenAdmin,
  adminQueueCount = 0,
}) {
  const [showZonePicker, setShowZonePicker] = useState(false);
  const [gpsStatus, setGpsStatus] = useState('idle'); // idle | loading | error
  const [gpsError, setGpsError] = useState('');

  const handleUseGps = () => {
    if (!navigator.geolocation) {
      setGpsStatus('error');
      setGpsError('เบราว์เซอร์นี้ไม่รองรับ GPS กรุณาเลือกย่านแทน');
      return;
    }

    setGpsStatus('loading');
    setGpsError('');

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        onLocationChange({
          id: 'gps',
          label: 'ตำแหน่ง GPS ปัจจุบัน',
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          isGps: true,
        });
        setGpsStatus('idle');
        setShowZonePicker(false);
      },
      () => {
        setGpsStatus('error');
        setGpsError('ไม่สามารถเข้าถึง GPS ได้ สามารถกด "เปลี่ยนย่าน" เพื่อเลือกโซนตั้งต้นแทน');
      },
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 60000 }
    );
  };

  const handlePickZone = (zone) => {
    onLocationChange({ ...zone, isGps: false });
    setGpsError('');
    setShowZonePicker(false);
  };

  const handleToggleMood = (moodId) => {
    onSelectMood(selectedMood === moodId ? null : moodId);
  };

  // Filter visible places (is_active && display_status !== 'hidden_auto' + mood) and sort by Haversine distance
  const visibleSortedPlaces = useMemo(() => {
    return places
      .filter((place) => {
        if (place.is_active !== true) return false;
        if (place.display_status === 'hidden_auto') return false;
        if (selectedMood && !place.mood_tags.includes(selectedMood)) {
          return false;
        }
        return true;
      })
      .sort((a, b) => (a.distanceKm ?? 0) - (b.distanceKm ?? 0));
  }, [places, selectedMood]);

  return (
    <div className="space-y-4 md:space-y-6">
      {/* 1. Mobile Header (Desktop uses DesktopTopNav) */}
      <header className="flex items-center justify-between gap-2 md:hidden">
        <div className="flex items-center gap-2.5">
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#2E6F40] text-white shadow-xs">
            <Leaf className="h-5 w-5" />
          </span>
          <div>
            <h1 className="text-lg font-bold leading-tight tracking-tight text-[#1F2937]">
              pakjai <span className="font-medium text-[#2E6F40]">(พักใจ)</span>
            </h1>
            <p className="text-[11px] text-[#5B6472]">
              หาที่นั่งพักฟรี วันนี้ไม่ต้องใช้เงินสักบาท
            </p>
          </div>
        </div>

        {onOpenAdmin && (
          <button
            type="button"
            onClick={onOpenAdmin}
            className="relative inline-flex min-h-[44px] shrink-0 items-center gap-1 rounded-xl border border-[#E8E2D6] bg-white px-2.5 py-1.5 text-[11px] font-semibold text-[#5B6472] shadow-2xs transition-colors hover:border-[#2E6F40]/40 hover:text-[#1F2937]"
          >
            <ShieldCheck className="h-3.5 w-3.5 text-[#2E6F40]" />
            <span>ผู้ดูแล (Demo)</span>
            {adminQueueCount > 0 && (
              <span className="ml-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#E68A2E] px-1 text-[9px] font-bold text-white">
                {adminQueueCount}
              </span>
            )}
          </button>
        )}
      </header>

      {/* Top Controls + Hero Row (2-col on Desktop) */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-stretch">
        <div className="space-y-4 lg:col-span-7">
          {/* 2. Location Bar */}
          <section
            aria-label="ตำแหน่งปัจจุบัน"
            className="rounded-2xl border border-[#E8E2D6] bg-white p-3 shadow-xs"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#E8F2EB] text-[#2E6F40]">
                  <MapPin className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-[10px] font-medium text-[#5B6472]">
                    {userLocation.isGps ? 'กำลังอ้างอิงจาก GPS' : 'ย่านตั้งต้นของคุณ'}
                  </p>
                  <p className="truncate text-xs font-semibold text-[#1F2937]">
                    {userLocation.label}
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleUseGps}
                  disabled={gpsStatus === 'loading'}
                  className="inline-flex min-h-[44px] items-center gap-1 rounded-xl border border-[#2E6F40]/30 bg-[#E8F2EB] px-2.5 py-2 text-[11px] font-semibold text-[#2E6F40] transition-colors hover:bg-[#d8ebde] disabled:opacity-60"
                >
                  {gpsStatus === 'loading' ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <LocateFixed className="h-3.5 w-3.5" />
                  )}
                  <span>ใช้ GPS</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowZonePicker((prev) => !prev)}
                  className="inline-flex min-h-[44px] items-center gap-1 rounded-xl border border-[#E8E2D6] bg-[#FBF9F5] px-2.5 py-2 text-[11px] font-semibold text-[#1F2937] transition-colors hover:bg-[#F4EFE6]"
                >
                  <span>เปลี่ยนย่าน</span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform ${
                      showZonePicker ? 'rotate-180' : ''
                    }`}
                  />
                </button>
              </div>
            </div>

            {gpsError && (
              <p className="mt-2 rounded-lg bg-[#FDF1E4] px-2.5 py-1.5 text-[11px] text-[#9A5311]">
                {gpsError}
              </p>
            )}

            {showZonePicker && (
              <div className="mt-3 border-t border-[#E8E2D6] pt-2.5">
                <p className="mb-2 text-[11px] font-medium text-[#5B6472]">
                  เลือกโซนเริ่มต้น (ไม่ต้องเปิด GPS):
                </p>
                <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
                  {PRESET_ZONES.map((zone) => {
                    const isSelected = !userLocation.isGps && userLocation.id === zone.id;
                    return (
                      <button
                        key={zone.id}
                        type="button"
                        onClick={() => handlePickZone(zone)}
                        className={`min-h-[40px] rounded-xl px-2.5 py-2 text-left text-xs font-medium transition-colors ${
                          isSelected
                            ? 'bg-[#2E6F40] text-white'
                            : 'bg-[#FBF9F5] text-[#1F2937] hover:bg-[#E8F2EB]'
                        }`}
                      >
                        {zone.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </section>

          {/* 3. Quick Mood Filter (3 toggle buttons) */}
          <section aria-label="เลือกอารมณ์ด่วน" className="space-y-1.5">
            <div className="flex items-center justify-between px-0.5">
              <span className="text-xs font-semibold text-[#1F2937]">
                วันนี้อยากพักแบบไหน?
              </span>
              {selectedMood && (
                <button
                  type="button"
                  onClick={() => onSelectMood(null)}
                  className="text-[11px] font-medium text-[#E68A2E] hover:underline"
                >
                  ล้างตัวกรอง
                </button>
              )}
            </div>

            <div className="grid grid-cols-3 gap-2">
              {QUICK_MOODS.map((mood) => {
                const Icon = MOOD_ICONS[mood.id];
                const active = selectedMood === mood.id;
                return (
                  <button
                    key={mood.id}
                    type="button"
                    onClick={() => handleToggleMood(mood.id)}
                    aria-pressed={active}
                    className={`flex min-h-[60px] flex-col items-center justify-center gap-1 rounded-2xl border px-2 py-2.5 text-center transition-all sm:flex-row sm:gap-2 ${
                      active
                        ? 'border-[#2E6F40] bg-[#2E6F40] text-white shadow-sm'
                        : 'border-[#E8E2D6] bg-white text-[#1F2937] hover:border-[#2E6F40]/40'
                    }`}
                  >
                    <Icon
                      className={`h-4 w-4 shrink-0 ${active ? 'text-[#D4F5DD]' : 'text-[#2E6F40]'}`}
                    />
                    <span className="text-[11px] font-medium leading-tight sm:text-xs">
                      {mood.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        </div>

        {/* 4. Hero Card: สุ่มที่ไปวันนี้ (0 บาท) */}
        <section className="relative flex flex-col justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-[#2E6F40] via-[#2E6F40] to-[#E68A2E] p-4 text-white shadow-sm lg:col-span-5 lg:p-6">
          <div className="relative z-10 flex items-center justify-between gap-3">
            <div className="space-y-1.5">
              <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-semibold backdrop-blur-xs">
                <Sparkles className="h-3 w-3 text-[#FDE68A]" />
                คิดไม่ออกว่าจะไปไหนดี?
              </span>
              <h2 className="text-base font-bold leading-snug lg:text-xl">
                สุ่มที่ไปวันนี้ (0 บาท)
              </h2>
              <p className="text-[11px] leading-relaxed text-white/90 lg:text-xs">
                ให้พักใจเลือกมุมนั่งฟรีที่เหมาะกับอารมณ์ตอนนี้ให้เลย
              </p>
            </div>

            <button
              type="button"
              onClick={onGoRandom}
              className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-xl bg-[#E68A2E] px-4 py-2.5 text-xs font-bold text-white shadow-md ring-2 ring-white/25 transition-transform hover:bg-[#CC741E] active:scale-95 lg:px-5 lg:py-3 lg:text-sm"
            >
              <span>สุ่มเลย</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </section>
      </div>

      {/* 2.5 PWA Install Guide Banner */}
      <InstallGuideBanner />

      {/* Main Split Area on Desktop: Sticky Map (Left) + 2-Col Place Grid (Right) */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-start">
        {/* 5. Interactive Leaflet Map */}
        <div className="lg:sticky lg:top-20 lg:col-span-5">
          <InteractiveMap
            places={visibleSortedPlaces}
            userLocation={userLocation}
            onSelectPlace={onSelectPlace}
          />
        </div>

        {/* 6. Nearby Places List (sorted by Haversine distance) */}
        <section aria-label="รายการสถานที่ใกล้ตัว" className="space-y-3 lg:col-span-7">
          <div className="flex items-center justify-between px-0.5">
            <h2 className="text-sm font-bold text-[#1F2937] md:text-base">
              สถานที่นั่งพักฟรีใกล้ตัว
            </h2>
            <span className="text-xs text-[#5B6472]">
              เรียงตามระยะทาง ({visibleSortedPlaces.length} แห่ง)
            </span>
          </div>

          {visibleSortedPlaces.length === 0 ? (
            <div className="rounded-2xl border border-[#E8E2D6] bg-white p-6 text-center text-xs text-[#5B6472]">
              ยังไม่มีสถานที่ตรงกับตัวกรองนี้ ลองกดล้างตัวกรองอารมณ์ดูนะ
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              {visibleSortedPlaces.map((place) => (
                <PlaceCard
                  key={place.id}
                  place={place}
                  onSelect={onSelectPlace}
                />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
