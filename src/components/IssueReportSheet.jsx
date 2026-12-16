import { useState } from 'react';
import { X, AlertTriangle } from 'lucide-react';
import { ISSUE_REASONS } from '../utils/moderationEngine';

export default function IssueReportSheet({
  isOpen,
  placeName,
  initialReason = null,
  onClose,
  onSubmit,
}) {
  const [selectedReason, setSelectedReason] = useState(
    initialReason || ISSUE_REASONS[0].id
  );

  if (!isOpen) return null;

  const handleConfirm = (e) => {
    e.preventDefault();
    if (!selectedReason) return;
    onSubmit(selectedReason);
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="แจ้งปัญหาหรือข้อมูลเปลี่ยน"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-t-3xl bg-[#FBF9F5] p-5 shadow-2xl sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#FDF1E4] text-[#E68A2E]">
              <AlertTriangle className="h-5 w-5" />
            </span>
            <div>
              <h3 className="text-sm font-bold text-[#1F2937]">
                ข้อมูลเปลี่ยน / แจ้งปัญหา
              </h3>
              <p className="text-[11px] text-[#5B6472] line-clamp-1">
                {placeName}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="ปิด"
            className="flex h-11 w-11 items-center justify-center rounded-full bg-[#F4EFE6] text-[#5B6472] hover:text-[#1F2937]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleConfirm} className="mt-4 space-y-2.5">
          <p className="text-xs font-medium text-[#5B6472]">
            เลือกเหตุผลที่พบล่าสุด เพื่อช่วยอัปเดตให้เพื่อนคนอื่นทราบ:
          </p>

          <div className="space-y-2">
            {ISSUE_REASONS.map((reason) => {
              const active = selectedReason === reason.id;
              return (
                <label
                  key={reason.id}
                  className={`flex cursor-pointer items-center gap-3 rounded-2xl border p-3 text-xs transition-all ${
                    active
                      ? 'border-[#E68A2E] bg-[#FDF1E4]/80 font-semibold text-[#1F2937]'
                      : 'border-[#E8E2D6] bg-white text-[#1F2937] hover:border-[#E68A2E]/40'
                  }`}
                >
                  <input
                    type="radio"
                    name="issue_reason"
                    value={reason.id}
                    checked={active}
                    onChange={() => setSelectedReason(reason.id)}
                    className="h-4 w-4 accent-[#E68A2E]"
                  />
                  <span>{reason.label}</span>
                </label>
              );
            })}
          </div>

          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] flex-1 rounded-xl border border-[#E8E2D6] bg-white py-2.5 text-xs font-semibold text-[#5B6472] hover:text-[#1F2937]"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              className="min-h-[44px] flex-1 rounded-xl bg-[#E68A2E] py-2.5 text-xs font-semibold text-white shadow-xs hover:bg-[#CC741E]"
            >
              ยืนยันการแจ้งปัญหา
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
