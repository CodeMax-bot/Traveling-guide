export type TravelMode = "WALKING" | "DRIVING" | "BICYCLING" | "TRANSIT";
export type Language = "zh" | "en" | "uk";


export interface Spot {
  id: string;
  name: string;
  description: string;
  lat: number;
  lng: number;
  durationMinutes: number;
  order?: number;
  scheduledTime?: string; // ISO String
  travelTimeToNextMinutes?: number;
  travelModeToNext?: TravelMode;
  customTip?: string;
  routePath?: [number, number][]; // Cache array of lat/lng coordinates for drawing route polylines
  notes?: string;
}

export interface Trip {
  id: string;
  title: string;
  description: string;
  createdAt: string;
  updatedAt: string;
  userId: string;
  spots: Spot[];
  summary?: string;
}

export interface NavigationCue {
  instruction: string;
  distanceMetres: number;
  icon: string;
}
