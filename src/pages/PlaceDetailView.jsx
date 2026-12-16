import { useState } from 'react';
import {
  ArrowLeft,
  MapPin,
  Clock,
  CheckCircle2,
  AlertTriangle,
  ShieldAlert,
  Droplets,
  Trees,
  ShieldCheck,
  Wifi,
  Plug,
  DoorOpen,
  Sparkles,
  Train,
  Footprints,
  Navigation,
  ThumbsUp,
  Sun,
} from 'lucide-react';
import {
  CATEGORIES,
  CATEGORY_COLOR_MAP,
  SAFETY_LEVEL_LABELS,
} from '../data/mockPlaces';
import {
  formatDistance,
  estimateWalkTime,
  getGoogleMapsDirectionsUrl,
} from '../utils/geo';
import { getIssueReasonMeta } from '../utils/moderationEngine';
import MiniMap from '../components/MiniMap';
import IssueReportSheet from '../components/IssueReportSheet';

const AMENITY_ITEMS = [
  { key: 'restroom', label: 'ห้องน้ำสาธารณะฟรี', icon: DoorOpen },
  { key: 'water_refill', label: 'จุดเติมน้ำดื่ม', icon: Droplets },
  { key: 'shade', label: 'ม้านั่งร่มไม้', icon: Trees },
  { key: 'security', label: 'มี รปภ. ดูแล', icon: ShieldCheck },
  { key: 'wifi_power', label: 'WiFi/ปลั๊กไฟ', icon: Wifi },
];

function buildSoloTipBullets(place) {
  // Split solo_tip into clean, readable bullet lines if it contains spaces/clauses
  const raw = (place.solo_tip || '').trim();
  const bullets = [];
  if (raw) {
    bullets.push(raw);
  }
  if (place.best_time_tag) {
    bullets.push(`ช่วงเวลาที่แนะนำสำหรับมานั่งพัก: ${place.best_time_tag}`);
  }
  if (place.safety_level) {
    bullets.push(
      place.safety_level === 'safe_day_evening'
        ? 'บรรยากาศโปร่งและปลอดภัย สามารถนั่งพักได้ตั้งแต่ช่วงกลางวันถึงเย็น'
        : 'แนะนำมานั่งพักในช่วงกลางวันที่มีแสงสว่างและผู้คนสัญจร'
    );
  }
  return bullets;
}

export default function PlaceDetailView({
  place,
  userLocation,
  deviceVote,
  onVoteVerified,
  onReportIssue,
  onBack,
}) {
  const [showIssueSheet, setShowIssueSheet] = useState(false);
  const [feedbackToast, setFeedbackToast] = useState('');

  if (!place) return null;

  const categoryLabel =
    CATEGORIES.find((c) => c.id === place.category)?.label ?? place.category;
  const categoryColor = CATEGORY_COLOR_MAP[place.category] ?? '#2E6F40';

  const hasWifi = place.amenities.includes('wifi');
  const hasPower = place.amenities.includes('power_outlet');

  const activeAmenityCards = AMENITY_ITEMS.filter((item) => {
    if (item.key === 'wifi_power') return hasWifi || hasPower;
    return place.amenities.includes(item.key);
  }).map((item) => {
    if (item.key === 'wifi_power') {
      const label =
        hasWifi && hasPower
          ? 'WiFi / ปลั๊กไฟ'
          : hasWifi
            ? 'Wi-Fi ฟรี'
            : 'ปลั๊กไฟฟรี';
      return { ...item, label, icon: hasWifi ? Wifi : Plug };
    }
    return item;
  });

  const soloBullets = buildSoloTipBullets(place);

  const handleVerifiedClick = () => {
    onVoteVerified(place.id);
    setFeedbackToast('บันทึกโหวต "ตรงปก นั่งได้จริง!" เรียบร้อยแล้ว ขอบคุณที่ช่วยชุมชนนะ');
  };

  const handleIssueSubmit = (reasonId) => {
    onReportIssue(place.id, reasonId);
    setShowIssueSheet(false);
    const meta = getIssueReasonMeta(reasonId);
    setFeedbackToast(`บันทึกการแจ้งปัญหา "${meta.label}" แล้ว ระบบอัปเดตสถานะทันที`);
  };

  const isVotedOk = deviceVote?.vote_type === 'verified_ok';
  const isVotedIssue = deviceVote?.vote_type === 'issue_reported';

  return (
    <div className="space-y-4 pb-6">
      {/* Sticky Top Back Bar */}
      <div className="sticky top-0 z-20 -mx-4 flex items-center justify-between border-b border-[#E8E2D6] bg-[#FBF9F5]/95 px-4 py-3 backdrop-blur-md md:static md:mx-0 md:border-b-0 md:bg-transparent md:px-0 md:py-0 md:backdrop-blur-none">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-white px-3.5 py-2 text-xs font-semibold text-[#1F2937] shadow-xs ring-1 ring-[#E8E2D6] hover:bg-[#F4EFE6]"
        >
          <ArrowLeft className="h-4 w-4 text-[#2E6F40]" />
          <span>กลับ</span>
        </button>

        <span
          className="rounded-full px-2.5 py-1 text-[11px] font-semibold text-white"
          style={{ backgroundColor: categoryColor }}
        >
          {categoryLabel}
        </span>
      </div>

      {/* Warning Banner when display_status === 'warned' */}
      {place.display_status === 'warned' && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-2xl border border-amber-300 bg-amber-50 p-3.5 text-xs text-amber-950 shadow-xs"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
          <div>
            <p className="font-bold text-amber-900">
              ข้อควรระวังจากชุมชน (สถานะ: เตือนชั่วคราว)
            </p>
            <p className="mt-0.5 leading-relaxed">
              {place.warning_reason ||
                'มีผู้ใช้แจ้งว่าข้อมูลสถานที่นี้อาจมีการเปลี่ยนแปลง โปรดตรวจสอบก่อนเดินทาง'}
            </p>
          </div>
        </div>
      )}

      {/* Hidden Auto Notice if triggered right now */}
      {place.display_status === 'hidden_auto' && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-2xl border border-red-300 bg-red-50 p-3.5 text-xs text-red-950 shadow-xs"
        >
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
          <div>
            <p className="font-bold text-red-900">
              ซ่อนพิกัดนี้อัตโนมัติชั่วคราวเพื่อความปลอดภัย
            </p>
            <p className="mt-0.5 leading-relaxed">
              {place.warning_reason ||
                'ได้รับรายงานปัญหาหลายครั้ง ระบบได้ซ่อนสถานที่นี้จากแผนที่และการสุ่มอัตโนมัติแล้ว'}
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-start">
        <div className="space-y-4 lg:col-span-7">
          {/* Hero Photo & Primary Info */}
          <section className="overflow-hidden rounded-3xl border border-[#E8E2D6] bg-white shadow-xs">
            <div className="relative h-56 w-full bg-[#F4EFE6] md:h-72">
          <img
            src={place.photo_url}
            alt={place.name}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
          <div className="absolute right-3 bottom-3 rounded-full bg-black/60 px-3 py-1 text-xs font-semibold text-white backdrop-blur-xs">
            👍 ตรงปก {place.verified_count} คน
          </div>
        </div>

        <div className="space-y-3 p-4">
          {/* Green 100% Free Confirmation Badge */}
          <div className="inline-flex items-center gap-1.5 rounded-xl bg-[#2E6F40] px-3 py-1.5 text-xs font-semibold text-white shadow-xs">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#86EFAC]" />
            <span>นั่งฟรี 100% ไม่ต้องใช้เงิน / ไม่บังคับซื้ออะไร</span>
          </div>

          <div>
            <h1 className="text-lg font-bold leading-snug text-[#1F2937]">
              {place.name}
            </h1>
            <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-[#5B6472]">
              <span className="inline-flex items-center gap-1 font-medium text-[#1F2937]">
                <MapPin className="h-3.5 w-3.5 text-[#2E6F40]" />
                {place.zone_label}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#F4EFE6] px-2.5 py-0.5 text-[11px] font-medium text-[#1F2937]">
                <Clock className="h-3 w-3 text-[#E68A2E]" />
                {place.open_hours_text}
              </span>
            </div>
          </div>

          {place.cost_note && (
            <p className="rounded-xl bg-[#FBF9F5] px-3 py-2 text-xs text-[#5B6472]">
              {place.cost_note}
            </p>
          )}
        </div>
      </section>

      {/* Free Amenities Icons Grid */}
      <section className="rounded-2xl border border-[#E8E2D6] bg-white p-4 shadow-xs">
        <h2 className="text-xs font-bold text-[#1F2937]">สิ่งอำนวยความสะดวกฟรี</h2>
        <div className="mt-3 grid grid-cols-2 gap-2">
          {activeAmenityCards.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.key}
                className="flex items-center gap-2 rounded-xl bg-[#FBF9F5] px-3 py-2 text-xs font-medium text-[#1F2937]"
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#E8F2EB] text-[#2E6F40]">
                  <Icon className="h-4 w-4" />
                </span>
                <span className="leading-tight">{item.label}</span>
              </div>
            );
          })}
        </div>
      </section>

      {/* Card: คำแนะนำสำหรับคนมาคนเดียว */}
      <section className="rounded-2xl border border-[#E68A2E]/25 bg-[#FDF1E4]/75 p-4 shadow-xs">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-white text-[#E68A2E] shadow-xs">
            <Sparkles className="h-4 w-4" />
          </span>
          <div>
            <h2 className="text-sm font-bold text-[#9A5311]">
              คำแนะนำสำหรับคนมาคนเดียว
            </h2>
            <p className="text-[11px] text-[#9A5311]/80">
              {SAFETY_LEVEL_LABELS[place.safety_level]}
            </p>
          </div>
        </div>

        <ul className="mt-3 space-y-2 text-xs leading-relaxed text-[#1F2937]">
          {soloBullets.map((tip, idx) => (
            <li key={idx} className="flex items-start gap-2">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#E68A2E]" />
              <span>{tip}</span>
            </li>
          ))}
        </ul>
      </section>
        </div>

        <div className="space-y-4 lg:col-span-5">
      {/* Card: การเดินทางแบบประหยัด */}
      <section className="space-y-3 rounded-2xl border border-[#E8E2D6] bg-white p-4 shadow-xs">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#E8F2EB] text-[#2E6F40]">
              <Train className="h-4 w-4" />
            </span>
            <h2 className="text-sm font-bold text-[#1F2937]">
              การเดินทางแบบประหยัด
            </h2>
          </div>
          {place.distanceKm != null && (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#F4EFE6] px-2.5 py-1 text-[11px] font-semibold text-[#1F2937]">
              <Footprints className="h-3 w-3 text-[#E68A2E]" />
              {formatDistance(place.distanceKm)} · {estimateWalkTime(place.distanceKm)}
            </span>
          )}
        </div>

        <p className="text-xs leading-relaxed text-[#5B6472]">
          {place.transit_hint}
        </p>

        {/* Mini Map */}
        <MiniMap place={place} />

        {/* Google Maps Navigation Link */}
        <a
          href={getGoogleMapsDirectionsUrl(place, userLocation)}
          target="_blank"
          rel="noopener noreferrer"
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#2E6F40] py-3 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#235731]"
        >
          <Navigation className="h-4 w-4" />
          <span>เปิดลิงก์นำทาง Google Maps</span>
        </a>
      </section>

      {/* Community Check-in Section */}
      <section className="space-y-3 rounded-2xl border border-[#E8E2D6] bg-white p-4 shadow-xs">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold text-[#1F2937]">
              ชุมชนช่วยยืนยัน (Check-in)
            </h2>
            <p className="text-[11px] text-[#5B6472]">
              เพิ่งไปมาหรือเปล่า? ช่วยอัปเดตสถานะจริงให้เพื่อนคนอื่นได้ (เปลี่ยนใจโหวตใหม่ได้)
            </p>
          </div>
        </div>

        {/* Current Device Vote Indicator */}
        {deviceVote && (
          <div className="rounded-xl bg-[#FBF9F5] px-3 py-2 text-[11px] text-[#5B6472]">
            โหวตล่าสุดของอุปกรณ์นี้:{' '}
            <span className="font-semibold text-[#1F2937]">
              {isVotedOk
                ? '👍 ตรงปก นั่งได้จริง!'
                : `⚠️ ${getIssueReasonMeta(deviceVote.issue_reason).label}`}
            </span>
          </div>
        )}

        {feedbackToast && (
          <div className="rounded-xl bg-[#E8F2EB] px-3 py-2 text-xs font-medium text-[#2E6F40]">
            {feedbackToast}
          </div>
        )}

        {/* 2 Primary Voting Buttons */}
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <button
            type="button"
            onClick={handleVerifiedClick}
            className={`flex min-h-[48px] items-center justify-center gap-2 rounded-xl py-3 px-3 text-xs font-bold transition-all active:scale-[0.98] ${
              isVotedOk
                ? 'bg-[#2E6F40] text-white ring-2 ring-[#2E6F40]/30'
                : 'border border-[#2E6F40] bg-[#E8F2EB] text-[#2E6F40] hover:bg-[#2E6F40] hover:text-white'
            }`}
          >
            <ThumbsUp className="h-4 w-4" />
            <span>👍 ตรงปก นั่งได้จริง!</span>
          </button>

          <button
            type="button"
            onClick={() => setShowIssueSheet(true)}
            className={`flex min-h-[48px] items-center justify-center gap-2 rounded-xl py-3 px-3 text-xs font-bold transition-all active:scale-[0.98] ${
              isVotedIssue
                ? 'bg-[#E68A2E] text-white ring-2 ring-[#E68A2E]/30'
                : 'border border-[#E68A2E] bg-[#FDF1E4] text-[#9A5311] hover:bg-[#E68A2E] hover:text-white'
            }`}
          >
            <AlertTriangle className="h-4 w-4" />
            <span>⚠️ ข้อมูลเปลี่ยน / แจ้งปัญหา</span>
          </button>
        </div>

        {/* Live Moderation Summary Footer */}
        {place.moderation_stats && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E8E2D6] pt-2.5 text-[11px] text-[#5B6472]">
            <span>
              สถานะระบบ:{' '}
              <strong
                className={
                  place.display_status === 'normal'
                    ? 'text-[#2E6F40]'
                    : place.display_status === 'warned'
                      ? 'text-amber-700'
                      : 'text-red-700'
                }
              >
                {place.display_status === 'normal'
                  ? 'ปกติ (พร้อมให้พักใจ)'
                  : place.display_status === 'warned'
                    ? 'เตือนชั่วคราว (Warned)'
                    : 'ซ่อนอัตโนมัติ (Hidden)'}
              </strong>
            </span>
            <span>
              รายงานปัญหาล่าสุด: {place.moderation_stats.totalIssues} เครื่อง
            </span>
          </div>
        )}
      </section>
        </div>
      </div>

      <IssueReportSheet
        isOpen={showIssueSheet}
        placeName={place.name}
        initialReason={deviceVote?.issue_reason}
        onClose={() => setShowIssueSheet(false)}
        onSubmit={handleIssueSubmit}
      />
    </div>
  );
}
