
const useMockData = true; 
const apiKey = ''; 


const searchBtn = document.getElementById('search-btn');
const cityInput = document.getElementById('city-input');
const weatherInfo = document.getElementById('weather-info');
const errorMessage = document.getElementById('error-message');
const loading = document.getElementById('loading');

searchBtn.addEventListener('click', () => {
    const city = cityInput.value.trim();
    if (city) {
        fetchWeather(city);
    } else {
        showError('Please enter a city name.');
    }
});

cityInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        searchBtn.click();
    }
});

async function fetchWeather(city) {
    // Auto-correct common misspellings for better results
    const correctedCity = correctCityName(city);
    
    loading.classList.remove('hidden');
    weatherInfo.classList.add('hidden');
    errorMessage.classList.add('hidden');

    if (useMockData) {
        
        setTimeout(() => {
            const mockData = {
                name: correctedCity.split(',')[0], 
                sys: { country: correctedCity.includes(',') ? correctedCity.split(',')[1].trim() : 'US' },
                main: { temp: Math.floor(Math.random() * 30) + 10 }, // Random temp 10-40°C
                weather: [{ description: 'Clear sky', icon: '01d' }]
            };
            displayWeather(mockData);
            displayMockForecast();
            loading.classList.add('hidden');
        }, 500); // Simulate API delay
        return;
    }

    try {
        const response = await fetch(`https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(correctedCity)}&appid=${apiKey}&units=metric`);
        if (!response.ok) {
            if (response.status === 401) throw new Error('Invalid API key.');
            if (response.status === 429) throw new Error('API limit reached.');
            if (response.status === 404) throw new Error('City not found.');
            throw new Error(`API Error: ${response.status}`);
        }
        const data = await response.json();
        displayWeather(data);
        fetchForecast(correctedCity);
    } catch (error) {
        showError(error.message);
    } finally {
        loading.classList.add('hidden');
    }
}


function correctCityName(city) {
    const lowerCity = city.toLowerCase();
    if (lowerCity === 'dilli' || lowerCity === 'delhi') {
        return 'Delhi,IND'; 
    }
   
    return city; 
}

function displayWeather(data) {
    document.getElementById('city-name').textContent = `${data.name}, ${data.sys.country}`;
    document.getElementById('temperature').textContent = `Temperature: ${Math.round(data.main.temp)}°C`;
    document.getElementById('description').textContent = `Condition: ${data.weather[0].description}`;
    document.getElementById('weather-icon').src = `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;
    weatherInfo.classList.remove('hidden');
}

async function fetchForecast(city) {
    try {
        const response = await fetch(`https://api.openweathermap.org/data/2.5/forecast?q=${encodeURIComponent(city)}&appid=${apiKey}&units=metric`);
        if (!response.ok) return; // Skip if error
        const data = await response.json();
        displayForecast(data);
    } catch (error) {
        console.error('Forecast Error:', error);
    }
}

function displayForecast(data) {
    const forecastDiv = document.getElementById('forecast');
    forecastDiv.innerHTML = '';
    for (let i = 0; i < data.list.length; i += 8) {
        const day = data.list[i];
        const dayDiv = document.createElement('div');
        dayDiv.className = 'forecast-day';
        dayDiv.innerHTML = `
            <p>${new Date(day.dt * 1000).toLocaleDateString()}</p>
            <img src="https://openweathermap.org/img/wn/${day.weather[0].icon}.png" alt="icon">
            <p>${Math.round(day.main.temp)}°C</p>
        `;
        forecastDiv.appendChild(dayDiv);
    }
}


function displayMockForecast() {
    const forecastDiv = document.getElementById('forecast');
    forecastDiv.innerHTML = '';
    for (let i = 1; i <= 5; i++) {
        const dayDiv = document.createElement('div');
        dayDiv.className = 'forecast-day';
        dayDiv.innerHTML = `
            <p>Day ${i}</p>
            <img src="https://openweathermap.org/img/wn/01d.png" alt="icon">
            <p>${Math.floor(Math.random() * 20) + 15}°C</p>
        `;
        forecastDiv.appendChild(dayDiv);
    }
}


function showError(message) {
    errorMessage.textContent = message;
    errorMessage.classList.remove('hidden');
}
