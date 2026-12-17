import { useEffect, useState } from "react";
import axios from "axios";

const API_KEY = import.meta.env.VITE_OPENWEATHER_API_KEY;
const CACHE_TTL_MS = 10 * 60 * 1000; // 10 dakika önbellek
const weatherCache = new Map();

export default function WeatherWidget({ lat, lng }) {
  const [weather, setWeather] = useState(null);
  const [status, setStatus] = useState("idle"); // idle | loading | ready | fallback

  useEffect(() => {
    if (typeof lat !== "number" || typeof lng !== "number") {
      setStatus("fallback");
      return;
    }

    if (!API_KEY) {
      setStatus("fallback");
      return;
    }

    const cacheKey = `${lat.toFixed(3)},${lng.toFixed(3)}`;
    const cached = weatherCache.get(cacheKey);
    if (cached && Date.now() - cached.timestamp < CACHE_TTL_MS) {
      setWeather(cached.data);
      setStatus("ready");
      return;
    }

    let cancelled = false;
    setStatus("loading");

    axios
      .get("https://api.openweathermap.org/data/2.5/weather", {
        params: {
          lat,
          lon: lng,
          units: "metric",
          appid: API_KEY,
        },
      })
      .then((res) => {
        if (cancelled) return;
        const parsed = {
          temp: Math.round(res.data?.main?.temp),
          description: res.data?.weather?.[0]?.description || "Weather info",
          cityName: res.data?.name || "",
        };
        weatherCache.set(cacheKey, { data: parsed, timestamp: Date.now() });
        setWeather(parsed);
        setStatus("ready");
      })
      .catch(() => {
        if (!cancelled) setStatus("fallback");
      });

    return () => {
      cancelled = true;
    };
  }, [lat, lng]);

  const coordLabel =
    typeof lat === "number" && typeof lng === "number"
      ? `${lat.toFixed(2)}, ${lng.toFixed(2)}`
      : "N/A";

  return (
    <div className="slot slot--small">
      {status === "loading" && <span>Weather ({coordLabel}) · Loading...</span>}

      {status === "ready" && weather && (
        <span>
          <strong>{weather.temp}°C</strong> · {weather.description}
          {weather.cityName ? ` (${weather.cityName})` : ""}
        </span>
      )}

      {status === "fallback" && (
        <span>Weather ({coordLabel}) · Unavailable</span>
      )}
    </div>
  );
}