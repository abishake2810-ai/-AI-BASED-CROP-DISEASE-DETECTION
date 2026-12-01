import { useCallback, useEffect, useState } from 'react';
import { AboutContact } from './components/AboutContact';
import { CropManagement } from './components/CropManagement';
import { DetectionHistory } from './components/DetectionHistory';
import { DiseaseDetector } from './components/DiseaseDetector';
import { EarlyWarningWeather } from './components/EarlyWarningWeather';
import { FarmerDashboard } from './components/FarmerDashboard';
import { Footer } from './components/Footer';
import { HomePage } from './components/HomePage';
import { LoginPage } from './components/LoginPage';
import { Navbar } from './components/Navbar';
import type {
  AppDatabaseState,
  AppPage,
  AuthResponse,
  DetectionRecord,
  EarlyWarningAlert,
  FarmerUser,
  ManagedCrop,
  SupportedCropName,
  WeatherSnapshot,
} from './types';

export default function App() {
  const [currentPage, setCurrentPage] = useState<AppPage>('home');
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [currentUser, setCurrentUser] = useState<FarmerUser | null>(null);

  const [dbState, setDbState] = useState<AppDatabaseState>({
    scans: [],
    alerts: [],
    crops: [],
    messages: [],
  });
  const [loadingState, setLoadingState] = useState(true);
  const [stateError, setStateError] = useState('');

  const [weather, setWeather] = useState<WeatherSnapshot | null>(null);
  const [weatherLoading, setWeatherLoading] = useState(false);
  const [weatherError, setWeatherError] = useState('');

  const [selectedCrop, setSelectedCrop] = useState<SupportedCropName>('Tomato');
  const [inspectedScan, setInspectedScan] = useState<DetectionRecord | null>(null);

  const loadDatabaseState = useCallback(async () => {
    setLoadingState(true);
    setStateError('');
    try {
      const res = await fetch('/api/state');
      if (!res.ok) {
        throw new Error('Unable to load saved farm records.');
      }
      const data = (await res.json()) as AppDatabaseState;
      setDbState(data);
    } catch (err) {
      setStateError(err instanceof Error ? err.message : 'Unable to connect to server.');
    } finally {
      setLoadingState(false);
    }
  }, []);

  const fetchWeather = useCallback(async (locationQuery: string) => {
    setWeatherLoading(true);
    setWeatherError('');
    try {
      const res = await fetch(`/api/weather?location=${encodeURIComponent(locationQuery)}`);
      const data = (await res.json()) as WeatherSnapshot & { error?: string };
      if (!res.ok) {
        setWeatherError(data.error || 'Weather lookup failed.');
        return;
      }
      setWeather(data);
    } catch {
      setWeatherError('Network error while checking weather conditions.');
    } finally {
      setWeatherLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadDatabaseState();
    void fetchWeather('Nashik');
  }, [loadDatabaseState, fetchWeather]);

  const handleNavigate = (page: AppPage) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAuthSuccess = (auth: AuthResponse) => {
    setAuthToken(auth.token);
    setCurrentUser(auth.user);
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } catch {
      // Ignore transient logout network failure
    }
    setAuthToken(null);
    setCurrentUser(null);
    handleNavigate('home');
  };

  const handleDetectionComplete = (
    record: DetectionRecord,
    alert: EarlyWarningAlert | null
  ) => {
    setDbState((prev) => ({
      ...prev,
      scans: [record, ...prev.scans],
      alerts: alert ? [alert, ...prev.alerts] : prev.alerts,
    }));
  };

  const handleToggleAlertAck = async (alertId: string, acknowledged: boolean) => {
    try {
      const res = await fetch(`/api/alerts/${encodeURIComponent(alertId)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ acknowledged }),
      });
      if (!res.ok) return;
      const data = (await res.json()) as { alert: EarlyWarningAlert };
      setDbState((prev) => ({
        ...prev,
        alerts: prev.alerts.map((a) => (a.id === alertId ? data.alert : a)),
      }));
    } catch {
      // Ignore transient network failure
    }
  };

  const handleAddCrop = async (payload: {
    cropType: SupportedCropName;
    fieldName: string;
    location: string;
    areaAcres: number;
    growthStage: ManagedCrop['growthStage'];
    healthStatus: ManagedCrop['healthStatus'];
    notes: string;
  }) => {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (authToken) {
      headers.Authorization = `Bearer ${authToken}`;
    }
    const res = await fetch('/api/crops', {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
    });
    const data = (await res.json()) as { crop?: ManagedCrop; error?: string };
    if (!res.ok || !data.crop) {
      throw new Error(data.error || 'Unable to save crop plot.');
    }
    setDbState((prev) => ({
      ...prev,
      crops: [data.crop!, ...prev.crops],
    }));
  };

  const handleDeleteCrop = async (id: string) => {
    const headers: Record<string, string> = {};
    if (authToken) {
      headers.Authorization = `Bearer ${authToken}`;
    }
    const res = await fetch(`/api/crops/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers,
    });
    if (res.ok) {
      setDbState((prev) => ({
        ...prev,
        crops: prev.crops.filter((c) => c.id !== id),
      }));
    }
  };

  const handleDeleteScan = async (id: string) => {
    const headers: Record<string, string> = {};
    if (authToken) {
      headers.Authorization = `Bearer ${authToken}`;
    }
    const res = await fetch(`/api/scans/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers,
    });
    if (res.ok) {
      setDbState((prev) => ({
        ...prev,
        scans: prev.scans.filter((s) => s.id !== id),
      }));
      if (inspectedScan?.id === id) {
        setInspectedScan(null);
      }
    }
  };

  const handleInspectScan = (scan: DetectionRecord) => {
    setInspectedScan(scan);
    handleNavigate('history');
  };

  const handleSelectCropGuide = (crop: string) => {
    setSelectedCrop(crop as SupportedCropName);
    handleNavigate('crops');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFDF7] text-[#14261A]">
      <Navbar
        currentPage={currentPage}
        currentUser={currentUser}
        onNavigate={handleNavigate}
        onLogout={() => void handleLogout()}
      />

      <main className="flex-1">
        {stateError && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
            <div className="p-4 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-sm text-[#991B1B] flex items-center justify-between gap-4">
              <span>{stateError}</span>
              <button
                type="button"
                onClick={() => void loadDatabaseState()}
                className="px-3 py-1.5 rounded-md bg-white border border-[#FECACA] text-xs font-semibold cursor-pointer"
              >
                Retry
              </button>
            </div>
          </div>
        )}

        {loadingState && dbState.scans.length === 0 ? (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-4">
            <div className="h-10 w-72 bg-[#F2F7EE] rounded-lg animate-pulse" />
            <div className="h-64 w-full bg-[#F2F7EE] rounded-2xl animate-pulse" />
          </div>
        ) : (
          <>
            {currentPage === 'home' && (
              <HomePage
                scans={dbState.scans}
                alerts={dbState.alerts}
                weather={weather}
                onNavigate={handleNavigate}
                onSelectCropGuide={handleSelectCropGuide}
              />
            )}

            {currentPage === 'dashboard' && (
              <FarmerDashboard
                currentUser={currentUser}
                scans={dbState.scans}
                alerts={dbState.alerts}
                crops={dbState.crops}
                onNavigate={handleNavigate}
                onInspectScan={handleInspectScan}
                onToggleAlertAck={handleToggleAlertAck}
              />
            )}

            {currentPage === 'detect' && (
              <DiseaseDetector
                authToken={authToken}
                onDetectionComplete={handleDetectionComplete}
                onOpenWarnings={() => handleNavigate('warnings')}
              />
            )}

            {currentPage === 'warnings' && (
              <EarlyWarningWeather
                weather={weather}
                weatherLoading={weatherLoading}
                weatherError={weatherError}
                onFetchWeather={(loc) => void fetchWeather(loc)}
                alerts={dbState.alerts}
                onToggleAlertAck={handleToggleAlertAck}
              />
            )}

            {currentPage === 'crops' && (
              <CropManagement
                crops={dbState.crops}
                selectedCrop={selectedCrop}
                onSelectCrop={setSelectedCrop}
                onAddCrop={handleAddCrop}
                onDeleteCrop={handleDeleteCrop}
                onOpenHistory={() => handleNavigate('history')}
              />
            )}

            {currentPage === 'history' && (
              <DetectionHistory
                scans={dbState.scans}
                selectedScan={inspectedScan}
                onSelectScan={setInspectedScan}
                onDeleteScan={handleDeleteScan}
                onNavigate={handleNavigate}
              />
            )}

            {currentPage === 'about' && <AboutContact focusSection="about" />}
            {currentPage === 'contact' && <AboutContact focusSection="contact" />}

            {currentPage === 'login' && (
              <LoginPage
                currentUser={currentUser}
                onAuthSuccess={handleAuthSuccess}
                onLogout={() => void handleLogout()}
                onNavigate={handleNavigate}
              />
            )}
          </>
        )}
      </main>

      <Footer onNavigate={handleNavigate} />
    </div>
  );
}
