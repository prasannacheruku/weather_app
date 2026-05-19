const cityInput = document.getElementById('cityInput');
const searchBtn = document.getElementById('searchBtn');
const weatherCard = document.getElementById('weatherCard');
const errorDiv = document.getElementById('error');
const loadingDiv = document.getElementById('loading');

const WMO_CODES = {
  0:  { label: 'Clear Sky',            icon: '☀️'  },
  1:  { label: 'Mainly Clear',          icon: '🌤️' },
  2:  { label: 'Partly Cloudy',         icon: '⛅'  },
  3:  { label: 'Overcast',              icon: '☁️'  },
  45: { label: 'Foggy',                 icon: '🌫️' },
  48: { label: 'Icy Fog',               icon: '🌫️' },
  51: { label: 'Light Drizzle',         icon: '🌦️' },
  53: { label: 'Drizzle',               icon: '🌦️' },
  55: { label: 'Heavy Drizzle',         icon: '🌧️' },
  61: { label: 'Light Rain',            icon: '🌧️' },
  63: { label: 'Rain',                  icon: '🌧️' },
  65: { label: 'Heavy Rain',            icon: '🌧️' },
  71: { label: 'Light Snow',            icon: '🌨️' },
  73: { label: 'Snow',                  icon: '❄️'  },
  75: { label: 'Heavy Snow',            icon: '❄️'  },
  77: { label: 'Snow Grains',           icon: '❄️'  },
  80: { label: 'Light Showers',         icon: '🌦️' },
  81: { label: 'Showers',               icon: '🌧️' },
  82: { label: 'Violent Showers',       icon: '⛈️' },
  85: { label: 'Snow Showers',          icon: '🌨️' },
  86: { label: 'Heavy Snow Showers',    icon: '🌨️' },
  95: { label: 'Thunderstorm',          icon: '⛈️' },
  96: { label: 'Thunderstorm w/ Hail',  icon: '⛈️' },
  99: { label: 'Thunderstorm w/ Hail',  icon: '⛈️' },
};

function getWeatherInfo(code) {
  return WMO_CODES[code] || { label: 'Unknown', icon: '🌡️' };
}

function formatDateTime() {
  const now = new Date();
  return now.toLocaleDateString('en-US', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}

function showLoading() {
  loadingDiv.classList.remove('hidden');
  weatherCard.classList.add('hidden');
  errorDiv.classList.add('hidden');
}

function hideLoading() {
  loadingDiv.classList.add('hidden');
}

function showError(msg) {
  errorDiv.textContent = msg || 'City not found. Please try again.';
  errorDiv.classList.remove('hidden');
  weatherCard.classList.add('hidden');
}

async function geocodeCity(city) {
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('Geocoding request failed');
  const data = await res.json();
  if (!data.results || data.results.length === 0) return null;
  return data.results[0];
}

async function fetchWeather(lat, lon) {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}`
    + `&current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,cloud_cover,weather_code`
    + `&daily=temperature_2m_max,temperature_2m_min`
    + `&timezone=auto&forecast_days=1`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('Weather request failed');
  return res.json();
}

function renderWeather(geoResult, weather) {
  const cur = weather.current;
  const daily = weather.daily;
  const info = getWeatherInfo(cur.weather_code);

  document.getElementById('cityName').textContent = geoResult.name;
  document.getElementById('countryCode').textContent = geoResult.country_code || '';
  document.getElementById('dateTime').textContent = formatDateTime();
  document.getElementById('weatherIcon').textContent = info.icon;
  document.getElementById('temperature').textContent = `${Math.round(cur.temperature_2m)}°C`;
  document.getElementById('feelsLike').textContent = `${Math.round(cur.apparent_temperature)}°C`;
  document.getElementById('description').textContent = info.label;
  document.getElementById('humidity').textContent = `${cur.relative_humidity_2m}%`;
  document.getElementById('wind').textContent = `${Math.round(cur.wind_speed_10m)} km/h`;
  document.getElementById('minMax').textContent =
    `${Math.round(daily.temperature_2m_min[0])}° / ${Math.round(daily.temperature_2m_max[0])}°`;
  document.getElementById('cloudCover').textContent = `${cur.cloud_cover}%`;

  weatherCard.classList.remove('hidden');
}

async function search() {
  const city = cityInput.value.trim();
  if (!city) return;

  showLoading();

  try {
    const geoResult = await geocodeCity(city);
    if (!geoResult) {
      hideLoading();
      showError('City not found. Please try another name.');
      return;
    }

    const weather = await fetchWeather(geoResult.latitude, geoResult.longitude);
    hideLoading();
    renderWeather(geoResult, weather);
  } catch (err) {
    hideLoading();
    showError('Something went wrong. Check your connection and try again.');
  }
}

searchBtn.addEventListener('click', search);
cityInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') search();
});

// Load a default city on start
cityInput.value = 'London';
search();
