import { useState, useEffect, useCallback } from 'react';
import LocationPicker from '../components/LocationPicker';
import { predictPestRisk } from '../api';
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

export default function PestRisk() {
  const { t } = useLanguage();
  const [crop, setCrop] = useState('');
  const [growthStage, setGrowthStage] = useState('');
  const [soilType, setSoilType] = useState('');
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

  useEffect(() => { setGrowthStage(''); }, [crop]);

  const handleLocationChange = useCallback((data) => {
    setLocationData(data);
  }, []);

  const handleSubmit = async () => {
    if (!crop) { setError('Please select a crop'); return; }
    if (!growthStage) { setError('Please select a growth stage'); return; }
    if (!soilType) { setError('Please select a soil type'); return; }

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
        soil_type: soilType,
        prefer_organic: preferOrganic,
      };

      if (locationData.method === 'gps') {
        payload.latitude = locationData.latitude;
        payload.longitude = locationData.longitude;
      } else {
        payload.location = locationData.location;
      }

      const data = await predictPestRisk(payload);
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
          <span className="mr-4 text-rose-500">🐛</span> {t('Pest Risk Prediction')}
        </h1>
        <p className="text-lg text-slate-500 font-sans max-w-2xl leading-relaxed">
          {t('Stay ahead of infestations. Our predictive models analyze local weather patterns and soil metrics to estimate pest pressure profiles.')}
        </p>
      </header>

      {/* Form Card */}
      <div className="glass-card rounded-3xl p-8 md:p-12 animate-on-scroll [animation:animationIn_0.8s_ease-out_0.2s_both] relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-rose-500/5 rounded-full blur-3xl -mt-20 -mr-20 pointer-events-none" />

        <h2 className="text-2xl font-serif mb-8 text-slate-800 font-medium">
          {t('Crop & Location Parameters')}
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 relative z-10 mb-10">
          {/* Crop */}
          <div className="space-y-3">
            <label className="text-sm font-semibold text-slate-600 uppercase tracking-wider">{t('Crop')}</label>
            <select
              value={crop}
              onChange={(e) => setCrop(e.target.value)}
              className="w-full bg-white/50 border border-slate-200/60 focus:border-rose-400 focus:ring-2 focus:ring-rose-400/20 rounded-xl px-5 py-3.5 outline-none transition-all appearance-none"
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
              className="w-full bg-white/50 border border-slate-200/60 focus:border-rose-400 focus:ring-2 focus:ring-rose-400/20 rounded-xl px-5 py-3.5 outline-none transition-all appearance-none disabled:opacity-50"
            >
              <option value="">{crop ? t('Select stage...') : t('Select a crop first')}</option>
              {stages.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>

          {/* Soil Type */}
          <div className="space-y-3">
            <label className="text-sm font-semibold text-slate-600 uppercase tracking-wider">{t('Soil Type')}</label>
            <select
              value={soilType}
              onChange={(e) => setSoilType(e.target.value)}
              className="w-full bg-white/50 border border-slate-200/60 focus:border-rose-400 focus:ring-2 focus:ring-rose-400/20 rounded-xl px-5 py-3.5 outline-none transition-all appearance-none"
            >
              <option value="">{t('Select soil type...')}</option>
              {SOIL_TYPES.map((s) => (
                <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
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
                className="w-5 h-5 rounded border-slate-300 text-rose-500 focus:ring-rose-400/20"
              />
              <span className="text-sm font-semibold text-slate-600 uppercase tracking-wider">
                {t('Prefer Organic Solutions')}
              </span>
            </label>
          </div>
        </div>

        {/* Location Picker */}
        <div className="mb-10">
          <LocationPicker onChange={handleLocationChange} accentColor="rose" />
        </div>

        {/* Submit */}
        <div className="pt-8 border-t border-slate-100/50">
          <button
            onClick={handleSubmit}
            disabled={loading}
            className={`w-full px-8 py-4 rounded-xl font-medium transition-all shadow-lg flex items-center justify-center text-lg ${loading
                ? 'bg-rose-500/40 text-white cursor-not-allowed shadow-rose-500/10'
                : 'bg-rose-500/80 hover:bg-rose-500 text-white shadow-rose-500/20 cursor-pointer'
              }`}
          >
            {loading ? (
              <>
                <svg className="animate-spin w-6 h-6 mr-3" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                {t('Analyzing Pest Risk...')}
              </>
            ) : (
              t('Estimate Pest Pressure')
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
                  {t('Overall Pest Risk')}: <span className={`font-bold ${getRiskColor(result.overall_risk_level)}`}>
                    {t(result.overall_risk_level?.toUpperCase())}
                  </span>
                </h3>
                <p className="text-slate-500">
                  {t('Location')}: {result.location}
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

          {/* Pest Predictions */}
          {result.pest_predictions?.length > 0 && (
            <div className="glass-card rounded-3xl p-8 md:p-10 animate-on-scroll [animation:animationIn_0.5s_ease-out_0.15s_both]">
              <h3 className="text-xl font-serif text-slate-800 mb-6 flex items-center gap-2">
                🐛 {t('Probable Pests')}
              </h3>
              <div className="space-y-4">
                {result.pest_predictions.map((p, i) => (
                  <div key={i} className={`bg-white/60 border rounded-xl p-5 ${getRiskBg(p.risk_level)}`}>
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-semibold text-slate-800 text-lg">{p.pest_name}</h4>
                      <span className={`text-sm font-bold px-3 py-1 rounded-full ${p.risk_level === 'high' ? 'bg-red-100 text-red-700' :
                          p.risk_level === 'medium' ? 'bg-amber-100 text-amber-700' : 'bg-green-100 text-green-700'
                        }`}>
                        {p.risk_level?.toUpperCase()} – {p.risk_score}%
                      </span>
                    </div>
                    {p.triggers?.length > 0 && (
                      <p className="text-sm text-slate-500">
                        <span className="font-medium">{t('Triggers')}:</span> {p.triggers.join(', ')}
                      </p>
                    )}
                    {p.preventive_measures?.length > 0 && (
                      <div className="mt-3">
                        <p className="text-sm font-medium text-slate-600 mb-1">{t('Preventive Measures')}:</p>
                        <ul className="text-sm text-slate-500 space-y-1">
                          {p.preventive_measures.map((m, j) => (
                            <li key={j} className="flex items-start gap-2">
                              <span className="text-green-500 mt-0.5">✓</span> {m}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Yield Impact */}
          {result.yield_impact && result.yield_impact.success && (
            <div className="glass-card rounded-3xl p-8 md:p-10 animate-on-scroll [animation:animationIn_0.5s_ease-out_0.2s_both]">
              <h3 className="text-xl font-serif text-slate-800 mb-6 flex items-center gap-2">
                📉 {t('Estimated Yield Impact')}
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-center">
                  <p className="text-xs font-semibold text-red-500 uppercase tracking-wider">{t('Yield Loss Range')}</p>
                  <p className="text-xl font-bold text-red-700 mt-1">
                    {result.yield_impact.yield_loss_percent_min}% – {result.yield_impact.yield_loss_percent_max}%
                  </p>
                </div>
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-center">
                  <p className="text-xs font-semibold text-amber-500 uppercase tracking-wider">{t('Severity')}</p>
                  <p className="text-xl font-bold text-amber-700 mt-1">
                    {result.yield_impact.severity || '—'}
                  </p>
                </div>
                <div className="bg-green-50 border border-green-200 rounded-xl p-4 text-center">
                  <p className="text-xs font-semibold text-green-500 uppercase tracking-wider">{t('Recoverable')}</p>
                  <p className="text-xl font-bold text-green-700 mt-1">
                    {result.yield_impact.recoverable ? t('Yes') : t('No')}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Alerts */}
          {result.alerts?.length > 0 && (
            <div className="glass-card rounded-3xl p-8 md:p-10 animate-on-scroll [animation:animationIn_0.5s_ease-out_0.25s_both]">
              <h3 className="text-xl font-serif text-slate-800 mb-6 flex items-center gap-2">
                🚨 {t('Alerts')}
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
        </>
      )}

      {/* API error */}
      {result && result.success === false && (
        <div className="glass-card rounded-3xl p-8 animate-on-scroll [animation:animationIn_0.5s_ease-out_both] border border-red-200 bg-red-50">
          <p className="text-red-700">❌ {result.error || t('Prediction failed')}</p>
        </div>
      )}
    </div>
  );
}
