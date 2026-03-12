const API_BASE = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1' 
  ? "http://127.0.0.1:8050" 
  : `http://${window.location.hostname}:8050`;

/**
 * Generic fetch wrapper with error handling
 */
async function request(endpoint, options = {}) {
  const res = await fetch(`${API_BASE}${endpoint}`, {
    headers: { "Content-Type": "application/json", ...options.headers },
    ...options,
  });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(body || `Server error ${res.status}`);
  }
  return res.json();
}

// ─── Disease Detection ───────────────────────────────────
export async function detectDisease(file) {
  const formData = new FormData();
  formData.append("file", file);
  const res = await fetch(`${API_BASE}/detect-disease`, {
    method: "POST",
    body: formData,
  });
  if (!res.ok) throw new Error(`Server error: ${res.status}`);
  return res.json();
}

// ─── Disease Risk Prediction ─────────────────────────────
export async function predictDiseaseRisk(payload) {
  // payload: { crop, growth_stage, location?, latitude?, longitude?, prefer_organic, land_type, soil_type? }
  return request("/predict-disease-risk", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

// ─── Pest Risk Prediction ────────────────────────────────
export async function predictPestRisk(payload) {
  // payload: same shape as disease risk
  return request("/predict-pest-risk", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

// ─── Fertilizer Recommendation ───────────────────────────
export async function recommendFertilizer(payload) {
  // payload: { crop, soil_type, area, growth_stage, prefer_organic, land_type, location?, latitude?, longitude? }
  return request("/recommend-fertilizer", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

// ─── Weather ─────────────────────────────────────────────
export async function getWeather(location) {
  return request(`/weather/${encodeURIComponent(location)}`);
}

// ─── Crop Info ───────────────────────────────────────────
export async function getCropInfo(cropName) {
  return request(`/crops/${encodeURIComponent(cropName)}`);
}

// ─── Spray Timing ────────────────────────────────────────
export async function getSprayTiming(location) {
  return request(`/spray-timing/${encodeURIComponent(location)}`);
}

// ─── Alerts ──────────────────────────────────────────────
export async function getAlerts(crop, location, growthStage = "vegetative") {
  return request(
    `/alerts/${encodeURIComponent(crop)}/${encodeURIComponent(location)}?growth_stage=${encodeURIComponent(growthStage)}`
  );
}

// ─── Health ──────────────────────────────────────────────
export async function healthCheck() {
  return request("/health");
}
