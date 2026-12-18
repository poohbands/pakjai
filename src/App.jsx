import { useState, useMemo, useEffect, useCallback, useRef } from 'react';
import { WifiOff } from 'lucide-react';
import BottomNav from './components/BottomNav';
import DesktopTopNav from './components/DesktopTopNav';
import ExploreView from './pages/ExploreView';
import RandomZeroBahtView from './pages/RandomZeroBahtView';
import SuggestPlaceView from './pages/SuggestPlaceView';
import HelplineView from './pages/HelplineView';
import PlaceDetailView from './pages/PlaceDetailView';
import AdminModeratorView from './pages/AdminModeratorView';
import { places as fallbackBasePlaces, place_status_logs as seedLogs } from './data/mockPlaces';
import { DEFAULT_LOCATION, haversineDistanceKm, reverseGeocodeThai } from './utils/geo';
import {
  getOrCreateDeviceHash,
  loadStatusLogs,
  saveStatusLogs,
  recordVote,
  applyModerationToPlaces,
  getDeviceVoteForPlace,
  loadSubmittedPlaces,
  saveSubmittedPlaces,
  loadPlaceOverrides,
  savePlaceOverrides,
} from './utils/moderationEngine';
import {
  saveOfflinePlacesSnapshot,
  loadOfflinePlacesSnapshot,
} from './utils/offlineCache';
import {
  fetchPakjaiData,
  upsertVoteInSupabase,
  submitPlaceToSupabase,
  updatePlaceInSupabase,
} from './services/pakjaiApi';

export default function App() {
  const [activeTab, setActiveTab] = useState('explore');
  const [userLocation, setUserLocation] = useState(DEFAULT_LOCATION);
  const [gpsStatus, setGpsStatus] = useState('idle'); // idle | loading | error
  const [gpsError, setGpsError] = useState('');
  const [selectedMood, setSelectedMood] = useState(null);
  const [selectedPlaceId, setSelectedPlaceId] = useState(null);
  const [showAdmin, setShowAdmin] = useState(false);
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  const locationRequestIdRef = useRef(0);
  const geocodeAbortRef = useRef(null);

  const handleSelectManualLocation = useCallback((nextLocation) => {
    locationRequestIdRef.current += 1;
    geocodeAbortRef.current?.abort();
    geocodeAbortRef.current = null;
    setGpsStatus('idle');
    setGpsError('');
    setUserLocation(nextLocation);
  }, []);

  const requestCurrentLocation = useCallback(() => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setGpsStatus('error');
      setGpsError('เบราว์เซอร์นี้ไม่รองรับ GPS กรุณาเลือกย่านแทน');
      return;
    }

    locationRequestIdRef.current += 1;
    const reqId = locationRequestIdRef.current;
    geocodeAbortRef.current?.abort();
    geocodeAbortRef.current = null;

    setGpsStatus('loading');
    setGpsError('');

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        if (reqId !== locationRequestIdRef.current) return;

        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;

        setUserLocation({
          id: 'gps',
          label: 'ตำแหน่ง GPS ปัจจุบัน',
          lat,
          lng,
          isGps: true,
        });
        setGpsStatus('idle');

        const controller = new AbortController();
        geocodeAbortRef.current = controller;
        const timeoutId = window.setTimeout(() => controller.abort(), 6000);

        const resolvedLabel = await reverseGeocodeThai(lat, lng, controller.signal);
        window.clearTimeout(timeoutId);

        if (resolvedLabel && reqId === locationRequestIdRef.current) {
          setUserLocation((prev) =>
            prev.isGps ? { ...prev, label: resolvedLabel } : prev
          );
        }
      },
      (err) => {
        if (reqId !== locationRequestIdRef.current) return;
        setGpsStatus('error');
        if (err?.code === 1) {
          setGpsError(
            'ไม่ได้รับอนุญาตเข้าถึงตำแหน่ง สามารถกด "เปลี่ยนย่าน" เพื่อเลือกโซนตั้งต้นแทน'
          );
        } else if (err?.code === 3) {
          setGpsError(
            'ค้นหาตำแหน่งใช้เวลานานเกินไป ลองกด "ใช้ GPS" อีกครั้ง หรือเลือก "เปลี่ยนย่าน" แทน'
          );
        } else {
          setGpsError(
            'ไม่สามารถเข้าถึง GPS ได้ สามารถกด "เปลี่ยนย่าน" เพื่อเลือกโซนตั้งต้นแทน'
          );
        }
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 60000 }
    );
  }, []);

  // Automatically request the user's current location when the web app opens
  useEffect(() => {
    requestCurrentLocation();
    return () => {
      locationRequestIdRef.current += 1;
      geocodeAbortRef.current?.abort();
    };
  }, [requestCurrentLocation]);

  const deviceHash = useMemo(() => getOrCreateDeviceHash(), []);

  // Load initial places (offline snapshot -> fallback mock), then hydrate live from Supabase
  const [remotePlaces, setRemotePlaces] = useState(() => {
    const cached = loadOfflinePlacesSnapshot();
    if (cached?.places?.length) return cached.places;
    return null;
  });
  const [statusLogs, setStatusLogs] = useState(() => loadStatusLogs(seedLogs));
  const [submittedPlaces, setSubmittedPlaces] = useState(() => loadSubmittedPlaces());
  const [placeOverrides, setPlaceOverrides] = useState(() => loadPlaceOverrides());

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Sync live data from Supabase on mount (and when returning online)
  useEffect(() => {
    let cancelled = false;
    async function syncFromSupabase() {
      const result = await fetchPakjaiData();
      if (cancelled || !result.ok) return;
      setRemotePlaces(result.places);
      setStatusLogs(result.logs);
      saveStatusLogs(result.logs);
    }
    if (isOnline) {
      syncFromSupabase();
    }
    return () => {
      cancelled = true;
    };
  }, [isOnline]);

  // All known places (either live Supabase rows or fallback mock + local submitted)
  const allRawPlaces = useMemo(() => {
    if (remotePlaces) {
      return remotePlaces;
    }
    return [
      ...fallbackBasePlaces.map((p) => ({ ...p, moderation_status: 'published' })),
      ...submittedPlaces,
    ];
  }, [remotePlaces, submittedPlaces]);

  // Published places for Explore / Map / Randomizer
  const publishedPlaces = useMemo(() => {
    return allRawPlaces.filter(
      (p) => (p.moderation_status ?? 'published') === 'published' && p.is_active === true
    );
  }, [allRawPlaces]);

  // Evaluate moderation rules & attach Haversine distance for every published place
  const evaluatedPlaces = useMemo(() => {
    return applyModerationToPlaces(publishedPlaces, statusLogs, placeOverrides).map(
      (place) => ({
        ...place,
        distanceKm: haversineDistanceKm(
          userLocation.lat,
          userLocation.lng,
          place.lat,
          place.lng
        ),
      })
    );
  }, [publishedPlaces, statusLogs, placeOverrides, userLocation]);

  // Persist latest places snapshot in localStorage for offline resilience
  useEffect(() => {
    if (remotePlaces) {
      saveOfflinePlacesSnapshot(remotePlaces);
    }
  }, [remotePlaces]);

  const pendingPlaces = useMemo(
    () => allRawPlaces.filter((p) => p.moderation_status === 'pending_review'),
    [allRawPlaces]
  );

  const flaggedPlaces = useMemo(
    () =>
      evaluatedPlaces.filter(
        (p) =>
          p.display_status === 'warned' || p.display_status === 'hidden_auto'
      ),
    [evaluatedPlaces]
  );

  const selectedPlace = useMemo(
    () => evaluatedPlaces.find((p) => p.id === selectedPlaceId) ?? null,
    [evaluatedPlaces, selectedPlaceId]
  );

  const currentDeviceVote = useMemo(() => {
    if (!selectedPlaceId) return null;
    return getDeviceVoteForPlace(statusLogs, selectedPlaceId, deviceHash);
  }, [statusLogs, selectedPlaceId, deviceHash]);

  const handleOpenPlace = (place) => {
    setShowAdmin(false);
    setSelectedPlaceId(place.id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleTabChange = (tabId) => {
    setSelectedPlaceId(null);
    setShowAdmin(false);
    setActiveTab(tabId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenAdmin = () => {
    setSelectedPlaceId(null);
    setShowAdmin(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleVoteVerified = (placeId) => {
    setStatusLogs((prev) =>
      recordVote(prev, {
        placeId,
        deviceHash,
        voteType: 'verified_ok',
      })
    );
    upsertVoteInSupabase({
      placeId,
      deviceHash,
      voteType: 'verified_ok',
    });
  };

  const handleReportIssue = (placeId, issueReason) => {
    setStatusLogs((prev) =>
      recordVote(prev, {
        placeId,
        deviceHash,
        voteType: 'issue_reported',
        issueReason,
      })
    );
    upsertVoteInSupabase({
      placeId,
      deviceHash,
      voteType: 'issue_reported',
      issueReason,
    });
  };

  const handleSubmitNewPlace = async (newPlace) => {
    if (remotePlaces) {
      setRemotePlaces((prev) => [newPlace, ...(prev || [])]);
      const saved = await submitPlaceToSupabase(newPlace);
      if (saved) {
        setRemotePlaces((prev) =>
          (prev || []).map((p) => (p.id === newPlace.id ? saved : p))
        );
      }
    } else {
      setSubmittedPlaces((prev) => {
        const updated = [newPlace, ...prev];
        saveSubmittedPlaces(updated);
        return updated;
      });
      submitPlaceToSupabase(newPlace);
    }
  };

  const handleApprovePlace = (placeId) => {
    const patch = {
      moderation_status: 'published',
      is_active: true,
      display_status: 'normal',
    };
    if (remotePlaces) {
      setRemotePlaces((prev) =>
        (prev || []).map((p) => (p.id === placeId ? { ...p, ...patch } : p))
      );
    } else {
      setSubmittedPlaces((prev) => {
        const updated = prev.map((p) =>
          p.id === placeId ? { ...p, ...patch } : p
        );
        saveSubmittedPlaces(updated);
        return updated;
      });
    }
    updatePlaceInSupabase(placeId, patch);
  };

  const handleRejectPlace = (placeId) => {
    const patch = {
      moderation_status: 'rejected',
      is_active: false,
    };
    if (remotePlaces) {
      setRemotePlaces((prev) =>
        (prev || []).map((p) => (p.id === placeId ? { ...p, ...patch } : p))
      );
    } else {
      setSubmittedPlaces((prev) => {
        const updated = prev.map((p) =>
          p.id === placeId ? { ...p, ...patch } : p
        );
        saveSubmittedPlaces(updated);
        return updated;
      });
    }
    updatePlaceInSupabase(placeId, patch);
  };

  const handleResetPlaceCycle = (placeId) => {
    const resetAt = new Date().toISOString();
    const patch = {
      reset_cycle_at: resetAt,
      display_status: 'normal',
      warning_reason: null,
    };
    if (remotePlaces) {
      setRemotePlaces((prev) =>
        (prev || []).map((p) => (p.id === placeId ? { ...p, ...patch } : p))
      );
    }
    setPlaceOverrides((prev) => {
      const updated = {
        ...prev,
        [placeId]: {
          ...(prev[placeId] || {}),
          ...patch,
        },
      };
      savePlaceOverrides(updated);
      return updated;
    });
    updatePlaceInSupabase(placeId, patch);
  };

  return (
    <div className="min-h-dvh overflow-x-hidden bg-[#FBF9F5]">
      {/* Responsive App Shell: Full-width on PC, Mobile-first on Phone */}
      <div className="flex min-h-dvh w-full flex-col overflow-x-hidden bg-[#FBF9F5]">
        {!isOnline && (
          <div
            role="status"
            className="flex items-center justify-center gap-1.5 bg-[#1F2937] px-3 py-1.5 text-[11px] font-medium text-white"
          >
            <WifiOff className="h-3.5 w-3.5 text-[#FDE68A]" />
            <span>โหมดออฟไลน์ — แสดงพิกัดที่แคชไว้ล่าสุด</span>
          </div>
        )}

        <DesktopTopNav
          activeTab={activeTab}
          showAdmin={showAdmin}
          onChangeTab={handleTabChange}
          onOpenAdmin={handleOpenAdmin}
          adminQueueCount={pendingPlaces.length + flaggedPlaces.length}
        />

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 pt-4 pb-24 md:px-6 md:pt-6 md:pb-12 lg:px-8">
          {showAdmin ? (
            <AdminModeratorView
              pendingPlaces={pendingPlaces}
              flaggedPlaces={flaggedPlaces}
              onApprovePlace={handleApprovePlace}
              onRejectPlace={handleRejectPlace}
              onResetPlaceCycle={handleResetPlaceCycle}
              onBack={() => setShowAdmin(false)}
            />
          ) : selectedPlace ? (
            <PlaceDetailView
              place={selectedPlace}
              userLocation={userLocation}
              deviceVote={currentDeviceVote}
              onVoteVerified={handleVoteVerified}
              onReportIssue={handleReportIssue}
              onBack={() => setSelectedPlaceId(null)}
            />
          ) : (
            <>
              {activeTab === 'explore' && (
                <ExploreView
                  places={evaluatedPlaces}
                  userLocation={userLocation}
                  onLocationChange={handleSelectManualLocation}
                  gpsStatus={gpsStatus}
                  gpsError={gpsError}
                  onRequestGps={requestCurrentLocation}
                  selectedMood={selectedMood}
                  onSelectMood={setSelectedMood}
                  onGoRandom={() => handleTabChange('random')}
                  onSelectPlace={handleOpenPlace}
                  onOpenAdmin={handleOpenAdmin}
                  adminQueueCount={pendingPlaces.length + flaggedPlaces.length}
                />
              )}
              {activeTab === 'random' && (
                <RandomZeroBahtView
                  places={evaluatedPlaces}
                  userLocation={userLocation}
                  selectedMood={selectedMood}
                  onSelectMood={setSelectedMood}
                  onSelectPlace={handleOpenPlace}
                />
              )}
              {activeTab === 'suggest' && (
                <SuggestPlaceView
                  userLocation={userLocation}
                  onSubmitPlace={handleSubmitNewPlace}
                  onOpenAdmin={handleOpenAdmin}
                />
              )}
              {activeTab === 'helpline' && <HelplineView />}
            </>
          )}
        </main>

        <BottomNav activeTab={activeTab} onChange={handleTabChange} />
      </div>
    </div>
  );
}
