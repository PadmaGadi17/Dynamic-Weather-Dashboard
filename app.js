// SELECT ELEMENTS
const iconElement = document.querySelector("#weather-icon");
const tempElement = document.querySelector("#temp");
const descElement = document.querySelector("#desc");
const locationElement = document.querySelector("#location");
const notificationElement = document.querySelector(".notification");

// Extra details
const humidityElement = document.querySelector("#humidity");
const feelsLikeElement = document.querySelector("#feels-like");
const windElement = document.querySelector("#wind-speed");

// Forecast
const forecastElement = document.querySelector("#forecast");

// Search elements
const searchBtn = document.querySelector("#search-btn");
const cityInput = document.querySelector("#city-input");

// App data
const weather = {
  temperature: {
    value: null,
    unit: "celsius"
  }
};

// APP CONSTS
const KELVIN = 273;
const key = "82005d27a116c2880c8f0fcb866998a0";

// =============== GEOLOCATION =============== //
if ("geolocation" in navigator) {
  navigator.geolocation.getCurrentPosition(setPosition, showError);
} else {
  showError({ message: "Browser doesn't support Geolocation" });
}

function setPosition(position) {
  let latitude = position.coords.latitude;
  let longitude = position.coords.longitude;
  getWeatherByCoords(latitude, longitude);
  getForecastByCoords(latitude, longitude);
}

function showError(error) {
  notificationElement.style.display = "block";
  notificationElement.innerHTML = `<p>${error.message}</p>`;
}

// =============== FETCH WEATHER API =============== //
async function getWeatherByCoords(latitude, longitude) {
  let api = `https://api.openweathermap.org/data/2.5/weather?lat=${latitude}&lon=${longitude}&appid=${key}`;
  fetchWeather(api);
}

async function getWeatherByCity(city) {
  let api = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${key}`;
  fetchWeather(api);

  // also fetch forecast
  let forecastApi = `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${key}`;
  fetchForecast(forecastApi);
}

async function fetchWeather(api) {
  try {
    const response = await fetch(api);
    if (!response.ok) throw new Error("City not found");
    const data = await response.json();

    weather.temperature.value = Math.floor(data.main.temp - KELVIN);
    weather.description = data.weather[0].description;
    weather.iconId = data.weather[0].icon;
    weather.city = data.name;
    weather.country = data.sys.country;
    weather.humidity = data.main.humidity;
    weather.feels_like = Math.floor(data.main.feels_like - KELVIN);
    weather.wind = Math.round(data.wind.speed * 3.6); // m/s → km/h

    displayWeather();
  } catch (error) {
    showError(error);
  }
}

// =============== DISPLAY WEATHER =============== //
function displayWeather() {
  notificationElement.style.display = "none";
  iconElement.src = `https://openweathermap.org/img/wn/${weather.iconId}@2x.png`;
  tempElement.innerHTML = `${weather.temperature.value}°<span>C</span>`;
  descElement.innerHTML = weather.description;
  locationElement.innerHTML = `${weather.city}, ${weather.country}`;
  humidityElement.innerHTML = `${weather.humidity}%`;
  feelsLikeElement.innerHTML = `${weather.feels_like}°C`;
  windElement.innerHTML = `${weather.wind} km/h`;
}

// =============== TEMP TOGGLE =============== //
function celsiusToFahrenheit(temperature) {
  return (temperature * 9) / 5 + 32;
}

tempElement.addEventListener("click", () => {
  if (weather.temperature.value === undefined) return;

  if (weather.temperature.unit === "celsius") {
    let fahrenheit = Math.floor(celsiusToFahrenheit(weather.temperature.value));
    tempElement.innerHTML = `${fahrenheit}°<span>F</span>`;
    weather.temperature.unit = "fahrenheit";
  } else {
    tempElement.innerHTML = `${weather.temperature.value}°<span>C</span>`;
    weather.temperature.unit = "celsius";
  }
});

// =============== CITY SEARCH =============== //
searchBtn.addEventListener("click", () => {
  let city = cityInput.value.trim();
  if (city !== "") {
    getWeatherByCity(city);
    cityInput.value = "";
  }
});

// =============== FORECAST =============== //
async function getForecastByCoords(lat, lon) {
  let api = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${key}`;
  fetchForecast(api);
}

async function fetchForecast(api) {
  try {
    const response = await fetch(api);
    if (!response.ok) throw new Error("Forecast not available");
    const data = await response.json();

    // pick one forecast per day (every 8th item = ~24h)
    let daily = data.list.filter((item, index) => index % 8 === 0);

    forecastElement.innerHTML = "";
    daily.forEach(day => {
      let date = new Date(day.dt * 1000);
      let temp = Math.floor(day.main.temp - KELVIN);
      let icon = day.weather[0].icon;

      forecastElement.innerHTML += `
        <div class="forecast-card">
          <p>${date.toLocaleDateString("en-US", { weekday: "short" })}</p>
          <img src="https://openweathermap.org/img/wn/${icon}.png" alt="forecast icon">
          <p>${temp}°C</p>
        </div>
      `;
    });
  } catch (error) {
    console.error(error);
  }
}

