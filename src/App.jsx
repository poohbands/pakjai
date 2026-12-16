import { useState, useMemo, useEffect } from 'react';
import { WifiOff } from 'lucide-react';
import BottomNav from './components/BottomNav';
import DesktopTopNav from './components/DesktopTopNav';
import ExploreView from './pages/ExploreView';
import RandomZeroBahtView from './pages/RandomZeroBahtView';
import SuggestPlaceView from './pages/SuggestPlaceView';
import HelplineView from './pages/HelplineView';
import PlaceDetailView from './pages/PlaceDetailView';
import AdminModeratorView from './pages/AdminModeratorView';
import { places as basePlaces, place_status_logs as seedLogs } from './data/mockPlaces';
import { DEFAULT_LOCATION, haversineDistanceKm } from './utils/geo';
import {
  getOrCreateDeviceHash,
  loadStatusLogs,
  recordVote,
  applyModerationToPlaces,
  getDeviceVoteForPlace,
  loadSubmittedPlaces,
  saveSubmittedPlaces,
  loadPlaceOverrides,
  savePlaceOverrides,
} from './utils/moderationEngine';
import { saveOfflinePlacesSnapshot } from './utils/offlineCache';

export default function App() {
  const [activeTab, setActiveTab] = useState('explore');
  const [userLocation, setUserLocation] = useState(DEFAULT_LOCATION);
  const [selectedMood, setSelectedMood] = useState(null);
  const [selectedPlaceId, setSelectedPlaceId] = useState(null);
  const [showAdmin, setShowAdmin] = useState(false);
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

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

  const deviceHash = useMemo(() => getOrCreateDeviceHash(), []);
  const [statusLogs, setStatusLogs] = useState(() => loadStatusLogs(seedLogs));
  const [submittedPlaces, setSubmittedPlaces] = useState(() => loadSubmittedPlaces());
  const [placeOverrides, setPlaceOverrides] = useState(() => loadPlaceOverrides());

  // Combine base mock places + approved user-submitted places
  const combinedPlaces = useMemo(() => {
    const publishedUserPlaces = submittedPlaces.filter(
      (p) => p.moderation_status === 'published' && p.is_active === true
    );
    return [...basePlaces, ...publishedUserPlaces];
  }, [submittedPlaces]);

  // Evaluate moderation rules & attach Haversine distance for every place
  const evaluatedPlaces = useMemo(() => {
    return applyModerationToPlaces(combinedPlaces, statusLogs, placeOverrides).map(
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
  }, [combinedPlaces, statusLogs, placeOverrides, userLocation]);

  // Persist latest evaluated places snapshot in localStorage for offline resilience
  useEffect(() => {
    saveOfflinePlacesSnapshot(evaluatedPlaces);
  }, [evaluatedPlaces]);

  const pendingPlaces = useMemo(
    () => submittedPlaces.filter((p) => p.moderation_status === 'pending_review'),
    [submittedPlaces]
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
  };

  const handleSubmitNewPlace = (newPlace) => {
    setSubmittedPlaces((prev) => {
      const updated = [newPlace, ...prev];
      saveSubmittedPlaces(updated);
      return updated;
    });
  };

  const handleApprovePlace = (placeId) => {
    setSubmittedPlaces((prev) => {
      const updated = prev.map((p) =>
        p.id === placeId
          ? {
              ...p,
              moderation_status: 'published',
              is_active: true,
              display_status: 'normal',
            }
          : p
      );
      saveSubmittedPlaces(updated);
      return updated;
    });
  };

  const handleRejectPlace = (placeId) => {
    setSubmittedPlaces((prev) => {
      const updated = prev.map((p) =>
        p.id === placeId
          ? { ...p, moderation_status: 'rejected', is_active: false }
          : p
      );
      saveSubmittedPlaces(updated);
      return updated;
    });
  };

  const handleResetPlaceCycle = (placeId) => {
    setPlaceOverrides((prev) => {
      const updated = {
        ...prev,
        [placeId]: {
          ...(prev[placeId] || {}),
          reset_cycle_at: new Date().toISOString(),
          display_status: 'normal',
          warning_reason: null,
        },
      };
      savePlaceOverrides(updated);
      return updated;
    });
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
                  onLocationChange={setUserLocation}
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
