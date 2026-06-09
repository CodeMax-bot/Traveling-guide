import React, { useState } from "react";
import { Plus, Import, BookOpen, AlertCircle, Sparkles, MapPin } from "lucide-react";
import { Spot, Language } from "../types";
import { translations } from "../locales";

interface KmlImporterProps {
  onAddSpots: (newSpots: Spot[]) => void;
  existingSpots: Spot[];
  lang: Language;
}

export default function KmlImporter({ onAddSpots, existingSpots, lang }: KmlImporterProps) {
  const [activeTab, setActiveTab] = useState<"presets" | "kml" | "manual">("presets");

  // Manual entry state
  const [manualName, setManualName] = useState("");
  const [manualDesc, setManualDesc] = useState("");
  const [manualLat, setManualLat] = useState("37.9715"); // Acropolis default
  const [manualLng, setManualLng] = useState("23.7257");
  const [manualDuration, setManualDuration] = useState("60");
  const [manualNotes, setManualNotes] = useState("");

  // KML parsing state
  const [kmlText, setKmlText] = useState("");
  const [kmlError, setKmlError] = useState<string | null>(null);

  const t = translations[lang];

  // Curated presets with translated descriptions
  const PRESETS = [
    {
      name: t.athensTitle,
      desc: t.athensDesc,
      spots: [
        {
          id: "athens-1",
          name: "雅典衛城 (Acropolis of Athens)",
          description: "古希臘最著名的聖域，帕德嫩神廟傲立山頭，俯瞰整個雅典盆地。",
          lat: 37.9715,
          lng: 23.7257,
          durationMinutes: 120,
          notes: "強烈建議早上 8:00 前往避開烈日與遊輪人潮！需事先上網預約門票時段。",
        },
        {
          id: "athens-2",
          name: "古雅典阿哥拉 (Ancient Agora)",
          description: "昔日古希臘的社交與政治中心，蘇格拉底與柏拉圖曾在此講學與論辯。",
          lat: 37.9751,
          lng: 23.7225,
          durationMinutes: 90,
          notes: "山丘上的赫菲斯托斯神殿 (Temple of Hephaestus) 是希臘保存最完整的神殿之一。",
        },
        {
          id: "athens-3",
          name: "普拉卡老城區 (Plaka District)",
          description: "衛城山腳下最古老的街區，布滿迷人的彩色平房、九重葛、露天咖啡座與商店。",
          lat: 37.9719,
          lng: 23.7303,
          durationMinutes: 90,
          notes: "可以在此品嚐希臘串燒 Souvlaki，或選購純手工真皮涼鞋。",
        },
        {
          id: "athens-4",
          name: "憲法廣場衛兵交接 (Syntagma Square)",
          description: "希臘國會大廈前，穿著傳統服飾與毛球鞋的希臘總統衛兵進行莊嚴的交接儀式。",
          lat: 37.9756,
          lng: 23.7348,
          durationMinutes: 45,
          notes: "每整點進行交接，週日上午11點則是完整大交接禮，最值得體驗拍照！",
        }
      ],
    },
    {
      name: t.santoriniTitle,
      desc: t.santoriniDesc,
      spots: [
        {
          id: "santorini-1",
          name: "費拉藍頂教堂 (Three Bells of Fira)",
          description: "對望活火山、擁有白色鐘樓與愛琴海深邃深藍海面完美印襯的夢幻藍頂教堂明信片景致。",
          lat: 36.4216,
          lng: 25.4284,
          durationMinutes: 60,
          notes: "從 Firostefani 步道高處往下拍的視角最完美。記得帶墨鏡！",
        },
        {
          id: "santorini-2",
          name: "伊亞夕陽古堡露台 (Oia Sunset Castle)",
          description: "全球旅客爭相前來的絕美夕陽地點，火山岩懸崖屋頂、風車群隨夜色點亮橘色光芒。",
          lat: 36.4627,
          lng: 25.3728,
          durationMinutes: 120,
          notes: "一定要在日落前半小時提早去佔個位置，靠邊海風比較強，建議帶件輕便防雨外套。",
        },
        {
          id: "santorini-3",
          name: "紅沙灘火山岩地 (Red Beach Akrotiri)",
          description: "由於富含鐵礦的沉積碎岩，呈現了地質學上罕見、對比分明的火紅赤褐峭壁沙灘景色。",
          lat: 36.3483,
          lng: 25.3948,
          durationMinutes: 75,
          notes: "碎石路面不平整，建議穿抓地力強之運動鞋，站在遠方觀景點即可捕捉最美全景，注意安全外不宜下水過深。",
        }
      ],
    },
    {
      name: t.kyotoTitle,
      desc: t.kyotoDesc,
      spots: [
        {
          id: "kyoto-1",
          name: "清水寺 (Kiyomizu-dera)",
          description: "著名的京都古寺，建在陡峭懸崖上，擁有視野開闊的寬木台。",
          lat: 34.9949,
          lng: 135.785,
          durationMinutes: 90,
          notes: "記得去喝音羽之瀑 (Otowa Waterfall) 的水！",
        },
        {
          id: "kyoto-2",
          name: "金閣寺 (Kinkaku-ji)",
          description: "覆蓋著金箔的禪寺，與鏡湖池及精緻庭園交相輝映。",
          lat: 35.0394,
          lng: 135.7292,
          durationMinutes: 60,
          notes: "非常推薦下午光線合適時去拍攝水中金色倒影。",
        },
        {
          id: "kyoto-3",
          name: "伏見稻荷大社 (Fushimi Inari)",
          description: "以佈滿整座山的紅色千本鳥居著名，祈求商業繁盛與旅途安全。",
          lat: 34.9671,
          lng: 135.7727,
          durationMinutes: 120,
          notes: "千本鳥居拍照超美，也是日本極具代表性的景致。",
        }
      ],
    }
  ];

  // Manual submit handler
  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualName.trim()) return;

    const lat = parseFloat(manualLat);
    const lng = parseFloat(manualLng);
    if (isNaN(lat) || isNaN(lng)) {
      const errMsg = lang === "en"
        ? "Please provide valid coordinates."
        : lang === "uk"
        ? "Широта та довгота повинні бути дійсними числами."
        : "請輸入有效的緯度與經度！";
      alert(errMsg);
      return;
    }

    const newSpot: Spot = {
      id: "manual-" + Date.now(),
      name: manualName,
      description: manualDesc || (lang === "en" ? "Custom Spot" : lang === "uk" ? "Своя локація" : "自訂旅遊景點"),
      lat,
      lng,
      durationMinutes: parseInt(manualDuration) || 60,
      notes: manualNotes,
    };

    onAddSpots([newSpot]);
    setManualName("");
    setManualDesc("");
    setManualNotes("");
  };

  // Google My Maps KML parsing
  const handleKmlImport = () => {
    setKmlError(null);
    if (!kmlText.trim()) {
      setKmlError(lang === "en" ? "Input cannot be empty!" : lang === "uk" ? "Поле вводу порожнє!" : "輸入區塊不可為空！");
      return;
    }

    try {
      const placemarkQuery = /<Placemark>([\s\S]*?)<\/Placemark>/g;
      let match;
      const parsedSpots: Spot[] = [];

      while ((match = placemarkQuery.exec(kmlText)) !== null) {
        const content = match[1];

        const nameMatch = /<name><!\[CDATA\[([\s\S]*?)\]\]><\/name>|<name>([\s\S]*?)<\/name>/.exec(content);
        const name = nameMatch ? (nameMatch[1] || nameMatch[2] || "").trim() : "";

        const coordsMatch = /<coordinates>([\s\S]*?)<\/coordinates>/.exec(content);
        const coordsRaw = coordsMatch ? coordsMatch[1].trim() : "";

        const descMatch = /<description><!\[CDATA\[([\s\S]*?)\]\]><\/description>|<description>([\s\S]*?)<\/description>/.exec(content);
        const desc = descMatch ? (descMatch[1] || descMatch[2] || "").trim() : "";

        if (name && coordsRaw) {
          const coordParts = coordsRaw.split(/[\s,]+/);
          if (coordParts.length >= 2) {
            const lng = parseFloat(coordParts[0]);
            const lat = parseFloat(coordParts[1]);

            if (!isNaN(lat) && !isNaN(lng)) {
              parsedSpots.push({
                id: "kml-" + parsedSpots.length + "-" + Date.now(),
                name,
                description: desc || "KML Node",
                lat,
                lng,
                durationMinutes: 60,
                notes: "Imported via KML XML data structure",
              });
            }
          }
        }
      }

      // Fallback to text parsing (SpotName, Lat, Lng)
      if (parsedSpots.length === 0) {
        const lines = kmlText.split("\n");
        lines.forEach((line, index) => {
          const parts = line.split(",");
          if (parts.length >= 3) {
            const name = parts[0].trim();
            const lat = parseFloat(parts[1].trim());
            const lng = parseFloat(parts[2].trim());
            if (name && !isNaN(lat) && !isNaN(lng)) {
              parsedSpots.push({
                id: "csv-" + index + "-" + Date.now(),
                name,
                description: "CSV coordinate list node",
                lat,
                lng,
                durationMinutes: 60,
                notes: "Imported via text list lines",
              });
            }
          }
        });
      }

      if (parsedSpots.length > 0) {
        onAddSpots(parsedSpots);
        setKmlText("");
        setKmlError(null);
        alert(
          lang === "en"
            ? `Successfully parsed ${parsedSpots.length} travel spot(s)!`
            : lang === "uk"
            ? `Успішно імпортовано ${parsedSpots.length} локацій!`
            : `成功解析並匯入 ${parsedSpots.length} 個旅遊景點！`
        );
      } else {
        setKmlError(
          lang === "en"
            ? "Could not find any spots. Format should be KML <Placemark> or CSV: 'SpotName, Lat, Lng'"
            : lang === "uk"
            ? "Не вдалося розпізнати локації. Використовуйте KML або формат: 'Назва, Широта, Довгота'"
            : "未能成功解析景點。請驗證 KML 標記結構，或確認欄位包含以逗號區隔的格式 ('景點名稱, 緯度, 經度')。"
        );
      }
    } catch (err: any) {
      setKmlError("Error: " + (err.message || String(err)));
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-6">
      {/* Header and counter */}
      <div className="flex items-center justify-between mb-4 pb-2 border-b border-gray-50 font-sans">
        <h2 className="text-sm font-bold text-gray-805 flex items-center gap-2">
          <MapPin className="text-blue-500 w-5 h-5" />
          {t.importLabel}
        </h2>
        <span className="text-[10px] bg-blue-50 text-blue-600 font-bold px-2.5 py-1 rounded-full">
          {t.existingSpots.replace("{count}", existingSpots.length.toString())}
        </span>
      </div>

      {/* Tabs list */}
      <div className="grid grid-cols-3 gap-1.5 p-1 bg-gray-50 rounded-xl mb-5 text-[11px] font-semibold">
        <button
          onClick={() => setActiveTab("presets")}
          className={`flex justify-center items-center gap-1.5 py-2 rounded-lg transition-all ${
            activeTab === "presets"
              ? "bg-white text-gray-800 shadow-xs border border-gray-100"
              : "text-gray-500 hover:text-gray-900"
          }`}
        >
          <BookOpen className="w-3.5 h-3.5" />
          {t.tabPresets}
        </button>
        <button
          onClick={() => setActiveTab("kml")}
          className={`flex justify-center items-center gap-1.5 py-2 rounded-lg transition-all ${
            activeTab === "kml"
              ? "bg-white text-gray-800 shadow-xs border border-gray-100"
              : "text-gray-500 hover:text-gray-900"
          }`}
        >
          <Import className="w-3.5 h-3.5" />
          KML / CSV
        </button>
        <button
          onClick={() => setActiveTab("manual")}
          className={`flex justify-center items-center gap-1.5 py-2 rounded-lg transition-all ${
            activeTab === "manual"
              ? "bg-white text-gray-800 shadow-xs border border-gray-100"
              : "text-gray-500 hover:text-gray-900"
          }`}
        >
          <Plus className="w-3.5 h-3.5" />
          {t.tabManual}
        </button>
      </div>

      {/* Presets Tab content */}
      {activeTab === "presets" && (
        <div className="space-y-3 font-sans">
          <p className="text-xs text-gray-400 leading-relaxed font-medium">
            {t.presetHelp}
          </p>
          <div className="grid grid-cols-1 gap-3">
            {PRESETS.map((p, idx) => (
              <div
                key={idx}
                className="group border border-gray-100 hover:border-blue-100 bg-gray-50/50 hover:bg-blue-50/20 p-4 rounded-xl cursor-pointer transition-all"
                onClick={() => {
                  onAddSpots(p.spots);
                  alert(
                    lang === "en"
                      ? `Successfully added "${p.name}" (${p.spots.length} spots) to your planner.`
                      : lang === "uk"
                      ? `Додано "${p.name}" (${p.spots.length} локацій) до вашого планувальника.`
                      : `已將「${p.name}」共 ${p.spots.length} 個景點載入規劃池。`
                  );
                }}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-xs font-bold text-gray-800 group-hover:text-blue-600 transition-colors">
                      {p.name}
                    </h3>
                    <p className="text-[10px] text-gray-400 mt-1 line-clamp-1">{p.desc}</p>
                  </div>
                  <Sparkles className="w-4 h-4 text-amber-500 opacity-60 group-hover:opacity-100 transition-all flex-shrink-0" />
                </div>
                <div className="mt-3 flex items-center gap-1 flex-wrap">
                  {p.spots.map((s, sIdx) => (
                    <span
                      key={sIdx}
                      className="text-[9px] bg-white text-gray-500 border border-gray-150 px-1.5 py-0.5 rounded-sm font-semibold"
                    >
                      {s.name.replace(/ \(.+?\)/, "")}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* KML Tab content */}
      {activeTab === "kml" && (
        <div className="space-y-4 font-sans">
          <div className="bg-amber-50/60 p-3.5 border border-amber-100 rounded-xl leading-relaxed text-amber-800 text-[11px]">
            <span className="font-bold flex items-center gap-1.5 text-amber-900 mb-1">
              <AlertCircle className="w-4 h-4 text-amber-600" />
              {t.kmlHelpTitle}
            </span>
            <p className="whitespace-pre-line text-[10px]">
              {t.kmlHelpSteps}
            </p>
          </div>

          <div>
            <textarea
              className="w-full h-32 p-3 border border-gray-200 rounded-xl focus:outline-hidden focus:border-blue-500 text-[10px] font-mono leading-relaxed"
              placeholder={t.kmlPlaceholder}
              value={kmlText}
              onChange={(e) => setKmlText(e.target.value)}
            />
          </div>

          {kmlError && (
            <div className="text-[11px] text-red-500 font-bold flex items-center gap-1.5">
              <AlertCircle className="w-3.5 h-3.5" />
              {kmlError}
            </div>
          )}

          <button
            onClick={handleKmlImport}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 px-4 rounded-xl text-xs transition-colors flex items-center justify-center gap-2"
          >
            <Import className="w-4 h-4" />
            {t.btnImport}
          </button>
        </div>
      )}

      {/* Manual Spot custom addition */}
      {activeTab === "manual" && (
        <form onSubmit={handleManualSubmit} className="space-y-3 font-sans">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="block text-[10px] font-bold text-gray-500 mb-1">{t.lblSpotName}</label>
              <input
                type="text"
                required
                className="w-full p-2.5 text-xs border border-gray-200 rounded-lg focus:outline-hidden focus:border-blue-500"
                placeholder={lang === "zh" ? "例如：普拉卡老街" : "e.g. Plaka Pedestrian"}
                value={manualName}
                onChange={(e) => setManualName(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-gray-500 mb-1">{t.lblDuration}</label>
              <select
                className="w-full p-2.5 text-xs border border-gray-200 rounded-lg focus:outline-hidden focus:border-blue-500 bg-white"
                value={manualDuration}
                onChange={(e) => setManualDuration(e.target.value)}
              >
                <option value="30">30 Mins</option>
                <option value="60">1 Hour</option>
                <option value="90">1.5 Hours</option>
                <option value="120">2 Hours</option>
                <option value="180">3 Hours</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <label className="block text-[10px] font-bold text-gray-500 mb-1">{t.lblLat}</label>
              <input
                type="text"
                required
                className="w-full p-2.5 text-xs border border-gray-200 rounded-lg font-mono focus:outline-hidden focus:border-blue-500"
                value={manualLat}
                onChange={(e) => setManualLat(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-gray-500 mb-1">{t.lblLng}</label>
              <input
                type="text"
                required
                className="w-full p-2.5 text-xs border border-gray-200 rounded-lg font-mono focus:outline-hidden focus:border-blue-500"
                value={manualLng}
                onChange={(e) => setManualLng(e.target.value)}
              />
            </div>
            <div className="flex items-end">
              <button
                type="button"
                onClick={() => {
                  // Simulate random spots around current center (e.g. Athens)
                  setManualLat((37.9715 + (Math.random() - 0.5) * 0.05).toFixed(4));
                  setManualLng((23.7257 + (Math.random() - 0.5) * 0.05).toFixed(4));
                }}
                className="w-full py-2.5 px-3 text-[10px] bg-gray-100 hover:bg-gray-200 text-gray-600 font-bold rounded-lg transition-colors"
              >
                {t.btnRandomKyoto}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-gray-500 mb-1">{t.lblDesc}</label>
            <input
              type="text"
              className="w-full p-2.5 text-xs border border-gray-200 rounded-lg focus:outline-hidden focus:border-blue-500"
              placeholder={lang === "zh" ? "景點的中文短評" : "What is this spot about?"}
              value={manualDesc}
              onChange={(e) => setManualDesc(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-[10px] font-bold text-gray-500 mb-1">{t.lblNote}</label>
            <input
              type="text"
              className="w-full p-2.5 text-xs border border-gray-200 rounded-lg focus:outline-hidden focus:border-blue-500"
              placeholder="e.g. remember bottle of water"
              value={manualNotes}
              onChange={(e) => setManualNotes(e.target.value)}
            />
          </div>

          <button
            type="submit"
            className="w-full bg-slate-800 hover:bg-slate-900 text-white font-semibold py-2.5 px-4 rounded-xl text-xs transition-colors flex items-center justify-center gap-2"
          >
            <Plus className="w-3.5 h-3.5" />
            {t.btnSubmitSpot}
          </button>
        </form>
      )}
    </div>
  );
}
