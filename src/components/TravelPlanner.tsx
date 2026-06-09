import React, { useState, useEffect } from "react";
import {
  Clock,
  Sparkles,
  MapPin,
  Compass,
  Bell,
  RefreshCw,
  Trash2,
  Calendar,
  Eye,
  Download,
  Flame,
  AlertCircle,
  Volume2
} from "lucide-react";
import { Spot, Trip, TravelMode, Language } from "../types";
import { downloadIcsFile, getGoogleCalendarUrl } from "../utils/calendar";
import { translations } from "../locales";

interface TravelPlannerProps {
  spots: Spot[];
  onUpdateSpots: (updated: Spot[]) => void;
  onClearSpots: () => void;
  onSelectSpotOnMap: (spot: Spot) => void;
  selectedSpotId: string | null;
  tripSummary: string;
  setTripSummary: (text: string) => void;
  lang: Language;
}

export default function TravelPlanner({
  spots,
  onUpdateSpots,
  onClearSpots,
  onSelectSpotOnMap,
  selectedSpotId,
  tripSummary,
  setTripSummary,
  lang,
}: TravelPlannerProps) {
  // Localized defaults based on language
  const [startName, setStartName] = useState(() => {
    if (lang === "en") return "Syntagma Square Hotel";
    if (lang === "uk") return "Готель на Площі Синтагма";
    return "京都車站 / 飯店";
  });
  const [startLat, setStartLat] = useState(() => {
    if (lang === "en" || lang === "uk") return "37.9756";
    return "34.9858";
  });
  const [startLng, setStartLng] = useState(() => {
    if (lang === "en" || lang === "uk") return "23.7348";
    return "135.7588";
  });

  const [travelMode, setTravelMode] = useState<TravelMode>("DRIVING");
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [optimizeMessage, setOptimizeMessage] = useState("");

  // Notification simulation state
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);
  const [activeAlertSpotName, setActiveAlertSpotName] = useState<string | null>(null);
  const [audioPlayed, setAudioPlayed] = useState(false);

  const t = translations[lang];

  // Sync state if language triggers changes
  useEffect(() => {
    if (lang === "en") {
      setStartName("Syntagma Square Hotel");
      setStartLat("37.9756");
      setStartLng("23.7348");
    } else if (lang === "uk") {
      setStartName("Готель на Площі Синтагма");
      setStartLat("37.9756");
      setStartLng("23.7348");
    } else {
      setStartName("京都車站 / 飯店");
      setStartLat("34.9858");
      setStartLng("135.7588");
    }
  }, [lang]);

  // Ask for Web Notification Permission
  useEffect(() => {
    if (notificationsEnabled && "Notification" in window) {
      if (Notification.permission !== "granted" && Notification.permission !== "denied") {
        Notification.requestPermission();
      }
    }
  }, [notificationsEnabled]);

  // Handle auto-routing sequence via backend
  const handleOptimizeRoute = async () => {
    if (spots.length === 0) {
      const alertNoSpots = lang === "en"
        ? "Please import some spots first to begin itinerary route planning!"
        : lang === "uk"
        ? "Спочатку додайте кілька локацій для планування маршруту!"
        : "請先至少加入或載入一些景點才能開始路線規劃！";
      alert(alertNoSpots);
      return;
    }

    setIsOptimizing(true);
    setOptimizeMessage(lang === "en" ? "Waking up AI Route Engine..." : lang === "uk" ? "Запуск розумного планувальника..." : "正在啟動 iOS 智慧行程排程器...");

    const loadingSteps = lang === "en"
      ? [
          "Summoning AI Planner Wizard...",
          "Calculating physical geospatial projections...",
          "Minimizing loop backtracking routing overhead...",
          "Estimating travel buffers and staying duration...",
          "Loading offline-ready Leaflet high-fidelity tracklines..."
        ]
      : lang === "uk"
      ? [
          "Викликаємо AI планувальника...",
          "Розрахунок геопросторових проекцій...",
          "Мінімізація зворотних петель на маршруті...",
          "Оцінка дорожніх буферів та часу перебування...",
          "Завантаження офлайн-координат та треків..."
        ]
      : [
          "正在召喚 AI 路線規劃顧問...",
          "正在計算地點間的物理投影經緯度...",
          "正在規劃最佳拜訪排序以消除不必要的回頭路...",
          "正在預算交通空檔與最佳停留時間...",
          "正在載入離線高精度地圖路徑經緯度..."
        ];

    let stepIdx = 0;
    const interval = setInterval(() => {
      if (stepIdx < loadingSteps.length) {
        setOptimizeMessage(loadingSteps[stepIdx]);
        stepIdx++;
      }
    }, 1200);

    try {
      const response = await fetch("/api/optimize-route", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          spots,
          startLocation: {
            name: startName,
            lat: parseFloat(startLat) || spots[0].lat,
            lng: parseFloat(startLng) || spots[0].lng,
          },
          travelMode,
        }),
      });

      const data = await response.json();
      clearInterval(interval);

      if (data.success && data.optimizedSpots) {
        onUpdateSpots(data.optimizedSpots);
        if (data.summary) {
          setTripSummary(data.summary);
        }
        alert(
          lang === "en"
            ? "🎉 Best route & itinerary optimized successfully!"
            : lang === "uk"
            ? "🎉 Оптимальний маршрут успішно згенеровано!"
            : "🎉 自動排序與路線規劃已完成！"
        );
      } else {
        alert(lang === "en" ? "AI encountered minor issue, fallbacked to simple path." : "路線優化期間遇到未知狀況，已為您自動載入直覺序列！");
      }
    } catch (error) {
      console.error(error);
      clearInterval(interval);
      alert(lang === "en" ? "Loading routing tracks failed, defaulted to simple offline order." : "載入路線失敗，已引導至離線啟發式順序。");
    } finally {
      setIsOptimizing(false);
    }
  };

  // Trigger simulated push notification for the next spot
  const triggerPushSimulation = (spotName: string) => {
    setActiveAlertSpotName(spotName);
    setAudioPlayed(false);

    const titleStr = lang === "en" ? "⏰ iOS Smart Alert Reminder" : lang === "uk" ? "⏰ Розумне нагадування подорожі iOS" : "⏰ iOS 到站前往下一景點提醒";
    const bodyStr = lang === "en" 
      ? `Time's up! Please pack bags, proceeding to: ${spotName}!` 
      : lang === "uk" 
      ? `Час вийшов! Будь ласка, збирайтеся до наступного місця: ${spotName}!` 
      : `時間到囉！請收理好隨身物品，即將前往下一個景點：${spotName}！`;

    // Play native browser notification if allowed
    if ("Notification" in window && Notification.permission === "granted") {
      new Notification(titleStr, {
        body: bodyStr,
        icon: "https://cdn-icons-png.flaticon.com/512/826/826070.png",
      });
    }

    // Auto clear alert banner after 12 seconds
    setTimeout(() => {
      setActiveAlertSpotName(null);
    }, 12000);
  };

  // Play synthesized tone
  const playAlertSound = () => {
    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(523.25, ctx.currentTime); // C5
      osc.frequency.setValueAtTime(659.25, ctx.currentTime + 0.15); // E5
      osc.frequency.setValueAtTime(783.99, ctx.currentTime + 0.30); // G5
      osc.frequency.setValueAtTime(1046.50, ctx.currentTime + 0.45); // C6

      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.8);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.8);
      setAudioPlayed(true);
    } catch (e) {
      console.warn("Audio Context issue:", e);
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-6">
      {/* iOS Banner Alert Simulation Popup */}
      {activeAlertSpotName && (
        <div className="fixed top-4 left-4 right-4 md:left-auto md:right-4 md:w-96 z-50 bg-slate-900/95 text-white p-4 rounded-2xl shadow-2xl border border-white/10 animate-fade-in-down font-sans">
          <div className="flex items-start gap-3">
            <div className="bg-blue-500 p-2.5 rounded-xl">
              <Bell className="w-5 h-5 text-white animate-bounce" />
            </div>
            <div className="flex-1">
              <div className="flex items-center justify-between">
                <span className="text-[10px] uppercase tracking-wider text-blue-400 font-bold">
                  {lang === "en" ? "iOS Push Notification" : lang === "uk" ? "Пуш-сповіщення iOS" : "iOS 到站推送通知"}
                </span>
                <span className="text-[9px] text-gray-400">{lang === "en" ? "now" : lang === "uk" ? "зараз" : "現在"}</span>
              </div>
              <h4 className="text-xs font-bold mt-0.5">{lang === "en" ? "Time to move! Get ready" : lang === "uk" ? "Час вирушати! Готові?" : "時間已到！該出發囉"}</h4>
              <p className="text-[11px] text-gray-300 mt-1 leading-relaxed">
                {lang === "en" && `Staying duration is over. Pack bags and proceed to: `}
                {lang === "uk" && `Час відвідування завершено. Збирайте речі та куруйте до: `}
                {lang === "zh" && `您的停留時間已結束，請收拾好行李物品，即將前往下一景點: `}
                <strong className="text-white underline font-semibold">{activeAlertSpotName}</strong>！
              </p>
              <div className="mt-3 flex items-center gap-2">
                <button
                  onClick={playAlertSound}
                  disabled={audioPlayed}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-2.5 py-1 rounded-lg text-[10px] flex items-center gap-1 transition-all"
                >
                  <Volume2 className="w-3 h-3" />
                  {lang === "en" ? "Trigger iOS Ringtone" : lang === "uk" ? "Подати сигнал iOS" : "播放 iOS 警示音"}
                </button>
                <button
                  onClick={() => setActiveAlertSpotName(null)}
                  className="bg-white/10 hover:bg-white/20 text-white font-medium px-2.5 py-1 rounded-lg text-[10px]"
                >
                  {lang === "en" ? "Dismiss" : lang === "uk" ? "Закрити" : "知道了"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Setup Starting coordinate & Optimization controls */}
      <div className="space-y-4">
        <div className="flex items-center justify-between font-sans">
          <h3 className="text-sm font-bold text-gray-800 flex items-center gap-1.5">
            <Compass className="w-4.5 h-4.5 text-blue-500" />
            {t.smartOrderHeader}
          </h3>
          <button
            onClick={onClearSpots}
            disabled={spots.length === 0}
            className="text-xs text-red-500 hover:text-red-600 disabled:text-gray-300 disabled:cursor-not-allowed flex items-center gap-1 font-bold transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
            {t.btnClearSpots}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 bg-gray-50 p-4 rounded-xl border border-gray-100 font-sans">
          <div>
            <label className="block text-[11px] font-bold text-gray-500 mb-1">{t.lblStartHotels}</label>
            <input
              type="text"
              className="w-full p-2 text-xs border border-gray-200 rounded-lg bg-white focus:outline-hidden"
              value={startName}
              onChange={(e) => setStartName(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-gray-500 mb-1">{t.lblTravelMode}</label>
            <select
              className="w-full p-2 text-xs border border-gray-200 rounded-lg bg-white focus:outline-hidden"
              value={travelMode}
              onChange={(e) => setTravelMode(e.target.value as TravelMode)}
            >
              <option value="DRIVING">🚗 {lang === "en" ? "Driving / Taxi" : lang === "uk" ? "На авто / Таксі" : "自駕開車 / 計程車 (Driving)"}</option>
              <option value="WALKING">🚶 {lang === "en" ? "City Walking / On foot" : lang === "uk" ? "Пішки / Прогулянка" : "慢活城市徒步漫遊 (Walking)"}</option>
              <option value="TRANSIT">🚌 {lang === "en" ? "Public Transit / Bus" : lang === "uk" ? "Громадський транспорт" : "地鐵捷運大眾運輸 (Transit)"}</option>
              <option value="BICYCLING">🚲 {lang === "en" ? "Bicycling / Scooter" : lang === "uk" ? "Велосипед / Самокат" : "綠能自行車休閒 (Bicycling)"}</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-2 md:col-span-2">
            <div>
              <label className="block text-[11px] font-bold text-gray-500 mb-1">
                {lang === "en" ? "Origin Lng" : lang === "uk" ? "Довгота виїзду" : "起點 經度 (Lng)"}
              </label>
              <input
                type="text"
                className="w-full p-1.5 text-xs border border-gray-200 rounded-md bg-white font-mono"
                value={startLng}
                onChange={(e) => setStartLng(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-gray-500 mb-1">
                {lang === "en" ? "Origin Lat" : lang === "uk" ? "Широта виїзду" : "起點 緯度 (Lat)"}
              </label>
              <input
                type="text"
                className="w-full p-1.5 text-xs border border-gray-200 rounded-md bg-white font-mono"
                value={startLat}
                onChange={(e) => setStartLat(e.target.value)}
              />
            </div>
          </div>
        </div>

        <button
          onClick={handleOptimizeRoute}
          disabled={spots.length === 0 || isOptimizing}
          className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-200 disabled:cursor-not-allowed text-white font-bold py-3 px-4 rounded-xl text-xs transition-colors flex items-center justify-center gap-2"
        >
          {isOptimizing ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin" />
              {optimizeMessage}
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4 text-amber-300 fill-amber-300" />
              {t.btnGenerateRoute}
            </>
          )}
        </button>
      </div>

      {/* Spots list / Chronological Timeline */}
      {spots.length > 0 ? (
        <div className="space-y-4">
          <div className="flex items-center justify-between border-b border-gray-100 pb-2.5 font-sans">
            <h3 className="text-sm font-bold text-gray-800 flex items-center gap-1.5">
              <Clock className="w-4.5 h-4.5 text-blue-500" />
              {t.timelineTitle}
            </h3>

            {/* Notification and ICS synchronization buttons */}
            <div className="flex items-center gap-3">
              <button
                onClick={() => setNotificationsEnabled(!notificationsEnabled)}
                className={`text-[10px] font-bold py-1 px-2 rounded-lg flex items-center gap-1.5 transition-all ${
                  notificationsEnabled
                    ? "bg-emerald-50 text-emerald-600 border border-emerald-200"
                    : "bg-gray-100 text-gray-500 border border-gray-200"
                }`}
              >
                <Bell className={`w-3 h-3 ${notificationsEnabled ? "animate-pulse" : ""}`} />
                {notificationsEnabled ? t.alertPushEnabled : t.alertPushDisabled}
              </button>

              <button
                onClick={() => downloadIcsFile("Pocketbook Itinerary", spots)}
                className="text-xs text-blue-600 hover:text-blue-700 flex items-center gap-1 font-bold"
                title="Apple Calendar sync .ics export"
              >
                <Download className="w-3.5 h-3.5" />
                {t.btnSyncCalendar}
              </button>
            </div>
          </div>

          {tripSummary && (
            <div className="bg-blue-50/50 border border-blue-100 rounded-xl p-4 text-[11px] text-gray-600 leading-relaxed space-y-1.5">
              <div className="font-bold text-blue-800 flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 fill-blue-500 text-blue-500" />
                {lang === "en" ? "Gemini AI Route Analytics Report" : lang === "uk" ? "Аналітичний звіт Gemini AI" : "Gemini 路線規劃分析報告"}
              </div>
              <p className="whitespace-pre-line leading-relaxed text-gray-700">{tripSummary}</p>
            </div>
          )}

          {/* Start Location Node Card */}
          <div className="relative pl-8 pb-4 border-l-2 border-dashed border-gray-200 last:border-0 font-sans">
            {/* Dot marker */}
            <div className="absolute left-[-5px] top-1.5 w-3.5 h-3.5 rounded-full bg-slate-900 border-2 border-white shadow-xs flex items-center justify-center">
              <div className="w-1.5 h-1.5 rounded-full bg-white" />
            </div>
            <div className="text-[10px] text-gray-400 font-mono font-bold uppercase tracking-wider">
              {lang === "en" ? "Origin Station" : lang === "uk" ? "Початок" : "出發地"}
            </div>
            <h4 className="text-xs font-extrabold text-gray-800 mt-0.5">{startName}</h4>
            <div className="text-[10px] text-gray-500 font-mono mt-0.5">
              {parseFloat(startLat).toFixed(4)}, {parseFloat(startLng).toFixed(4)}
            </div>
          </div>

          {/* Sequential Itinerary Timeline spots */}
          <div className="space-y-5 relative font-sans">
            {spots.map((spot, index) => {
              const formattedTime = spot.scheduledTime
                ? new Date(spot.scheduledTime).toLocaleTimeString(lang === "zh" ? "zh-TW" : "en-US", {
                    hour: "2-digit",
                    minute: "2-digit",
                    hour12: false,
                  })
                : lang === "en" ? `Stop ${index + 1}` : lang === "uk" ? `Зупинка ${index + 1}` : `第 ${index + 1} 站`;

              const isSelected = spot.id === selectedSpotId;

              return (
                <div
                  key={spot.id}
                  onClick={() => onSelectSpotOnMap(spot)}
                  className={`group relative pl-8 pb-5 border-l-2 ${
                    index === spots.length - 1 ? "border-transparent" : "border-gray-200"
                  } cursor-pointer transition-all`}
                >
                  {/* Timeline connecting Node dot */}
                  <div
                    className={`absolute left-[-7px] top-1.5 w-4.5 h-4.5 rounded-full flex items-center justify-center transition-all border-2 border-white shadow-xs ${
                      isSelected
                        ? "bg-blue-600 animate-bounce"
                        : spot.order
                        ? "bg-blue-500"
                        : "bg-gray-400"
                    }`}
                  >
                    <span className="text-[9px] text-white font-bold">{spot.order || index + 1}</span>
                  </div>

                  {/* Spot scheduling parameters */}
                  <span className="text-[10px] text-blue-600 font-bold bg-blue-50 px-2 py-0.5 rounded-md">
                    🕒 {lang === "en" ? "Estimated visit" : lang === "uk" ? "Орієнтовний час" : "預計拜訪"} {formattedTime} ({spot.durationMinutes} {lang === "en" ? "mins" : lang === "uk" ? "хв" : "分鐘"})
                  </span>

                  {/* Spot main Card */}
                  <div
                    className={`mt-2 p-4 rounded-xl border transition-all ${
                      isSelected
                        ? "bg-blue-50/50 border-blue-200 shadow-xs"
                        : "bg-white border-gray-100 hover:border-gray-200 hover:shadow-xs"
                    }`}
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="text-xs font-bold text-gray-800 group-hover:text-blue-600 transition-colors flex items-center gap-1">
                          {spot.name}
                        </h4>
                        <p className="text-[11px] text-gray-500 mt-1 line-clamp-2 leading-relaxed">
                          {spot.description}
                        </p>
                      </div>
                      <div className="flex flex-col gap-1 items-end flex-shrink-0 ml-4">
                        <span className="text-[9px] text-gray-400 font-mono">
                          {spot.lat.toFixed(4)}, {spot.lng.toFixed(4)}
                        </span>
                        
                        {/* Notify trigger simulated manually for safety */}
                        {notificationsEnabled && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              triggerPushSimulation(spot.name);
                            }}
                            className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold p-1 rounded-md text-[9px] flex items-center gap-0.5 mt-1 border border-slate-200 transition-all"
                            title="Mock notify reminder popup"
                          >
                            <Bell className="w-2.5 h-2.5 text-slate-500" />
                            {lang === "en" ? "Test Ring" : lang === "uk" ? "Тест" : "測試推播"}
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Spot personal Notes */}
                    {spot.notes && (
                      <div className="mt-2 text-[10px] text-gray-500 bg-gray-50/80 rounded-lg p-2 border border-gray-100">
                        <span className="font-semibold text-gray-600">{lang === "en" ? "My Notes: " : lang === "uk" ? "Мої замітки: " : "我的備忘："}</span>
                        {spot.notes}
                      </div>
                    )}

                    {/* Clever travel Tips computed by Gemini */}
                    {spot.customTip && (
                      <div className="mt-2 text-[10px] text-amber-700 bg-amber-50/50 border border-amber-100/50 rounded-lg p-2 flex items-start gap-1">
                        <Flame className="w-3.5 h-3.5 text-amber-500 flex-shrink-0 mt-0.5 fill-amber-500" />
                        <div>
                          <span className="font-bold">{lang === "en" ? "Live Intelligent Tip: " : lang === "uk" ? "Розумна підказка: " : "路線智慧提示："}</span>
                          {spot.customTip}
                        </div>
                      </div>
                    )}

                    {/* Sync individually to Google Cal */}
                    <div className="mt-3 flex gap-2 justify-end border-t border-gray-50 pt-2 text-[9px]">
                      <a
                        href={getGoogleCalendarUrl(spot)}
                        target="_blank"
                        rel="noopener"
                        className="text-gray-400 hover:text-blue-600 font-semibold flex items-center gap-0.5"
                      >
                        <Calendar className="w-3 h-3" />
                        {lang === "en" ? "Add to Google Calendar" : lang === "uk" ? "Додати до Google Календаря" : "新增至 Google 日曆"}
                      </a>
                    </div>
                  </div>

                  {/* Travel to the next node spacing banner */}
                  {spot.travelTimeToNextMinutes !== undefined &&
                    index < spots.length - 1 && (
                      <div className="my-3 py-1.5 px-3 bg-gray-50 border border-gray-100 text-[10px] text-gray-500 rounded-lg flex items-center justify-between">
                        <span className="flex items-center gap-1">
                          <Eye className="w-3.5 h-3.5 text-gray-400" />
                          <span>
                            {lang === "en" && "Transit format: "}
                            {lang === "uk" && "Режим транспорту: "}
                            {lang === "zh" && "下站交通："}
                            {spot.travelModeToNext === "DRIVING" 
                              ? (lang === "en" ? "🚗 Driving / Taxi" : lang === "uk" ? "🚗 На авто" : "🚗 駕車") 
                              : spot.travelModeToNext === "WALKING" 
                              ? (lang === "en" ? "🚶 Walking" : lang === "uk" ? "🚶 Пішки" : "🚶 步行") 
                              : (lang === "en" ? "🚌 Public Transit" : lang === "uk" ? "🚌 Транспорт" : "🚌 大眾運輸")}
                          </span>
                        </span>
                        <span className="font-semibold text-gray-700">
                          {lang === "en" && `Travel time about ${spot.travelTimeToNextMinutes} mins`}
                          {lang === "uk" && `Час їзди близько ${spot.travelTimeToNextMinutes} хв`}
                          {lang === "zh" && `距離約 ${spot.travelTimeToNextMinutes} 分鐘`}
                        </span>
                      </div>
                    )}
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="text-center py-10 border-2 border-dashed border-gray-100 rounded-2xl bg-gray-50/50 font-sans">
          <AlertCircle className="w-10 h-10 text-gray-300 mx-auto mb-3" />
          <h4 className="text-xs font-bold text-gray-700">{t.noSpotsTitle}</h4>
          <p className="text-[10px] text-gray-400 mt-1 max-w-xs mx-auto px-4 leading-relaxed">
            {t.noSpotsDesc}
          </p>
        </div>
      )}
    </div>
  );
}
