"use client";

import Image from "next/image";
import {
  Activity,
  CloudDrizzle,
  Droplets,
  Loader2,
  MapPin,
  RefreshCcw,
  Share2,
  Thermometer,
  Wind,
} from "lucide-react";
import { useCallback, useMemo, useState } from "react";

import { CitySearch } from "@/components/city-search";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import type { CitySuggestion, UnitSystem, WeatherBundle } from "@/lib/types";

type FetchState = {
  loading: boolean;
  error?: string;
};

const weatherThemes: Record<string, string> = {
  Clear: "weather-clear",
  Clouds: "weather-clouds",
  Rain: "weather-rain",
  Snow: "weather-snow",
  Thunderstorm: "weather-thunderstorm",
  Drizzle: "weather-rain",
  Atmosphere: "weather-atmosphere",
  Mist: "weather-atmosphere",
  Smoke: "weather-atmosphere",
  Haze: "weather-atmosphere",
  Dust: "weather-atmosphere",
  Fog: "weather-atmosphere",
  Sand: "weather-atmosphere",
  Ash: "weather-atmosphere",
  Squall: "weather-rain",
  Tornado: "weather-thunderstorm",
};

const statConfig = [
  {
    key: "temp",
    label: "Temp",
    icon: Thermometer,
  },
  {
    key: "feelsLike",
    label: "Feels",
    icon: Activity,
  },
  {
    key: "humidity",
    label: "Humidity",
    icon: Droplets,
  },
  {
    key: "windSpeed",
    label: "Wind",
    icon: Wind,
  },
  {
    key: "aqi",
    label: "AQI",
    icon: CloudDrizzle,
  },
  {
    key: "precipitation",
    label: "Precip",
    icon: CloudDrizzle,
  },
] as const;

export function WeatherDashboard() {
  const [unit, setUnit] = useState<UnitSystem>("metric");
  const [weather, setWeather] = useState<WeatherBundle | null>(null);
  const [selectedCity, setSelectedCity] = useState<CitySuggestion | string | null>(null);
  const [state, setState] = useState<FetchState>({ loading: false });

  const weatherClass = useMemo(() => {
    const main = weather?.current.main;
    return main ? weatherThemes[main] ?? "weather-default" : "weather-default";
  }, [weather]);

  const fetchWeather = useCallback(
    async (cityOrQuery: CitySuggestion | string, unitSystem = unit) => {
      setState({ loading: true, error: undefined });

      try {
        const params = new URLSearchParams({ unit: unitSystem });

        if (typeof cityOrQuery === "string") {
          params.set("city", cityOrQuery);
        } else {
          params.set("lat", `${cityOrQuery.lat}`);
          params.set("lon", `${cityOrQuery.lon}`);
          params.set("name", cityOrQuery.name);
          params.set("country", cityOrQuery.country);
          if (cityOrQuery.state) {
            params.set("state", cityOrQuery.state);
          }
        }

        const res = await fetch(`/api/weather?${params.toString()}`, {
          cache: "no-store",
        });

        if (!res.ok) {
          throw new Error("City not found. Please try a different location.");
        }

        const json = (await res.json()) as WeatherBundle;
        setWeather(json);
        setSelectedCity(cityOrQuery);
        setState({ loading: false });
      } catch (error) {
        console.error("Weather fetch failed:", error);
        setWeather(null);
        setState({
          loading: false,
          error:
            error instanceof Error
              ? error.message
              : "Something went wrong while fetching weather data.",
        });
      }
    },
    [unit],
  );

  async function handleRefresh() {
    if (!selectedCity || state.loading) {
      return;
    }

    await fetchWeather(selectedCity, unit);
  }

  async function handleUnitToggle(next: boolean) {
    const nextUnit: UnitSystem = next ? "imperial" : "metric";
    setUnit(nextUnit);

    if (selectedCity) {
      await fetchWeather(selectedCity, nextUnit);
    }
  }

  function formatTemperature(value: number) {
    const symbol = unit === "metric" ? "C" : "F";
    return `${Math.round(value)}°${symbol}`;
  }

  function formatWind(value: number) {
    return unit === "metric" ? `${value.toFixed(1)} m/s` : `${value.toFixed(1)} mph`;
  }

  function shareTweet() {
    if (!weather) {
      return;
    }

    const city = `${weather.location.name}, ${weather.location.country}`;
    const text = `SnarkCast for ${city}: ${weather.current.description}. ${weather.snark.bullets[0]} #weather #snarkcast`;
    const twitterUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`;
    window.open(twitterUrl, "_blank", "noopener,noreferrer");
  }

  return (
    <div className={`weather-shell ${weatherClass}`}>
      <main className="mx-auto flex min-h-screen w-full max-w-5xl flex-col justify-center p-3 text-[var(--text-main)] sm:p-4">
        <Card className="mx-auto w-full max-w-4xl space-y-3">
          <section className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <Image
                src="/snarkcaster.svg"
                alt="SnarkCast mascot"
                width={64}
                height={64}
                className="h-14 w-14 rounded-full border border-white/30 shadow"
                priority
              />
              <div>
                <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold leading-tight">
                  SnarkCast
                </h1>
                <p className="text-xs opacity-80">Weather updates with unnecessary attitude.</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <label className="flex items-center gap-2 text-xs font-medium">
                <span>C</span>
                <Switch checked={unit === "imperial"} onCheckedChange={handleUnitToggle} />
                <span>F</span>
              </label>
              <ThemeToggle />
            </div>
          </section>

          <section>
            <CitySearch
              disabled={state.loading}
              onSearch={(city) => {
                void fetchWeather(city);
              }}
              onClear={() => {
                setWeather(null);
                setState({ loading: false, error: undefined });
                setSelectedCity(null);
              }}
            />
          </section>

          {state.error ? <p className="text-xs font-medium text-orange-700 dark:text-orange-300">{state.error}</p> : null}

          {state.loading ? (
            <div className="flex items-center gap-2 rounded-md bg-white/30 px-3 py-2 text-sm dark:bg-white/5">
              <Loader2 className="h-4 w-4 animate-spin" />
              Summoning meteorological sarcasm...
            </div>
          ) : null}

          {weather ? (
            <div className="grid gap-3 lg:grid-cols-[1.2fr_1fr]">
              <Card className="p-3">
                <CardHeader className="mb-1 flex-row items-center justify-between">
                  <CardTitle className="text-lg">Current Conditions</CardTitle>
                  <div className="flex items-center gap-1 text-xs opacity-80">
                    <MapPin className="h-3.5 w-3.5" />
                    {weather.location.name}, {weather.location.country}
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="mb-2 flex items-end justify-between gap-2 rounded-lg bg-white/40 p-3 dark:bg-black/20">
                    <div>
                      <p className="text-3xl font-bold">{formatTemperature(weather.current.temp)}</p>
                      <p className="text-sm capitalize opacity-85">{weather.current.description}</p>
                    </div>
                    <Image
                      src={`https://openweathermap.org/img/wn/${weather.current.icon}@2x.png`}
                      alt={weather.current.description}
                      width={64}
                      height={64}
                      className="h-16 w-16"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {statConfig.map((stat) => {
                      const Icon = stat.icon;
                      let value = "--";

                      if (stat.key === "temp") value = formatTemperature(weather.current.temp);
                      if (stat.key === "feelsLike") value = formatTemperature(weather.current.feelsLike);
                      if (stat.key === "humidity") value = `${weather.current.humidity}%`;
                      if (stat.key === "windSpeed") value = formatWind(weather.current.windSpeed);
                      if (stat.key === "aqi") value = `${weather.aqi.index} · ${weather.aqi.label}`;
                      if (stat.key === "precipitation") value = `${weather.snark.precipitationChance}%`;

                      return (
                        <div
                          key={stat.key}
                          className="rounded-md border border-white/20 bg-white/40 px-2.5 py-2 dark:border-white/10 dark:bg-black/20"
                        >
                          <div className="mb-1 flex items-center gap-1 text-[11px] uppercase tracking-wide opacity-75">
                            <Icon className="h-3 w-3" />
                            {stat.label}
                          </div>
                          <p className="text-sm font-semibold">{value}</p>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>

              <Card className="p-3">
                <CardHeader className="mb-2 flex-row items-center justify-between">
                  <CardTitle className="text-lg">Forecast Roast</CardTitle>
                  <div className="flex items-center gap-2">
                    <Button variant="outline" size="icon" onClick={handleRefresh} disabled={state.loading}>
                      <RefreshCcw className="h-4 w-4" />
                    </Button>
                    <Button variant="secondary" size="sm" onClick={shareTweet}>
                      <Share2 className="h-3.5 w-3.5" />
                      Share
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-1.5 text-sm">
                    {weather.snark.bullets.map((line) => (
                      <li key={line} className="rounded-md bg-white/35 px-2 py-1.5 dark:bg-black/20">
                        • {line}
                      </li>
                    ))}
                  </ul>
                  <p className="mt-2 text-[11px] opacity-70">
                    Last updated: {new Date(weather.updatedAt).toLocaleTimeString()}
                  </p>
                </CardContent>
              </Card>
            </div>
          ) : null}
        </Card>
      </main>
    </div>
  );
}
