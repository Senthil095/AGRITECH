// Fertilizer Recommendation JavaScript
const API_BASE_URL = "http://127.0.0.1:8000";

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
    const response = await fetch(`${API_BASE_URL}/recommend-fertilizer`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        crop: crop,
        soil_type: soil,
        area: area,
        growth_stage: growth,
        prefer_organic: organic
      })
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
