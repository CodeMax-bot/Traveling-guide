import React, { useEffect, useRef, useState } from "react";
import { AlertCircle, Navigation, Compass, MapPin, Eye, Minimize, ShieldCheck, HeartPulse, RefreshCw } from "lucide-react";
import { Spot, Language } from "../types";
import { translations } from "../locales";

// Dynamic import for Leaflet elements on client side
let L: any = null;

interface OfflineNavigatorProps {
  spots: Spot[];
  selectedSpot: Spot | null;
  onSelectSpot: (spot: Spot) => void;
  lang: Language;
}

export default function OfflineNavigator({ spots, selectedSpot, onSelectSpot, lang }: OfflineNavigatorProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const markersRef = useRef<any[]>([]);
  const lineRef = useRef<any>(null);
  const simMarkerRef = useRef<any>(null);

  // Styling state and controls
  const [isLeafletLoaded, setIsLeafletLoaded] = useState(false);
  const [offlineMode, setOfflineMode] = useState(false);
  const [isSimulating, setIsSimulating] = useState(false);
  const [simIndex, setSimIndex] = useState(0);

  const t = translations[lang];

  const [currentStepInfo, setCurrentStepInfo] = useState<string>(() => {
    if (lang === "en") return "Please add spots and launch navigation.";
    if (lang === "uk") return "Будь ласка, завантажте локації та запустіть симуляцію.";
    return "請載入行程並啟動導航。";
  });
  const [distanceRemaining, setDistanceRemaining] = useState<number>(0);
  const [bearingAngle, setBearingAngle] = useState<number>(0);

  // Sync default starting instructions if language switches
  useEffect(() => {
    if (!isSimulating) {
      if (lang === "en") {
        setCurrentStepInfo("Please add spots and launch navigation.");
      } else if (lang === "uk") {
        setCurrentStepInfo("Будь ласка, завантажте локації та запустіть симуляцію.");
      } else {
        setCurrentStepInfo("請載入行程並啟動導航。");
      }
    }
  }, [lang, isSimulating]);

  // Dynamically load Leaflet CDN assets (JS & CSS) to ensure 100% bulletproof deployment
  useEffect(() => {
    const loadLeaflet = async () => {
      if (typeof window === "undefined") return;

      if (!document.getElementById("leaflet-css")) {
        const link = document.createElement("link");
        link.id = "leaflet-css";
        link.rel = "stylesheet";
        link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
        document.head.appendChild(link);
      }

      L = (await import("leaflet")).default;

      // Fix default Leaflet icon paths
      delete L.Icon.Default.prototype._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
        iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
        shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
      });

      setIsLeafletLoaded(true);
    };

    loadLeaflet();
  }, []);

  // Initialize and update the leaflet map instance safely
  useEffect(() => {
    if (!isLeafletLoaded || !mapContainerRef.current || !L) return;

    // Destroy previous instance
    if (mapInstanceRef.current) {
      mapInstanceRef.current.remove();
      mapInstanceRef.current = null;
    }

    // Centering priorities
    const defaultCenter = spots.length > 0 
      ? [spots[0].lat, spots[0].lng] 
      : (lang === "zh" ? [34.9858, 135.7588] : [37.9715, 23.7257]); // Athens or Kyoto Station
    const defaultZoom = spots.length > 0 ? 14 : 12;

    const map = L.map(mapContainerRef.current, {
      center: defaultCenter,
      zoom: defaultZoom,
      zoomControl: true,
      attributionControl: false,
    });

    mapInstanceRef.current = map;

    // Render TileLayer based on online/offline state
    const tileUrl = offlineMode
      ? "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png" // Stylized Dark grid simulating offline UI
      : "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png";

    L.tileLayer(tileUrl, {
      maxZoom: 19,
    }).addTo(map);

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [isLeafletLoaded, offlineMode]);

  // Sync Markers, Polylines and Map Bounds based on spots list
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || !L || spots.length === 0) return;

    // Clear previous markers
    markersRef.current.forEach((m) => m.remove());
    markersRef.current = [];

    if (lineRef.current) {
      lineRef.current.remove();
      lineRef.current = null;
    }

    const latlngs: [number, number][] = [];

    // Add interactive markers for tourist spots
    spots.forEach((spot, idx) => {
      latlngs.push([spot.lat, spot.lng]);

      const markerColor = spot.id === selectedSpot?.id ? "#2563EB" : "#374151";
      const markerHtml = `
        <div style="
          background-color: ${markerColor};
          color: white;
          width: 24px;
          height: 24px;
          border-radius: 50%;
          border: 2px solid white;
          font-weight: bold;
          font-size: 11px;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 2px 4px rgba(0,0,0,0.3);
        ">
          ${spot.order || idx + 1}
        </div>
      `;

      const customIcon = L.divIcon({
        html: markerHtml,
        className: "custom-leaflet-marker",
        iconSize: [24, 24],
        iconAnchor: [12, 12],
      });

      const marker = L.marker([spot.lat, spot.lng], { icon: customIcon })
        .addTo(map)
        .bindPopup(
          `
          <div style="font-family: sans-serif; font-size: 11px;">
            <strong style="color: #1e293b;">${spot.name}</strong><br>
            <span style="color: #64748b;">${spot.description.slice(0, 50)}...</span>
          </div>
        `
        );

      marker.on("click", () => {
        onSelectSpot(spot);
      });

      markersRef.current.push(marker);
    });

    // Drawing polyline lines
    const lineCoords: [number, number][] = [];
    spots.forEach((spot) => {
      lineCoords.push([spot.lat, spot.lng]);
      if (spot.routePath && Array.isArray(spot.routePath)) {
        spot.routePath.forEach((pt: any) => {
          if (Array.isArray(pt) && pt.length >= 2) {
            lineCoords.push([pt[0], pt[1]]);
          }
        });
      }
    });

    const routePolyline = L.polyline(lineCoords, {
      color: offlineMode ? "#F59E0B" : "#2563EB",
      weight: 4,
      opacity: 0.85,
      dashArray: offlineMode ? "6, 6" : undefined,
    }).addTo(map);

    lineRef.current = routePolyline;

    // Pan map to contain bounds
    try {
      const bounds = L.latLngBounds(latlngs);
      map.fitBounds(bounds, { padding: [40, 40] });
    } catch (e) {
      console.warn("FitBounds issue:", e);
    }
  }, [spots, selectedSpot, offlineMode]);

  // View locking to selection
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || !L || !selectedSpot) return;

    map.setView([selectedSpot.lat, selectedSpot.lng], 15, {
      animate: true,
      duration: 1.0,
    });
  }, [selectedSpot]);

  // GPS navigation simulation Loop
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || !L || !isSimulating || spots.length === 0) return;

    // Generate simulated routing nodes
    const navigationTrack: { lat: number; lng: number; instruction: string }[] = [];

    spots.forEach((spot, idx) => {
      const arrivalText = lang === "en"
        ? `Arrived at spot (#${spot.order || idx + 1}): 【${spot.name}】! Preparing for exploration.`
        : lang === "uk"
        ? `Прибули до локації (#${spot.order || idx + 1}): 【${spot.name}】! Готуємося до огляду.`
        : `抵達景點 (#${spot.order || idx + 1})：【${spot.name}】！預備在此地停留參觀。`;

      navigationTrack.push({
        lat: spot.lat,
        lng: spot.lng,
        instruction: arrivalText,
      });

      if (idx < spots.length - 1) {
        const next = spots[idx + 1];
        
        const inst1 = lang === "en"
          ? `Proceed along Main Street, follow ${spot.travelModeToNext || "DRIVING"} navigation arrows.`
          : lang === "uk"
          ? `Рухайтеся по головній дорозі, дотримуйтесь вказівок режиму ${spot.travelModeToNext || "DRIVING"}.`
          : `沿主要幹道路口直行，跟隨 ${spot.travelModeToNext || "DRIVING"} 移動導航指引。`;

        const inst2 = lang === "en"
          ? `In 200m turn to transition road, leading to: 【${next.name}】.`
          : lang === "uk"
          ? `Через 200 метрів поверніть на сполучну дорогу до: 【${next.name}】.`
          : `前方 200 公尺準備向轉進入聯絡道，通往景點：【${next.name}】。`;

        const inst3 = lang === "en"
          ? `Approaching destination. Keep eyes open for next stop: 【${next.name}】.`
          : lang === "uk"
          ? `Наближення до цілі. Будьте готові зупинитися у: 【${next.name}】.`
          : `即將到達目的地。請留意您的下一站：【${next.name}】景點周邊。`;

        navigationTrack.push({
          lat: spot.lat * 0.75 + next.lat * 0.25,
          lng: spot.lng * 0.75 + next.lng * 0.25,
          instruction: inst1,
        });
        navigationTrack.push({
          lat: spot.lat * 0.5 + next.lat * 0.5,
          lng: spot.lng * 0.5 + next.lng * 0.5,
          instruction: inst2,
        });
        navigationTrack.push({
          lat: spot.lat * 0.25 + next.lat * 0.75,
          lng: spot.lng * 0.25 + next.lng * 0.75,
          instruction: inst3,
        });
      }
    });

    const gpsHtml = `
      <div style="position: relative; width: 20px; height: 20px;">
        <div style="
          position: absolute;
          width: 20px;
          height: 20px;
          background-color: #3b82f6;
          border-radius: 50%;
          border: 3px solid white;
          box-shadow: 0 0 10px rgba(59,130,246,0.8);
          z-index: 2;
        "></div>
        <div style="
          position: absolute;
          width: 32px;
          height: 32px;
          left: -6px;
          top: -6px;
          background-color: rgba(59,130,246,0.3);
          border-radius: 50%;
          animation: ping 2s cubic-bezier(0, 0, 0.2, 1) infinite;
          z-index: 1;
        "></div>
      </div>
    `;

    const gpsIcon = L.divIcon({
      html: gpsHtml,
      className: "gps-simulation-marker",
      iconSize: [32, 32],
      iconAnchor: [16, 16],
    });

    const startPos = navigationTrack[simIndex % navigationTrack.length];

    if (!simMarkerRef.current) {
      simMarkerRef.current = L.marker([startPos.lat, startPos.lng], { icon: gpsIcon }).addTo(map);
    }

    const timer = setInterval(() => {
      setSimIndex((prev) => {
        const nextIdx = (prev + 1) % navigationTrack.length;
        const currentPos = navigationTrack[nextIdx];

        if (simMarkerRef.current) {
          simMarkerRef.current.setLatLng([currentPos.lat, currentPos.lng]);
        }

        map.setView([currentPos.lat, currentPos.lng], map.getZoom(), { animate: true });
        setCurrentStepInfo(currentPos.instruction);

        setDistanceRemaining(Math.round(200 + Math.random() * 800));
        setBearingAngle(Math.round(Math.random() * 360));

        return nextIdx;
      });
    }, 4500);

    return () => {
      clearInterval(timer);
      if (simMarkerRef.current) {
        simMarkerRef.current.remove();
        simMarkerRef.current = null;
      }
    };
  }, [isSimulating, spots, simIndex, lang]);

  // Toggle simulation
  const handleToggleSimulation = () => {
    if (spots.length === 0) {
      const alertNoSpotsGeo = lang === "en"
        ? "Please import some spots to simulate GPS route navigation first."
        : lang === "uk"
        ? "Спочатку імпортуйте кілька пам'яток для симуляції GPS."
        : "請先讀入旅遊景點以模擬極速路徑導航。";
      alert(alertNoSpotsGeo);
      return;
    }
    setIsSimulating(!isSimulating);
    if (!isSimulating) {
      setSimIndex(0);
      setCurrentStepInfo(
        lang === "en" 
          ? "Connecting with iOS satellite navigation locks..." 
          : lang === "uk" 
          ? "Підключення до супутників GPS iOS..." 
          : "隨身 iOS 地圖導航衛星定位連結中..."
      );
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden flex flex-col h-full min-h-[480px]">
      {/* Navigator Top Toolbar */}
      <div className="p-4 bg-slate-900 text-white flex items-center justify-between font-sans">
        <div className="flex items-center gap-2">
          <Compass className={`w-5 h-5 text-amber-400 ${isSimulating ? "animate-spin-slow" : ""}`} />
          <div>
            <h3 className="text-xs font-bold leading-normal">{t.offlineNavigatorTitle}</h3>
            <span className="text-[9px] text-gray-400 font-bold">{t.offlineNavigatorSub}</span>
          </div>
        </div>

        {/* Offline / Simulation Toggle button */}
        <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
          <button
            onClick={handleToggleSimulation}
            className={`text-[10px] font-bold px-2.5 py-1.5 rounded-lg flex items-center gap-1.5 transition-all cursor-pointer ${
              isSimulating
                ? "bg-red-500 hover:bg-red-600 text-white shadow-xs"
                : "bg-blue-600 hover:bg-blue-700 text-white shadow-xs"
            }`}
          >
            <Navigation className="w-3 h-3" />
            {isSimulating ? (lang === "en" ? "Stop GPS" : lang === "uk" ? "Зупинити GPS" : "停止 iOS 模擬") : t.btnStartSim}
          </button>

          <button
            onClick={() => setOfflineMode(!offlineMode)}
            className={`text-[10px] font-bold px-2.5 py-1.5 rounded-lg flex items-center gap-1 transition-all cursor-pointer ${
              offlineMode
                ? "bg-amber-500 text-slate-950 border border-amber-400"
                : "bg-slate-800 text-gray-300 hover:text-white border border-slate-700"
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            {offlineMode ? t.btnOfflineOn : t.btnOfflineOff}
          </button>
        </div>
      </div>

      {/* Offline Status banner */}
      {offlineMode && (
        <div className="bg-amber-50 border-b border-amber-100 p-3.5 flex items-start gap-2 text-xs text-amber-800 font-sans">
          <AlertCircle className="w-4 h-4 text-amber-600 mt-0.5 flex-shrink-0" />
          <div className="leading-relaxed">
            <span className="font-bold">{t.offlineActiveTitle}</span>：
            <span className="text-[11px] text-amber-800">
              {t.offlineActiveDesc}
            </span>
          </div>
        </div>
      )}

      {/* Primary Leaflet Container */}
      <div className="flex-1 relative min-h-[300px]">
        {!isLeafletLoaded && (
          <div className="absolute inset-0 bg-slate-50 flex flex-col items-center justify-center text-xs text-gray-500 space-y-2 font-sans">
            <RefreshCw className="w-6 h-6 animate-spin text-blue-500" />
            <span>{lang === "en" ? "Loading GPS Canvas grids..." : lang === "uk" ? "Завантаження мапи..." : "衛星旅遊地圖畫布載置中..."}</span>
          </div>
        )}

        <div ref={mapContainerRef} className="w-full h-full" style={{ height: "100%", minHeight: "350px" }} />

        {/* Real-Time Turn-by-Turn Navigation HUD Card */}
        {isSimulating && (
          <div className="absolute bottom-4 left-4 right-4 bg-slate-900/95 text-white p-4 rounded-xl shadow-2xl border border-white/10 z-[1000] flex items-center gap-3.5 animate-fade-in-up font-sans">
            {/* Nav driving direction vector */}
            <div
              className="bg-blue-600 p-2.5 rounded-xl flex items-center justify-center transform flex-shrink-0"
              style={{ transform: `rotate(${bearingAngle}deg)`, transition: "transform 0.4s ease" }}
            >
              <Navigation className="w-5 h-5 text-white" />
            </div>

            {/* Cue specs */}
            <div className="flex-1">
              <span className="text-[9px] uppercase tracking-wider text-blue-400 font-bold block">
                {lang === "en" ? "iOS Live GPS HUD" : lang === "uk" ? "Покрокова навігація iOS" : "iOS 即時導航 HUD"}
              </span>
              <p className="text-[11px] font-bold text-white mt-0.5 leading-relaxed">
                {currentStepInfo}
              </p>
              <div className="mt-1 flex items-center gap-3 text-[10px] text-gray-400 font-mono">
                <span>
                  {lang === "en" ? "To Next: " : lang === "uk" ? "Наступна ціль через: " : "距離下站："}
                  <strong className="text-white">{distanceRemaining} {lang === "en" ? "meters" : lang === "uk" ? "м" : "公尺"}</strong>
                </span>
                <span>
                  {lang === "en" ? "Bearing: " : lang === "uk" ? "Азимут: " : "方位："}
                  <strong className="text-white">{bearingAngle}°</strong>
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* HUD footer statistics info */}
      <div className="p-3 bg-gray-50 border-t border-gray-100 flex items-center justify-between text-[11px] text-gray-500 font-semibold font-sans">
        <span className="flex items-center gap-1.5">
          <HeartPulse className="w-3.5 h-3.5 text-emerald-500" />
          <span>{lang === "en" ? "Storage cache health: 100% (tracks pre-packed)" : lang === "uk" ? "Стан офлайн-кешу: 100% (треки успішно завантажені)" : "iOS 快取完整度: 100% (包含路線軌跡)"}</span>
        </span>
        <span className="text-[10px] text-gray-400 font-mono">
          {lang === "en" ? `${spots.length} POI loaded` : lang === "uk" ? `${spots.length} точок завантажено` : `總體座標 ${spots.length} 組`}
        </span>
      </div>
    </div>
  );
}
