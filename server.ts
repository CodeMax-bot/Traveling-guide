import express from "express";
import path from "path";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

// Middleware
app.use(express.json({ limit: "10mb" }));

// Initialize Gemini client (Lazy loaded to prevent crashing if key is missing)
let aiClient: GoogleGenAI | null = null;

function getAiClient() {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      console.warn("WARNING: GEMINI_API_KEY environment variable is not set. AI routing optimization will fall back to heuristic sequencing.");
      return null;
    }
    aiClient = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// Heuristic fallback routing in case GEMINI_API_KEY is not defined
function fallbackHeuristicOptimize(spots: any[], startLat: number, startLng: number) {
  // Simple Nearest-Neighbor TSP heuristic
  const unvisited = [...spots];
  const ordered: any[] = [];
  let curLat = startLat;
  let curLng = startLng;
  let currentOrder = 1;
  let currentTime = new Date("2026-06-09T09:00:00"); // Standard start time

  while (unvisited.length > 0) {
    let nearestIdx = -1;
    let minPriceDist = Infinity;

    for (let i = 0; i < unvisited.length; i++) {
      const s = unvisited[i];
      // Haversine distance
      const d = Math.sqrt(Math.pow(s.lat - curLat, 2) + Math.pow(s.lng - curLng, 2));
      if (d < minPriceDist) {
        minPriceDist = d;
        nearestIdx = i;
      }
    }

    if (nearestIdx !== -1) {
      const spot = unvisited.splice(nearestIdx, 1)[0];
      const distanceDegrees = minPriceDist;
      const distanceMeters = distanceDegrees * 111000; // rough scale
      const travelTimeMinutes = Math.max(5, Math.round((distanceMeters / (40000 / 60)) * 1.5)); // speed assumption

      ordered.push({
        id: spot.id,
        name: spot.name,
        description: spot.description || "",
        lat: spot.lat,
        lng: spot.lng,
        durationMinutes: spot.durationMinutes || 60,
        order: currentOrder,
        scheduledTime: currentTime.toISOString(),
        travelTimeToNextMinutes: travelTimeMinutes,
        travelModeToNext: "DRIVING",
        customTip: "建議避開尖峰時段，此景點上午參觀氣氛極佳！",
        routePath: [
          [curLat, curLng],
          [(curLat + spot.lat) / 2, (curLng + spot.lng) / 2],
          [spot.lat, spot.lng],
        ],
      });

      currentTime = new Date(currentTime.getTime() + (spot.durationMinutes || 60) * 60 * 1000 + travelTimeMinutes * 60 * 1000);
      curLat = spot.lat;
      curLng = spot.lng;
      currentOrder++;
    }
  }
  return ordered;
}

// 1. API: Optimize travel route using Gemini
app.post("/api/optimize-route", async (req, res) => {
  const { spots, startLocation, travelMode = "DRIVING" } = req.body;

  if (!spots || !Array.isArray(spots) || spots.length === 0) {
    return res.status(400).json({ error: "Missing tourist spots list." });
  }

  const startLat = startLocation?.lat || spots[0].lat;
  const startLng = startLocation?.lng || spots[0].lng;
  const startName = startLocation?.name || "出發起點";

  const ai = getAiClient();
  if (!ai) {
    // Fall back to offline heuristic algorithm
    const result = fallbackHeuristicOptimize(spots, startLat, startLng);
    return res.json({
      success: true,
      optimizedSpots: result,
      summary: "已使用本地離線啟發式演算法（最近鄰格）完成最優拜訪順序規劃（因為未配置 Gemini API 金鑰）。",
    });
  }

  try {
    const prompt = `
      You are an expert iOS Travel Planning & Routing Assistant.
      I have a list of tourist attractions (POI) and a starting coordinate point.
      Please calculate the mathematically optimized, day-by-day or sequential route sequence starting from the start location.
      Group nearby spots to eliminate backtrack loops, minimize travel durations, and output reasonable visiting order.
      
      Start Location Name: ${startName}
      Start Location Coordinates: Lat: ${startLat}, Lng: ${startLng}
      Travel Preferences Mode: ${travelMode}
      
      Input Spots:
      ${JSON.stringify(
        spots.map((s) => ({
          id: s.id,
          name: s.name,
          lat: s.lat,
          lng: s.lng,
          durationMinutes: s.durationMinutes || 60,
          description: s.description || "",
        })),
        null,
        2
      )}
      
      For each spot, suggest:
      1. Correct sequence order (1-indexed)
      2. Time slots (starting at 09:00, accumulate visit duration + estimated transport time between points)
      3. Precise travel time to next point in minutes (base on physical distance)
      4. Suggest travel mode to next (WALKING, DRIVING, BICYCLING, TRANSIT)
      5. Provide an insightful local traveling tip (in Traditional Chinese 繁體中文)
      6. Provide a simulated detailed coordinate routing track (routePath) comprising 3 to 6 intermediate [latitude, longitude] pairs between the current point and the next spot. This ensures a rich, realistic path draw on our offline Leaflet maps!
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: {
              type: Type.STRING,
              description: "A summary explanation (in Traditional Chinese 繁體中文) of why this sequence is optimized and why backtracking is eliminated.",
            },
            optimizedSpots: {
              type: Type.ARRAY,
              description: "The tourist spots list in mathematically optimal sequential order.",
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  name: { type: Type.STRING },
                  lat: { type: Type.NUMBER },
                  lng: { type: Type.NUMBER },
                  description: { type: Type.STRING },
                  order: { type: Type.INTEGER, description: "Normalized optimal visit sequence index (starting at 1)" },
                  scheduledTime: { type: Type.STRING, description: "Suggested travel start time, e.g. 2026-06-09T09:00:00" },
                  durationMinutes: { type: Type.INTEGER, description: "Estimated stay duration in minutes" },
                  travelTimeToNextMinutes: { type: Type.INTEGER, description: "Estimated physical travel duration to the subsequent spot" },
                  travelModeToNext: { type: Type.STRING, description: "Recommended transport mode: WALKING, DRIVING, etc." },
                  customTip: { type: Type.STRING, description: "Tailored recommendation (繁體中文) for visiting this specific spot." },
                  routePath: {
                    type: Type.ARRAY,
                    description: "An array of 3-6 latitude-longitude pairs mapping the scenic route path coordinates from this spot to the next spot.",
                    items: {
                      type: Type.ARRAY,
                      items: { type: Type.NUMBER },
                    },
                  },
                },
                required: [
                  "id",
                  "name",
                  "lat",
                  "lng",
                  "order",
                  "scheduledTime",
                  "durationMinutes",
                  "travelTimeToNextMinutes",
                  "travelModeToNext",
                  "customTip",
                  "routePath",
                ],
              },
            },
          },
          required: ["summary", "optimizedSpots"],
        },
      },
    });

    const parsedData = JSON.parse(response.text || "{}");
    res.json({ success: true, ...parsedData });
  } catch (error: any) {
    console.error("Gemini optimization error:", error);
    // Gracefully fallback to heuristics so the applet never crashes!
    const result = fallbackHeuristicOptimize(spots, startLat, startLng);
    res.json({
      success: true,
      optimizedSpots: result,
      summary: "Gemini 路線優化服務目前不可用，已自動切換至穩定的本地線路最優演算法（最近鄰 TSP 序列化）。",
    });
  }
});

// Serve frontend assets
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    // Dynamically import Vite only in development to prevent module loading errors in production
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Robust path resolution for production build in Cloud Run.
    // Since our bundled server.cjs is output directly to the 'dist/' folder,
    // __dirname is exactly the static files 'dist' directory during production.
    const distPath = __dirname.endsWith("dist") ? __dirname : path.join(process.cwd(), "dist");
    
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server started successfully on http://0.0.0.0:${PORT}`);
  });
}

startServer();
