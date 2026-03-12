/**
 * Pest Risk Prediction Frontend Logic
 * Handles form submission, API calls, and results display
 */

const API_BASE_URL = 'http://127.0.0.1:8050';

// Toggle between GPS and text location
function togglePestLocation() {
    const method = document.getElementById('locationMethod').value;
    const gpsInputs = document.getElementById('gpsInputs');
    const textLocation = document.getElementById('textLocation');

    if (method === 'gps') {
        gpsInputs.style.display = 'block';
        textLocation.style.display = 'none';
    } else {
        gpsInputs.style.display = 'none';
        textLocation.style.display = 'block';
    }
}

// Get user's current GPS location
function getMyPestLocation() {
    if (!navigator.geolocation) {
        alert('Geolocation is not supported by your browser');
        return;
    }

    const btn = event.target;
    btn.disabled = true;
    btn.textContent = '🔄 Getting location...';

    navigator.geolocation.getCurrentPosition(
        (position) => {
            document.getElementById('latitude').value = position.coords.latitude.toFixed(4);
            document.getElementById('longitude').value = position.coords.longitude.toFixed(4);
            btn.disabled = false;
            btn.textContent = '📍 Use My Current Location';
            alert('✅ Location captured!');
        },
        (error) => {
            alert('❌ Unable to get location: ' + error.message);
            btn.disabled = false;
            btn.textContent = '📍 Use My Current Location';
        }
    );
}

// Main prediction function
async function predictPestRisk() {
    // Get form values
    const crop = document.getElementById('crop').value;
    const growthStage = document.getElementById('growthStage').value;
    const soilType = document.getElementById('soilType') ? document.getElementById('soilType').value : '';
    const locationMethod = document.getElementById('locationMethod').value;
    const preferOrganic = document.getElementById('preferOrganic').checked;

    // Validation
    if (!crop || !growthStage) {
        alert('❌ Please select crop and growth stage');
        return;
    }

    if (!soilType) {
        alert('❌ Please select soil type');
        return;
    }

    // Build request body
    const requestBody = {
        crop: crop,
        growth_stage: growthStage,
        soil_type: soilType,
        prefer_organic: preferOrganic
    };

    // Add location based on method
    if (locationMethod === 'gps') {
        const lat = parseFloat(document.getElementById('latitude').value);
        const lon = parseFloat(document.getElementById('longitude').value);

        if (!lat || !lon) {
            alert('❌ Please provide GPS coordinates or switch to city/pincode');
            return;
        }

        requestBody.latitude = lat;
        requestBody.longitude = lon;
    } else {
        const location = document.getElementById('location').value;

        if (!location) {
            alert('❌ Please enter city or pincode');
            return;
        }

        requestBody.location = location;
    }

    // Show loading
    showLoading();

    try {
        // Call API
        const response = await fetch(`${API_BASE_URL}/predict-pest-risk`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(requestBody)
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        console.log('Pest Risk Response:', data);

        // Display results
        displayPestResults(data);
    } catch (error) {
        console.error('Error:', error);
        alert('❌ Error predicting pest risk: ' + error.message);
    } finally {
        hideLoading();
    }
}

// Display results
function displayPestResults(data) {
    if (!data.success) {
        alert('❌ ' + (data.message || 'Unable to predict pest risk'));
        return;
    }

    // Show results container
    document.getElementById('pestResults').style.display = 'block';
    document.getElementById('pestResults').scrollIntoView({ behavior: 'smooth' });

    // Display overall risk
    displayOverallRisk(data);

    // Display weather conditions
    displayPestWeather(data.weather_data);

    // Display individual pest predictions
    displayPestPredictions(data.pest_predictions);

    // Display alerts
    displayPestAlerts(data.alerts);
}

// Display overall risk
function displayOverallRisk(data) {
    const container = document.getElementById('overallPestRisk');

    const riskLevel = data.overall_risk_level || 'low';
    const badgeClass = `risk-badge risk-${riskLevel}`;

    container.innerHTML = `
        <div style="text-align: center; padding: 20px;">
            <h3 style="margin: 0 0 15px 0;">Overall Pest Pressure</h3>
            <div class="${badgeClass}" style="font-size: 1.3em; padding: 12px 30px;">
                ${riskLevel.toUpperCase()} RISK
            </div>
            <p style="margin-top: 15px; font-size: 0.95em; color: #666;">
                📊 ${data.total_pests_assessed || 0} pests assessed for ${data.crop}
            </p>
            <p style="font-size: 0.9em; color: #888; margin-top: 10px;">
                Method: ${data.method || 'Rule-based weather thresholds'}
            </p>
        </div>
    `;
}

// Display weather conditions
function displayPestWeather(weatherData) {
    const container = document.getElementById('pestWeather');

    if (!weatherData || !weatherData.current_weather) {
        container.innerHTML = '<p>Weather data unavailable</p>';
        return;
    }

    const current = weatherData.current_weather;

    // Extract values from nested structure
    let temp = current.temperature;
    if (typeof temp === 'object' && temp !== null) {
        temp = temp.current || temp.value || 'N/A';
    }

    let humidity = current.humidity;
    if (typeof humidity === 'object' && humidity !== null) {
        humidity = humidity.value || 'N/A';
    }

    let conditions = 'N/A';
    if (current.conditions) {
        conditions = current.conditions.description || current.conditions.main || 'N/A';
    }

    container.innerHTML = `
        <div class="weather-grid" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 15px;">
            <div class="weather-item" style="background: #f8f9fa; padding: 15px; border-radius: 10px; text-align: center;">
                <div style="font-size: 2em;">🌡️</div>
                <div style="font-size: 1.3em; font-weight: bold; margin: 5px 0;">${temp}°C</div>
                <div style="font-size: 0.9em; color: #666;">Temperature</div>
            </div>
            <div class="weather-item" style="background: #f8f9fa; padding: 15px; border-radius: 10px; text-align: center;">
                <div style="font-size: 2em;">💧</div>
                <div style="font-size: 1.3em; font-weight: bold; margin: 5px 0;">${humidity}%</div>
                <div style="font-size: 0.9em; color: #666;">Humidity</div>
            </div>
            <div class="weather-item" style="background: #f8f9fa; padding: 15px; border-radius: 10px; text-align: center;">
                <div style="font-size: 2em;">🌦️</div>
                <div style="font-size: 1.3em; font-weight: bold; margin: 5px 0;">${conditions}</div>
                <div style="font-size: 0.9em; color: #666;">Conditions</div>
            </div>
        </div>
    `;
}

// Display pest predictions
function displayPestPredictions(predictions) {
    const container = document.getElementById('pestPredictions');

    if (!predictions || predictions.length === 0) {
        container.innerHTML = '<p>✅ No significant pest risks detected</p>';
        return;
    }

    let html = '';

    predictions.forEach(pest => {
        const riskClass = `risk-badge risk-${pest.risk_level}`;
        const preventiveMeasures = pest.preventive_measures || [];

        html += `
            <div style="border: 2px solid #e0e0e0; border-radius: 12px; padding: 20px; margin-bottom: 20px; background: white;">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 15px;">
                    <h3 style="margin: 0; font-size: 1.2em;">🐛 ${pest.common_name}</h3>
                    <span class="${riskClass}" style="font-size: 0.9em; padding: 6px 16px;">
                        ${pest.risk_level.toUpperCase()}
                    </span>
                </div>
                
                <div style="background: #f8f9fa; padding: 12px; border-radius: 8px; margin-bottom: 12px;">
                    <strong>Risk Score:</strong> ${pest.risk_score}/100
                </div>
                
                ${pest.risk_factors && pest.risk_factors.length > 0 ? `
                    <div style="margin: 12px 0;">
                        <strong>🔍 Risk Factors:</strong>
                        <ul style="margin: 8px 0; padding-left: 25px;">
                            ${pest.risk_factors.map(factor => `<li style="margin: 5px 0;">${factor}</li>`).join('')}
                        </ul>
                    </div>
                ` : ''}
                
                ${pest.damage_symptoms ? `
                    <div style="margin: 12px 0; padding: 12px; background: #fff3cd; border-radius: 8px; border-left: 4px solid #ffc107;">
                        <strong>⚠️ Damage Symptoms:</strong> ${pest.damage_symptoms}
                    </div>
                ` : ''}
                
                ${preventiveMeasures.length > 0 ? `
                    <div style="margin-top: 15px; padding: 15px; background: #d4edda; border-radius: 8px; border-left: 4px solid #28a745;">
                        <strong>✅ Preventive Measures:</strong>
                        <ul style="margin: 10px 0; padding-left: 25px;">
                            ${preventiveMeasures.map(measure => `<li style="margin: 5px 0;">${measure}</li>`).join('')}
                        </ul>
                    </div>
                ` : ''}
            </div>
        `;
    });

    container.innerHTML = html;
}

// Display alerts
function displayPestAlerts(alerts) {
    const container = document.getElementById('pestAlerts');

    if (!alerts || alerts.length === 0) {
        container.innerHTML = '<p>No alerts</p>';
        return;
    }

    let html = '<div style="display: flex; flex-direction: column; gap: 12px;">';

    alerts.forEach(alert => {
        let alertClass = 'info';
        if (alert.includes('HIGH RISK')) {
            alertClass = 'error';
        } else if (alert.includes('Moderate')) {
            alertClass = 'warning';
        }

        const bgColor = alertClass === 'error' ? '#f8d7da' :
            alertClass === 'warning' ? '#fff3cd' : '#d1ecf1';
        const borderColor = alertClass === 'error' ? '#f5c6cb' :
            alertClass === 'warning' ? '#ffeaa7' : '#bee5eb';

        html += `
            <div style="padding: 15px; background: ${bgColor}; border-left: 4px solid ${borderColor}; border-radius: 8px;">
                ${alert}
            </div>
        `;
    });

    html += '</div>';
    container.innerHTML = html;
}

// Loading modal functions
function showLoading() {
    document.getElementById('loadingModal').style.display = 'flex';
}

function hideLoading() {
    document.getElementById('loadingModal').style.display = 'none';
}
