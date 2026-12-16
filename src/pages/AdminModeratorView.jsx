import {
  ArrowLeft,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  RotateCcw,
  AlertTriangle,
  ShieldAlert,
  MapPin,
  Clock,
} from 'lucide-react';
import { CATEGORIES, MOOD_TAG_LABELS } from '../data/mockPlaces';

export default function AdminModeratorView({
  pendingPlaces,
  flaggedPlaces,
  onApprovePlace,
  onRejectPlace,
  onResetPlaceCycle,
  onBack,
}) {
  const getCategoryLabel = (catId) =>
    CATEGORIES.find((c) => c.id === catId)?.label ?? catId;

  return (
    <div className="space-y-5 pb-6">
      {/* Sticky Header */}
      <div className="sticky top-0 z-20 -mx-4 flex items-center justify-between border-b border-[#E8E2D6] bg-[#FBF9F5]/95 px-4 py-3 backdrop-blur-md md:static md:mx-0 md:border-b-0 md:bg-transparent md:px-0 md:py-0 md:backdrop-blur-none">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3 py-1.5 text-xs font-semibold text-[#1F2937] shadow-xs ring-1 ring-[#E8E2D6] hover:bg-[#F4EFE6]"
        >
          <ArrowLeft className="h-4 w-4 text-[#2E6F40]" />
          <span>ออกจากโหมดผู้ดูแล</span>
        </button>

        <span className="inline-flex items-center gap-1 rounded-full bg-[#1F2937] px-2.5 py-1 text-[11px] font-semibold text-white">
          <ShieldCheck className="h-3.5 w-3.5 text-[#86EFAC]" />
          Admin Demo
        </span>
      </div>

      {/* Overview Stats */}
      <header className="grid grid-cols-2 gap-3">
        <div className="rounded-2xl border border-[#E8E2D6] bg-white p-3.5 shadow-xs">
          <p className="text-[11px] font-medium text-[#5B6472]">
            คิวรออนุมัติ (pending)
          </p>
          <p className="mt-1 text-2xl font-bold text-[#E68A2E]">
            {pendingPlaces.length}
          </p>
        </div>
        <div className="rounded-2xl border border-[#E8E2D6] bg-white p-3.5 shadow-xs">
          <p className="text-[11px] font-medium text-[#5B6472]">
            ถูกเตือน / ซ่อนอัตโนมัติ
          </p>
          <p className="mt-1 text-2xl font-bold text-[#1F2937]">
            {flaggedPlaces.length}
          </p>
        </div>
      </header>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:items-start">
      {/* Section 1: Pending Review Queue */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-[#1F2937]">
            1. พิกัดรออนุมัติขึ้นแผนที่ ({pendingPlaces.length})
          </h2>
        </div>

        {pendingPlaces.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#E8E2D6] bg-white p-5 text-center text-xs text-[#5B6472]">
            ไม่มีพิกัดใหม่ค้างในคิวตรวจสอบ (ลองไปที่แท็บ “เสนอพิกัด” เพื่อทดสอบส่งข้อมูลใหม่)
          </div>
        ) : (
          <div className="space-y-3">
            {pendingPlaces.map((place) => (
              <article
                key={place.id}
                className="overflow-hidden rounded-2xl border border-[#E8E2D6] bg-white shadow-xs"
              >
                <div className="relative h-36 w-full bg-[#F4EFE6]">
                  <img
                    src={place.photo_url}
                    alt={place.name}
                    className="h-full w-full object-cover"
                  />
                  <span className="absolute top-2.5 left-2.5 rounded-full bg-[#E68A2E] px-2.5 py-0.5 text-[10px] font-semibold text-white">
                    pending_review · {getCategoryLabel(place.category)}
                  </span>
                </div>

                <div className="space-y-2.5 p-3.5 text-xs">
                  <div>
                    <h3 className="text-sm font-bold text-[#1F2937]">
                      {place.name}
                    </h3>
                    <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[#5B6472]">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3 w-3 text-[#2E6F40]" />
                        {place.zone_label} ({place.lat.toFixed(4)}, {place.lng.toFixed(4)})
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3 w-3 text-[#E68A2E]" />
                        {place.best_time_tag}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1">
                    {place.mood_tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full bg-[#E8F2EB] px-2 py-0.5 text-[10px] font-medium text-[#2E6F40]"
                      >
                        {MOOD_TAG_LABELS[tag] ?? tag}
                      </span>
                    ))}
                  </div>

                  <p className="rounded-xl bg-[#FBF9F5] p-2.5 text-[11px] leading-relaxed text-[#5B6472]">
                    <strong className="text-[#1F2937]">ทริคมาคนเดียว: </strong>
                    {place.solo_tip}
                  </p>

                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => onApprovePlace(place.id)}
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#2E6F40] py-2.5 text-xs font-semibold text-white hover:bg-[#235731]"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      <span>อนุมัติขึ้นแผนที่</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onRejectPlace(place.id)}
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-red-200 bg-red-50 py-2.5 text-xs font-semibold text-red-700 hover:bg-red-100"
                    >
                      <XCircle className="h-4 w-4" />
                      <span>ปัดตก</span>
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Section 2: Warned & Hidden Auto Queue */}
      <section className="space-y-3">
        <h2 className="text-sm font-bold text-[#1F2937]">
          2. พิกัดที่ถูกเตือน / ซ่อนอัตโนมัติ ({flaggedPlaces.length})
        </h2>

        {flaggedPlaces.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#E8E2D6] bg-white p-5 text-center text-xs text-[#5B6472]">
            ทุกสถานที่บนแผนที่อยู่ในสถานะปกติแล้ว
          </div>
        ) : (
          <div className="space-y-3">
            {flaggedPlaces.map((place) => {
              const isHidden = place.display_status === 'hidden_auto';
              return (
                <article
                  key={place.id}
                  className="space-y-2.5 rounded-2xl border border-[#E8E2D6] bg-white p-3.5 text-xs shadow-xs"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                          isHidden
                            ? 'bg-red-100 text-red-800'
                            : 'bg-amber-100 text-amber-900'
                        }`}
                      >
                        {isHidden ? (
                          <ShieldAlert className="h-3 w-3" />
                        ) : (
                          <AlertTriangle className="h-3 w-3" />
                        )}
                        {isHidden ? 'hidden_auto (ซ่อนอัตโนมัติ)' : 'warned (ติดป้ายเตือน)'}
                      </span>
                      <h3 className="mt-1.5 text-sm font-bold text-[#1F2937]">
                        {place.name}
                      </h3>
                      <p className="text-[11px] text-[#5B6472]">{place.zone_label}</p>
                    </div>
                  </div>

                  {place.warning_reason && (
                    <p
                      className={`rounded-xl p-2.5 text-[11px] leading-relaxed ${
                        isHidden
                          ? 'bg-red-50 text-red-900'
                          : 'bg-amber-50 text-amber-950'
                      }`}
                    >
                      <strong>เหตุผล: </strong>
                      {place.warning_reason}
                    </p>
                  )}

                  {place.moderation_stats && (
                    <div className="flex flex-wrap gap-2 text-[11px] text-[#5B6472]">
                      <span>รายงานปัญหา: {place.moderation_stats.totalIssues} เครื่อง</span>
                      <span>·</span>
                      <span>ความปลอดภัย: {place.moderation_stats.safetyCount}</span>
                      <span>·</span>
                      <span>ค่าใช้จ่าย: {place.moderation_stats.costCount}</span>
                      <span>·</span>
                      <span>ชั่วคราว/หมุด: {place.moderation_stats.tempCount}</span>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => onResetPlaceCycle(place.id)}
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#2E6F40] py-2.5 text-xs font-semibold text-white hover:bg-[#235731]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>ตรวจสอบแล้ว - คืนสถานะปกติ (Reset Cycle)</span>
                  </button>
                </article>
              );
            })}
          </div>
        )}
      </section>
      </div>
    </div>
  );
}
