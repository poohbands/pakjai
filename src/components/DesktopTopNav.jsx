import {
  Leaf,
  Compass,
  Sparkles,
  MapPinPlus,
  HeartHandshake,
  ShieldCheck,
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'explore', label: 'สำรวจ', icon: Compass },
  { id: 'random', label: 'สุ่ม 0 บาท', icon: Sparkles },
  { id: 'suggest', label: 'เสนอพิกัด', icon: MapPinPlus },
  { id: 'helpline', label: 'สายด่วน/ช่วยเหลือ', icon: HeartHandshake },
];

export default function DesktopTopNav({
  activeTab,
  showAdmin,
  onChangeTab,
  onOpenAdmin,
  adminQueueCount = 0,
}) {
  return (
    <header className="sticky top-0 z-30 hidden border-b border-[#E8E2D6] bg-[#FBF9F5]/95 backdrop-blur-md md:block">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-6 lg:px-8">
        {/* Brand */}
        <button
          type="button"
          onClick={() => onChangeTab('explore')}
          className="flex items-center gap-2.5 text-left"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#2E6F40] text-white shadow-xs">
            <Leaf className="h-5 w-5" />
          </span>
          <div>
            <p className="text-base font-bold leading-tight text-[#1F2937]">
              pakjai <span className="font-medium text-[#2E6F40]">(พักใจ)</span>
            </p>
            <p className="text-[11px] text-[#5B6472]">
              หาที่นั่งพักฟรี วันนี้ไม่ต้องใช้เงินสักบาท
            </p>
          </div>
        </button>

        {/* Center Nav Links */}
        <nav aria-label="เมนูหลักเดสก์ท็อป" className="flex items-center gap-1.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = !showAdmin && activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onChangeTab(item.id)}
                className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-colors ${
                  isActive
                    ? 'bg-[#2E6F40] text-white shadow-xs'
                    : 'text-[#5B6472] hover:bg-[#E8F2EB]/70 hover:text-[#1F2937]'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Admin Demo Button */}
        <button
          type="button"
          onClick={onOpenAdmin}
          className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
            showAdmin
              ? 'border-[#1F2937] bg-[#1F2937] text-white'
              : 'border-[#E8E2D6] bg-white text-[#5B6472] hover:border-[#2E6F40]/40 hover:text-[#1F2937]'
          }`}
        >
          <ShieldCheck className="h-4 w-4 text-[#2E6F40]" />
          <span>ผู้ดูแล (Demo)</span>
          {adminQueueCount > 0 && (
            <span className="ml-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#E68A2E] px-1.5 text-[10px] font-bold text-white">
              {adminQueueCount}
            </span>
          )}
        </button>
      </div>
    </header>
  );
}
