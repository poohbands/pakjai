import { Phone, HeartHandshake, Wind, Clock } from 'lucide-react';
import { HELPLINES } from '../data/mockPlaces';

export default function HelplineView() {
  return (
    <div className="space-y-4">
      <header className="rounded-2xl bg-[#E8F2EB] p-4">
        <div className="flex items-center gap-2 text-[#2E6F40]">
          <HeartHandshake className="h-5 w-5" />
          <h1 className="text-lg font-bold">สายด่วน &amp; เพื่อนรับฟังฟรี</h1>
        </div>
        <p className="mt-1.5 text-xs leading-relaxed text-[#1F2937]">
          ถ้าวันนี้ใจหนักเกินกว่าจะนั่งพักคนเดียว คุณไม่จำเป็นต้องผ่านมันไปลำพัง
          ทุกช่องทางด้านล่างพร้อมรับฟังอย่างปลอดภัยและไม่เสียค่าใช้จ่าย
        </p>
      </header>

      {/* Gentle Grounding Card */}
      <section className="flex items-start gap-3 rounded-2xl border border-[#E8E2D6] bg-white p-3.5">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#FDF1E4] text-[#E68A2E]">
          <Wind className="h-5 w-5" />
        </span>
        <div>
          <h2 className="text-xs font-semibold text-[#1F2937]">
            พักหายใจสั้นๆ ระหว่างรอสาย
          </h2>
          <p className="mt-0.5 text-[11px] leading-relaxed text-[#5B6472]">
            หายใจเข้าช้าๆ นับ 1–4 · กลั้นไว้ 4 วินาที · ค่อยๆ ผ่อนลมหายใจออกนับ 1–6
          </p>
        </div>
      </section>

      {/* Helpline Cards */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 md:gap-4">
        {HELPLINES.map((line) => (
          <article
            key={line.id}
            className={`rounded-2xl border p-4 shadow-xs ${
              line.primary
                ? 'border-[#2E6F40]/35 bg-white ring-1 ring-[#2E6F40]/15'
                : 'border-[#E8E2D6] bg-white'
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="inline-block rounded-full bg-[#E8F2EB] px-2.5 py-0.5 text-[10px] font-semibold text-[#2E6F40]">
                  {line.badge}
                </span>
                <h2 className="mt-1.5 text-sm font-bold text-[#1F2937]">
                  {line.name}
                </h2>
              </div>
            </div>

            <p className="mt-1.5 text-xs leading-relaxed text-[#5B6472]">
              {line.description}
            </p>

            <div className="mt-2.5 flex items-center gap-1.5 text-[11px] text-[#5B6472]">
              <Clock className="h-3.5 w-3.5 text-[#2E6F40]" />
              <span>{line.hours}</span>
            </div>

            <a
              href={`tel:${line.number.replace(/[^0-9]/g, '')}`}
              className={`mt-3 flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-semibold transition-colors ${
                line.primary
                  ? 'bg-[#E68A2E] text-white hover:bg-[#CC741E]'
                  : 'bg-[#2E6F40] text-white hover:bg-[#235731]'
              }`}
            >
              <Phone className="h-3.5 w-3.5" />
              <span>โทร {line.number}</span>
            </a>
          </article>
        ))}
      </div>
    </div>
  );
}
