import { supabase, isSupabaseConfigured } from '../lib/supabase';

/**
 * Fetch all places and status logs from Supabase.
 * Falls back cleanly if offline or unconfigured.
 */
export async function fetchPakjaiData() {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, places: null, logs: null };
  }

  const [placesRes, logsRes] = await Promise.all([
    supabase
      .from('places')
      .select('*')
      .order('created_at', { ascending: false }),
    supabase
      .from('place_status_logs')
      .select('*')
      .order('created_at', { ascending: false }),
  ]);

  if (placesRes.error || logsRes.error) {
    console.warn('Supabase fetch error:', placesRes.error || logsRes.error);
    return { ok: false, places: null, logs: null };
  }

  return {
    ok: true,
    places: placesRes.data || [],
    logs: logsRes.data || [],
  };
}

/**
 * Upsert a community check-in vote (1 latest vote per device_hash per place_id)
 */
export async function upsertVoteInSupabase({
  placeId,
  deviceHash,
  voteType,
  issueReason = null,
}) {
  if (!isSupabaseConfigured || !supabase) return null;

  const { data, error } = await supabase
    .from('place_status_logs')
    .upsert(
      {
        place_id: placeId,
        device_hash: deviceHash,
        vote_type: voteType,
        issue_reason: voteType === 'issue_reported' ? issueReason : null,
        created_at: new Date().toISOString(),
      },
      { onConflict: 'place_id,device_hash' }
    )
    .select()
    .single();

  if (error) {
    console.warn('Supabase upsert vote error:', error);
    return null;
  }
  return data;
}

/**
 * Upload a compressed Data URL image to Supabase Storage bucket `place-photos`
 * Returns public URL, or original photoUrl if already an http URL / upload fails.
 */
export async function uploadPlacePhotoIfDataUrl(photoUrl, placeId) {
  if (!isSupabaseConfigured || !supabase) return photoUrl;
  if (!photoUrl || !photoUrl.startsWith('data:image/')) return photoUrl;

  try {
    const res = await fetch(photoUrl);
    const blob = await res.blob();
    const filePath = `${placeId}-${Date.now()}.jpg`;

    const { error: uploadError } = await supabase.storage
      .from('place-photos')
      .upload(filePath, blob, {
        contentType: blob.type || 'image/jpeg',
        upsert: false,
      });

    if (uploadError) {
      console.warn('Supabase storage upload error:', uploadError);
      return photoUrl;
    }

    const { data } = supabase.storage.from('place-photos').getPublicUrl(filePath);
    return data?.publicUrl || photoUrl;
  } catch (err) {
    console.warn('Photo upload fallback:', err);
    return photoUrl;
  }
}

/**
 * Insert a new community-submitted place (enters pending_review, is_active: false)
 */
export async function submitPlaceToSupabase(place) {
  if (!isSupabaseConfigured || !supabase) return null;

  const uploadedPhotoUrl = await uploadPlacePhotoIfDataUrl(
    place.photo_url,
    place.id
  );

  const payload = {
    id: place.id,
    name: place.name,
    category: place.category,
    lat: place.lat,
    lng: place.lng,
    zone_label: place.zone_label,
    mood_tags: place.mood_tags,
    amenities: place.amenities,
    cost_note: place.cost_note,
    solo_tip: place.solo_tip,
    transit_hint: place.transit_hint,
    open_hours_text: place.open_hours_text,
    best_time_tag: place.best_time_tag,
    safety_level: place.safety_level,
    photo_url: uploadedPhotoUrl,
    is_active: false,
    moderation_status: 'pending_review',
    display_status: 'normal',
    warning_reason: null,
    reset_cycle_at: null,
    verified_count: 1,
  };

  const { data, error } = await supabase
    .from('places')
    .insert(payload)
    .select()
    .single();

  if (error) {
    console.warn('Supabase insert place error:', error);
    return null;
  }
  return data;
}

/**
 * Admin: Approve, Reject, or Reset Cycle on a place in Supabase
 */
export async function updatePlaceInSupabase(placeId, patch) {
  if (!isSupabaseConfigured || !supabase) return null;

  const { data, error } = await supabase
    .from('places')
    .update(patch)
    .eq('id', placeId)
    .select()
    .single();

  if (error) {
    console.warn('Supabase update place error:', error);
    return null;
  }
  return data;
}
