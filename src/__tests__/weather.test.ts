import { describe, expect, it } from "vitest";

import { aqiLabel, buildWeatherSnapshot } from "@/lib/weather";

describe("aqiLabel", () => {
  it("returns 'Good' for index 1", () => {
    expect(aqiLabel(1)).toBe("Good");
  });

  it("returns 'Fair' for index 2", () => {
    expect(aqiLabel(2)).toBe("Fair");
  });

  it("returns 'Moderate' for index 3", () => {
    expect(aqiLabel(3)).toBe("Moderate");
  });

  it("returns 'Poor' for index 4", () => {
    expect(aqiLabel(4)).toBe("Poor");
  });

  it("returns 'Very Poor' for index 5", () => {
    expect(aqiLabel(5)).toBe("Very Poor");
  });

  it("returns 'Unknown' for out-of-range indices", () => {
    expect(aqiLabel(0)).toBe("Unknown");
    expect(aqiLabel(6)).toBe("Unknown");
    expect(aqiLabel(-1)).toBe("Unknown");
  });
});

describe("buildWeatherSnapshot", () => {
  const mockWeather = {
    coord: { lat: 40.7128, lon: -74.006 },
    weather: [
      {
        main: "Clear",
        description: "clear sky",
        icon: "01d",
      },
    ],
    main: {
      temp: 22.5,
      feels_like: 21.0,
      humidity: 55,
    },
    wind: { speed: 4.2 },
    name: "New York",
    sys: { country: "US" },
  };

  it("extracts weather info correctly", () => {
    const snapshot = buildWeatherSnapshot(mockWeather);
    expect(snapshot.main).toBe("Clear");
    expect(snapshot.description).toBe("clear sky");
    expect(snapshot.icon).toBe("01d");
    expect(snapshot.temp).toBe(22.5);
    expect(snapshot.feelsLike).toBe(21.0);
    expect(snapshot.humidity).toBe(55);
    expect(snapshot.windSpeed).toBe(4.2);
  });

  it("falls back to defaults when weather array is empty", () => {
    const emptyWeather = {
      ...mockWeather,
      weather: [],
    };
    const snapshot = buildWeatherSnapshot(emptyWeather);
    expect(snapshot.main).toBe("Unknown");
    expect(snapshot.description).toBe("mysterious weather chaos");
    expect(snapshot.icon).toBe("01d");
  });
});