// ---------- CONFIG ----------
const API_KEY = "660bce38396d790b0798956ecbc2b120"; // your API key

// DOM refs
const cityNameEl = document.getElementById("cityName");
const currentTempEl = document.getElementById("currentTemp");
const humidityEl = document.getElementById("humidity");
const windEl = document.getElementById("wind");
const pressureEl = document.getElementById("pressure");
const forecastEl = document.getElementById("forecast");
const searchBtn = document.getElementById("searchBtn");
const cityInput = document.getElementById("cityInput");
const demoBtn = document.getElementById("demoBtn");
const dayNameEl = document.getElementById("dayName");
const heroImg = document.getElementById("heroImg");

// demo fallback data
const demoData = {
  city: "Hyderabad",
  day: "Monday",
  current: { temp: 30, humidity: 45, wind: "3 m/s", pressure: "1012 hPa" },
  daily: [
    { day: "MON", icon: "sun", temp: 30 },
    { day: "TUE", icon: "sun-cloud", temp: 29 },
    { day: "WED", icon: "cloud", temp: 28 },
    { day: "THU", icon: "rain", temp: 25 },
    { day: "FRI", icon: "thunder", temp: 23 },
    { day: "SAT", icon: "sleet", temp: 22 },
    { day: "SUN", icon: "sun", temp: 31 }
  ]
};

// inline SVG icons (keeps UI self-contained)
function iconSVG(name) {
  switch (name) {
    case "sun":
      return `<svg class="icon-md" viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><circle cx="32" cy="32" r="12" fill="#ffd54a"/><g stroke="#ffd54a" stroke-width="3" stroke-linecap="round"><line x1="32" y1="4" x2="32" y2="14"/><line x1="32" y1="50" x2="32" y2="60"/><line x1="4" y1="32" x2="14" y2="32"/><line x1="50" y1="32" x2="60" y2="32"/><line x1="11" y1="11" x2="18" y2="18"/><line x1="46" y1="46" x2="53" y2="53"/><line x1="11" y1="53" x2="18" y2="46"/><line x1="46" y1="18" x2="53" y2="11"/></g></svg>`;
    case "cloud":
      return `<svg class="icon-md" viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><path d="M18 40h28c6 0 10-5 10-11 0-6-5-11-11-11-1 0-2 0-3 1-2-7-8-11-15-11-8 0-15 6-15 14 0 1 0 2 1 3-6 0-11 5-11 11 0 6 4 12 10 12z" fill="#e6eef8"/></svg>`;
    case "rain":
      return `<svg class="icon-md" viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><path d="M42 28H20c-6 0-10 5-10 11 0 6 4 11 10 11h22c6 0 10-5 10-11 0-6-4-11-10-11z" fill="#dbeefe"/><g stroke="#9ec9ff" stroke-width="2" stroke-linecap="round"><line x1="24" y1="46" x2="24" y2="56"/><line x1="32" y1="46" x2="32" y2="56"/><line x1="40" y1="46" x2="40" y2="56"/></g></svg>`;
    case "sleet":
      return `<svg class="icon-md" viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><path d="M42 28H20c-6 0-10 5-10 11 0 6 4 11 10 11h22c6 0 10-5 10-11 0-6-4-11-10-11z" fill="#eaf0f8"/><g stroke="#bcd7ef" stroke-width="2" stroke-linecap="round"><line x1="24" y1="46" x2="24" y2="56"/><line x1="32" y1="46" x2="32" y2="56"/><line x1="40" y1="46" x2="40" y2="56"/><circle cx="26" cy="50" r="1.8" fill="#bcd7ef"/><circle cx="34" cy="52" r="1.8" fill="#bcd7ef"/></g></svg>`;
    case "thunder":
      return `<svg class="icon-md" viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><path d="M42 24H20c-6 0-10 5-10 11s4 11 10 11h10l-4 10 14-14h2c6 0 10-5 10-11s-4-11-10-11z" fill="#eaf2ff"/><path d="M30 40l6-12-8 2 2 10z" fill="#ffd24d"/></svg>`;
    case "sun-cloud":
      return `<svg class="icon-md" viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><circle cx="22" cy="18" r="8" fill="#ffd54a"/><path d="M38 26c-6 0-10 5-10 11 0 6 4 11 10 11h16c2 0 4-1 5-3-1-7-7-12-14-12-1 0-2 0-3-1-1-3-3-6-4-6z" fill="#e6eef8"/></svg>`;
    default:
      return `<svg class="icon-md" viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><rect width="64" height="64" rx="8" fill="#ddd"/></svg>`;
  }
}

// map OWM main --> our icon keys
function mapOwmToIcon(main) {
  if (!main) return "sun";
  const m = main.toLowerCase();
  if (m.includes("cloud")) return "cloud";
  if (m.includes("rain")) return "rain";
  if (m.includes("snow") || m.includes("sleet")) return "sleet";
  if (m.includes("thunder")) return "thunder";
  if (m.includes("clear")) return "sun";
  return "sun-cloud";
}

// render forecast cards
function renderForecast(items) {
  forecastEl.innerHTML = "";
  items.forEach(i => {
    const card = document.createElement("div");
    card.className = "card";
    card.innerHTML = `
      <div class="dayname">${i.day}</div>
      <div class="icon-wrap">${iconSVG(i.icon)}</div>
      <div class="temp">+${i.temp}°C</div>
    `;
    forecastEl.appendChild(card);
  });
}

// populate main UI
function populateMain(data) {
  cityNameEl.textContent = data.city || "Some City";
  dayNameEl.textContent = data.day || new Date().toLocaleDateString(undefined, { weekday: "long" });
  currentTempEl.textContent = `+${data.current.temp} °C`;
  humidityEl.textContent = `${data.current.humidity}%`;
  windEl.textContent = data.current.wind;
  pressureEl.textContent = data.current.pressure;
  renderForecast(data.daily);
}

// fetch helpers (free endpoints)
async function fetchByCity(city) {
  // 1) Geocoding (free)
  const geoUrl = `https://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(city)}&limit=1&appid=${API_KEY}`;
  const geoRes = await fetch(geoUrl);
  const geo = await geoRes.json();
  if (!geo || !geo.length) throw new Error("City not found");

  const { lat, lon, name } = geo[0];

  // 2) Current weather (free)
  const currentUrl = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${API_KEY}`;
  const currentRes = await fetch(currentUrl);
  const current = await currentRes.json();

  // 3) 5-day forecast (free) -> transform to daily by picking 12:00 entries
  const forecastUrl = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&units=metric&appid=${API_KEY}`;
  const forecastRes = await fetch(forecastUrl);
  const forecast = await forecastRes.json();

  const dailyData = [];
  const usedDays = new Set();

  forecast.list.forEach(item => {
    const date = new Date(item.dt * 1000);
    const dayShort = date.toLocaleDateString(undefined, { weekday: "short" }).toUpperCase();

    // choose the 12:00 entry for each day if available
    if (!usedDays.has(dayShort) && date.getHours() === 12) {
      dailyData.push({
        day: dayShort,
        temp: Math.round(item.main.temp),
        icon: mapOwmToIcon(item.weather[0].main)
      });
      usedDays.add(dayShort);
    }
  });

  // if not enough days (API returns fewer midday samples), fill with next available entries
  if (dailyData.length < 7) {
    for (let i = 0; i < forecast.list.length && dailyData.length < 7; i++) {
      const item = forecast.list[i];
      const date = new Date(item.dt * 1000);
      const dayShort = date.toLocaleDateString(undefined, { weekday: "short" }).toUpperCase();
      if (!usedDays.has(dayShort)) {
        dailyData.push({
          day: dayShort,
          temp: Math.round(item.main.temp),
          icon: mapOwmToIcon(item.weather[0].main)
        });
        usedDays.add(dayShort);
      }
    }
  }

  // ensure 7 entries
  while (dailyData.length < 7) dailyData.push({ day: "-", temp: "--", icon: "cloud" });

  return {
    city: name,
    day: new Date(current.dt * 1000).toLocaleDateString(undefined, { weekday: "long" }),
    current: {
      temp: Math.round(current.main.temp),
      humidity: current.main.humidity,
      wind: `${Math.round(current.wind.speed)} m/s`,
      pressure: `${current.main.pressure} hPa`
    },
    daily: dailyData
  };
}

// events
searchBtn.addEventListener("click", async () => {
  const city = cityInput.value.trim();
  if (!city) {
    alert("Enter a city name or click Demo.");
    return;
  }

  try {
    searchBtn.disabled = true;
    searchBtn.textContent = "Loading...";
    const data = await fetchByCity(city);
    populateMain(data);
  } catch (err) {
    alert("Failed: " + err.message);
    populateMain(demoData);
  } finally {
    searchBtn.disabled = false;
    searchBtn.textContent = "Search";
  }
});

demoBtn.addEventListener("click", () => populateMain(demoData));

// init with demo
populateMain(demoData);
