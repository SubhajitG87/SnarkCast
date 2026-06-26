export type UnitSystem = "metric" | "imperial";

export type CitySuggestion = {
  name: string;
  country: string;
  state?: string;
  lat: number;
  lon: number;
};

export type WeatherBundle = {
  location: {
    name: string;
    country: string;
    state?: string;
    lat: number;
    lon: number;
  };
  unit: UnitSystem;
  current: {
    main: string;
    description: string;
    icon: string;
    temp: number;
    feelsLike: number;
    humidity: number;
    windSpeed: number;
  };
  aqi: {
    index: number;
    label: string;
  };
  snark: {
    bullets: string[];
    precipitationChance: number;
  };
  updatedAt: string;
};
