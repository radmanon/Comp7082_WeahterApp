// Replace with your API key
const API_KEY = "01fc89007f9f2ffd017b0c4f8853ca55";

const els = {
    city: document.getElementById("city"),
    go: document.getElementById("go"),
    status: document.getElementById("status"),
    out: document.getElementById("out"),
    left: document.getElementById("left"),
    right: document.getElementById("right"),
    loading: document.getElementById("loading"),
};

function say(msg, type) {
    els.status.textContent = msg;
    els.status.className = "status" + (type ? " " + type : "");
}

async function fetchWeather(city) {

    if (!navigator.onLine) {
        // browser says no internet
        throw new Error("offline")
    }
    const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`;
    const r = await fetch(url);
    if (!r.ok) throw new Error(r.status === 404 ? "notfound" : "api");
    return r.json();
}

function render(data) {
    const { name, sys, weather, main, wind } = data;
    const icon = `https://openweathermap.org/img/wn/${weather[0].icon}@2x.png`;
    els.left.innerHTML = `
    <h2>${name}, ${sys.country}</h2>
    <div class="temp">${Math.round(main.temp)}°C</div>
    <div class="cond">${weather[0].description}</div>
    <img src="${icon}" alt="weather icon"/>
  `;
    els.right.innerHTML = `
    <p>Feels like: ${Math.round(main.feels_like)}°C</p>
    <p>Humidity: ${main.humidity}%</p>
    <p>Wind: ${(wind.speed * 3.6).toFixed(0)} km/h</p>
  `;
    els.out.hidden = false;
}

async function go() {
    const city = els.city.value.trim();
    if (!city) return say("Please type a city name.", "err");
    try {
        say("Loading...");
        els.loading.hidden = false;
        els.out.hidden = true;
        const data = await fetchWeather(city);
        render(data);

        els.out.hidden = false; // show only after render
        say(`Showing weather for ${data.name}`);
    } catch (e) {
        if (e.message === "offline") {
            say("your internet is lost", "err");
        } else if (e.message === "notfound") say("City not found.", "err");
        else say("Error fetching weather.", "err");
    } finally {
        els.loading.hidden = true;
    }
}

els.go.addEventListener("click", go);
els.city.addEventListener("keydown", (e) => {
    if (e.key === "Enter") go();
});
