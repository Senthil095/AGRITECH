/**
 * Disease Risk Prediction JavaScript
 * Handles API calls and UI updates for predictive disease risk assessment
 */

const API_BASE = "http://127.0.0.1:8000";

// DOM Elements
const predictBtn = document.getElementById("predictBtn");
const loadingDiv = document.getElementById("loading");
const resultsDiv = document.getElementById("results");

/**
 * Main function to predict disease risk
 */
async function predictRisk() {
    const locationMethod = document.getElementById("locationMethod").value;
    const crop = document.getElementById("cropSelect").value;
    const growthStage = document.getElementById("growthStage").value;
    const landType = document.getElementById("landType").value;
    const preferOrganic = document.getElementById("preferOrganic").checked;

    // Validate crop selection
    if (!crop) {
        alert("Please select a crop");
        return;
    }

    // Build request body based on location method
    let requestBody = {
        crop: crop,
        growth_stage: growthStage,
        prefer_organic: preferOrganic,
        land_type: landType
    };

    // Add location data based on method
    if (locationMethod === "gps") {
        const latitude = parseFloat(document.getElementById("latitude").value);
        const longitude = parseFloat(document.getElementById("longitude").value);

        if (!latitude || !longitude || isNaN(latitude) || isNaN(longitude)) {
            alert("Please provide valid GPS coordinates or click 'Use My Current Location'");
            return;
        }

        if (latitude < -90 || latitude > 90) {
            alert("Latitude must be between -90 and 90");
            return;
        }

        if (longitude < -180 || longitude > 180) {
            alert("Longitude must be between -180 and 180");
            return;
        }

        requestBody.latitude = latitude;
        requestBody.longitude = longitude;
        console.log("Using GPS coordinates:", latitude, longitude);
    } else {
        const location = document.getElementById("location").value.trim();

        if (!location) {
            alert("Please enter a location (city name or pincode)");
            return;
        }

        requestBody.location = location;
        console.log("Using text location:", location);
    }

    // Show loading
    loadingDiv.style.display = "block";
    resultsDiv.style.display = "none";
    predictBtn.disabled = true;
    predictBtn.innerHTML = "⏳ Analyzing...";

    try {
        // Call disease risk prediction API
        console.log("Sending request:", requestBody);
        const response = await fetch(`${API_BASE}/predict-disease-risk`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(requestBody)
        });

        if (!response.ok) {
            throw new Error(`API returned ${response.status}`);
        }

        const data = await response.json();
        console.log("=== FULL API RESPONSE ===");
        console.log(JSON.stringify(data, null, 2));
        console.log("=== END RESPONSE ===");

        displayResults(data);

    } catch (error) {
        console.error("Error:", error);
        alert("Failed to get disease risk prediction. Make sure the backend server is running.");
    } finally {
        loadingDiv.style.display = "none";
        predictBtn.disabled = false;
        predictBtn.innerHTML = "⚡ Predict Disease Risk";
    }
}

/**
 * Display prediction results in the UI
 */
function displayResults(data) {
    resultsDiv.style.display = "block";

    console.log("=== DISPLAY RESULTS ===");
    console.log("Overall risk level:", data.overall_risk_level);
    console.log("Risk score:", data.overall_risk_score);
    console.log("Weather data:", data.weather_data);

    // Overall Risk Level
    const riskLevel = data.overall_risk_level || "low";
    const riskScore = data.overall_risk_score || 0;

    const riskLevelEl = document.getElementById("riskLevel");
    riskLevelEl.textContent = riskLevel.toUpperCase();
    riskLevelEl.className = `risk-level risk-${riskLevel}`;

    document.getElementById("riskScore").textContent = `Risk Score: ${riskScore}/100`;
    document.getElementById("riskMessage").textContent = getRiskMessage(riskLevel);

    // Weather Display
    displayWeather(data.weather_data);

    // Spray Timing
    displaySprayTiming(data.application_timing);

    // Alerts
    displayAlerts(data.alerts || []);

    // Disease Risks
    displayDiseaseRisks(data.disease_risks || []);

    // Preventive Measures
    displayPreventiveMeasures(data.preventive_measures || {});

    // General Recommendations
    displayGeneralRecommendations(data.general_recommendations || []);

    // Scroll to results
    resultsDiv.scrollIntoView({ behavior: "smooth" });
}


/**
 * Get risk level message
 */
function getRiskMessage(level) {
    const messages = {
        "low": "Weather conditions are favorable for your crop. Maintain routine monitoring.",
        "medium": "Moderate disease risk detected. Implement preventive measures soon.",
        "high": "High disease risk! Take immediate preventive action to protect your crop."
    };
    return messages[level] || "Check the details below for more information.";
}

/**
 * Display weather data
 */
function displayWeather(weatherData) {
    console.log("displayWeather called with:", weatherData);

    if (!weatherData) {
        console.error("No weather data provided");
        return;
    }

    //Handle nested structure: data.weather_data.current_weather
    const current = weatherData.current_weather || weatherData;
    const forecast = weatherData.forecast?.forecasts || [];

    console.log("Current weather object:", current);
    console.log("Forecast array:", forecast);

    // Location - weatherData might have location at top level
    const locationName = weatherData.location || current.location || "Unknown";
    document.getElementById("weatherLocation").textContent = locationName;

    // Current weather grid with better fallbacks
    const weatherGrid = document.getElementById("weatherGrid");

    // Extract values with detailed logging
    const temp = current.temperature?.current ?? current.temperature?.avg ?? "--";
    const humidity = current.humidity?.value ?? current.humidity?.avg ?? "--";
    const wind = current.wind?.speed ?? current.wind?.avg_speed ?? "--";
    const conditions = current.conditions?.main ?? current.conditions ?? "--";
    const rainfall = current.rainfall?.last_3h ?? current.rainfall?.last_1h ?? 0;

    console.log("Extracted weather values:", { temp, humidity, wind, conditions, rainfall });

    weatherGrid.innerHTML = `
        <div class="weather-item">
            <div class="weather-icon">🌡️</div>
            <div class="weather-value">${temp}°C</div>
            <div class="weather-label">Temperature</div>
        </div>
        <div class="weather-item">
            <div class="weather-icon">💧</div>
            <div class="weather-value">${humidity}%</div>
            <div class="weather-label">Humidity</div>
        </div>
        <div class="weather-item">
            <div class="weather-icon">💨</div>
            <div class="weather-value">${wind} km/h</div>
            <div class="weather-label">Wind Speed</div>
        </div>
        <div class="weather-item">
            <div class="weather-icon">${getWeatherIcon(conditions)}</div>
            <div class="weather-value">${conditions}</div>
            <div class="weather-label">Conditions</div>
        </div>
        <div class="weather-item">
            <div class="weather-icon">🌧️</div>
            <div class="weather-value">${rainfall} mm</div>
            <div class="weather-label">Rainfall (3h)</div>
        </div>
    `;

    // Forecast grid
    const forecastGrid = document.getElementById("forecastGrid");
    console.log("Forecast count:", forecast.length);

    if (forecast.length > 0) {
        forecastGrid.innerHTML = forecast.slice(0, 5).map(day => {
            console.log("Forecast day:", day);
            return `
            <div class="forecast-day">
                <div class="forecast-day-name">${day.day_name?.substring(0, 3) || day.date}</div>
                <div>${getWeatherIcon(day.conditions)}</div>
                <div><strong>${day.temperature?.max || "--"}°</strong> / ${day.temperature?.min || "--"}°</div>
                <div>💧 ${day.humidity?.avg || "--"}%</div>
                <div>🌧️ ${day.rainfall?.total || 0}mm</div>
            </div>
        `}).join("");
    } else {
        forecastGrid.innerHTML = "<p>Forecast data unavailable</p>";
        console.warn("No forecast data available");
    }
}


/**
 * Get weather icon based on conditions
 */
function getWeatherIcon(conditions) {
    const icons = {
        "Clear": "☀️",
        "Clouds": "☁️",
        "Rain": "🌧️",
        "Drizzle": "🌦️",
        "Thunderstorm": "⛈️",
        "Snow": "❄️",
        "Mist": "🌫️",
        "Fog": "🌫️",
        "Haze": "🌫️"
    };
    return icons[conditions] || "🌤️";
}

/**
 * Display spray timing
 */
function displaySprayTiming(timing) {
    if (!timing) return;

    const sprayDiv = document.getElementById("sprayTiming");
    const status = timing.status || "acceptable";

    sprayDiv.className = `spray-status spray-${status}`;

    const statusIcon = status === "optimal" ? "✅" : status === "acceptable" ? "⚠️" : "❌";

    document.getElementById("sprayMessage").innerHTML = `
        ${statusIcon} <strong>${timing.message || "Check conditions before spraying"}</strong><br>
        🕐 ${timing.optimal_time || "Early morning (6-9 AM) or evening (4-6 PM)"}
    `;

    const warningsList = document.getElementById("sprayWarnings");
    const warnings = timing.warnings || [];

    if (warnings.length > 0) {
        warningsList.innerHTML = warnings.map(w => `<li>${w}</li>`).join("");
    } else {
        warningsList.innerHTML = "<li>✅ No weather warnings for spraying</li>";
    }
}

/**
 * Display alerts
 */
function displayAlerts(alerts) {
    const alertsSection = document.getElementById("alertsSection");
    const alertsList = document.getElementById("alertsList");

    if (alerts.length === 0) {
        alertsSection.style.display = "none";
        return;
    }

    alertsSection.style.display = "block";

    alertsList.innerHTML = alerts.map(alert => {
        let alertClass = "alert-medium";
        if (alert.severity === "high") alertClass = "alert-high";
        if (alert.type === "weather") alertClass = "alert-weather";

        return `
            <div class="alert-box ${alertClass}">
                <h4>${alert.title || "Alert"}</h4>
                <p>${alert.message}</p>
                ${alert.time_window ? `<small>⏱️ ${alert.time_window}</small>` : ""}
                ${alert.risk_factors ? `
                    <ul style="margin-top: 10px; font-size: 0.9em;">
                        ${alert.risk_factors.map(f => `<li>${f}</li>`).join("")}
                    </ul>
                ` : ""}
            </div>
        `;
    }).join("");
}

/**
 * Display disease risks
 */
function displayDiseaseRisks(diseases) {
    const diseaseList = document.getElementById("diseaseList");

    if (diseases.length === 0) {
        diseaseList.innerHTML = `
            <div class="disease-item low">
                <p>✅ No significant disease risks detected based on current conditions.</p>
            </div>
        `;
        return;
    }

    diseaseList.innerHTML = diseases.map(disease => `
        <div class="disease-item ${disease.risk_level || 'medium'}">
            <div class="disease-header">
                <span class="disease-name">${disease.disease}</span>
                <span class="disease-score">${disease.risk_score}%</span>
            </div>
            <p><strong>Severity:</strong> ${disease.severity?.toUpperCase() || "MEDIUM"} | 
               <strong>Onset:</strong> ${disease.onset_days || 5} days</p>
            
            ${disease.symptoms?.length > 0 ? `
                <p><strong>Watch for:</strong></p>
                <ul style="margin: 5px 0; padding-left: 20px;">
                    ${disease.symptoms.slice(0, 3).map(s => `<li>${s}</li>`).join("")}
                </ul>
            ` : ""}
            
            ${disease.risk_factors?.length > 0 ? `
                <p><strong>Risk Factors:</strong></p>
                <ul style="margin: 5px 0; padding-left: 20px; font-size: 0.9em; color: #666;">
                    ${disease.risk_factors.map(f => `<li>${f}</li>`).join("")}
                </ul>
            ` : ""}
        </div>
    `).join("");
}

/**
 * Display preventive measures
 */
function displayPreventiveMeasures(measures) {
    // Preventive Sprays
    const sprays = measures.preventive_sprays || [];
    const spraysEl = document.getElementById("preventiveSprays");

    if (sprays.length > 0) {
        spraysEl.innerHTML = sprays.map(spray => `
            <li>
                <span>${spray.type === "organic" ? "🌿" : "🧪"}</span>
                <div>
                    <strong>${spray.action}</strong>
                    <div style="font-size: 0.9em; color: #666;">
                        For ${spray.disease} | ${spray.timing}
                        ${spray.note ? ` | ${spray.note}` : ""}
                    </div>
                </div>
            </li>
        `).join("");
    } else {
        spraysEl.innerHTML = "<li>No specific sprays needed at current risk level</li>";
    }

    // Cultural Practices
    const practices = measures.cultural_practices || [];
    const practicesEl = document.getElementById("culturalPractices");

    if (practices.length > 0) {
        practicesEl.innerHTML = practices.map(practice => `
            <li><span>✅</span><div>${practice}</div></li>
        `).join("");
    } else {
        practicesEl.innerHTML = "<li>Maintain standard good practices</li>";
    }

    // Monitoring Points
    const monitoring = measures.monitoring_points || [];
    const monitoringEl = document.getElementById("monitoringPoints");

    if (monitoring.length > 0) {
        monitoringEl.innerHTML = monitoring.map(point => `
            <li><span>👁️</span><div>${point}</div></li>
        `).join("");
    } else {
        monitoringEl.innerHTML = "<li>Weekly crop inspection recommended</li>";
    }

    // Land Type Advice
    if (measures.land_type_advice) {
        const advice = measures.land_type_advice;
        const landAdvice = document.createElement("div");
        landAdvice.style.marginTop = "20px";
        landAdvice.innerHTML = `
            <h3>🏔️ ${advice.type?.charAt(0).toUpperCase() + advice.type?.slice(1)} Land Considerations</h3>
            <ul class="prevention-list">
                ${advice.considerations?.map(c => `<li><span>📌</span><div>${c}</div></li>`).join("") || ""}
            </ul>
            <p><strong>Dosage Modifier:</strong> ${(advice.dosage_modifier * 100).toFixed(0)}% of standard</p>
            <p><strong>Application Method:</strong> ${advice.application_method}</p>
        `;
        document.querySelector(".prevention-section").appendChild(landAdvice);
    }
}

/**
 * Display general recommendations
 */
function displayGeneralRecommendations(recommendations) {
    const el = document.getElementById("generalRecommendations");

    if (recommendations.length > 0) {
        el.innerHTML = recommendations.map(rec => `
            <li><span>📋</span><div>${rec}</div></li>
        `).join("");
    } else {
        el.innerHTML = "<li>Continue regular crop monitoring</li>";
    }
}

// Initialize page
document.addEventListener("DOMContentLoaded", function () {
    // Auto-load prediction on page load (optional)
    // predictRisk();
});

/**
 * Toggle between text location and GPS coordinates input
 */
function toggleLocationInput() {
    const method = document.getElementById("locationMethod").value;
    const textGroup = document.getElementById("textLocationGroup");
    const gpsGroup = document.getElementById("gpsLocationGroup");

    if (method === "gps") {
        textGroup.style.display = "none";
        gpsGroup.style.display = "block";
    } else {
        textGroup.style.display = "block";
        gpsGroup.style.display = "none";
    }
}

/**
 * Get user's current GPS location using browser geolocation API
 */
function getMyLocation() {
    const statusEl = document.getElementById("gpsStatus");

    if (!navigator.geolocation) {
        statusEl.innerHTML = "❌ Geolocation is not supported by your browser";
        statusEl.style.color = "red";
        return;
    }

    statusEl.innerHTML = "📍 Getting your location...";
    statusEl.style.color = "blue";

    navigator.geolocation.getCurrentPosition(
        // Success callback
        function (position) {
            const lat = position.coords.latitude;
            const lon = position.coords.longitude;

            document.getElementById("latitude").value = lat.toFixed(4);
            document.getElementById("longitude").value = lon.toFixed(4);

            statusEl.innerHTML = `✅ Location found! (Accuracy: ~${Math.round(position.coords.accuracy)}m)`;
            statusEl.style.color = "green";

            console.log("GPS coordinates obtained:", lat, lon);
            console.log("Accuracy:", position.coords.accuracy, "meters");
        },
        // Error callback
        function (error) {
            let errorMsg = "";
            switch (error.code) {
                case error.PERMISSION_DENIED:
                    errorMsg = "❌ Location permission denied. Please allow location access in your browser.";
                    break;
                case error.POSITION_UNAVAILABLE:
                    errorMsg = "❌ Location information unavailable.";
                    break;
                case error.TIMEOUT:
                    errorMsg = "❌ Location request timed out.";
                    break;
                default:
                    errorMsg = "❌ Unknown error getting location.";
            }
            statusEl.innerHTML = errorMsg;
            statusEl.style.color = "red";
            console.error("Geolocation error:", error);
        },
        // Options
        {
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 0
        }
    );
}
