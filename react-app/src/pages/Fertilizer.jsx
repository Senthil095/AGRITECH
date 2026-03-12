import { useState, useEffect, useCallback } from 'react';
import LocationPicker from '../components/LocationPicker';
import { recommendFertilizer } from '../api';
import ReactMarkdown from 'react-markdown';
import { useLanguage } from '../context/LanguageContext';

const CROPS = ['Rice', 'Tomato', 'Potato', 'Maize', 'Cotton', 'Wheat', 'Pepper', 'Onion', 'Sugarcane', 'Chilli'];

const GROWTH_STAGES = {
  Rice: ['Seedling', 'Tillering', 'Panicle Initiation', 'Flowering', 'Milking', 'Ripening'],
  Tomato: ['Seedling', 'Vegetative', 'Flowering', 'Fruiting', 'Ripening'],
  Potato: ['Sprouting', 'Vegetative', 'Tuber Initiation', 'Tuber Bulking', 'Maturation'],
  Maize: ['Emergence', 'Vegetative', 'Tasseling', 'Silking', 'Dough', 'Maturity'],
  Cotton: ['Seedling', 'Square Formation', 'Flowering', 'Boll Development', 'Maturation'],
  Wheat: ['Germination', 'Tillering', 'Stem Elongation', 'Heading', 'Flowering', 'Grain Filling', 'Ripening'],
  Pepper: ['Seedling', 'Vegetative', 'Flowering', 'Fruiting', 'Ripening'],
  Onion: ['Seedling', 'Vegetative', 'Bulb Initiation', 'Bulb Development', 'Maturity'],
  Sugarcane: ['Germination', 'Tillering', 'Grand Growth', 'Maturation'],
  Chilli: ['Seedling', 'Vegetative', 'Flowering', 'Fruiting', 'Ripening'],
};

const SOIL_TYPES = ['clay', 'sandy', 'loamy', 'black', 'red', 'alluvial'];
const LAND_TYPES = ['flat', 'sloped', 'terrace'];

export default function Fertilizer() {
  const { t } = useLanguage();
  const [crop, setCrop] = useState('');
  const [growthStage, setGrowthStage] = useState('');
  const [soilType, setSoilType] = useState('');
  const [area, setArea] = useState('1');
  const [landType, setLandType] = useState('flat');
  const [preferOrganic, setPreferOrganic] = useState(false);
  const [locationData, setLocationData] = useState({});
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (window.reInitAnimations) window.reInitAnimations();
  }, []);

  // Re-initialize animations when result changes
  useEffect(() => {
    if (result && window.reInitAnimations) {
      window.reInitAnimations();
    }
  }, [result]);

  const stages = crop ? (GROWTH_STAGES[crop] || []) : [];
  useEffect(() => { setGrowthStage(''); }, [crop]);

  const handleLocationChange = useCallback((data) => {
    setLocationData(data);
  }, []);

  const handleSubmit = async () => {
    if (!crop) { setError('Please select a crop'); return; }
    if (!growthStage) { setError('Please select a growth stage'); return; }
    if (!soilType) { setError('Please select a soil type'); return; }

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const payload = {
        crop: crop,
        soil_type: soilType,
        area: parseFloat(area) || 1,
        growth_stage: growthStage,
        prefer_organic: preferOrganic,
        land_type: landType,
      };

      // Add location if provided
      if (locationData.method === 'gps' && locationData.latitude && locationData.longitude) {
        payload.latitude = locationData.latitude;
        payload.longitude = locationData.longitude;
      } else if (locationData.location) {
        payload.location = locationData.location;
      }

      const data = await recommendFertilizer(payload);
      setResult(data);
    } catch (err) {
      setError(err.message || 'Recommendation failed. Is the backend running?');
    } finally {
      setLoading(false);
    }
  };

  const renderMarkdown = (text) => {
    if (!text) return <p className="text-slate-400 italic">Not available</p>;
    return (
      <div className="prose prose-slate prose-sm max-w-none">
        <ReactMarkdown>{text}</ReactMarkdown>
      </div>
    );
  };

  return (
    <div className="space-y-10 pb-12">
      <header className="mb-8 pt-4 relative animate-on-scroll [animation:animationIn_0.8s_ease-out_0.1s_both]">
        <h1 className="text-4xl md:text-5xl font-serif text-slate-800 tracking-tight leading-tight mb-3 flex items-center">
          <span className="mr-4 text-sky-500">🌱</span> {t('Fertilizer Recommendation')}
        </h1>
        <p className="text-lg text-slate-500 font-sans max-w-2xl leading-relaxed">
          {t('Get AI-powered, weather-aware fertilizer prescriptions tailored to your crop, soil, and growth stage.')}
        </p>
      </header>

      {/* Form Card */}
      <div className="glass-card rounded-3xl p-8 md:p-12 animate-on-scroll [animation:animationIn_0.8s_ease-out_0.2s_both] relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-sky-500/5 rounded-full blur-3xl -mt-20 -mr-20 pointer-events-none" />

        <h2 className="text-2xl font-serif mb-8 text-slate-800 font-medium">
          {t('Farm Information')}
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 relative z-10 mb-10">
          {/* Crop */}
          <div className="space-y-3">
            <label className="text-sm font-semibold text-slate-600 uppercase tracking-wider">{t('Crop')}</label>
            <select
              value={crop}
              onChange={(e) => setCrop(e.target.value)}
              className="w-full bg-white/50 border border-slate-200/60 focus:border-sky-400 focus:ring-2 focus:ring-sky-400/20 rounded-xl px-5 py-3.5 outline-none transition-all appearance-none"
            >
              <option value="">Select crop...</option>
              {CROPS.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          {/* Growth Stage */}
          <div className="space-y-3">
            <label className="text-sm font-semibold text-slate-600 uppercase tracking-wider">{t('Growth Stage')}</label>
            <select
              value={growthStage}
              onChange={(e) => setGrowthStage(e.target.value)}
              disabled={!crop}
              className="w-full bg-white/50 border border-slate-200/60 focus:border-sky-400 focus:ring-2 focus:ring-sky-400/20 rounded-xl px-5 py-3.5 outline-none transition-all appearance-none disabled:opacity-50"
            >
              <option value="">{crop ? 'Select stage...' : 'Select a crop first'}</option>
              {stages.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>

          {/* Soil Type */}
          <div className="space-y-3">
            <label className="text-sm font-semibold text-slate-600 uppercase tracking-wider">{t('Soil Type')}</label>
            <select
              value={soilType}
              onChange={(e) => setSoilType(e.target.value)}
              className="w-full bg-white/50 border border-slate-200/60 focus:border-sky-400 focus:ring-2 focus:ring-sky-400/20 rounded-xl px-5 py-3.5 outline-none transition-all appearance-none"
            >
              <option value="">Select soil type...</option>
              {SOIL_TYPES.map((s) => (
                <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
              ))}
            </select>
          </div>

          {/* Area */}
          <div className="space-y-3">
            <label className="text-sm font-semibold text-slate-600 uppercase tracking-wider">{t('Area (acres)')}</label>
            <input
              type="number"
              min="0.1"
              step="0.1"
              value={area}
              onChange={(e) => setArea(e.target.value)}
              placeholder="e.g. 1"
              className="w-full bg-white/50 border border-slate-200/60 focus:border-sky-400 focus:ring-2 focus:ring-sky-400/20 rounded-xl px-5 py-3.5 outline-none transition-all"
            />
          </div>

          {/* Land Type */}
          <div className="space-y-3">
            <label className="text-sm font-semibold text-slate-600 uppercase tracking-wider">{t('Land Type')}</label>
            <select
              value={landType}
              onChange={(e) => setLandType(e.target.value)}
              className="w-full bg-white/50 border border-slate-200/60 focus:border-sky-400 focus:ring-2 focus:ring-sky-400/20 rounded-xl px-5 py-3.5 outline-none transition-all appearance-none"
            >
              {LAND_TYPES.map((lt) => (
                <option key={lt} value={lt}>{lt.charAt(0).toUpperCase() + lt.slice(1)}</option>
              ))}
            </select>
          </div>

          {/* Prefer Organic */}
          <div className="space-y-3 flex items-end">
            <label className="flex items-center gap-3 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={preferOrganic}
                onChange={(e) => setPreferOrganic(e.target.checked)}
                className="w-5 h-5 rounded border-slate-300 text-sky-500 focus:ring-sky-400/20"
              />
              <span className="text-sm font-semibold text-slate-600 uppercase tracking-wider">
                {t('Prefer Organic Fertilizers')}
              </span>
            </label>
          </div>
        </div>

        {/* Location Picker (optional) */}
        <div className="mb-10">
          <p className="text-xs text-slate-400 mb-3">📍 Optional — provide location for weather-aware timing recommendations</p>
          <LocationPicker onChange={handleLocationChange} accentColor="sky" />
        </div>

        {/* Submit */}
        <div className="pt-8 border-t border-slate-100/50">
          <button
            onClick={handleSubmit}
            disabled={loading}
            className={`w-full px-8 py-4 rounded-xl font-medium transition-all shadow-lg flex items-center justify-center text-lg ${loading
                ? 'bg-sky-500/40 text-white cursor-not-allowed shadow-sky-500/10'
                : 'bg-sky-500/80 hover:bg-sky-500 text-white shadow-sky-500/20 cursor-pointer'
              }`}
          >
            {loading ? (
              <>
                <svg className="animate-spin w-6 h-6 mr-3" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                {t('Generating Prescription...')}
              </>
            ) : (
              t('Generate Fertilizer Prescription')
            )}
          </button>
        </div>

        {/* Error */}
        {error && (
          <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm">
            ⚠️ {error}
          </div>
        )}
      </div>

      {/* ── Results ── */}
      {result && result.recommendations && (
        <>
          {/* Farm Info Summary */}
          {result.farm_info && (
            <div className="glass-card rounded-3xl p-8 md:p-10 animate-on-scroll [animation:animationIn_0.5s_ease-out_both]">
              <h3 className="text-xl font-serif text-slate-800 mb-6 flex items-center gap-2">
                📋 {t('Farm Profile Summary')}
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { label: t('Crop'), value: result.farm_info.crop, icon: '🌾' },
                  { label: t('Soil'), value: result.farm_info.soil_type, icon: '🪨' },
                  { label: t('Area'), value: `${result.farm_info.area} ${t('acres')}`, icon: '📐' },
                  { label: t('Stage'), value: result.farm_info.growth_stage, icon: '🌿' },
                ].map((item) => (
                  <div key={item.label} className="bg-white/50 border border-slate-100 rounded-xl p-4 text-center">
                    <span className="text-2xl">{item.icon}</span>
                    <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mt-2">{item.label}</p>
                    <p className="text-base font-bold text-slate-800 mt-1 capitalize">{item.value}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Weather Context */}
          {result.weather_context?.success && result.weather_context?.current_conditions && (
            <div className="glass-card rounded-3xl p-8 md:p-10 animate-on-scroll [animation:animationIn_0.5s_ease-out_0.1s_both]">
              <h3 className="text-xl font-serif text-slate-800 mb-6 flex items-center gap-2">
                🌤️ {t('Weather Context')}
              </h3>
              <p className="text-sm text-slate-500 mb-4">{t('Location')}: {result.weather_context.location}</p>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { label: t('Temperature'), value: `${result.weather_context.current_conditions.temperature}°C`, icon: '🌡️' },
                  { label: t('Humidity'), value: `${result.weather_context.current_conditions.humidity}%`, icon: '💧' },
                  { label: t('Wind'), value: `${result.weather_context.current_conditions.wind_speed} m/s`, icon: '💨' },
                  { label: t('Conditions'), value: result.weather_context.current_conditions.conditions, icon: '☁️' },
                ].map((item) => (
                  <div key={item.label} className="bg-white/50 border border-slate-100 rounded-xl p-4 text-center">
                    <span className="text-2xl">{item.icon}</span>
                    <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mt-2">{item.label}</p>
                    <p className="text-lg font-bold text-slate-800 mt-1">{item.value}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Recommendation Sections */}
          <div className="glass-card rounded-3xl p-8 md:p-10 animate-on-scroll [animation:animationIn_0.5s_ease-out_0.15s_both]">
            <h3 className="text-xl font-serif text-slate-800 mb-6 flex items-center gap-2">
              🧪 {t('AI Fertilizer Prescription')}
            </h3>
            <div className="space-y-4">
              {[
                { icon: '🔬', title: t('Soil Analysis'), key: 'soil_analysis' },
                { icon: '📊', title: t('Recommended N-P-K Ratio'), key: 'recommended_npk' },
                { icon: '🌿', title: t('Organic Fertilizers'), key: 'organic_fertilizers' },
                { icon: '💊', title: t('Commercial Fertilizers'), key: 'commercial_fertilizers' },
                { icon: '⚖️', title: t('Comparison Table'), key: 'comparison_table' },
                { icon: '📅', title: t('Application Schedule'), key: 'application_schedule' },
                { icon: '💡', title: t('Important Tips'), key: 'important_tips' },
              ].map(({ icon, title, key }) => {
                const content = result.recommendations[key];
                if (!content) return null;
                return (
                  <details key={key} className="group bg-white/50 border border-slate-100 rounded-xl overflow-hidden" open={key === 'recommended_npk'}>
                    <summary className="flex items-center gap-3 p-5 cursor-pointer hover:bg-white/80 transition-colors select-none">
                      <span className="text-xl">{icon}</span>
                      <span className="font-semibold text-slate-700 flex-1">{title}</span>
                      <span className="text-slate-400 group-open:rotate-180 transition-transform">▼</span>
                    </summary>
                    <div className="px-5 pb-5 border-t border-slate-50 pt-4 text-sm text-slate-600 leading-relaxed">
                      {renderMarkdown(content)}
                    </div>
                  </details>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
