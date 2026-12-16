import { useState, useRef } from 'react';
import {
  MapPinPlus,
  CheckCircle2,
  Camera,
  X,
  ShieldCheck,
  Loader2,
} from 'lucide-react';
import { QUICK_MOODS, AMENITY_LABELS } from '../data/mockPlaces';
import { compressImageToDataUrl } from '../utils/imageUtils';
import LocationPickerMap from '../components/LocationPickerMap';

const SUBMIT_CATEGORIES = [
  { id: 'park', label: 'สวนสาธารณะ' },
  { id: 'library', label: 'ห้องสมุด' },
  { id: 'temple', label: 'วัด/ลานชุมชน' },
  { id: 'public_hall', label: 'พื้นที่ส่วนกลางอาคาร' },
  { id: 'viewpoint', label: 'ริมน้ำ/จุดชมวิว' },
];

const SAFE_TIME_OPTIONS = [
  { id: 'เช้า', label: 'เช้า' },
  { id: 'กลางวัน', label: 'กลางวัน' },
  { id: 'เย็น', label: 'เย็น' },
  { id: 'ค่ำ', label: 'ค่ำ' },
];

const DEFAULT_FALLBACK_PHOTOS = {
  park: 'https://images.unsplash.com/photo-1519331379826-f10be5486c6f?auto=format&fit=crop&w=800&q=80',
  library: 'https://images.unsplash.com/photo-1521587760476-6c12a4b040da?auto=format&fit=crop&w=800&q=80',
  temple: 'https://images.unsplash.com/photo-1563492065599-3520f775eeed?auto=format&fit=crop&w=800&q=80',
  public_hall: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=800&q=80',
  viewpoint: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=800&q=80',
};

export default function SuggestPlaceView({
  userLocation,
  onSubmitPlace,
  onOpenAdmin,
}) {
  const fileInputRef = useRef(null);

  const [name, setName] = useState('');
  const [zoneLabel, setZoneLabel] = useState('');
  const [lat, setLat] = useState(userLocation?.lat ?? 13.7462);
  const [lng, setLng] = useState(userLocation?.lng ?? 100.5347);
  const [category, setCategory] = useState('park');
  const [confirmFree, setConfirmFree] = useState(false);
  const [moodTags, setMoodTags] = useState(['breezy']);
  const [amenities, setAmenities] = useState(['shade']);
  const [safeTimes, setSafeTimes] = useState(['เช้า', 'เย็น']);
  const [soloTip, setSoloTip] = useState('');

  const [photoDataUrl, setPhotoDataUrl] = useState('');
  const [photoMeta, setPhotoMeta] = useState(null);
  const [photoLoading, setPhotoLoading] = useState(false);
  const [photoError, setPhotoError] = useState('');

  const [formError, setFormError] = useState('');
  const [submittedPlace, setSubmittedPlace] = useState(null);

  const toggleItem = (list, setter, item) => {
    setter(
      list.includes(item) ? list.filter((i) => i !== item) : [...list, item]
    );
  };

  const handleImageSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setPhotoLoading(true);
    setPhotoError('');
    try {
      const compressed = await compressImageToDataUrl(file, 800, 0.78);
      setPhotoDataUrl(compressed.dataUrl);
      setPhotoMeta({
        width: compressed.width,
        height: compressed.height,
        sizeKb: compressed.sizeKb,
      });
    } catch (err) {
      setPhotoError(err.message || 'ไม่สามารถประมวลผลรูปภาพได้');
    } finally {
      setPhotoLoading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleRemovePhoto = () => {
    setPhotoDataUrl('');
    setPhotoMeta(null);
    setPhotoError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setFormError('');

    if (!name.trim()) {
      setFormError('กรุณากรอกชื่อสถานที่หรือจุดสังเกต');
      return;
    }
    if (!confirmFree) {
      setFormError('กรุณาติ๊กยืนยันว่าสามารถเข้าไปนั่งพักผ่อนได้ฟรีจริง');
      return;
    }

    const bestTimeText =
      safeTimes.length > 0 ? `ช่วง${safeTimes.join(' / ')}` : 'ช่วงกลางวัน';
    const safetyLevel =
      safeTimes.includes('เย็น') || safeTimes.includes('ค่ำ')
        ? 'safe_day_evening'
        : 'daytime_only';

    const newPlace = {
      id: `place-user-${Date.now()}`,
      name: name.trim(),
      category,
      lat,
      lng,
      zone_label: zoneLabel.trim() || 'พิกัดจากชุมชน',
      mood_tags: moodTags.length > 0 ? moodTags : ['solo_friendly'],
      amenities: amenities.length > 0 ? amenities : ['shade'],
      cost_note: 'นั่งฟรี 100% ยืนยันโดยผู้เสนอพิกัด ไม่บังคับซื้อสินค้าหรือบริการ',
      solo_tip:
        soloTip.trim() ||
        'พื้นที่สาธารณะที่สามารถมานั่งพักผ่อนคนเดียวได้อย่างสบายใจ',
      transit_hint: 'ตรวจสอบเส้นทางรถเมล์หรือรถไฟฟ้าใกล้เคียงผ่าน Google Maps',
      open_hours_text: bestTimeText,
      best_time_tag: bestTimeText,
      safety_level: safetyLevel,
      photo_url: photoDataUrl || DEFAULT_FALLBACK_PHOTOS[category],
      is_active: false, // Pending admin approval before appearing on public map
      moderation_status: 'pending_review',
      display_status: 'normal',
      warning_reason: null,
      reset_cycle_at: null,
      verified_count: 1,
      submitted_at: new Date().toISOString(),
    };

    onSubmitPlace(newPlace);
    setSubmittedPlace(newPlace);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleReset = () => {
    setName('');
    setZoneLabel('');
    setCategory('park');
    setConfirmFree(false);
    setMoodTags(['breezy']);
    setAmenities(['shade']);
    setSafeTimes(['เช้า', 'เย็น']);
    setSoloTip('');
    setPhotoDataUrl('');
    setPhotoMeta(null);
    setPhotoError('');
    setFormError('');
    setSubmittedPlace(null);
  };

  if (submittedPlace) {
    return (
      <div className="space-y-4 pt-4">
        <div className="space-y-3 rounded-3xl border border-[#2E6F40]/25 bg-white p-6 text-center shadow-xs">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#E8F2EB] text-[#2E6F40]">
            <CheckCircle2 className="h-8 w-8" />
          </span>
          <h1 className="text-lg font-bold text-[#1F2937]">
            ขอบคุณที่ช่วยแบ่งปันพื้นที่พักใจ!
          </h1>
          <p className="text-xs leading-relaxed text-[#5B6472]">
            พิกัด <strong className="text-[#1F2937]">“{submittedPlace.name}”</strong>{' '}
            ถูกบันทึกเข้าคิวตรวจสอบเรียบร้อยแล้ว (สถานะ:{' '}
            <span className="font-semibold text-[#E68A2E]">รอการอนุมัติ</span>)
            เพื่อความปลอดภัยและความถูกต้องก่อนขึ้นแผนที่สาธารณะ
          </p>

          <div className="space-y-2 pt-3">
            <button
              type="button"
              onClick={handleReset}
              className="w-full rounded-2xl bg-[#2E6F40] py-3 text-xs font-semibold text-white hover:bg-[#235731]"
            >
              เสนอพิกัดฟรีเพิ่มเติม
            </button>
            {onOpenAdmin && (
              <button
                type="button"
                onClick={onOpenAdmin}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-2xl border border-[#E8E2D6] bg-[#FBF9F5] py-2.5 text-xs font-semibold text-[#5B6472] hover:text-[#1F2937]"
              >
                <ShieldCheck className="h-4 w-4 text-[#2E6F40]" />
                <span>เปิดโหมดผู้ดูแล (Demo) เพื่อทดสอบอนุมัติ</span>
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <header className="space-y-1">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-[#E8F2EB] px-3 py-1 text-xs font-semibold text-[#2E6F40]">
          <MapPinPlus className="h-3.5 w-3.5" />
          <span>แบ่งปันพื้นที่นั่งพักฟรี 0 บาท</span>
        </div>
        <h1 className="text-xl font-bold text-[#1F2937]">เสนอพิกัดฟรีแห่งใหม่</h1>
        <p className="text-xs leading-relaxed text-[#5B6472]">
          กรอกข้อมูลง่ายๆ ในหน้าเดียว พิกัดที่ส่งจะเข้าคิวตรวจสอบก่อนแสดงบนแผนที่สาธารณะ
        </p>
      </header>

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 gap-5 rounded-3xl border border-[#E8E2D6] bg-white p-4 shadow-xs lg:grid-cols-12 lg:gap-8 lg:p-6"
      >
        <div className="space-y-5 lg:col-span-6">
        {/* 1. Name & Zone */}
        <div className="space-y-3">
          <div>
            <label className="mb-1 block text-xs font-bold text-[#1F2937]">
              ชื่อสถานที่ / จุดสังเกต *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="เช่น ลานใต้ต้นจามจุรี ริมบึงสวนสันติภาพ"
              className="w-full rounded-xl border border-[#E8E2D6] bg-[#FBF9F5] px-3 py-2.5 text-xs text-[#1F2937] outline-none focus:border-[#2E6F40]"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#1F2937]">
              ย่าน / เขต (ไม่บังคับ)
            </label>
            <input
              type="text"
              value={zoneLabel}
              onChange={(e) => setZoneLabel(e.target.value)}
              placeholder="เช่น อนุสาวรีย์ชัยฯ / อารีย์ / เจริญกรุง"
              className="w-full rounded-xl border border-[#E8E2D6] bg-[#FBF9F5] px-3 py-2.5 text-xs text-[#1F2937] outline-none focus:border-[#2E6F40]"
            />
          </div>
        </div>

        {/* 2. Pin Picker Map */}
        <div className="space-y-1.5">
          <label className="block text-xs font-bold text-[#1F2937]">
            ปักหมุดตำแหน่ง *
          </label>
          <LocationPickerMap
            lat={lat}
            lng={lng}
            onChange={(nextLat, nextLng) => {
              setLat(nextLat);
              setLng(nextLng);
            }}
          />
        </div>

        {/* 3. Category (Single Select) */}
        <div className="space-y-2">
          <label className="block text-xs font-bold text-[#1F2937]">
            หมวดหมู่สถานที่ (เลือก 1 ข้อ) *
          </label>
          <div className="flex flex-wrap gap-2">
            {SUBMIT_CATEGORIES.map((cat) => {
              const active = category === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategory(cat.id)}
                  className={`rounded-xl px-3 py-2 text-xs font-medium transition-colors ${
                    active
                      ? 'bg-[#2E6F40] text-white shadow-xs'
                      : 'border border-[#E8E2D6] bg-[#FBF9F5] text-[#1F2937] hover:border-[#2E6F40]/40'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* 4. Free Confirmation Checkbox (Mandatory) */}
        <label className="flex cursor-pointer items-start gap-2.5 rounded-2xl border border-[#2E6F40]/30 bg-[#E8F2EB]/65 p-3">
          <input
            type="checkbox"
            checked={confirmFree}
            onChange={(e) => setConfirmFree(e.target.checked)}
            className="mt-0.5 h-4 w-4 shrink-0 accent-[#2E6F40]"
            required
          />
          <span className="text-xs font-semibold leading-relaxed text-[#1F2937]">
            ยืนยันว่าสามารถเข้าไปนั่งพักผ่อนได้ฟรีจริง โดยไม่ถูกบังคับซื้อสินค้าหรือบริการ *
          </span>
        </label>
        </div>

        <div className="space-y-5 lg:col-span-6">
        {/* 5. Mood Tags & Amenities (Multi-select) */}
        <div className="space-y-3">
          <div className="space-y-2">
            <label className="block text-xs font-bold text-[#1F2937]">
              บรรยากาศ (เลือกได้หลายข้อ)
            </label>
            <div className="flex flex-wrap gap-1.5">
              {QUICK_MOODS.map((mood) => {
                const active = moodTags.includes(mood.id);
                return (
                  <button
                    key={mood.id}
                    type="button"
                    onClick={() => toggleItem(moodTags, setMoodTags, mood.id)}
                    className={`rounded-full px-3 py-1.5 text-[11px] font-semibold transition-colors ${
                      active
                        ? 'bg-[#2E6F40] text-white'
                        : 'border border-[#E8E2D6] bg-[#FBF9F5] text-[#5B6472]'
                    }`}
                  >
                    {mood.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-bold text-[#1F2937]">
              สิ่งอำนวยความสะดวกฟรี (เลือกได้หลายข้อ)
            </label>
            <div className="flex flex-wrap gap-1.5">
              {Object.entries(AMENITY_LABELS).map(([key, label]) => {
                const active = amenities.includes(key);
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => toggleItem(amenities, setAmenities, key)}
                    className={`rounded-full px-3 py-1.5 text-[11px] font-medium transition-colors ${
                      active
                        ? 'bg-[#E68A2E] text-white'
                        : 'border border-[#E8E2D6] bg-[#FBF9F5] text-[#5B6472]'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* 6. Safe & Suitable Time */}
        <div className="space-y-2">
          <label className="block text-xs font-bold text-[#1F2937]">
            ช่วงเวลาที่ปลอดภัยและเหมาะสม
          </label>
          <div className="grid grid-cols-4 gap-2">
            {SAFE_TIME_OPTIONS.map((t) => {
              const active = safeTimes.includes(t.id);
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => toggleItem(safeTimes, setSafeTimes, t.id)}
                  className={`rounded-xl py-2 text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-[#2E6F40] text-white'
                      : 'border border-[#E8E2D6] bg-[#FBF9F5] text-[#5B6472]'
                  }`}
                >
                  {t.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* 7. Solo Tip */}
        <div>
          <label className="mb-1 block text-xs font-bold text-[#1F2937]">
            ทริคสำหรับคนมาคนเดียว
          </label>
          <textarea
            rows={3}
            value={soloTip}
            onChange={(e) => setSoloTip(e.target.value)}
            placeholder="เช่น ม้านั่งฝั่งริมน้ำแดดร่มช่วงบ่ายสาม ลมพัดเย็น นั่งคนเดียวไม่เขิน..."
            className="w-full rounded-xl border border-[#E8E2D6] bg-[#FBF9F5] px-3 py-2.5 text-xs text-[#1F2937] outline-none focus:border-[#2E6F40]"
          />
        </div>

        {/* 8. Photo Upload with Client-side Resize/Compress (<= 800px) */}
        <div className="space-y-2">
          <label className="block text-xs font-bold text-[#1F2937]">
            อัปโหลดรูปบรรยากาศ (ย่อขนาดอัตโนมัติไม่เกิน 800px)
          </label>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleImageSelect}
            className="hidden"
          />

          {photoDataUrl ? (
            <div className="relative overflow-hidden rounded-2xl border border-[#E8E2D6]">
              <img
                src={photoDataUrl}
                alt="ตัวอย่างรูปบรรยากาศ"
                className="h-44 w-full object-cover"
              />
              <button
                type="button"
                onClick={handleRemovePhoto}
                aria-label="ลบรูปภาพ"
                className="absolute top-2 right-2 flex h-8 w-8 items-center justify-center rounded-full bg-black/60 text-white hover:bg-black/80"
              >
                <X className="h-4 w-4" />
              </button>
              {photoMeta && (
                <div className="bg-black/60 px-3 py-1 text-[11px] text-white">
                  บีบอัดแล้ว: {photoMeta.width}×{photoMeta.height}px (~{photoMeta.sizeKb} KB)
                </div>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={photoLoading}
              className="flex w-full flex-col items-center justify-center gap-1.5 rounded-2xl border-2 border-dashed border-[#E8E2D6] bg-[#FBF9F5] py-6 text-xs text-[#5B6472] transition-colors hover:border-[#2E6F40]/50 hover:text-[#2E6F40]"
            >
              {photoLoading ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin text-[#2E6F40]" />
                  <span>กำลังย่อและบีบอัดรูปภาพ...</span>
                </>
              ) : (
                <>
                  <Camera className="h-6 w-6 text-[#2E6F40]" />
                  <span className="font-semibold text-[#1F2937]">
                    แตะเพื่อเลือกรูปบรรยากาศจากเครื่อง
                  </span>
                  <span className="text-[11px]">รองรับ JPG / PNG / WebP</span>
                </>
              )}
            </button>
          )}

          {photoError && (
            <p className="text-[11px] text-red-600">{photoError}</p>
          )}
        </div>

        {formError && (
          <p className="rounded-xl bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
            {formError}
          </p>
        )}

        <button
          type="submit"
          className="w-full rounded-2xl bg-[#E68A2E] py-3.5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-[#CC741E] active:scale-[0.99]"
        >
          ส่งพิกัดเข้าคิวตรวจสอบ
        </button>
        </div>
      </form>
    </div>
  );
}
