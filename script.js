const apiKey = "0188ddcf665379a0231fcbba1acdaeaa"; // আপনার ভেরিফাইড API Key

// বাটনের ইভেন্ট লিসেনার
document.getElementById('search-btn').addEventListener('click', () => {
    const city = document.getElementById('city-input').value;
    if(city) fetchWeather(city);
});

// আপনার script.js-এর এই অংশটি এভাবে আপডেট করুন
document.getElementById('geo-btn').addEventListener('click', () => {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(position => {
            fetchWeatherByCoords(position.coords.latitude, position.coords.longitude);
        }, error => {
            console.error("Error getting location: ", error);
        }, {
            enableHighAccuracy: true, // এটি সঠিক লোকেশন পেতে সাহায্য করবে
            timeout: 5000,
            maximumAge: 0
        });
    }
});

// আবহাওয়ার ধরন অনুযায়ী CSS ক্লাস ঠিক করা
function getWeatherClass(condition) {
    if (!condition) return 'bg-default';
    const main = condition.toLowerCase();
    if (main.includes('clear')) return 'bg-clear';
    if (main.includes('cloud')) return 'bg-clouds';
    if (main.includes('rain') || main.includes('drizzle')) return 'bg-rain';
    return 'bg-default';
}

// মেইন ডেটা ফেচ
async function fetchWeather(city) {
    const url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&appid=${apiKey}`;
    const res = await fetch(url);
    const data = await res.json();
    if(data.cod === 200) {
        updateUI(data);
        fetchForecast(city);
    } else {
        alert("City not found!");
    }
}

async function fetchWeatherByCoords(lat, lon) {
    const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${apiKey}`;
    const res = await fetch(url);
    const data = await res.json();
    updateUI(data);
    fetchForecast(data.name);
}

// UI আপডেট করা
function updateUI(data) {
    const weatherCard = document.getElementById('weather-card');
    const condition = data.weather[0].main;
    
    // কার্ডের রঙ বদলানো
    weatherCard.className = 'weather-card ' + getWeatherClass(condition);
    
    document.getElementById('city-name').innerText = data.name;
    document.getElementById('temp').innerText = `${Math.round(data.main.temp)}°C`;
    document.getElementById('description').innerText = data.weather[0].description;
    document.getElementById('humidity').innerText = data.main.humidity;
    document.getElementById('wind').innerText = data.wind.speed;
    document.getElementById('weather-icon').src = `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;
}

// ৫ দিনের ফোরকাস্ট দেখানো
async function fetchForecast(city) {
    const url = `https://api.openweathermap.org/data/2.5/forecast?q=${city}&units=metric&appid=${apiKey}`;
    const res = await fetch(url);
    const data = await res.json();
    const container = document.getElementById('forecast-container');
    container.innerHTML = ''; 

    for (let i = 0; i < data.list.length; i += 8) {
        const day = data.list[i];
        const colorClass = getWeatherClass(day.weather[0].main);
        
        container.innerHTML += `
            <div class="forecast-item ${colorClass}">
                <p style="font-weight:bold">${new Date(day.dt_txt).toLocaleDateString('en', {weekday: 'short'})}</p>
                <img src="https://openweathermap.org/img/wn/${day.weather[0].icon}.png" width="40px">
                <p>${Math.round(day.main.temp)}°C</p>
            </div>`;
    }
}