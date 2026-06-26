import { NextRequest, NextResponse } from "next/server";

import { generateSnarkForecast } from "@/ai/flows/snark-forecast";
import { aqiLabel, buildWeatherSnapshot, getAQI, getCurrentWeatherByCity, getCurrentWeatherByCoords } from "@/lib/weather";
import type { UnitSystem, WeatherBundle } from "@/lib/types";

export const runtime = "nodejs";

const fallbackSnark = {
  bullets: [
    "AI forecast is taking a coffee break, so trust your nearest window.",
    "The atmosphere remains committed to unpredictability.",
    "Bring water, layers, and emotional resilience.",
  ],
  precipitationChance: 30,
};

export async function GET(request: NextRequest) {
  const unitParam = request.nextUrl.searchParams.get("unit");
  const city = request.nextUrl.searchParams.get("city")?.trim();
  const latParam = request.nextUrl.searchParams.get("lat");
  const lonParam = request.nextUrl.searchParams.get("lon");
  const name = request.nextUrl.searchParams.get("name")?.trim();
  const country = request.nextUrl.searchParams.get("country")?.trim();
  const state = request.nextUrl.searchParams.get("state")?.trim() ?? undefined;

  const unit: UnitSystem = unitParam === "imperial" ? "imperial" : "metric";

  if (!city && (!latParam || !lonParam)) {
    return NextResponse.json({ error: "Please provide city or coordinates." }, { status: 400 });
  }

  try {
    const weather =
      latParam && lonParam
        ? await getCurrentWeatherByCoords(Number(latParam), Number(lonParam), unit)
        : await getCurrentWeatherByCity(city!, unit);

    const aqi = await getAQI(weather.coord.lat, weather.coord.lon);
    const weatherSnapshot = buildWeatherSnapshot(weather);
    const aqiIndex = aqi.list[0]?.main.aqi ?? 0;

    let snark = fallbackSnark;

    try {
      snark = await generateSnarkForecast({
        weatherData: JSON.stringify(
          {
            location: {
              name: weather.name,
              country: weather.sys.country,
              lat: weather.coord.lat,
              lon: weather.coord.lon,
            },
            weather: weatherSnapshot,
            unit,
          },
          null,
          2,
        ),
        aqiData: JSON.stringify(
          {
            aqi: aqiIndex,
            label: aqiLabel(aqiIndex),
          },
          null,
          2,
        ),
        unitLabel: unit === "metric" ? "Celsius / meters per second" : "Fahrenheit / miles per hour",
      });
    } catch (error) {
      console.error("Snark forecast generation failed:", error);
      snark = fallbackSnark;
    }

    const payload: WeatherBundle = {
      location: {
        name: name || weather.name,
        country: country || weather.sys.country,
        state,
        lat: weather.coord.lat,
        lon: weather.coord.lon,
      },
      unit,
      current: weatherSnapshot,
      aqi: {
        index: aqiIndex,
        label: aqiLabel(aqiIndex),
      },
      snark,
      updatedAt: new Date().toISOString(),
    };

    return NextResponse.json(payload);
  } catch (error) {
    console.error("Weather API error:", error);
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Unexpected weather server error.",
      },
      { status: 500 },
    );
  }
}
