// Fertilizer Recommendation JavaScript
const API_BASE_URL = "http://127.0.0.1:8050";

// Crop-specific growth stages from database
const cropGrowthStages = {
  Rice: ["Seedling", "Tillering", "Panicle Initiation", "Flowering", "Milking", "Ripening"],
  Tomato: ["Seedling", "Vegetative", "Flowering", "Fruiting", "Ripening"],
  Potato: ["Sprouting", "Vegetative", "Tuber Initiation", "Tuber Bulking", "Maturation"],
  Maize: ["Emergence", "Vegetative", "Tasseling", "Silking", "Dough", "Maturity"],
  Cotton: ["Seedling", "Square Formation", "Flowering", "Boll Development", "Maturation"],
  Wheat: ["Germination", "Tillering", "Stem Elongation", "Heading", "Flowering", "Grain Filling", "Ripening"],
  Pepper: ["Seedling", "Vegetative", "Flowering", "Fruiting", "Ripening"],
  Onion: ["Seedling", "Vegetative", "Bulb Initiation", "Bulb Development", "Maturity"],
  Sugarcane: ["Germination", "Tillering", "Grand Growth", "Maturation"],
  Chilli: ["Seedling", "Vegetative", "Flowering", "Fruiting", "Ripening"]
};

// Update growth stages when crop changes
function updateGrowthStages() {
  const crop = document.getElementById("cropSelect").value;
  const growthSelect = document.getElementById("growthSelect");

  // Clear existing options
  growthSelect.innerHTML = '<option data-translate="selectGrowthStage">-- Select Growth Stage --</option>';

  // Add crop-specific stages
  const stages = cropGrowthStages[crop] || ["Seedling", "Vegetative", "Flowering"];
  stages.forEach(stage => {
    const option = document.createElement("option");
    option.value = stage;
    option.textContent = stage;
    growthSelect.appendChild(option);
  });
}

// Add event listener when DOM is loaded
document.addEventListener("DOMContentLoaded", function () {
  document.getElementById("cropSelect").addEventListener("change", updateGrowthStages);
});

const getFertilizerBtn = document.getElementById("getFertilizerBtn");
const fertilizerResults = document.getElementById("fertilizerResults");

getFertilizerBtn.addEventListener("click", async () => {
  const crop = document.getElementById("cropSelect").value;
  const soil = document.getElementById("soilSelect").value;
  const area = parseFloat(document.getElementById("areaInput").value) || 1;
  const growth = document.getElementById("growthSelect").value;
  const organic = document.getElementById("organicCheckbox").checked;

  // Validate selections
  if (crop.includes("--") || soil.includes("--") || growth.includes("--")) {
    alert("Please fill in all fields");
    return;
  }

  showLoading("🌱 Getting AI fertilizer recommendations...");

  try {
    const landType = document.getElementById("landTypeSelect")?.value || "flat";
    const locationMethod = document.getElementById("locationMethod").value;

    // Build request body with location support
    let requestBody = {
      crop: crop,
      soil_type: soil,
      area: area,
      growth_stage: growth,
      prefer_organic: organic,
      land_type: landType
    };

    // Add location based on method
    if (locationMethod === "gps") {
      const lat = parseFloat(document.getElementById("fertLatitude").value);
      const lon = parseFloat(document.getElementById("fertLongitude").value);

      if (lat && lon && !isNaN(lat) && !isNaN(lon)) {
        requestBody.latitude = lat;
        requestBody.longitude = lon;
        console.log("Using GPS:", lat, lon);
      }
    } else if (locationMethod === "text") {
      const location = document.getElementById("location").value.trim();
      if (location) {
        requestBody.location = location;
        console.log("Using location:", location);
      }
    }

    const response = await fetch(`${API_BASE_URL}/recommend-fertilizer`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(requestBody)
    });

    if (!response.ok) {
      throw new Error("Server error");
    }

    const data = await response.json();
    showFertilizerRecommendation(data);
  } catch (err) {
    console.error(err);
    alert("Failed to get recommendations. Please try again.");
  } finally {
    hideLoading();
  }
});

// Helper function to create shopping links
function createShoppingLinks(productName) {
  const searchQuery = encodeURIComponent(productName);
  const amazonLink = `https://www.amazon.in/s?k=${searchQuery}`;
  const flipkartLink = `https://www.flipkart.com/search?q=${searchQuery}`;

  return `
      <div class="shopping-links">
        <a href="${amazonLink}" target="_blank" class="shop-btn amazon-btn">
          🛒 Buy on Amazon
        </a>
        <a href="${flipkartLink}" target="_blank" class="shop-btn flipkart-btn">
          🛍️ Buy on Flipkart
        </a>
      </div>
    `;
}

function showFertilizerRecommendation(data) {
  const info = data.farm_info;
  const recs = data.recommendations;
  const organicText = info.prefer_organic ? "Organic Preferred" : "All Options";

  // Format text with line breaks and convert search suggestions to clickable links
  const formatText = (text) => {
    if (!text) return "Information not available";
    return text
      .split("\n")
      .map(line => {
        // Convert search suggestions to clickable buttons
        const searchMatch = line.match(/🔍\s*Search\s*"([^"]+)"\s*on\s*Amazon\s*or\s*Flipkart/i);
        if (searchMatch) {
          const productName = searchMatch[1];
          return createShoppingLinks(productName);
        }

        // Also handle format without quotes
        const searchMatch2 = line.match(/🔍\s*Search\s*(.+?)\s*on\s*Amazon\s*or\s*Flipkart/i);
        if (searchMatch2 && !searchMatch) {
          const productName = searchMatch2[1].trim();
          if (productName.length > 2) {
            return createShoppingLinks(productName);
          }
        }

        return line;
      })
      .join("<br>");
  };

  fertilizerResults.innerHTML = `
    <div class="ai-card">
      <h3>🤖 AI Fertilizer Plan</h3>
      
      <div class="ai-section analysis-section">
        <h4>📊 Your Farm Details</h4>
        <div class="content">
          <strong>Crop:</strong> ${info.crop} | 
          <strong>Soil:</strong> ${info.soil_type} | 
          <strong>Area:</strong> ${info.area} acres<br>
          <strong>Stage:</strong> ${info.growth_stage} | 
          <strong>Preference:</strong> ${organicText}
        </div>
      </div>

      <div class="ai-section soil-section">
        <h4>🌍 Soil Analysis</h4>
        <div class="content">${formatText(recs.soil_analysis)}</div>
      </div>

      <div class="ai-section npk-section">
        <h4>⚗️ Recommended NPK</h4>
        <div class="content">${formatText(recs.recommended_npk)}</div>
      </div>
      
      <div class="ai-section organic-section">
        <h4>🌿 Organic Fertilizers</h4>
        <div class="content">${formatText(recs.organic_fertilizers)}</div>
      </div>
      
      <div class="ai-section medicine-section">
        <h4>🧪 Commercial Fertilizers</h4>
        <div class="content">${formatText(recs.commercial_fertilizers)}</div>
      </div>
      
      <div class="ai-section comparison-section">
        <h4>📊 Product Comparison</h4>
        <div class="content comparison-table">${formatText(recs.comparison_table || "")}</div>
      </div>
      
      <div class="ai-section schedule-section">
        <h4>📅 Application Schedule</h4>
        <div class="content">${formatText(recs.application_schedule)}</div>
      </div>
      
      <div class="ai-section prevention-section">
        <h4>💡 Important Tips</h4>
        <div class="content">${formatText(recs.important_tips)}</div>
      </div>
    </div>
  `;
}

function showLoading(msg) {
  document.getElementById("loadingMessage").innerText = msg;
  document.getElementById("loadingModal").style.display = "flex";
}

function hideLoading() {
  document.getElementById("loadingModal").style.display = "none";
}

/**
 * Toggle between text location and GPS input for fertilizer
 */
function toggleFertilizerLocation() {
  const method = document.getElementById("locationMethod").value;
  const textGroup = document.getElementById("textLocationGroup");
  const gpsGroup = document.getElementById("gpsLocationGroup");

  if (method === "gps") {
    textGroup.style.display = "none";
    gpsGroup.style.display = "block";
  } else if (method === "text") {
    textGroup.style.display = "block";
    gpsGroup.style.display = "none";
  } else {
    textGroup.style.display = "none";
    gpsGroup.style.display = "none";
  }
}

/**
 * Get user's GPS location for fertilizer recommendations
 */
function getMyFertilizerLocation() {
  const statusEl = document.getElementById("fertGpsStatus");

  if (!navigator.geolocation) {
    statusEl.innerHTML = "❌ Geolocation not supported";
    statusEl.style.color = "red";
    return;
  }

  statusEl.innerHTML = "📍 Getting your location...";
  statusEl.style.color = "blue";

  navigator.geolocation.getCurrentPosition(
    function (position) {
      const lat = position.coords.latitude;
      const lon = position.coords.longitude;

      document.getElementById("fertLatitude").value = lat.toFixed(4);
      document.getElementById("fertLongitude").value = lon.toFixed(4);

      statusEl.innerHTML = `✅ Location found! (Accuracy: ~${Math.round(position.coords.accuracy)}m)`;
      statusEl.style.color = "green";

      console.log("GPS coordinates for fertilizer:", lat, lon);
    },
    function (error) {
      let errorMsg = "";
      switch (error.code) {
        case error.PERMISSION_DENIED:
          errorMsg = "❌ Location permission denied";
          break;
        case error.POSITION_UNAVAILABLE:
          errorMsg = "❌ Location unavailable";
          break;
        case error.TIMEOUT:
          errorMsg = "❌ Request timed out";
          break;
        default:
          errorMsg = "❌ Unknown error";
      }
      statusEl.innerHTML = errorMsg;
      statusEl.style.color = "red";
      console.error("Geolocation error:", error);
    },
    {
      enableHighAccuracy: true,
      timeout: 10000,
      maximumAge: 0
    }
  );
}
