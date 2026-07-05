/* ==========================================================================
   weather.js — Live weather for the hotel's location (Santorini, Greece)
   Uses the free, key-less Open-Meteo API: https://open-meteo.com
   ========================================================================== */

const HOTEL_LOCATION = { name: 'Santorini, Greece', lat: 36.3932, lon: 25.4615 };

const WEATHER_CODES = {
  0: { label: 'Clear sky', icon: '&#9728;' },
  1: { label: 'Mostly clear', icon: '&#127774;' },
  2: { label: 'Partly cloudy', icon: '&#9925;' },
  3: { label: 'Overcast', icon: '&#9729;' },
  45: { label: 'Fog', icon: '&#127787;' },
  48: { label: 'Fog', icon: '&#127787;' },
  51: { label: 'Light drizzle', icon: '&#127783;' },
  61: { label: 'Light rain', icon: '&#127783;' },
  63: { label: 'Rain', icon: '&#127783;' },
  65: { label: 'Heavy rain', icon: '&#9928;' },
  71: { label: 'Snow', icon: '&#10052;' },
  80: { label: 'Rain showers', icon: '&#127783;' },
  95: { label: 'Thunderstorm', icon: '&#9928;' }
};

async function fetchHotelWeather(){
  const container = document.querySelector('[data-weather-widget]');
  if(!container) return;

  container.innerHTML = `
    <div class="icon skeleton" style="width:56px;height:56px;border-radius:50%;"></div>
    <div style="flex:1">
      <div class="skeleton" style="height:14px;width:60%;margin-bottom:8px;"></div>
      <div class="skeleton" style="height:34px;width:40%;"></div>
    </div>`;

  const url = `https://api.open-meteo.com/v1/forecast?latitude=${HOTEL_LOCATION.lat}&longitude=${HOTEL_LOCATION.lon}&current_weather=true&temperature_unit=celsius`;

  try{
    const res = await fetch(url);
    if(!res.ok) throw new Error(`Weather service responded with ${res.status}`);
    const data = await res.json();
    const current = data.current_weather;
    const info = WEATHER_CODES[current.weathercode] || { label: 'Clear', icon: '&#9728;' };

    container.innerHTML = `
      <div class="icon">${info.icon}</div>
      <div>
        <div style="font-family:var(--font-mono);font-size:1.1rem;text-transform:uppercase;color:var(--text-mute-light);">
          ${HOTEL_LOCATION.name} &middot; ${info.label}
        </div>
        <div class="temp">${Math.round(current.temperature)}&deg;C</div>
        <div style="font-size:1.2rem;color:var(--text-mute-light);">Wind ${Math.round(current.windspeed)} km/h</div>
      </div>`;
  }catch(err){
    console.error('Weather fetch failed:', err);
    container.innerHTML = `
      <div class="icon">&#9925;</div>
      <div>
        <div style="font-size:1.3rem;">Weather unavailable right now</div>
        <div style="font-size:1.2rem;color:var(--text-mute-light);">Please check your connection.</div>
      </div>`;
  }
}

document.addEventListener('DOMContentLoaded', fetchHotelWeather);
