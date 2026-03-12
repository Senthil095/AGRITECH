const API_BASE_URL = "http://127.0.0.1:8050";

let currentImage = null;

// Elements
const imageUpload = document.getElementById("imageUpload");
const browseBtn = document.getElementById("browseBtn");
const previewImg = document.getElementById("previewImg");
const imagePreview = document.getElementById("imagePreview");
const detectBtn = document.getElementById("detectBtn");
const diseaseResult = document.getElementById("diseaseResult");
const pesticideResults = document.getElementById("pesticideResults");

// Browse button → open file picker
browseBtn.addEventListener("click", () => {
  imageUpload.value = "";
  imageUpload.click();
});

// File selected
imageUpload.addEventListener("change", () => {
  const file = imageUpload.files[0];
  if (!file || !file.type.startsWith("image/")) {
    alert("Please select a valid image");
    return;
  }

  currentImage = file;
  previewImg.src = URL.createObjectURL(file);
  imagePreview.style.display = "block";
  detectBtn.disabled = false;

  diseaseResult.style.display = "none";
  pesticideResults.innerHTML = "";
  document.getElementById("aiRecommendations").innerHTML = "";
});

// Remove image
function removeImage() {
  currentImage = null;
  imageUpload.value = "";
  imagePreview.style.display = "none";
  detectBtn.disabled = true;
  diseaseResult.style.display = "none";
  pesticideResults.innerHTML = "";
  document.getElementById("aiRecommendations").innerHTML = "";
}

// Detect disease
async function detectDisease() {
  if (!currentImage) return;

  showLoading("🔍 Analyzing plant image with AI...");

  try {
    const formData = new FormData();
    formData.append("file", currentImage);

    const res = await fetch(`${API_BASE_URL}/detect-disease`, {
      method: "POST",
      body: formData
    });

    if (!res.ok) {
      throw new Error("Server error");
    }

    const data = await res.json();

    showResult(data.prediction);
    showPesticides(data.pesticides || []);
    showAIRecommendations(data.ai_recommendations);
  } catch (err) {
    alert("Detection failed. Please try again.");
    console.error(err);
  } finally {
    hideLoading();
  }
}

function showResult(pred) {
  // Show only disease name
  const diseaseName = pred.disease_name || pred.disease.replace(/___/g, " - ").replace(/_/g, " ");

  document.getElementById("detectedDisease").innerText = diseaseName;
  document.getElementById("diseaseConfidence").innerText =
    `Confidence: ${(pred.confidence * 100).toFixed(1)}%`;
  diseaseResult.style.display = "block";

  // Extract crop name and fetch crop info
  const cropName = extractCropFromDisease(pred.disease);
  if (cropName && cropName.toLowerCase() !== 'healthy') {
    fetchAndDisplayCropInfo(cropName);
  } else {
    // Hide crop info card if healthy or crop not found
    document.getElementById("cropInfoCard").style.display = "none";
  }
}

// Extract crop name from disease label (e.g., "Tomato___Early_Blight" -> "Tomato")
function extractCropFromDisease(diseaseLabel) {
  if (!diseaseLabel) return null;

  // Split by "___" and take the first part
  const parts = diseaseLabel.split("___");
  if (parts.length > 0) {
    return parts[0].trim();
  }

  return null;
}

// Fetch and display crop information
async function fetchAndDisplayCropInfo(cropName) {
  try {
    const response = await fetch(`${API_BASE_URL}/crops/${cropName}`);
    const data = await response.json();

    if (data.error) {
      console.error("Crop not found:", data.error);
      document.getElementById("cropInfoCard").style.display = "none";
      return;
    }

    displayCropInfo(data);
  } catch (error) {
    console.error("Error fetching crop info:", error);
    document.getElementById("cropInfoCard").style.display = "none";
  }
}

// Display crop information including common diseases
function displayCropInfo(cropData) {
  const cropInfoCard = document.getElementById("cropInfoCard");
  const cropInfoTitle = document.getElementById("cropInfoTitle");
  const cropInfoContent = document.getElementById("cropInfoContent");

  cropInfoTitle.textContent = `${cropData.crop_name} - Crop Information`;

  let html = '<div class="crop-info-section">';

  // Common Diseases Section
  if (cropData.common_diseases && cropData.common_diseases.length > 0) {
    html += `
      <div class="info-box" style="background: linear-gradient(135deg, #fff5f5 0%, #ffe5e5 100%); padding: 15px; border-radius: 8px; margin-bottom: 15px;">
        <h3 style="color: #c53030; margin-top: 0;">⚠️ Common Diseases for ${cropData.crop_name}</h3>
        <p style="margin-bottom: 10px; color: #555;">Be alert for these diseases commonly affecting ${cropData.crop_name.toLowerCase()} crops:</p>
        <ul style="list-style: none; padding-left: 0;">
          ${cropData.common_diseases.map(disease => `
            <li style="padding: 5px 0; color: #2d3748;">
              <span style="color: #c53030; font-weight: bold;">•</span> ${disease}
            </li>
          `).join('')}
        </ul>
      </div>
    `;
  }

  // Growing Conditions Section
  html += '<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 10px; margin-top: 10px;">';

  if (cropData.soil_preference && cropData.soil_preference.length > 0) {
    html += `
      <div class="info-box" style="background: #f0f7ff; padding: 12px; border-radius: 6px;">
        <strong style="color: #2c5282;">🌍 Soil Type:</strong><br>
        <span style="color: #4a5568;">${cropData.soil_preference.map(s => s.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())).join(', ')}</span>
      </div>
    `;
  }

  if (cropData.water_requirement) {
    html += `
      <div class="info-box" style="background: #e6f7ff; padding: 12px; border-radius: 6px;">
        <strong style="color: #1e40af;">💧 Water Need:</strong><br>
        <span style="color: #4a5568;">${cropData.water_requirement.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}</span>
      </div>
    `;
  }

  if (cropData.sowing_season && cropData.sowing_season.length > 0) {
    html += `
      <div class="info-box" style="background: #f0fff4; padding: 12px; border-radius: 6px;">
        <strong style="color: #22543d;">🌾 Season:</strong><br>
        <span style="color: #4a5568;">${cropData.sowing_season.join(', ')}</span>
      </div>
    `;
  }

  html += '</div></div>';

  cropInfoContent.innerHTML = html;
  cropInfoCard.style.display = "block";
}


function showPesticides(list) {
  if (list.length === 0 || (list.length === 1 && list[0].name.includes("No pesticide"))) {
    pesticideResults.innerHTML = "";
    return;
  }

  pesticideResults.innerHTML = `
    <div class="recommendation-item">
      <h3>📋 Quick Reference</h3>
      ${list.map(p => `
        <div class="pesticide">
          <strong>${p.name}</strong> (${p.type})<br/>
          Dosage: ${p.dosage} | Frequency: ${p.frequency}
        </div>
      `).join("")}
    </div>
  `;
}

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

function showAIRecommendations(aiRecs) {
  const container = document.getElementById("aiRecommendations");
  if (!aiRecs || !container) {
    if (container) container.innerHTML = "";
    return;
  }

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

  container.innerHTML = `
    <div class="ai-card">
      <h3>🤖 AI Treatment Plan</h3>
      
      <div class="ai-section overview-section">
        <h4>📖 About This Disease</h4>
        <div class="content">${formatText(aiRecs.disease_overview)}</div>
      </div>
      
      <div class="ai-section symptoms-section">
        <h4>🔍 Symptoms to Watch</h4>
        <div class="content">${formatText(aiRecs.symptoms)}</div>
      </div>
      
      <div class="ai-section treatment-section">
        <h4>📋 Step-by-Step Treatment</h4>
        <div class="content">${formatText(aiRecs.step_by_step_treatment)}</div>
      </div>
      
      <div class="ai-section organic-section">
        <h4>🌿 Organic Remedies</h4>
        <div class="content">${formatText(aiRecs.organic_remedies)}</div>
      </div>
      
      <div class="ai-section medicine-section">
        <h4>💊 Commercial Medicines</h4>
        <div class="content">${formatText(aiRecs.commercial_medicines)}</div>
      </div>
      
      <div class="ai-section comparison-section">
        <h4>📊 Treatment Comparison</h4>
        <div class="content comparison-table">${formatText(aiRecs.comparison_table || "")}</div>
      </div>
      
      <div class="ai-section prevention-section">
        <h4>🛡️ Prevention Tips</h4>
        <div class="content">${formatText(aiRecs.prevention_tips)}</div>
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
