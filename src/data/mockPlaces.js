/**
 * Data models & mock dataset for pakjai (พักใจ)
 * "พักใจ — หาที่นั่งพักฟรี วันนี้ไม่ต้องใช้เงินสักบาท"
 */

export const CATEGORIES = [
  { id: 'all', label: 'ทั้งหมด', color: '#2E6F40' },
  { id: 'park', label: 'สวนสาธารณะ', color: '#2E6F40' },
  { id: 'library', label: 'ห้องสมุด', color: '#2563EB' },
  { id: 'temple', label: 'วัด/ศาลา', color: '#D97706' },
  { id: 'public_hall', label: 'พื้นที่สาธารณะ', color: '#7C3AED' },
  { id: 'viewpoint', label: 'จุดชมวิวริมน้ำ', color: '#0D9488' },
];

export const CATEGORY_COLOR_MAP = {
  park: '#2E6F40',
  library: '#2563EB',
  temple: '#D97706',
  public_hall: '#7C3AED',
  viewpoint: '#0D9488',
};

export const QUICK_MOODS = [
  { id: 'breezy', label: 'รับลม/ธรรมชาติ', shortLabel: 'รับลม/ธรรมชาติ' },
  { id: 'quiet', label: 'เงียบสงบ/อ่านหนังสือ', shortLabel: 'เงียบสงบ/อ่านหนังสือ' },
  { id: 'solo_friendly', label: 'มีคนเดินผ่านไม่เหงา', shortLabel: 'มีคนเดินผ่านไม่เหงา' },
];

export const MOOD_TAG_LABELS = {
  breezy: 'รับลม/ธรรมชาติ',
  quiet: 'เงียบสงบ/อ่านหนังสือ',
  solo_friendly: 'มีคนเดินผ่านไม่เหงา',
};

export const AMENITY_LABELS = {
  restroom: 'ห้องน้ำฟรี',
  water_refill: 'จุดเติมน้ำดื่ม',
  shade: 'ร่มไม้/หลังคา',
  power_outlet: 'ปลั๊กไฟ',
  wifi: 'Wi-Fi ฟรี',
  security: 'รปภ./สว่างปลอดภัย',
};

export const SAFETY_LEVEL_LABELS = {
  safe_day_evening: 'ปลอดภัยถึงช่วงเย็น',
  daytime_only: 'แนะนำเฉพาะกลางวัน',
};

/**
 * @typedef {Object} Place
 * @property {string} id
 * @property {string} name
 * @property {'park'|'library'|'temple'|'public_hall'|'viewpoint'} category
 * @property {number} lat
 * @property {number} lng
 * @property {string} zone_label
 * @property {Array<'breezy'|'quiet'|'solo_friendly'>} mood_tags
 * @property {Array<'restroom'|'water_refill'|'shade'|'power_outlet'|'wifi'|'security'>} amenities
 * @property {string} cost_note
 * @property {string} solo_tip
 * @property {string} transit_hint
 * @property {string} open_hours_text
 * @property {string} best_time_tag
 * @property {'safe_day_evening'|'daytime_only'} safety_level
 * @property {string} photo_url
 * @property {boolean} is_active
 * @property {'normal'|'caution'|'closed'} display_status
 * @property {string|null} warning_reason
 * @property {string|null} reset_cycle_at
 * @property {number} verified_count
 */

/** @type {Place[]} */
export const places = [
  {
    id: 'place-benjakitti-forest',
    name: 'สวนป่าเบญจกิติ (โซนสะพานสกายวอล์ก)',
    category: 'park',
    lat: 13.7294,
    lng: 100.5582,
    zone_label: 'คลองเตย / อโศก',
    mood_tags: ['breezy', 'solo_friendly'],
    amenities: ['restroom', 'water_refill', 'shade', 'security'],
    cost_note: 'เข้าฟรี นั่งพักได้ทุกจุด ไม่มีค่าใช้จ่าย',
    solo_tip: 'โซนม้านั่งริมบึงฝั่งสะพานลอยฟ้าลมดีมาก นั่งมองต้นไม้และนกน้ำได้เพลินๆ ไม่รู้สึกเขิน',
    transit_hint: 'MRT ศูนย์การประชุมแห่งชาติสิริกิติ์ ทางออก 3 เดินต่อ 4 นาที หรือ BTS อโศก เดิน 10 นาที',
    open_hours_text: '04:30 – 22:00 น.',
    best_time_tag: 'เย็น 16:30 – 18:30 น.',
    safety_level: 'safe_day_evening',
    photo_url:
      'https://images.unsplash.com/photo-1585938389612-a552a28d6914?auto=format&fit=crop&w=900&q=80',
    is_active: true,
    display_status: 'normal',
    warning_reason: null,
    reset_cycle_at: null,
    verified_count: 64,
  },
  {
    id: 'place-rotfai-park',
    name: 'สวนวชิรเบญจทัศ (สวนรถไฟ — ลานใต้ร่มไม้ริมบึง)',
    category: 'park',
    lat: 13.8136,
    lng: 100.5546,
    zone_label: 'จตุจักร',
    mood_tags: ['breezy', 'quiet'],
    amenities: ['restroom', 'shade', 'security'],
    cost_note: 'เข้าสวนฟรี มีม้านั่งและสนามหญ้าให้นั่งพักได้ทั้งวัน',
    solo_tip: 'เดินเลยโซนเช่าจักรยานเข้าไปด้านในแถวสวนผีเสื้อ จะเงียบและร่มรื่นกว่ามาก พกผ้าผืนเล็กปูนั่งได้',
    transit_hint: 'BTS หมอชิต หรือ MRT สวนจตุจักร เดินผ่านสวนจตุจักรประมาณ 12 นาที / รถเมล์สาย 77, 138',
    open_hours_text: '04:30 – 21:00 น.',
    best_time_tag: 'เช้า 07:00 – 09:30 น.',
    safety_level: 'safe_day_evening',
    photo_url:
      'https://images.unsplash.com/photo-1519331379826-f10be5486c6f?auto=format&fit=crop&w=900&q=80',
    is_active: true,
    display_status: 'normal',
    warning_reason: null,
    reset_cycle_at: null,
    verified_count: 51,
  },
  {
    id: 'place-bkk-city-library',
    name: 'หอสมุดเมืองกรุงเทพมหานคร',
    category: 'library',
    lat: 13.7574,
    lng: 100.4995,
    zone_label: 'ราชดำเนินกลาง / พระนคร',
    mood_tags: ['quiet', 'solo_friendly'],
    amenities: ['restroom', 'water_refill', 'shade', 'power_outlet', 'wifi', 'security'],
    cost_note: 'นั่งอ่านหนังสือ-ตากแอร์ฟรี ใช้เพียงบัตรประชาชนแตะเข้าอาคาร',
    solo_tip: 'ชั้น 2 และชั้น 3 มีมุมโต๊ะเดี่ยวริมหน้าต่าง บรรยากาศสงบมาก นั่งพักสายตาหรือเขียนไดอารี่ได้สบาย',
    transit_hint: 'รถเมล์สาย 2, 15, 44, 59, 60 ลงแยกคอกวัว เดิน 1 นาที หรือเรือคลองแสนแสบท่าผ่านฟ้า เดิน 10 นาที',
    open_hours_text: 'อังคาร–เสาร์ 08:00 – 21:00 น. / อาทิตย์ 09:00 – 20:00 น. (ปิดวันจันทร์)',
    best_time_tag: 'บ่ายวันธรรมดา 13:00 – 16:00 น.',
    safety_level: 'safe_day_evening',
    photo_url:
      'https://images.unsplash.com/photo-1521587760476-6c12a4b040da?auto=format&fit=crop&w=900&q=80',
    is_active: true,
    display_status: 'normal',
    warning_reason: null,
    reset_cycle_at: null,
    verified_count: 82,
  },
  {
    id: 'place-lumpini-library',
    name: 'ห้องสมุดเพื่อการเรียนรู้ สวนลุมพินี',
    category: 'library',
    lat: 13.7311,
    lng: 100.5416,
    zone_label: 'ปทุมวัน / สีลม',
    mood_tags: ['quiet'],
    amenities: ['restroom', 'water_refill', 'shade', 'wifi', 'security'],
    cost_note: 'เข้าฟรี ไม่ต้องสมัครสมาชิกก็มานั่งพักตากแอร์ได้',
    solo_tip: 'เป็นจุดหลบแดดตอนเที่ยงที่เงียบและอบอุ่น มีเก้าอี้เดี่ยวมองออกไปเห็นต้นไม้ในสวนลุมพินี',
    transit_hint: 'MRT สีลม ทางออก 1 หรือ BTS ศาลาแดง เดินเข้าประตูสวนฝั่งพระบรมราชานุสาวรีย์ฯ ประมาณ 5 นาที',
    open_hours_text: 'อังคาร–เสาร์ 08:30 – 19:30 น. / อาทิตย์ 09:00 – 17:00 น. (ปิดวันจันทร์)',
    best_time_tag: 'สาย–บ่าย 10:00 – 15:00 น.',
    safety_level: 'daytime_only',
    photo_url:
      'https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&w=900&q=80',
    is_active: true,
    display_status: 'normal',
    warning_reason: null,
    reset_cycle_at: null,
    verified_count: 39,
  },
  {
    id: 'place-wat-pathum',
    name: 'วัดปทุมวนาราม (ศาลาพระราชศรัทธา โซนสวนป่า)',
    category: 'temple',
    lat: 13.7448,
    lng: 100.5369,
    zone_label: 'สยาม / ปทุมวัน',
    mood_tags: ['quiet', 'breezy'],
    amenities: ['restroom', 'water_refill', 'shade', 'security'],
    cost_note: 'นั่งพักและปฏิบัติธรรมฟรี ไม่มีค่าใช้จ่ายใดๆ',
    solo_tip: 'เหมือนหลุดออกจากความวุ่นวายกลางสยามใน 1 ก้าว นั่งฟังเสียงลมพัดใบไม้เงียบๆ ได้โดยไม่มีใครรบกวน',
    transit_hint: 'BTS สยาม ทางออก 5 หรือ BTS ชิดลม เดินบนสกายวอล์กมาลงหน้าวัดได้เลย (เดิน 3 นาที)',
    open_hours_text: '06:00 – 18:00 น.',
    best_time_tag: 'สาย–บ่าย 09:30 – 16:00 น.',
    safety_level: 'daytime_only',
    photo_url:
      'https://images.unsplash.com/photo-1563492065599-3520f775eeed?auto=format&fit=crop&w=900&q=80',
    is_active: true,
    display_status: 'normal',
    warning_reason: null,
    reset_cycle_at: null,
    verified_count: 73,
  },
  {
    id: 'place-wat-arun-pavilion',
    name: 'ศาลาริมน้ำ วัดอรุณฯ (ลานพักคอยริมเจ้าพระยา)',
    category: 'temple',
    lat: 13.7437,
    lng: 100.4888,
    zone_label: 'บางกอกใหญ่ / ฝั่งธนฯ',
    mood_tags: ['breezy', 'solo_friendly'],
    amenities: ['restroom', 'shade', 'security'],
    cost_note: 'คนไทยเข้าบริเวณลานและศาลาริมน้ำฟรี ไม่เสียค่าเข้า',
    solo_tip: 'เลือกนั่งศาลาฝั่งทิศเหนือจะคนน้อยกว่าโซนถ่ายรูป มองเรือข้ามฟากแล่นผ่านช้าๆ ช่วยให้ใจเย็นลงมาก',
    transit_hint: 'MRT อิสรภาพ ทางออก 2 เดินต่อ 10 นาที หรือเรือข้ามฟากท่าเตียน 5 บาท',
    open_hours_text: '08:00 – 18:00 น.',
    best_time_tag: 'เย็น 16:00 – 17:45 น.',
    safety_level: 'daytime_only',
    photo_url:
      'https://images.unsplash.com/photo-1528181304800-259b08848526?auto=format&fit=crop&w=900&q=80',
    is_active: true,
    display_status: 'normal',
    warning_reason: null,
    reset_cycle_at: null,
    verified_count: 45,
  },
  {
    id: 'place-bacc-hall',
    name: 'หอศิลปวัฒนธรรมแห่งกรุงเทพฯ (BACC — โถงพักและห้องสมุดศิลปะ)',
    category: 'public_hall',
    lat: 13.7466,
    lng: 100.5302,
    zone_label: 'ปทุมวัน / สนามกีฬาฯ',
    mood_tags: ['quiet', 'solo_friendly'],
    amenities: ['restroom', 'shade', 'power_outlet', 'wifi', 'security'],
    cost_note: 'เข้าชมและนั่งพักฟรี ไม่มีขั้นต่ำ ไม่บังคับซื้ออะไร',
    solo_tip: 'ชั้น L (ใต้ดิน) มีห้องสมุดศิลปะเงียบสงบ หรือนั่งพักตามม้านั่งโค้งชั้น 7–9 ชมงานศิลปะฟรีได้ยาวๆ',
    transit_hint: 'BTS สนามกีฬาแห่งชาติ ทางออก 3 มีทางเชื่อมเข้าอาคารทันที / รถเมล์สาย 15, 47, 73, 204',
    open_hours_text: 'อังคาร–อาทิตย์ 10:00 – 20:00 น. (ปิดวันจันทร์)',
    best_time_tag: 'วันธรรมดา 11:00 – 16:00 น.',
    safety_level: 'safe_day_evening',
    photo_url:
      'https://images.unsplash.com/photo-1518998053901-5348d3961a04?auto=format&fit=crop&w=900&q=80',
    is_active: true,
    display_status: 'normal',
    warning_reason: null,
    reset_cycle_at: null,
    verified_count: 91,
  },
  {
    id: 'place-tcdc-rooftop',
    name: 'TCDC กรุงเทพฯ (โถงสาธารณะและสวนดาดฟ้าไปรษณีย์กลาง)',
    category: 'public_hall',
    lat: 13.7273,
    lng: 100.5159,
    zone_label: 'บางรัก / เจริญกรุง',
    mood_tags: ['breezy', 'quiet', 'solo_friendly'],
    amenities: ['restroom', 'shade', 'power_outlet', 'wifi', 'security'],
    cost_note: 'โซนโถงชั้น 1 และสวนดาดฟ้าชั้น 5 นั่งฟรี ไม่ต้องเป็นสมาชิก',
    solo_tip: 'ขึ้นลิฟต์ไปสวนดาดฟ้าชั้น 5 ช่วงบ่ายแก่ๆ มีเก้าอี้ไม้ร่มๆ ลมพัดเย็น เห็นวิวตึกเก่าเจริญกรุง',
    transit_hint: 'เรือด่วนเจ้าพระยาท่าสี่พระยา เดิน 5 นาที หรือรถเมล์สาย 1, 35, 75 ลงหน้าไปรษณีย์กลาง',
    open_hours_text: 'อังคาร–อาทิตย์ 10:30 – 19:00 น. (ปิดวันจันทร์)',
    best_time_tag: 'บ่ายแก่ๆ 15:30 – 18:30 น.',
    safety_level: 'safe_day_evening',
    photo_url:
      'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=900&q=80',
    is_active: true,
    display_status: 'normal',
    warning_reason: null,
    reset_cycle_at: null,
    verified_count: 58,
  },
  {
    id: 'place-chaophraya-skypark',
    name: 'สวนลอยฟ้าเจ้าพระยา (Chao Phraya Sky Park)',
    category: 'viewpoint',
    lat: 13.7393,
    lng: 100.4979,
    zone_label: 'พระนคร / ปากคลองตลาด',
    mood_tags: ['breezy', 'solo_friendly'],
    amenities: ['shade', 'security'],
    cost_note: 'เดินและนั่งชมวิวกลางแม่น้ำฟรี 100%',
    solo_tip: 'มีม้านั่งเป็นระยะตลอดแนวสะพาน นั่งหันหน้าดูแม่น้ำช่วงพระอาทิตย์ใกล้ตก คนส่วนใหญ่ต่างคนต่างพักใจ',
    transit_hint: 'MRT สนามไชย ทางออก 4 เดินผ่านปากคลองตลาดประมาณ 7 นาที / รถเมล์สาย 8, 53, 73',
    open_hours_text: '05:00 – 20:00 น.',
    best_time_tag: 'เย็น 17:00 – 18:45 น.',
    safety_level: 'safe_day_evening',
    photo_url:
      'https://images.unsplash.com/photo-1508009603885-50cf7c579365?auto=format&fit=crop&w=900&q=80',
    is_active: true,
    display_status: 'normal',
    warning_reason: null,
    reset_cycle_at: null,
    verified_count: 77,
  },
  {
    id: 'place-santichaiprakan',
    name: 'สวนสันติชัยปราการ (ลานริมน้ำป้อมพระสุเมรุ)',
    category: 'viewpoint',
    lat: 13.7636,
    lng: 100.4956,
    zone_label: 'บางลำพู / พระอาทิตย์',
    mood_tags: ['breezy', 'quiet', 'solo_friendly'],
    amenities: ['restroom', 'shade', 'security'],
    cost_note: 'เข้าฟรี นั่งม้านั่งริมน้ำหรือใต้ต้นลำพูได้ตลอดวัน',
    solo_tip: 'ถ้ามาช่วงเช้าถึงบ่ายสามจะเงียบมาก ลมแม่น้ำพัดตลอด มีต้นไม้ใหญ่บังแดดและเห็นสะพานพระราม 8',
    transit_hint: 'เรือด่วนเจ้าพระยาท่าพระอาทิตย์ เดิน 2 นาที หรือรถเมล์สาย 3, 9, 32, 53 ลงถนนพระอาทิตย์',
    open_hours_text: '05:00 – 21:00 น.',
    best_time_tag: 'เย็น 16:30 – 19:00 น.',
    safety_level: 'safe_day_evening',
    photo_url:
      'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=900&q=80',
    is_active: true,
    display_status: 'normal',
    warning_reason: null,
    reset_cycle_at: null,
    verified_count: 68,
  },
];

/**
 * @typedef {Object} PlaceStatusLog
 * @property {string} id
 * @property {string} place_id
 * @property {'still_good'|'crowded'|'closed_temp'|'not_free'} vote_type
 * @property {string} note
 * @property {string} created_at
 */

/** @type {PlaceStatusLog[]} */
export const place_status_logs = [
  {
    id: 'log-001',
    place_id: 'place-benjakitti-forest',
    device_hash: 'seed-device-01',
    vote_type: 'verified_ok',
    issue_reason: null,
    note: 'ลมเย็นมาก ตู้น้ำดื่มตรงทางเข้าใช้งานได้ปกติ',
    created_at: '2026-12-15T17:20:00+07:00',
  },
  {
    id: 'log-002',
    place_id: 'place-bkk-city-library',
    device_hash: 'seed-device-02',
    vote_type: 'verified_ok',
    issue_reason: null,
    note: 'แอร์เย็น เงียบสงบ โต๊ะริมหน้าต่างชั้น 3 ยังว่างหลายที่',
    created_at: '2026-12-15T14:10:00+07:00',
  },
  {
    id: 'log-003',
    place_id: 'place-wat-pathum',
    device_hash: 'seed-device-03',
    vote_type: 'verified_ok',
    issue_reason: null,
    note: 'ร่มรื่นมาก เหมือนอยู่อีกโลกหนึ่ง นั่งพักครึ่งชั่วโมงสบายใจขึ้นเยอะ',
    created_at: '2026-12-14T11:45:00+07:00',
  },
  {
    id: 'log-004',
    place_id: 'place-bacc-hall',
    device_hash: 'seed-device-04',
    vote_type: 'verified_ok',
    issue_reason: null,
    note: 'เข้าฟรีเหมือนเดิม วันธรรมดาคนไม่แน่น นั่งพักชั้น 8 ได้ยาวๆ',
    created_at: '2026-12-14T15:30:00+07:00',
  },
  {
    id: 'log-005',
    place_id: 'place-lumpini-library',
    device_hash: 'seed-device-05',
    vote_type: 'issue_reported',
    issue_reason: 'closed_temp',
    note: 'เหมือนจะมีการปรับปรุงโซนด้านหน้าบางส่วน',
    created_at: '2026-12-15T10:15:00+07:00',
  },
  {
    id: 'log-006',
    place_id: 'place-lumpini-library',
    device_hash: 'seed-device-06',
    vote_type: 'issue_reported',
    issue_reason: 'closed_temp',
    note: 'วันนี้ปิดปรับปรุงแอร์ชั่วคราว แนะนำเช็กก่อนมา',
    created_at: '2026-12-15T11:30:00+07:00',
  },
  {
    id: 'log-007',
    place_id: 'place-wat-arun-pavilion',
    device_hash: 'seed-device-07',
    vote_type: 'issue_reported',
    issue_reason: 'unsafe_dark',
    note: 'หลัง 18:00 น. ลานริมน้ำเริ่มมืดแล้ว แนะนำมาช่วงกลางวัน',
    created_at: '2026-12-15T18:20:00+07:00',
  },
];

export const HELPLINES = [
  {
    id: 'dmh-1323',
    name: 'สายด่วนสุขภาพจิต กรมสุขภาพจิต',
    number: '1323',
    hours: 'ตลอด 24 ชั่วโมง (โทรฟรี)',
    description: 'ปรึกษาความเครียด เหนื่อยล้า วิตกกังวล หรือแค่อยากมีคนรับฟังโดยไม่ตัดสิน',
    badge: '24 ชม. ฟรี',
    primary: true,
  },
  {
    id: 'samaritans',
    name: 'สมาคมสะมาริตันส์แห่งประเทศไทย',
    number: '02-113-6789',
    hours: 'ทุกวัน 12:00 – 22:00 น.',
    description: 'เพื่อนรับฟังทุกความทุกข์ใจเป็นความลับ ไม่ต้องบอกชื่อจริง',
    badge: 'รับฟังเป็นความลับ',
    primary: false,
  },
  {
    id: 'oscc-1300',
    name: 'ศูนย์ช่วยเหลือสังคม (พม.)',
    number: '1300',
    hours: 'ตลอด 24 ชั่วโมง (โทรฟรี)',
    description: 'ขอความช่วยเหลือฉุกเฉินด้านความเป็นอยู่ ครอบครัว หรือภาวะวิกฤตในชีวิต',
    badge: '24 ชม. ฟรี',
    primary: false,
  },
  {
    id: 'childline-1387',
    name: 'สายด่วนเด็กและเยาวชน (Childline)',
    number: '1387',
    hours: 'ตลอด 24 ชั่วโมง (โทรฟรี)',
    description: 'พื้นที่ปลอดภัยสำหรับเด็กและเยาวชนอายุต่ำกว่า 18 ปี โทรปรึกษาได้ทุกเรื่อง',
    badge: 'เยาวชน ฟรี',
    primary: false,
  },
];
