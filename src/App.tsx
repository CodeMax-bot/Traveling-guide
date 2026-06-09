import React, { useState, useEffect } from "react";
import {
  Compass,
  MapPin,
  Sparkles,
  Calendar,
  Bell,
  Navigation,
  CheckCircle,
  Smartphone,
  Check,
  AlertTriangle,
  Github,
  Award,
  Database,
  Globe
} from "lucide-react";
import KmlImporter from "./components/KmlImporter";
import TravelPlanner from "./components/TravelPlanner";
import OfflineNavigator from "./components/OfflineNavigator";
import TravelPocketbook from "./components/TravelPocketbook";
import { Spot, Language } from "./types";
import { translations } from "./locales";

export default function App() {
  const [spots, setSpots] = useState<Spot[]>([]);
  const [selectedSpot, setSelectedSpot] = useState<Spot | null>(null);
  const [tripSummary, setTripSummary] = useState<string>("");
  const [lang, setLang] = useState<Language>(() => {
    const cached = localStorage.getItem("APP_LANG");
    return (cached as Language) || "zh";
  });

  // Save selected language
  useEffect(() => {
    localStorage.setItem("APP_LANG", lang);
  }, [lang]);

  // Load cache on mount
  useEffect(() => {
    const cachedSpots = localStorage.getItem("CURRENT_SPOTS");
    const cachedSummary = localStorage.getItem("CURRENT_SUMMARY");

    if (cachedSpots) {
      try {
        setSpots(JSON.parse(cachedSpots));
      } catch (e) {
        console.error("Failed to parse cached spots", e);
      }
    }
    if (cachedSummary) {
      setTripSummary(cachedSummary);
    }
  }, []);

  // Save cache automatically on update
  useEffect(() => {
    localStorage.setItem("CURRENT_SPOTS", JSON.stringify(spots));
  }, [spots]);

  useEffect(() => {
    localStorage.setItem("CURRENT_SUMMARY", tripSummary);
  }, [tripSummary]);

  // Spot management functions
  const handleAddSpots = (newSpots: Spot[]) => {
    setSpots((prev) => {
      // Avoid duplicate coordinates
      const filtered = newSpots.filter(
        (n) => !prev.some((p) => p.lat === n.lat && p.lng === n.lng)
      );
      const combined = [...prev, ...filtered];
      // Reset orders to index-based if not optimized
      return combined;
    });
  };

  const handleUpdateSpots = (updated: Spot[]) => {
    setSpots(updated);
  };

  const handleClearSpots = () => {
    const doubleCheckText = lang === "en" 
      ? "Are you sure you want to clear all loaded spots from your planner?"
      : lang === "uk"
      ? "Ви впевнені, що хочете видалити всі пам'ятки з планувальника?"
      : "您確定要排空目前所有景點，重新加入規劃嗎？";

    if (confirm(doubleCheckText)) {
      setSpots([]);
      setTripSummary("");
      setSelectedSpot(null);
      localStorage.removeItem("CURRENT_SPOTS");
      localStorage.removeItem("CURRENT_SUMMARY");
    }
  };

  const handleSelectSpotOnMap = (spot: Spot) => {
    setSelectedSpot(spot);
  };

  const t = translations[lang];

  return (
    <div className="min-h-screen bg-slate-50 text-gray-900 font-sans selection:bg-blue-100 selection:text-blue-800">
      {/* iOS App Shell Header */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-gray-200/80 px-4 py-3.5 shadow-xs">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-blue-600 text-white p-2.5 rounded-2xl shadow-sm flex-shrink-0 flex items-center justify-center">
              <Compass className="w-6 h-6 animate-spin-slow" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-bold text-gray-900 tracking-tight leading-none md:text-lg">
                  {t.title}
                </h1>
                <span className="text-[9px] bg-blue-100 text-blue-700 font-bold px-1.5 py-0.5 rounded-sm flex items-center gap-0.5">
                  <Smartphone className="w-2.5 h-2.5" />
                  {t.iosBadge}
                </span>
              </div>
              <p className="text-[11px] text-gray-500 mt-1 font-medium">
                {t.subtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 w-full md:w-auto justify-between md:justify-end">
            {/* Elegant Language switcher */}
            <div className="flex items-center gap-1.5 bg-gray-100 border border-gray-200 p-1 rounded-xl">
              <span className="text-gray-400 p-1">
                <Globe className="w-3.5 h-3.5" />
              </span>
              <select
                value={lang}
                onChange={(e) => setLang(e.target.value as Language)}
                className="bg-transparent text-xs font-bold text-gray-700 focus:outline-hidden pr-2 cursor-pointer"
              >
                <option value="zh">🇹🇼繁體中文</option>
                <option value="en">🇬🇧English</option>
                <option value="uk">🇺🇦Українська</option>
              </select>
            </div>

            {/* iOS Sync Indicator */}
            <div className="hidden lg:flex items-center gap-3 text-xs bg-slate-50 border border-slate-100 p-2 rounded-xl">
              <span className="flex h-2 w-2 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <div className="text-[10px] text-gray-500">
                <span className="font-semibold text-gray-700">{t.cloudConnected}</span> 
                <span className="text-gray-400 ml-1">{t.cloudAuto}</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Layout Container */}
      <main className="max-w-7xl mx-auto px-4 py-6">
        {/* iOS Overview banner */}
        <div className="bg-blue-600 text-white rounded-2xl p-6 shadow-sm mb-6 flex flex-col md:flex-row items-center justify-between gap-6 overflow-hidden relative">
          {/* Subtle decorative background vector blobs */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-12 translate-x-12 blur-3xl pointer-events-none" />
          
          <div className="space-y-2 max-w-2xl z-10">
            <div className="text-xs font-bold uppercase tracking-widest text-blue-200 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 fill-blue-200" />
              {t.overviewHeader}
            </div>
            <h2 className="text-lg md:text-xl font-bold tracking-tight">
              {lang === "zh" && "將所有旅遊景點匯入，一鍵產生最佳拜訪路線"}
              {lang === "en" && "Import nodes to generate optimized itinerary route lines"}
              {lang === "uk" && "Імпортуйте точки, щоб створити оптимізований маршрут подорожі"}
            </h2>
            <p className="text-xs text-blue-150 leading-relaxed">
              {t.overviewDesc}
            </p>
          </div>

          <div className="flex flex-wrap md:flex-col gap-2 flex-shrink-0 z-10 w-full md:w-auto">
            <span className="text-[11px] bg-white/10 border border-white/20 py-1.5 px-3 rounded-xl font-semibold flex items-center gap-1.5">
              <Check className="w-3.5 h-3.5 text-blue-200" />
              {t.syncCalendar}
            </span>
            <span className="text-[11px] bg-white/10 border border-white/20 py-1.5 px-3 rounded-xl font-semibold flex items-center gap-1.5">
              <Check className="w-3.5 h-3.5 text-blue-200" />
              {t.offlineTrack}
            </span>
            <span className="text-[11px] bg-white/10 border border-white/20 py-1.5 px-3 rounded-xl font-semibold flex items-center gap-1.5">
              <Check className="w-3.5 h-3.5 text-blue-200" />
              {t.alertPush}
            </span>
          </div>
        </div>

        {/* Dynamic Split columns (Bento Grid Style) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Planning controls, Spot adding & Scheduling Timeline */}
          <div className="lg:col-span-5 space-y-6">
            <KmlImporter onAddSpots={handleAddSpots} existingSpots={spots} lang={lang} />
            <TravelPlanner
              spots={spots}
              onUpdateSpots={handleUpdateSpots}
              onClearSpots={handleClearSpots}
              onSelectSpotOnMap={handleSelectSpotOnMap}
              selectedSpotId={selectedSpot?.id || null}
              tripSummary={tripSummary}
              setTripSummary={setTripSummary}
              lang={lang}
            />
            <TravelPocketbook lang={lang} />
          </div>

          {/* Right Column: High-fidelity mapping container with dynamic navigation simulator */}
          <div className="lg:col-span-7 lg:sticky lg:top-24">
            <OfflineNavigator
              spots={spots}
              selectedSpot={selectedSpot}
              onSelectSpot={handleSelectSpotOnMap}
              lang={lang}
            />
          </div>
        </div>
      </main>

      {/* Footer system details */}
      <footer className="border-t border-gray-200 bg-white py-6 mt-12 text-center text-xs text-gray-500 font-medium">
        <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="flex items-center gap-1">
            <span>Powered by</span>
            <span className="font-bold text-gray-800">Gemini 3.5-flash AI</span>
            <span>&</span>
            <span className="font-bold text-gray-800">Leaflet Maps</span>
          </p>
          <div className="flex items-center gap-2">
            <div className="bg-slate-50 border border-slate-100 p-1.5 rounded-lg text-[10px] font-mono flex items-center gap-1 text-gray-400">
              <Database className="w-3 h-3 text-gray-400" />
              <span>{t.totalSpotsLoaded.replace("{count}", spots.length.toString())}</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

