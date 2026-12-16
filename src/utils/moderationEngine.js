/**
 * Community Check-in & Auto-Moderation Rule Engine for pakjai (พักใจ)
 *
 * Rules:
 * - 1 vote per device_hash per place (can change mind; latest vote per device wins).
 * - hidden_auto:
 *     (safety reports >= 2 from distinct devices AND no newer verified_ok)
 *     OR (cost/access reports >= 3 AND cost/access reports > verified_ok)
 * - warned:
 *     (cost/access reports >= 2 OR temp/pin reports >= 2)
 *     unless recovered to normal via >= 3 verified_ok votes with no newer issue report.
 * - normal:
 *     default, or recovered from warned with >= 3 newer verified_ok votes.
 */

export const STORAGE_KEYS = {
  DEVICE_HASH: 'pakjai_device_hash',
  STATUS_LOGS: 'pakjai_status_logs_v1',
  SUBMITTED_PLACES: 'pakjai_submitted_places_v1',
  PLACE_OVERRIDES: 'pakjai_place_overrides_v1',
};

export const ISSUE_REASONS = [
  {
    id: 'unsafe_dark',
    label: 'ช่วงนี้มืด / เปลี่ยว / ไม่ปลอดภัย',
    category: 'safety',
    warningText: 'มีผู้ใช้แจ้งว่าช่วงนี้ค่อนข้างมืดหรือเปลี่ยว แนะนำไปช่วงกลางวันหรือเลี่ยงชั่วคราว',
  },
  {
    id: 'paid_now',
    label: 'เริ่มเก็บค่าเข้า / บังคับซื้อของ',
    category: 'cost',
    warningText: 'มีผู้ใช้แจ้งว่าสถานที่นี้อาจเริ่มมีค่าใช้จ่ายหรือเงื่อนไขการเข้าพื้นที่',
  },
  {
    id: 'closed_temp',
    label: 'ปิดปรับปรุง / พื้นที่ปิดชั่วคราว',
    category: 'temp',
    warningText: 'มีผู้ใช้แจ้งว่าพื้นที่นี้อาจปิดปรับปรุงหรือปิดให้บริการชั่วคราว',
  },
  {
    id: 'pin_off',
    label: 'หมุดตำแหน่งคลาดเคลื่อน',
    category: 'temp',
    warningText: 'มีผู้ใช้แจ้งว่าหมุดตำแหน่งบนแผนที่อาจคลาดเคลื่อนเล็กน้อย',
  },
];

const SAFETY_REASONS = new Set(['unsafe_dark', 'isolated_area', 'hazard']);
const COST_REASONS = new Set(['paid_now', 'no_free_access']);
const TEMP_REASONS = new Set(['closed_temp', 'event_crowded', 'pin_off']);

export function getIssueReasonMeta(reasonId) {
  return (
    ISSUE_REASONS.find((r) => r.id === reasonId) ?? {
      id: reasonId,
      label: 'ข้อมูลอาจมีการเปลี่ยนแปลง',
      category: 'temp',
      warningText: 'มีผู้ใช้แจ้งว่าข้อมูลสถานที่นี้อาจมีการเปลี่ยนแปลง โปรดตรวจสอบก่อนเดินทาง',
    }
  );
}

/**
 * Get or generate a persistent random device_hash stored in localStorage
 */
export function getOrCreateDeviceHash() {
  if (typeof window === 'undefined') return 'dev-ssr';
  try {
    let hash = window.localStorage.getItem(STORAGE_KEYS.DEVICE_HASH);
    if (!hash) {
      const rand =
        typeof crypto !== 'undefined' && crypto.randomUUID
          ? crypto.randomUUID()
          : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
      hash = `dev-${rand}`;
      window.localStorage.setItem(STORAGE_KEYS.DEVICE_HASH, hash);
    }
    return hash;
  } catch {
    return 'dev-fallback';
  }
}

/**
 * Load status logs from localStorage, falling back to initial seed logs
 */
export function loadStatusLogs(seedLogs = []) {
  if (typeof window === 'undefined') return seedLogs;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.STATUS_LOGS);
    if (!raw) {
      window.localStorage.setItem(STORAGE_KEYS.STATUS_LOGS, JSON.stringify(seedLogs));
      return seedLogs;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : seedLogs;
  } catch {
    return seedLogs;
  }
}

/**
 * Persist status logs to localStorage
 */
export function saveStatusLogs(logs) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEYS.STATUS_LOGS, JSON.stringify(logs));
  } catch {
    // ignore quota/private mode errors
  }
}

/**
 * Submit or update a vote for (placeId, deviceHash).
 * Only the latest vote per device per place is counted by the rule engine.
 */
export function recordVote(existingLogs, { placeId, deviceHash, voteType, issueReason = null }) {
  const newEntry = {
    id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    place_id: placeId,
    device_hash: deviceHash,
    vote_type: voteType, // 'verified_ok' | 'issue_reported'
    issue_reason: voteType === 'issue_reported' ? issueReason : null,
    created_at: new Date().toISOString(),
  };

  // Replace previous vote by the same device on the same place so only latest counts
  const filtered = existingLogs.filter(
    (log) => !(log.place_id === placeId && log.device_hash === deviceHash)
  );
  const updated = [...filtered, newEntry];
  saveStatusLogs(updated);
  return updated;
}

/**
 * Get the latest vote per distinct device_hash for a given place
 */
export function getLatestDeviceVotes(allLogs, placeId, resetCycleAt = null) {
  const resetTime = resetCycleAt ? new Date(resetCycleAt).getTime() : 0;
  const byDevice = new Map();

  for (const log of allLogs) {
    if (log.place_id !== placeId) continue;
    const ts = new Date(log.created_at).getTime();
    if (resetTime && ts < resetTime) continue;

    const deviceKey = log.device_hash || log.id;
    const prev = byDevice.get(deviceKey);
    if (!prev || ts >= new Date(prev.created_at).getTime()) {
      byDevice.set(deviceKey, log);
    }
  }

  return Array.from(byDevice.values());
}

/**
 * Get the current device's active vote for a place (if any)
 */
export function getDeviceVoteForPlace(allLogs, placeId, deviceHash) {
  const latestVotes = getLatestDeviceVotes(allLogs, placeId);
  return latestVotes.find((v) => v.device_hash === deviceHash) ?? null;
}

/**
 * Core Auto-Moderation Rule Engine
 * Computes { display_status, warning_reason, verified_count, stats }
 */
export function evaluatePlaceStatus(place, allLogs) {
  const latestVotes = getLatestDeviceVotes(allLogs, place.id, place.reset_cycle_at);

  const verifiedVotes = latestVotes.filter((v) => v.vote_type === 'verified_ok');
  const issueVotes = latestVotes.filter((v) => v.vote_type === 'issue_reported');

  const safetyReports = issueVotes.filter((v) => SAFETY_REASONS.has(v.issue_reason));
  const costReports = issueVotes.filter((v) => COST_REASONS.has(v.issue_reason));
  const tempReports = issueVotes.filter((v) => TEMP_REASONS.has(v.issue_reason));

  const maxTimestamp = (arr) =>
    arr.reduce((max, item) => Math.max(max, new Date(item.created_at).getTime()), 0);

  const latestSafetyAt = maxTimestamp(safetyReports);
  const latestIssueAt = maxTimestamp(issueVotes);

  const hasNewerVerifiedAfterSafety =
    latestSafetyAt > 0 &&
    verifiedVotes.some((v) => new Date(v.created_at).getTime() > latestSafetyAt);

  const verifiedAfterLatestIssue =
    latestIssueAt > 0
      ? verifiedVotes.filter((v) => new Date(v.created_at).getTime() > latestIssueAt).length
      : verifiedVotes.length;

  let display_status = 'normal';
  let warning_reason = null;

  // Rule 1: hidden_auto
  if (safetyReports.length >= 2 && !hasNewerVerifiedAfterSafety) {
    display_status = 'hidden_auto';
    warning_reason = getIssueReasonMeta(safetyReports[0].issue_reason).warningText;
  } else if (costReports.length >= 3 && costReports.length > verifiedVotes.length) {
    display_status = 'hidden_auto';
    warning_reason = getIssueReasonMeta(costReports[0].issue_reason).warningText;
  } else if (costReports.length >= 2 || tempReports.length >= 2) {
    // Rule 3: Recovery from warned -> normal if >= 3 verified_ok votes with no newer issue report
    if (verifiedAfterLatestIssue >= 3) {
      display_status = 'normal';
      warning_reason = null;
    } else {
      // Rule 2: warned
      display_status = 'warned';
      const primaryIssue =
        costReports.length >= 2
          ? costReports[costReports.length - 1]
          : tempReports[tempReports.length - 1];
      warning_reason = getIssueReasonMeta(primaryIssue.issue_reason).warningText;
    }
  }

  // Compute live verified_count = base mock verified_count + live verified_ok votes in logs
  const liveVerifiedCount = place.verified_count + verifiedVotes.length;

  return {
    ...place,
    display_status,
    warning_reason,
    verified_count: liveVerifiedCount,
    moderation_stats: {
      verifiedCount: verifiedVotes.length,
      safetyCount: safetyReports.length,
      costCount: costReports.length,
      tempCount: tempReports.length,
      totalIssues: issueVotes.length,
    },
  };
}

/**
 * Evaluate all places against current logs
 */
export function applyModerationToPlaces(placesList, allLogs, placeOverrides = {}) {
  return placesList.map((place) => {
    const override = placeOverrides[place.id];
    const mergedPlace = override ? { ...place, ...override } : place;
    return evaluatePlaceStatus(mergedPlace, allLogs);
  });
}

/**
 * Load user-submitted places from localStorage
 */
export function loadSubmittedPlaces() {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.SUBMITTED_PLACES);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveSubmittedPlaces(list) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEYS.SUBMITTED_PLACES, JSON.stringify(list));
  } catch {
    // ignore storage quota errors
  }
}

/**
 * Load admin overrides (e.g., reset_cycle_at) from localStorage
 */
export function loadPlaceOverrides() {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.PLACE_OVERRIDES);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function savePlaceOverrides(overrides) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEYS.PLACE_OVERRIDES, JSON.stringify(overrides));
  } catch {
    // ignore storage quota errors
  }
}
