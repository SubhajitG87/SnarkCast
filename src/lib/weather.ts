import "server-only";

import { z } from "zod";

import type { CitySuggestion, UnitSystem } from "@/lib/types";

const citySchema = z.object({
  name: z.string(),
  country: z.string(),
  state: z.string().optional(),
  lat: z.number(),
  lon: z.number(),
});

const weatherSchema = z.object({
  coord: z.object({ lat: z.number(), lon: z.number() }),
  weather: z.array(
    z.object({
      main: z.string(),
      description: z.string(),
      icon: z.string(),
    }),
  ),
  main: z.object({
    temp: z.number(),
    feels_like: z.number(),
    humidity: z.number(),
  }),
  wind: z.object({ speed: z.number() }),
  name: z.string(),
  sys: z.object({ country: z.string() }),
});

const aqiSchema = z.object({
  list: z.array(
    z.object({
      main: z.object({ aqi: z.number() }),
    }),
  ),
});

type OpenWeatherCurrent = z.infer<typeof weatherSchema>;

const OPEN_WEATHER_BASE = "https://api.openweathermap.org";

function getApiKey() {
  const key = process.env.OPENWEATHER_API_KEY;

  if (!key) {
    throw new Error("Missing OPENWEATHER_API_KEY in environment variables.");
  }

  return key;
}

async function fetchOpenWeather(path: string, params: URLSearchParams) {
  const apiKey = getApiKey();
  params.set("appid", apiKey);

  const response = await fetch(`${OPEN_WEATHER_BASE}${path}?${params.toString()}`, {
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`OpenWeather error (${response.status}) while calling ${path}.`);
  }

  return response.json();
}

export async function searchCities(query: string, limit = 6): Promise<CitySuggestion[]> {
  const trimmed = query.trim();

  if (!trimmed) {
    return [];
  }

  const json = await fetchOpenWeather(
    "/geo/1.0/direct",
    new URLSearchParams({ q: trimmed, limit: `${limit}` }),
  );

  return z.array(citySchema).parse(json);
}

export async function getCurrentWeatherByCity(city: string, unit: UnitSystem) {
  const json = await fetchOpenWeather(
    "/data/2.5/weather",
    new URLSearchParams({ q: city, units: unit }),
  );

  return weatherSchema.parse(json);
}

export async function getCurrentWeatherByCoords(lat: number, lon: number, unit: UnitSystem) {
  const json = await fetchOpenWeather(
    "/data/2.5/weather",
    new URLSearchParams({ lat: `${lat}`, lon: `${lon}`, units: unit }),
  );

  return weatherSchema.parse(json);
}

export async function getAQI(lat: number, lon: number) {
  const json = await fetchOpenWeather(
    "/data/2.5/air_pollution",
    new URLSearchParams({ lat: `${lat}`, lon: `${lon}` }),
  );

  return aqiSchema.parse(json);
}

export function aqiLabel(index: number) {
  switch (index) {
    case 1:
      return "Good";
    case 2:
      return "Fair";
    case 3:
      return "Moderate";
    case 4:
      return "Poor";
    case 5:
      return "Very Poor";
    default:
      return "Unknown";
  }
}

export function buildWeatherSnapshot(weather: OpenWeatherCurrent) {
  const first = weather.weather[0];

  return {
    main: first?.main ?? "Unknown",
    description: first?.description ?? "mysterious weather chaos",
    icon: first?.icon ?? "01d",
    temp: weather.main.temp,
    feelsLike: weather.main.feels_like,
    humidity: weather.main.humidity,
    windSpeed: weather.wind.speed,
  };
}
