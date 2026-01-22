const API_BASE_URL = "http://127.0.0.1:8000";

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
  const diseaseName = pred.disease.replace(/___/g, " - ").replace(/_/g, " ");
  document.getElementById("detectedDisease").innerText = diseaseName;
  document.getElementById("diseaseConfidence").innerText =
    `Confidence: ${(pred.confidence * 100).toFixed(1)}%`;
  diseaseResult.style.display = "block";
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
