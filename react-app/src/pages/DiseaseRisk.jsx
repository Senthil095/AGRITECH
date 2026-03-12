import { useState, useEffect, useCallback } from 'react';
import LocationPicker from '../components/LocationPicker';
import { predictDiseaseRisk } from '../api';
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

const LAND_TYPES = ['flat', 'sloped', 'terrace'];

export default function DiseaseRisk() {
  const { t } = useLanguage();
  const [crop, setCrop] = useState('');
  const [growthStage, setGrowthStage] = useState('');
  const [landType, setLandType] = useState('flat');
  const [preferOrganic, setPreferOrganic] = useState(true);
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

  // Reset growth stage when crop changes
  useEffect(() => { setGrowthStage(''); }, [crop]);

  const handleLocationChange = useCallback((data) => {
    setLocationData(data);
  }, []);

  const handleSubmit = async () => {
    if (!crop) { setError('Please select a crop'); return; }
    if (!growthStage) { setError('Please select a growth stage'); return; }

    const hasLocation = locationData.method === 'gps'
      ? (locationData.latitude && locationData.longitude)
      : !!locationData.location;

    if (!hasLocation) { setError('Please provide a location'); return; }

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const payload = {
        crop: crop.toLowerCase(),
        growth_stage: growthStage.toLowerCase().replace(/ /g, '_'),
        prefer_organic: preferOrganic,
        land_type: landType,
      };

      if (locationData.method === 'gps') {
        payload.latitude = locationData.latitude;
        payload.longitude = locationData.longitude;
      } else {
        payload.location = locationData.location;
      }

      const data = await predictDiseaseRisk(payload);
      setResult(data);
    } catch (err) {
      setError(err.message || 'Prediction failed. Is the backend running?');
    } finally {
      setLoading(false);
    }
  };

  const getRiskColor = (level) => {
    if (!level) return 'text-slate-500';
    const l = level.toLowerCase();
    if (l === 'high') return 'text-red-600';
    if (l === 'medium') return 'text-amber-600';
    return 'text-green-600';
  };

  const getRiskBg = (level) => {
    if (!level) return 'bg-slate-100';
    const l = level.toLowerCase();
    if (l === 'high') return 'bg-red-50 border-red-200';
    if (l === 'medium') return 'bg-amber-50 border-amber-200';
    return 'bg-green-50 border-green-200';
  };

  return (
    <div className="space-y-10 pb-12">
      <header className="mb-8 pt-4 relative animate-on-scroll [animation:animationIn_0.8s_ease-out_0.1s_both]">
        <h1 className="text-4xl md:text-5xl font-serif text-slate-800 tracking-tight leading-tight mb-3 flex items-center">
          <span className="mr-4 text-amber-500">⚠️</span> {t('Disease Risk Prediction')}
        </h1>
        <p className="text-lg text-slate-500 font-sans max-w-2xl leading-relaxed">
          {t('Anticipate outbreaks before they happen. Input your crop details and location to get real-time weather-based disease risk predictions.')}
        </p>
      </header>

      {/* Form Card */}
      <div className="glass-card rounded-3xl p-8 md:p-12 animate-on-scroll [animation:animationIn_0.8s_ease-out_0.2s_both] relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/5 rounded-full blur-3xl -mt-20 -mr-20 pointer-events-none" />

        <h2 className="text-2xl font-serif mb-8 text-slate-800 font-medium">
          {t('Crop & Environmental Parameters')}
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 relative z-10 mb-10">
          {/* Crop */}
          <div className="space-y-3">
            <label className="text-sm font-semibold text-slate-600 uppercase tracking-wider">{t('Crop')}</label>
            <select
              value={crop}
              onChange={(e) => setCrop(e.target.value)}
              className="w-full bg-white/50 border border-slate-200/60 focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20 rounded-xl px-5 py-3.5 outline-none transition-all appearance-none"
            >
              <option value="">{t('Select crop...')}</option>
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
              className="w-full bg-white/50 border border-slate-200/60 focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20 rounded-xl px-5 py-3.5 outline-none transition-all appearance-none disabled:opacity-50"
            >
              <option value="">{crop ? t('Select stage...') : t('Select a crop first')}</option>
              {stages.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>

          {/* Land Type */}
          <div className="space-y-3">
            <label className="text-sm font-semibold text-slate-600 uppercase tracking-wider">{t('Land Type')}</label>
            <select
              value={landType}
              onChange={(e) => setLandType(e.target.value)}
              className="w-full bg-white/50 border border-slate-200/60 focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20 rounded-xl px-5 py-3.5 outline-none transition-all appearance-none"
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
                className="w-5 h-5 rounded border-slate-300 text-amber-500 focus:ring-amber-400/20"
              />
              <span className="text-sm font-semibold text-slate-600 uppercase tracking-wider">
                {t('Prefer Organic Solutions')}
              </span>
            </label>
          </div>
        </div>

        {/* Location Picker */}
        <div className="mb-10">
          <LocationPicker onChange={handleLocationChange} accentColor="amber" />
        </div>

        {/* Submit */}
        <div className="pt-8 border-t border-slate-100/50">
          <button
            onClick={handleSubmit}
            disabled={loading}
            className={`w-full px-8 py-4 rounded-xl font-medium transition-all shadow-lg flex items-center justify-center text-lg ${loading
                ? 'bg-amber-500/40 text-white cursor-not-allowed shadow-amber-500/10'
                : 'bg-amber-500/80 hover:bg-amber-500 text-white shadow-amber-500/20 cursor-pointer'
              }`}
          >
            {loading ? (
              <>
                <svg className="animate-spin w-6 h-6 mr-3" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                {t('Analyzing Risk...')}
              </>
            ) : (
              t('Calculate Risk Probability')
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
      {result && result.success !== false && (
        <>
          {/* Overall Risk */}
          <div className={`glass-card rounded-3xl p-8 md:p-10 animate-on-scroll [animation:animationIn_0.5s_ease-out_both] border ${getRiskBg(result.overall_risk_level)}`}>
            <div className="flex items-start gap-6">
              <div className={`w-16 h-16 rounded-2xl flex items-center justify-center text-3xl shrink-0 ${result.overall_risk_level?.toLowerCase() === 'high' ? 'bg-red-100' :
                  result.overall_risk_level?.toLowerCase() === 'medium' ? 'bg-amber-100' : 'bg-green-100'
                }`}>
                {result.overall_risk_level?.toLowerCase() === 'high' ? '🔴' :
                  result.overall_risk_level?.toLowerCase() === 'medium' ? '🟡' : '🟢'}
              </div>
              <div className="flex-1">
                <h3 className="text-2xl font-serif text-slate-800 mb-1">
                  {t('Overall Risk')}: <span className={`font-bold ${getRiskColor(result.overall_risk_level)}`}>
                    {t(result.overall_risk_level?.toUpperCase())}
                  </span>
                </h3>
                <p className="text-slate-500">
                  {t('Location')}: {result.location} · {t('Precision')}: {result.precision}
                </p>
                {result.overall_risk_score != null && (
                  <div className="mt-3 flex items-center gap-3">
                    <div className="flex-1 h-3 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-700 ${result.overall_risk_score >= 70 ? 'bg-red-500' :
                            result.overall_risk_score >= 40 ? 'bg-amber-500' : 'bg-green-500'
                          }`}
                        style={{ width: `${result.overall_risk_score}%` }}
                      />
                    </div>
                    <span className={`text-lg font-bold ${getRiskColor(result.overall_risk_level)}`}>
                      {result.overall_risk_score}%
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Weather Conditions */}
          {result.weather_data?.current_weather && (
            <div className="glass-card rounded-3xl p-8 md:p-10 animate-on-scroll [animation:animationIn_0.5s_ease-out_0.1s_both]">
              <h3 className="text-xl font-serif text-slate-800 mb-6 flex items-center gap-2">
                🌤️ {t('Current Weather Conditions')}
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { label: t('Temperature'), value: `${result.weather_data.current_weather.temperature}°C`, icon: '🌡️' },
                  { label: t('Humidity'), value: `${result.weather_data.current_weather.humidity}%`, icon: '💧' },
                  { label: t('Wind Speed'), value: `${result.weather_data.current_weather.wind_speed} m/s`, icon: '💨' },
                  { label: t('Conditions'), value: result.weather_data.current_weather.conditions, icon: '☁️' },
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

          {/* Disease Predictions */}
          {result.disease_predictions?.length > 0 && (
            <div className="glass-card rounded-3xl p-8 md:p-10 animate-on-scroll [animation:animationIn_0.5s_ease-out_0.15s_both]">
              <h3 className="text-xl font-serif text-slate-800 mb-6 flex items-center gap-2">
                🦠 {t('Probable Diseases')}
              </h3>
              <div className="space-y-4">
                {result.disease_predictions.map((d, i) => (
                  <div key={i} className={`bg-white/60 border rounded-xl p-5 ${getRiskBg(d.risk_level)}`}>
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-semibold text-slate-800 text-lg">{d.disease_name || d.disease}</h4>
                      <span className={`text-sm font-bold px-3 py-1 rounded-full ${d.risk_level === 'high' ? 'bg-red-100 text-red-700' :
                          d.risk_level === 'medium' ? 'bg-amber-100 text-amber-700' : 'bg-green-100 text-green-700'
                        }`}>
                        {d.risk_level?.toUpperCase()} – {d.risk_score}%
                      </span>
                    </div>
                    {d.triggers && d.triggers.length > 0 && (
                      <p className="text-sm text-slate-500">
                        <span className="font-medium">{t('Triggers')}:</span> {d.triggers.join(', ')}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Alerts */}
          {result.alerts?.length > 0 && (
            <div className="glass-card rounded-3xl p-8 md:p-10 animate-on-scroll [animation:animationIn_0.5s_ease-out_0.2s_both]">
              <h3 className="text-xl font-serif text-slate-800 mb-6 flex items-center gap-2">
                🚨 {t('Alerts & Warnings')}
              </h3>
              <div className="space-y-3">
                {result.alerts.map((alert, i) => (
                  <div key={i} className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-sm text-amber-800">
                    ⚠️ {typeof alert === 'string' ? alert : alert.message || JSON.stringify(alert)}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Preventive Measures */}
          {result.preventive_measures && (
            <div className="glass-card rounded-3xl p-8 md:p-10 animate-on-scroll [animation:animationIn_0.5s_ease-out_0.25s_both]">
              <h3 className="text-xl font-serif text-slate-800 mb-6 flex items-center gap-2">
                🛡️ {t('Preventive Measures')}
              </h3>
              <div className="prose prose-slate max-w-none text-sm leading-relaxed">
                {typeof result.preventive_measures === 'string' ? (
                  <ReactMarkdown>{result.preventive_measures}</ReactMarkdown>
                ) : (
                  <ul className="space-y-2">
                    {(Array.isArray(result.preventive_measures) ? result.preventive_measures : Object.values(result.preventive_measures)).map((m, i) => (
                      <li key={i} className="bg-white/50 border border-slate-100 rounded-xl p-4">
                        {typeof m === 'string' ? m : m.measure || JSON.stringify(m)}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          )}
        </>
      )}

      {/* API error from backend */}
      {result && result.success === false && (
        <div className="glass-card rounded-3xl p-8 animate-on-scroll [animation:animationIn_0.5s_ease-out_both] border border-red-200 bg-red-50">
          <p className="text-red-700">❌ {result.error || t('Prediction failed')}</p>
        </div>
      )}
    </div>
  );
}
