import { Compass, Sparkles, MapPinPlus, HeartHandshake } from 'lucide-react';

const NAV_ITEMS = [
  { id: 'explore', label: 'สำรวจ', icon: Compass },
  { id: 'random', label: 'สุ่ม 0 บาท', icon: Sparkles },
  { id: 'suggest', label: 'เสนอพิกัด', icon: MapPinPlus },
  { id: 'helpline', label: 'สายด่วน', icon: HeartHandshake },
];

export default function BottomNav({ activeTab, onChange }) {
  return (
    <nav
      aria-label="เมนูหลัก"
      className="fixed bottom-0 left-0 right-0 z-30 border-t border-[#E8E2D6] bg-[#FBF9F5]/95 backdrop-blur-md md:hidden"
    >
      <div className="grid grid-cols-4 px-2 pt-2 pb-[max(0.6rem,env(safe-area-inset-bottom))]">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onChange(item.id)}
              className={`flex min-h-[48px] flex-col items-center justify-center gap-1 rounded-xl py-1.5 transition-colors ${
                isActive
                  ? 'text-[#2E6F40]'
                  : 'text-[#5B6472] hover:text-[#1F2937]'
              }`}
              aria-current={isActive ? 'page' : undefined}
            >
              <span
                className={`flex h-8 w-12 items-center justify-center rounded-full transition-colors ${
                  isActive ? 'bg-[#E8F2EB]' : 'bg-transparent'
                }`}
              >
                <Icon className="h-5 w-5" strokeWidth={isActive ? 2.3 : 1.8} />
              </span>
              <span className={`text-[11px] leading-none ${isActive ? 'font-semibold' : 'font-medium'}`}>
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
