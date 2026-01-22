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
  imageUpload.value = ""; // FIX double-open bug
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
});

// Remove image
function removeImage() {
  currentImage = null;
  imageUpload.value = "";
  imagePreview.style.display = "none";
  detectBtn.disabled = true;
  diseaseResult.style.display = "none";
  pesticideResults.innerHTML = "";
}

// Detect disease
async function detectDisease() {
  if (!currentImage) return;

  showLoading("Analyzing plant image…");

  try {
    const formData = new FormData();
    formData.append("file", currentImage);

    const res = await fetch(`${API_BASE_URL}/detect-disease`, {
      method: "POST",
      body: formData
    });

    const data = await res.json();

    showResult(data.prediction);
    showPesticides(data.pesticides || []);
  } catch (err) {
    alert("Detection failed");
    console.error(err);
  } finally {
    hideLoading();
  }
}

function showResult(pred) {
  document.getElementById("detectedDisease").innerText =
    pred.disease.replace(/_/g, " ");
  document.getElementById("diseaseConfidence").innerText =
    `Confidence: ${(pred.confidence * 100).toFixed(2)}%`;
  diseaseResult.style.display = "block";
}

function showPesticides(list) {
  if (list.length === 0) {
    pesticideResults.innerHTML =
      "<p style='margin-top:15px;'>🌱 No pesticide required</p>";
    return;
  }

  pesticideResults.innerHTML = `
    <div class="recommendation-item">
      <h3>Recommended Treatment</h3>
      ${list.map(p => `
        <div class="pesticide">
          <strong>${p.name}</strong><br/>
          Type: ${p.type}<br/>
          Dosage: ${p.dosage}<br/>
          Frequency: ${p.frequency}<br/>
          Environmental Impact: ${p.environmental_impact}
        </div>
      `).join("")}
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
