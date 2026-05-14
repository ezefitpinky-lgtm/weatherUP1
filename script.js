const apiKey = "e51e272f6b804b458314d8edea227bcd";
const apiBase = "https://api.openweathermap.org/data/2.5/";

const citySelect = document.querySelector("#citySelect");
const body = document.body;

// 1. Главная функция
async function updateWeather(city) {
    try {
        // Запрос текущей погоды
        const weatherRes = await fetch(`${apiBase}weather?q=${city}&units=metric&lang=ru&appid=${apiKey}`);
        const weatherData = await weatherRes.json();

        // Запрос прогноза
        const forecastRes = await fetch(`${apiBase}forecast?q=${city}&units=metric&lang=ru&appid=${apiKey}`);
        const forecastData = await forecastRes.json();

        if (weatherRes.ok && forecastRes.ok) {
            fillCurrentWeather(weatherData);
            fillForecast(forecastData);
            updateBackground(weatherData);
        }
    } catch (err) {
        console.error("Ошибка сети или ключа:", err);
    }
}

// 2. Заполнение текущей погоды
function fillCurrentWeather(data) {
    document.querySelector("#city").textContent = data.name;
    document.querySelector("#temp").textContent = Math.round(data.main.temp);
    document.querySelector("#description").textContent = data.weather[0].description;
    document.querySelector("#humidity").textContent = data.main.humidity + "%";
    document.querySelector("#wind").textContent = Math.round(data.wind.speed) + " м/с";
    document.querySelector("#pressure").textContent = data.main.pressure;
    
    const now = new Date();
    document.querySelector("#date").textContent = now.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' });
    
    const icon = data.weather[0].icon;
    document.querySelector("#weatherIcon").src = `https://openweathermap.org/img/wn/${icon}@4x.png`;
}

// 3. Заполнение прогноза (настоящие данные)
function fillForecast(data) {
    const container = document.querySelector("#forecast");
    container.innerHTML = "";

    // API выдает данные каждые 3 часа. Нам нужно выбрать 1 замер на каждый день (например, в полдень).
    const dailyData = data.list.filter(item => item.dt_txt.includes("12:00:00"));

    dailyData.forEach(item => {
        const date = new Date(item.dt * 1000);
        const dayName = date.toLocaleDateString('ru-RU', { weekday: 'short' });
        const dayDate = date.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' });

        const card = document.createElement("div");
        card.className = "forecast-card";
        card.innerHTML = `
            <p class="forecast-day">${dayName}</p>
            <p class="forecast-date">${dayDate}</p>
            <img src="https://openweathermap.org/img/wn/${item.weather[0].icon}.png">
            <p><b>${Math.round(item.main.temp)}°</b></p>
        `;
        container.appendChild(card);
    });
}

// 4. Логика смены фона
function updateBackground(data) {
    const condition = data.weather[0].main; // Основная категория (Rain, Clouds, etc)
    const id = data.weather[0].id; // Точный ID погоды

    // Если дождь, гроза или "пасмурно" (id 804 - overcast clouds)
    if (condition === "Rain" || condition === "Drizzle" || condition === "Thunderstorm" || id === 804) {
        body.className = "stormy-bg";
    } else {
        // Если ясно или небольшая облачность
        body.className = "sunny-bg";
    }
}

// Слушатель выбора
citySelect.addEventListener("change", () => updateWeather(citySelect.value));

// Старт
updateWeather("Nizhny Novgorod");