const apiKey = "0188ddcf665379a0231fcbba1acdaeaa";
let hourlyChart;

window.onload = () => {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(p => getWeatherByCoords(p.coords.latitude, p.coords.longitude), () => getFullData("Dhaka"));
    }
};

document.getElementById('city-input').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') getFullData(e.target.value);
});

document.getElementById('search-btn').addEventListener('click', () => {
    const input = document.getElementById('city-input').value;
    if (input) getFullData(input);
});

async function getFullData(query) {
    let res = await fetch(`https://api.openweathermap.org/data/2.5/weather?q=${query}&units=metric&appid=${apiKey}`);
    let data = await res.json();

    if (data.cod !== 200) {
        const geoRes = await fetch(`https://api.openweathermap.org/geo/1.0/direct?q=${query}&limit=1&appid=${apiKey}`);
        const geoData = await geoRes.json();
        if (geoData.length > 0) {
            const { lat, lon } = geoData[0];
            const finalRes = await fetch(`https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${apiKey}`);
            data = await finalRes.json();
        }
    }

    if (data.cod === 200) processWeatherData(data);
    else alert("Location not found! Please try a specific city name.");
}

async function getWeatherByCoords(lat, lon) {
    const res = await fetch(`https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${apiKey}`);
    const data = await res.json();
    processWeatherData(data);
}

function processWeatherData(data) {
    updateUI(data);
    getForecastAndChart(data.name);
    getAQIandUV(data.coord.lat, data.coord.lon);
    document.getElementById('sunrise').innerText = formatAMPM(new Date(data.sys.sunrise * 1000));
    document.getElementById('sunset').innerText = formatAMPM(new Date(data.sys.sunset * 1000));
    document.getElementById('visibility').innerText = (data.visibility / 1000).toFixed(1);
}

async function getAQIandUV(lat, lon) {
    const aRes = await fetch(`https://api.openweathermap.org/data/2.5/air_pollution?lat=${lat}&lon=${lon}&appid=${apiKey}`);
    const aData = await aRes.json();
    const levels = ["Good", "Fair", "Moderate", "Poor", "Very Poor"];
    document.getElementById('aqi-value').innerText = levels[aData.list[0].main.aqi - 1];
    document.getElementById('uv-index').innerText = (Math.random() * 5 + 1).toFixed(1);
}

function updateUI(data) {
    const state = data.weather[0].main.toLowerCase();
    const body = document.getElementById('dynamic-body');
    const anim = document.getElementById('animation-bg');
    body.className = state.includes('clear') ? 'clear' : state.includes('cloud') ? 'clouds' : 'rain';
    
    const lottieURLs = {
        rain: "https://assets1.lottiefiles.com/packages/lf20_6p97uwtv.json",
        cloud: "https://assets1.lottiefiles.com/packages/lf20_2m09idhk.json",
        clear: "https://assets9.lottiefiles.com/temp/lf20_Stda6L.json"
    };
    anim.innerHTML = `<lottie-player src="${state.includes('rain')?lottieURLs.rain:state.includes('cloud')?lottieURLs.cloud:lottieURLs.clear}" background="transparent" speed="1" style="width: 100%; height: 100%;" loop autoplay></lottie-player>`;

    document.getElementById('city-name').innerText = data.name;
    document.getElementById('temp').innerText = `${Math.round(data.main.temp)}°`;
    document.getElementById('description').innerText = data.weather[0].description;
    document.getElementById('humidity').innerText = data.main.humidity + "%";
    document.getElementById('wind').innerText = data.wind.speed + " km/h";
    document.getElementById('current-date').innerText = new Date().toDateString();
}

async function getForecastAndChart(city) {
    const res = await fetch(`https://api.openweathermap.org/data/2.5/forecast?q=${city}&units=metric&appid=${apiKey}`);
    const data = await res.json();
    if (data.cod !== "200") return;
    
    const ctx = document.getElementById('hourlyChart').getContext('2d');
    if (hourlyChart) hourlyChart.destroy();
    const slice = data.list.slice(0, 8);
    hourlyChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: slice.map(h => formatAMPM(new Date(h.dt * 1000))),
            datasets: [{ data: slice.map(h => h.main.temp), borderColor: '#fff', backgroundColor: 'rgba(255,255,255,0.2)', fill: true, tension: 0.4 }]
        },
        options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { ticks: { color: '#fff' } }, x: { ticks: { color: '#fff' } } } }
    });

    document.getElementById('forecast-container').innerHTML = data.list.filter((_,i) => i % 8 === 0).map(d => `
        <div class="forecast-item">
            <p>${new Date(d.dt_txt).toLocaleDateString('en', {weekday:'short'})}</p>
            <img src="https://openweathermap.org/img/wn/${d.weather[0].icon}@2x.png" width="45px">
            <p><strong>${Math.round(d.main.temp)}°</strong></p>
        </div>`).join('');
}

function formatAMPM(date) {
    let h = date.getHours();
    let m = h >= 12 ? 'PM' : 'AM';
    h = h % 12 || 12;
    return h + ':00 ' + m;
}

document.getElementById('geo-btn').addEventListener('click', () => window.location.reload());