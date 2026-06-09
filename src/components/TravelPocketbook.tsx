import React, { useState, useEffect } from "react";
import {
  Wallet,
  CheckSquare,
  HelpCircle,
  PhoneCall,
  Flame,
  Check,
  Plus,
  Trash2,
  Percent,
  Compass,
  Briefcase
} from "lucide-react";
import { Language } from "../types";
import { translations } from "../locales";

interface TravelPocketbookProps {
  lang: Language;
}

export default function TravelPocketbook({ lang }: TravelPocketbookProps) {
  const [activeSubTab, setActiveSubTab] = useState<"calc" | "pack" | "phrases" | "hotlines">("calc");

  // 1. Currency & Tipping Estimator state
  const [euroAmount, setEuroAmount] = useState<string>("50");
  const [tipRate, setTipRate] = useState<number>(8); // default 8% tip for good service
  const exchangeRate = 35.5; // Fixed convenient offline simulation: 1 EUR = 35.5 NTD

  // 2. Localized Packing List Item presets
  const [packItems, setPackItems] = useState(() => [
    { id: "p1", text: "中華民國護照 (Passport) 需注意效期在 6 個月以上", checked: true, category: "證件與搭機" },
    { id: "p2", text: "希臘規格雙腳圓針轉接插頭 (EU Adapter Type C & F)", checked: false, category: "電子配件" },
    { id: "p3", text: "太陽眼鏡與高係數防曬乳 (聖托里尼懸崖反光與紫外線非常強)", checked: false, category: "隨身物品" },
    { id: "p4", text: "防滑厚底運動鞋 (雅典大理石階梯與聖托里尼火山石步道非常滑)", checked: false, category: "穿搭衣服" },
    { id: "p5", text: "國際駕照 / 機車跟汽車駕照 (在聖托里尼租用 ATV 沙灘越野車必備)", checked: false, category: "證件與搭機" },
    { id: "p6", text: "輕防風外搭外套 (愛琴海傍晚海風或輪船客艙冷氣較強)", checked: false, category: "穿搭衣服" },
    { id: "p7", text: "幾張實體歐元現金紙鈔 (有些希臘小島路邊攤不支援 Apple Pay)", checked: false, category: "證件與搭機" },
  ]);
  const [newPackItemText, setNewPackItemText] = useState("");

  const t = translations[lang];

  // Refresh packing list items when language changes to offer best localized default presets
  useEffect(() => {
    const cached = localStorage.getItem(`GREECE_PACKING_LIST_${lang}`);
    if (cached) {
      try {
        setPackItems(JSON.parse(cached));
        return;
      } catch (e) {
        console.error("Failed to restore checklist caching:", e);
      }
    }

    // Default presets per language
    if (lang === "en") {
      setPackItems([
        { id: "e1", text: "Passport (Must be valid for at least 6 months)", checked: true, category: "Documents" },
        { id: "e2", text: "EU power plug adapters (Type C or F圓頭)", checked: false, category: "Electronics" },
        { id: "e3", text: "Polarized Sunglasses & Sunscreen SPF50+ (Santorini has heavy ultraviolet)", checked: false, category: "Essentials" },
        { id: "e4", text: "Anti-slip sneakers / hiking shoes (Athens slippery marbles / Santorini gravels)", checked: false, category: "Clothing" },
        { id: "e5", text: "International Driving Permit (IDP) (Needed for ATV rentals in islands)", checked: false, category: "Documents" },
        { id: "e6", text: "Light windbreaker jacket (Chilly ferry deck air conditioning)", checked: false, category: "Clothing" },
        { id: "e7", text: "Sufficient Euro cash paper bills (Some vendors don't accept cards)", checked: false, category: "Documents" },
      ]);
    } else if (lang === "uk") {
      setPackItems([
        { id: "u1", text: "Біометричний закордонний паспорт (дійсний мінімум 6 місяців)", checked: true, category: "Документи" },
        { id: "u2", text: "Європейські перехідники для розеток (Type C або F)", checked: false, category: "Електроніка" },
        { id: "u3", text: "Сонцезахисні окуляри та крем SPF50+ (сильний ультрафіолет)", checked: false, category: "Обов'язково" },
        { id: "u4", text: "Кросівки з протиковзкою підошвою (слизький мармур в Акрополі)", checked: false, category: "Одяг" },
        { id: "u5", text: "Міжнародне посвідчення водія (потрібне для оренди квадроциклів)", checked: false, category: "Документи" },
        { id: "u6", text: "Легка куртка або вітровка (сильний вітер на поромах або ввечері)", checked: false, category: "Одяг" },
        { id: "u7", text: "Готівка євро (деякі дрібні кіоски на островах не приймають банківські карти)", checked: false, category: "Документи" },
      ]);
    } else {
      setPackItems([
        { id: "p1", text: "中華民國護照 (Passport) 需注意效期在 6 個月以上", checked: true, category: "證件與搭機" },
        { id: "p2", text: "希臘規格雙腳圓針轉接插頭 (EU Adapter Type C & F)", checked: false, category: "電子配件" },
        { id: "p3", text: "太陽眼鏡與高係數防曬乳 (聖托里尼懸崖反光與紫外線非常強)", checked: false, category: "隨身物品" },
        { id: "p4", text: "防滑厚底運動鞋 (雅典大理石階梯與聖托里尼火山石步道非常滑)", checked: false, category: "穿搭衣服" },
        { id: "p5", text: "國際駕照 / 機車跟汽車駕照 (在聖托里尼租用 ATV 沙灘越野車必備)", checked: false, category: "證件與搭機" },
        { id: "p6", text: "輕防風外搭外套 (愛琴海傍晚海風或輪船客艙冷氣較強)", checked: false, category: "穿搭衣服" },
        { id: "p7", text: "幾張實體歐元現金紙鈔 (有些希臘小島路邊攤不支援 Apple Pay)", checked: false, category: "證件與搭機" },
      ]);
    }
  }, [lang]);

  // Save on modification
  const savePackingList = (items: typeof packItems) => {
    setPackItems(items);
    localStorage.setItem(`GREECE_PACKING_LIST_${lang}`, JSON.stringify(items));
  };

  const handleTogglePackItem = (id: string) => {
    const next = packItems.map((item) =>
      item.id === id ? { ...item, checked: !item.checked } : item
    );
    savePackingList(next);
  };

  const handleAddPackItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPackItemText.trim()) return;
    const newItem = {
      id: "user-pack-" + Date.now(),
      text: newPackItemText.trim(),
      checked: false,
      category: lang === "zh" ? "個人自訂項目" : lang === "uk" ? "Власне" : "Personal Custom",
    };
    const next = [...packItems, newItem];
    savePackingList(next);
    setNewPackItemText("");
  };

  const handleRemovePackItem = (id: string) => {
    const next = packItems.filter((i) => i.id !== id);
    savePackingList(next);
  };

  // High quality survival words in Greek with phonetic assistance
  const SURVIVAL_PHRASES = [
    { 
      greek: "Καλημέρα", 
      phonetic: "Ka-lee-MEH-rah", 
      meaning: lang === "en" ? "Good morning" : lang === "uk" ? "Добрий ранок" : "早安", 
      usage: lang === "en" ? "Greet greek hotel reception desk" : lang === "uk" ? "Привітання на рецепції в готелі" : "早上向希臘旅館櫃檯打招呼" 
    },
    { 
      greek: "Καλησπέρα", 
      phonetic: "Ka-lee-SPEH-rah", 
      meaning: lang === "en" ? "Good evening" : lang === "uk" ? "Добрий вечір" : "晚安", 
      usage: lang === "en" ? "Enter tavernas in Fira post-sunset" : lang === "uk" ? "Ввечері у ресторанах Санторині" : "落日後進入費拉餐館時使用" 
    },
    { 
      greek: "Ευχαριστώ", 
      phonetic: "Ef-khah-ree-STOH", 
      meaning: lang === "en" ? "Thank you" : lang === "uk" ? "Дякую" : "謝謝", 
      usage: lang === "en" ? "Helpful waiters or drivers" : lang === "uk" ? "Коли допомагають з речами або приносять їжу" : "司機幫忙提行李或服務生送單時" 
    },
    { 
      greek: "Παρακαλώ", 
      phonetic: "Pah-rah-kah-LOH", 
      meaning: lang === "en" ? "Please / You're welcome" : lang === "uk" ? "Будь ласка" : "請 / 不客氣", 
      usage: lang === "en" ? "Polite order phrasing and requests" : lang === "uk" ? "Ввічливе звернення при замовленні" : "客氣地向人問話或點餐" 
    },
    { 
      greek: "Ναι / Όχι", 
      phonetic: "Neh / OH-khee", 
      meaning: lang === "en" ? "Yes / No" : lang === "uk" ? "Так / Ні" : "是 / 否", 
      usage: lang === "en" ? "Note that 'Neh' sounds like NO but means YES!" : lang === "uk" ? "Зверніть увагу: 'Neh' схоже на 'ні', але означає 'так'" : "注意 Nai 表示「是的」而聽起來像中文「不」" 
    },
    { 
      greek: "Πού είναι το... ;", 
      phonetic: "Poo EE-neh to...", 
      meaning: lang === "en" ? "Where is... ?" : lang === "uk" ? "Де знаходиться... ?" : "...在哪裡？", 
      usage: lang === "en" ? "Looking for Acropolis gates or toilets" : lang === "uk" ? "Пошук каси, входу або вбиральні" : "找衛城入口或公共廁所" 
    },
    { 
      greek: "Το λογαριασμό, παρακαλώ", 
      phonetic: "To lo-gah-ree-as-MOH, pah-rah-kah-LOH", 
      meaning: lang === "en" ? "Check, please" : lang === "uk" ? "Рахунок, будь ласка" : "請給我帳單 (Bill, please)", 
      usage: lang === "en" ? "Ask for restaurant check billing" : lang === "uk" ? "Прохання принести чек у таверні" : "在雅典餐館結帳用" 
    }
  ];

  // Calculations
  const baseNum = parseFloat(euroAmount) || 0;
  const computedTip = baseNum * (tipRate / 100);
  const totalEuro = baseNum + computedTip;
  const localCurAmount = totalEuro * exchangeRate;

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
      <div className="flex items-center gap-2 mb-4 pb-2 border-b border-gray-50 font-sans">
        <Briefcase className="text-blue-600 w-5 h-5" />
        <h2 className="text-sm font-bold text-gray-808">
          {t.backpackHeader}
        </h2>
      </div>

      <p className="text-xs text-gray-400 mb-4 leading-relaxed font-sans font-medium">
        {t.backpackDesc}
      </p>

      {/* Segment tabs list */}
      <div className="grid grid-cols-4 gap-1 p-1 bg-gray-50 rounded-xl mb-5 text-[10px] font-bold font-sans">
        <button
          onClick={() => setActiveSubTab("calc")}
          className={`py-2 text-center rounded-lg transition-all cursor-pointer ${
            activeSubTab === "calc"
              ? "bg-blue-600 text-white shadow-xs"
              : "text-gray-500 hover:text-gray-900"
          }`}
        >
          {lang === "en" ? "🧮 Tip Calc" : lang === "uk" ? "🧮 Чайові" : "🧮 試算小費"}
        </button>
        <button
          onClick={() => setActiveSubTab("pack")}
          className={`py-2 text-center rounded-lg transition-all cursor-pointer ${
            activeSubTab === "pack"
              ? "bg-blue-600 text-white shadow-xs"
              : "text-gray-500 hover:text-gray-900"
          }`}
        >
          {lang === "en" ? "🎒 Packing" : lang === "uk" ? "🎒 Багаж" : "🎒 行李清單"}
        </button>
        <button
          onClick={() => setActiveSubTab("phrases")}
          className={`py-2 text-center rounded-lg transition-all cursor-pointer ${
            activeSubTab === "phrases"
              ? "bg-blue-600 text-white shadow-xs"
              : "text-gray-500 hover:text-gray-900"
          }`}
        >
          {lang === "en" ? "🗣 Greek" : lang === "uk" ? "🗣 Грецька" : "🗣 常用希臘語"}
        </button>
        <button
          onClick={() => setActiveSubTab("hotlines")}
          className={`py-2 text-center rounded-lg transition-all cursor-pointer ${
            activeSubTab === "hotlines"
              ? "bg-blue-600 text-white shadow-xs"
              : "text-gray-500 hover:text-gray-900"
          }`}
        >
          {lang === "en" ? "🚨 Emergency" : lang === "uk" ? "🚨 Допомога" : "🚨 緊急應變"}
        </button>
      </div>

      {/* Tab content: Currency & Tipping Estimator */}
      {activeSubTab === "calc" && (
        <div className="space-y-4 font-sans">
          <div className="bg-blue-50/50 p-3.5 border border-blue-100 rounded-xl text-[11px] text-gray-500 space-y-1.5 leading-relaxed font-medium">
            <span className="font-bold text-blue-800 flex items-center gap-1.5">
              <Wallet className="w-4 h-4 text-blue-600" />
              💡 {lang === "en" ? "Greek Taverna Custom Tips" : lang === "uk" ? "Особливості чайових у Греції" : "希臘本地小費習慣提示"}
            </span>
            <p className="text-[10px]">
              {lang === "en" && "Service fee is mostly included. However, dropping leftover fractional euro changes on server trays (like rounding up) is conventional! For supreme sit-down dinners, adding 5%-10% in CASH cash makes servers exceptionally welcoming."}
              {lang === "uk" && "Плата за обслуговування часто включена в чек, але прийнято залишати решту офіціантові чи округляти суму. При хорошому обслуговуванні додаткові 5%-10% готівкою викличуть щиру вдячність."}
              {lang === "zh" && "在希臘，在線或點菜價格通常已含服務費 (Service Charge)，但小額找零留給服務生 (即四捨五入) 是極具禮貌的傳統；如果是精湛的桌邊服務或美味名店，另給 5% - 10% 小費 CASH 會使當地侍者展露無比熱情的微笑！"}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] font-bold text-gray-500 mb-1">
                {lang === "en" ? "Consume Bill Amount (€)" : lang === "uk" ? "Сума рахунку в євро (€)" : "輸入消費金額 (歐元 €)"}
              </label>
              <div className="relative">
                <span className="absolute left-3 top-2 text-xs text-gray-400 font-extrabold">€</span>
                <input
                  type="number"
                  className="w-full pl-7 pr-3 py-2 text-xs border border-gray-200 rounded-lg focus:outline-hidden font-mono"
                  value={euroAmount}
                  onChange={(e) => setEuroAmount(e.target.value)}
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-gray-500 mb-1">
                {lang === "en" ? "Tip rate" : lang === "uk" ? "Частка чайових" : "心意小費比例"} (%)：{tipRate}%
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="range"
                  min="0"
                  max="15"
                  step="1"
                  className="w-full accent-blue-600 cursor-pointer"
                  value={tipRate}
                  onChange={(e) => setTipRate(parseInt(e.target.value))}
                />
                <span className="text-xs text-gray-500 font-bold w-10">{tipRate}%</span>
              </div>
            </div>
          </div>

          <div className="bg-slate-900 text-white rounded-xl p-4 space-y-2">
            <h4 className="text-[10px] uppercase tracking-wider text-gray-400 font-bold">
              {lang === "en" ? "Offline local conversions" : lang === "uk" ? "Офлайн конвертація валют" : "離線本幣折合試算"} (1 EUR = ~NT$ {exchangeRate})
            </h4>
            <div className="grid grid-cols-2 gap-2 border-b border-white/5 pb-2 text-[11px] font-mono">
              <span className="text-gray-400">{lang === "en" ? "Meal Subtotal:" : lang === "uk" ? "Частина за обід:" : "基本消費小計:"}</span>
              <span className="text-right">€ {baseNum.toFixed(2)}</span>
              <span className="text-gray-400">{lang === "en" ? "Tips added:" : lang === "uk" ? "Залишені чайові:" : "心意小費:"}</span>
              <span className="text-right text-amber-300">+ € {computedTip.toFixed(2)}</span>
            </div>
            <div className="flex items-center justify-between pt-1">
              <span className="text-xs font-bold text-gray-200">{lang === "en" ? "Total amount:" : lang === "uk" ? "Разом до сплати:" : "希臘付款總計："}</span>
              <div className="text-right">
                <div className="text-sm font-extrabold text-blue-400 font-mono">€ {totalEuro.toFixed(2)}</div>
                <div className="text-[10px] text-gray-400 mt-0.5">
                  {lang === "en" && `Approx value: NT$ ${Math.round(localCurAmount).toLocaleString()}`}
                  {lang === "uk" && `Орієнтовно: NT$ ${Math.round(localCurAmount).toLocaleString()}`}
                  {lang === "zh" && `約折合 NT$ ${Math.round(localCurAmount).toLocaleString()} 元`}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab content: Packing checklist with localStorage cache */}
      {activeSubTab === "pack" && (
        <div className="space-y-4 font-sans">
          <form onSubmit={handleAddPackItem} className="flex gap-2">
            <input
              type="text"
              required
              className="flex-1 p-2 border border-gray-200 rounded-lg text-xs focus:outline-hidden"
              placeholder={lang === "zh" ? "新增自訂行李，例如：備用歐規網卡" : lang === "uk" ? "Додати нову річ, наприклад: додатковий пауербанк" : "Add custom pack item..."}
              value={newPackItemText}
              onChange={(e) => setNewPackItemText(e.target.value)}
            />
            <button
              type="submit"
              className="bg-slate-800 hover:bg-slate-900 text-white px-3 py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1 transition-all"
            >
              <Plus className="w-3.5 h-3.5" />
              {lang === "en" ? "Add" : lang === "uk" ? "Додати" : "加一項"}
            </button>
          </form>

          <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
            {packItems.map((item) => (
              <div
                key={item.id}
                onClick={() => handleTogglePackItem(item.id)}
                className={`flex items-center justify-between p-2.5 rounded-lg border cursor-pointer transition-all ${
                  item.checked
                    ? "bg-gray-50 border-gray-150 opacity-60 line-through text-gray-400"
                    : "bg-white border-gray-100 hover:border-gray-200 text-gray-700"
                }`}
              >
                <div className="flex items-start gap-2.5">
                  <div
                    className={`w-4 h-4 rounded mt-0.5 flex items-center justify-center border transition-all ${
                      item.checked ? "bg-blue-600 border-blue-600 text-white" : "border-gray-300 bg-white"
                    }`}
                  >
                    {item.checked && <Check className="w-3 h-3 stroke-[3]" />}
                  </div>
                  <div>
                    <span className="text-[11px] leading-relaxed font-bold block">{item.text}</span>
                    <span className="block text-[8px] text-gray-400 font-extrabold uppercase">{item.category}</span>
                  </div>
                </div>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleRemovePackItem(item.id);
                  }}
                  className="text-gray-300 hover:text-red-500 p-1 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>

          {packItems.length > 0 && (
            <div className="text-[10px] text-gray-400 text-right font-bold">
              {t.backpackProgress
                .replace("{checked}", packItems.filter((p) => p.checked).length.toString())
                .replace("{total}", packItems.length.toString())}
            </div>
          )}
        </div>
      )}

      {/* Tab content: Greek Phrases */}
      {activeSubTab === "phrases" && (
        <div className="space-y-3 font-sans">
          <div className="grid grid-cols-1 gap-2.5">
            {SURVIVAL_PHRASES.map((phrase, idx) => (
              <div key={idx} className="bg-gray-50/50 hover:bg-blue-50/10 p-3 rounded-xl border border-gray-100 flex items-start gap-3">
                <div className="bg-blue-100 text-blue-700 p-1 rounded-sm text-[10px] font-mono font-bold">
                  {idx + 1}
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-800">{phrase.greek}</span>
                    <span className="text-[9px] bg-white text-gray-500 border border-gray-100 px-1.5 py-0.5 rounded-sm font-mono font-bold">
                      {phrase.phonetic}
                    </span>
                  </div>
                  <p className="text-[11px] text-gray-600 mt-1 font-bold">{phrase.meaning}</p>
                  <span className="text-[9px] text-gray-400 block mt-0.5">
                    {lang === "en" ? "Usage: " : lang === "uk" ? "Контекст: " : "實戰場合："}
                    {phrase.usage}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab content: Hotlines */}
      {activeSubTab === "hotlines" && (
        <div className="space-y-3 font-sans">
          <div className="bg-red-50 border border-red-105 p-3.5 rounded-xl text-red-800 text-[11px] leading-relaxed">
            <span className="font-bold flex items-center gap-1.5 text-red-900 mb-1">
              <PhoneCall className="w-4 h-4 text-red-600" />
              {t.hotlinesTitle}
            </span>
            <p className="text-[10px] text-red-800">{t.hotlinesDesc}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            <div className="p-3 border border-gray-100 rounded-xl bg-white space-y-1">
              <div className="flex justify-between items-center">
                <span className="text-xs font-bold text-gray-700">
                  {lang === "en" ? "EU Generic Safety Helpline" : lang === "uk" ? "Євро Спец Служба" : "歐盟通用急難救助"}
                </span>
                <span className="text-xs bg-red-100 text-red-700 font-bold font-mono px-2 py-0.5 rounded-sm">112</span>
              </div>
              <p className="text-[10px] text-gray-400">
                {lang === "en" ? "Works without active SIM. Free, multiple languages support." : lang === "uk" ? "Працює навіть без SIM-карти. Безкоштовно з будь-якого мобільного." : "無網路/未開卡 SIM 仍可撥，免費，支援多國英文客服。"}
              </p>
            </div>

            <div className="p-3 border border-gray-100 rounded-xl bg-white space-y-1">
              <div className="flex justify-between items-center">
                <span className="text-xs font-bold text-gray-700">
                  {lang === "en" ? "Greek Tourist Police" : lang === "uk" ? "Туристична Поліція Греції" : "希臘觀光警察 (Tourist Police)"}
                </span>
                <span className="text-xs bg-blue-100 text-blue-700 font-bold font-mono px-2 py-0.5 rounded-sm">171</span>
              </div>
              <p className="text-[10px] text-gray-400">
                {lang === "en" ? "Best for disputes, theft reports, lost passports assistance." : lang === "uk" ? "Допомога туристам у разі крадіжок, втрати паспорта чи суперечок." : "專為遊客設置，處理旅遊糾紛、偷盜護照掛失英文報案。"}
              </p>
            </div>

            <div className="p-3 border border-gray-100 rounded-xl bg-white space-y-1">
              <div className="flex justify-between items-center">
                <span className="text-xs font-bold text-gray-700">
                  {lang === "en" ? "Greek Main Police" : lang === "uk" ? "Поліція Греції" : "希臘當地警察總局 (Police)"}
                </span>
                <span className="text-xs bg-gray-100 text-gray-700 font-bold font-mono px-2 py-0.5 rounded-sm">100</span>
              </div>
              <p className="text-[10px] text-gray-400">
                {lang === "en" ? "General urgent local police support." : lang === "uk" ? "Загальний виклик поліції при кримінальних випадках." : "一般警務緊急情況報案。"}
              </p>
            </div>

            <div className="p-3 border border-gray-100 rounded-xl bg-white space-y-1">
              <div className="flex justify-between items-center">
                <span className="text-xs font-bold text-gray-700">
                  {lang === "en" ? "National Ambulance Center" : lang === "uk" ? "Швидка медична допомога" : "醫療救護車發送 (Ambulance)"}
                </span>
                <span className="text-xs bg-orange-100 text-orange-700 font-bold font-mono px-2 py-0.5 rounded-sm">166</span>
              </div>
              <p className="text-[10px] text-gray-400">
                {lang === "en" ? "Emergency injuries and hospital dispatching." : lang === "uk" ? "Транспортування хворих до госпіталю під час травм." : "緊急傷病急診叫車。"}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
