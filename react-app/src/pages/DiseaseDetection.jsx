import { useState, useRef, useEffect, useCallback } from 'react';
import { detectDisease } from '../api';
import { useLanguage } from '../context/LanguageContext';

export default function DiseaseDetection() {
  const { t } = useLanguage();
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (window.reInitAnimations) window.reInitAnimations();
  }, []);

  // Re-initialize animations when result changes
  useEffect(() => {
    if (result && window.reInitAnimations) {
      window.reInitAnimations();
    }
  }, [result]);

  const handleFileSelect = useCallback((file) => {
    if (!file || !file.type.startsWith('image/')) {
      setError('Please select a valid image file');
      return;
    }
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    setResult(null);
    setError(null);
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    handleFileSelect(file);
  }, [handleFileSelect]);

  const removeImage = () => {
    setSelectedFile(null);
    setPreviewUrl(null);
    setResult(null);
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleDetectDisease = async () => {
    if (!selectedFile) return;
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const data = await detectDisease(selectedFile);
      setResult(data);
    } catch (err) {
      setError(err.message || 'Detection failed. Is the backend running?');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const formatText = (text) => {
    if (!text) return 'Information not available';
    return text.split('\n').map((line, i) => <span key={i}>{line}<br /></span>);
  };

  const getConfidenceColor = (conf) => {
    if (conf >= 0.9) return 'text-green-600';
    if (conf >= 0.7) return 'text-yellow-600';
    return 'text-red-500';
  };

  const isHealthy = result?.prediction?.disease?.toLowerCase().includes('healthy');

  return (
    <div className="space-y-10 pb-12">
      {/* Header */}
      <header className="mb-8 pt-4 relative animate-on-scroll [animation:animationIn_0.8s_ease-out_0.1s_both]">
        <h1 className="text-4xl md:text-5xl font-serif text-slate-800 tracking-tight leading-tight mb-3 flex items-center">
          <span className="mr-4 text-primary">📷</span> {t('disease_detection')}
        </h1>
        <p className="text-lg text-slate-500 font-sans max-w-2xl leading-relaxed">
          {t('upload_desc')}
        </p>
      </header>

      {/* Upload Card */}
      <div className="glass-card rounded-3xl p-8 md:p-12 animate-on-scroll [animation:animationIn_0.8s_ease-out_0.2s_both] relative overflow-hidden group">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />

        <h2 className="text-2xl font-serif mb-8 text-slate-800 font-medium">
          {t('upload_title')}
        </h2>

        {/* Upload area / Preview */}
        {!previewUrl ? (
          <div
            className={`border-2 border-dashed rounded-2xl p-12 text-center transition-colors duration-300 cursor-pointer relative overflow-hidden group/upload ${dragOver ? 'border-primary bg-primary/10' : 'border-primary/20 bg-white/40 hover:bg-white/60'
              }`}
            onClick={() => fileInputRef.current?.click()}
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
          >
            <div className="relative z-10 flex flex-col items-center">
              <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center text-4xl mb-6 text-primary group-hover/upload:-translate-y-2 transition-transform duration-300 shadow-sm">
                <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                </svg>
              </div>
              <p className="text-xl font-medium text-slate-700 mb-2">
                {dragOver ? t('dropzone_drop_text') : t('dropzone_text')}
              </p>
              <p className="text-slate-500 text-sm mb-8">{t('dropzone_sub')}</p>
              <button className="bg-white border border-slate-200 text-slate-700 hover:text-primary hover:border-primary/50 px-6 py-2.5 rounded-xl font-medium transition-all shadow-sm">
                {t('browse_files')}
              </button>
            </div>
          </div>
        ) : (
          <div className="relative rounded-2xl overflow-hidden bg-slate-50 border border-slate-200">
            <button
              onClick={removeImage}
              className="absolute top-3 right-3 z-10 w-8 h-8 bg-red-500 hover:bg-red-600 text-white rounded-full flex items-center justify-center text-lg font-bold shadow-lg transition-colors"
            >
              ×
            </button>
            <img
              src={previewUrl}
              alt="Selected leaf"
              className="w-full max-h-96 object-contain mx-auto p-4"
            />
          </div>
        )}

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => handleFileSelect(e.target.files[0])}
        />

        {/* Analyze Button */}
        <div className="mt-10 pt-8 border-t border-slate-100/50">
          <button
            disabled={!selectedFile || loading}
            onClick={handleDetectDisease}
            className={`w-full px-8 py-4 rounded-xl font-medium transition-all shadow-lg flex items-center justify-center text-lg ${selectedFile && !loading
              ? 'bg-primary text-white hover:bg-primary/90 shadow-primary/20 cursor-pointer'
              : 'bg-primary/40 text-white cursor-not-allowed shadow-primary/10'
              }`}
          >
            {loading ? (
              <>
                <svg className="animate-spin w-6 h-6 mr-3" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                {t('analyzing_btn')}
              </>
            ) : (
              <>
                <svg className="w-6 h-6 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                {t('analyze_btn')}
              </>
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

      {/* ── Results Section ── */}
      {result && (
        <>
          {/* Disease Result Card */}
          <div className={`glass-card rounded-3xl p-8 md:p-10 animate-on-scroll [animation:animationIn_0.5s_ease-out_both] ${isHealthy ? 'ring-2 ring-green-300' : 'ring-2 ring-amber-300'
            }`}>
            <div className="flex items-start gap-6">
              <div className={`w-16 h-16 rounded-2xl flex items-center justify-center text-3xl shrink-0 ${isHealthy ? 'bg-green-100' : 'bg-amber-100'
                }`}>
                {isHealthy ? '✅' : '🦠'}
              </div>
              <div className="flex-1">
                <h3 className="text-2xl font-serif text-slate-800 mb-1">
                  {result.prediction.disease_name || result.prediction.disease.replace(/___/g, ' – ').replace(/_/g, ' ')}
                </h3>
                <p className="text-slate-500 mb-3">
                  {t('Crop')}: <span className="font-semibold text-slate-700">{result.prediction.crop_type || '—'}</span>
                </p>
                <div className="flex items-center gap-3">
                  <div className="flex-1 h-3 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-700 ${result.prediction.confidence >= 0.9 ? 'bg-green-500' :
                        result.prediction.confidence >= 0.7 ? 'bg-yellow-500' : 'bg-red-500'
                        }`}
                      style={{ width: `${(result.prediction.confidence * 100).toFixed(1)}%` }}
                    />
                  </div>
                  <span className={`text-lg font-bold ${getConfidenceColor(result.prediction.confidence)}`}>
                    {(result.prediction.confidence * 100).toFixed(1)}%
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Pesticide Recommendations */}
          {result.pesticides && result.pesticides.length > 0 &&
            !(result.pesticides.length === 1 && result.pesticides[0].name?.includes('No pesticide')) && (
              <div className="glass-card rounded-3xl p-8 md:p-10 animate-on-scroll [animation:animationIn_0.5s_ease-out_0.1s_both]">
                <h3 className="text-xl font-serif text-slate-800 mb-6 flex items-center gap-2">
                  📋 {t('Pesticide Recommendations')}
                </h3>
                <div className="grid gap-4 md:grid-cols-2">
                  {result.pesticides.map((p, i) => (
                    <div key={i} className="bg-white/60 border border-slate-100 rounded-xl p-5 hover:shadow-md transition-shadow">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-semibold text-slate-800">{p.name}</h4>
                        <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${p.type === 'organic' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'
                          }`}>{p.type}</span>
                      </div>
                      <p className="text-sm text-slate-500">💊 {t('Dosage')}: {p.dosage}</p>
                      <p className="text-sm text-slate-500">🔄 {t('Frequency')}: {p.frequency}</p>
                      {p.environmental_impact && (
                        <p className="text-sm text-slate-500">🌍 {t('Impact')}: {p.environmental_impact}</p>
                      )}
                      {/* Shopping links */}
                      <div className="flex gap-2 mt-3">
                        <a
                          href={`https://www.amazon.in/s?k=${encodeURIComponent(p.name)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs bg-amber-50 text-amber-700 border border-amber-200 px-3 py-1.5 rounded-lg hover:bg-amber-100 transition-colors"
                        >
                          🛒 Amazon
                        </a>
                        <a
                          href={`https://www.flipkart.com/search?q=${encodeURIComponent(p.name)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs bg-blue-50 text-blue-700 border border-blue-200 px-3 py-1.5 rounded-lg hover:bg-blue-100 transition-colors"
                        >
                          🛍️ Flipkart
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

          {/* AI Recommendations */}
          {result.ai_recommendations && (
            <div className="glass-card rounded-3xl p-8 md:p-10 animate-on-scroll [animation:animationIn_0.5s_ease-out_0.2s_both]">
              <h3 className="text-xl font-serif text-slate-800 mb-6 flex items-center gap-2">
                🤖 {t('AI Treatment Plan')}
              </h3>
              <div className="space-y-6">
                {[
                  { icon: '📖', title: t('About This Disease'), key: 'disease_overview' },
                  { icon: '🔍', title: t('Symptoms to Watch'), key: 'symptoms' },
                  { icon: '📋', title: t('Step-by-Step Treatment'), key: 'step_by_step_treatment' },
                  { icon: '🌿', title: t('Organic Remedies'), key: 'organic_remedies' },
                  { icon: '💊', title: t('Commercial Medicines'), key: 'commercial_medicines' },
                  { icon: '📊', title: t('Treatment Comparison'), key: 'comparison_table' },
                  { icon: '🛡️', title: t('Prevention Tips'), key: 'prevention_tips' },
                ].map(({ icon, title, key }) => {
                  const content = result.ai_recommendations[key];
                  if (!content) return null;
                  return (
                    <details key={key} className="group bg-white/50 border border-slate-100 rounded-xl overflow-hidden">
                      <summary className="flex items-center gap-3 p-5 cursor-pointer hover:bg-white/80 transition-colors select-none">
                        <span className="text-xl">{icon}</span>
                        <span className="font-semibold text-slate-700 flex-1">{title}</span>
                        <span className="text-slate-400 group-open:rotate-180 transition-transform">▼</span>
                      </summary>
                      <div className="px-5 pb-5 text-sm text-slate-600 leading-relaxed border-t border-slate-50 pt-4">
                        {formatText(content)}
                      </div>
                    </details>
                  );
                })}
              </div>
            </div>
          )}
        </>
      )}

      {/* Supported Crops Info */}
      <div className="glass-card rounded-3xl p-8 animate-on-scroll [animation:animationIn_0.8s_ease-out_0.4s_both]">
        <h3 className="text-lg font-serif text-slate-800 mb-4 flex items-center gap-2">
          🌾 {t('Supported Crops & Diseases')}
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3 text-sm">
          {[
            { emoji: '🍎', name: 'Apple' },
            { emoji: '🫐', name: 'Blueberry' },
            { emoji: '🍒', name: 'Cherry' },
            { emoji: '🌽', name: 'Corn' },
            { emoji: '🍇', name: 'Grape' },
            { emoji: '🍊', name: 'Orange' },
            { emoji: '🍑', name: 'Peach' },
            { emoji: '🫑', name: 'Pepper' },
            { emoji: '🥔', name: 'Potato' },
            { emoji: '🫐', name: 'Raspberry' },
            { emoji: '🫘', name: 'Soybean' },
            { emoji: '🎃', name: 'Squash' },
            { emoji: '🍓', name: 'Strawberry' },
            { emoji: '🍅', name: 'Tomato' },
          ].map(({ emoji, name }) => (
            <div key={name} className="flex items-center gap-2 bg-white/50 border border-slate-100 rounded-xl px-3 py-2.5 hover:shadow-sm transition-shadow">
              <span>{emoji}</span>
              <span className="text-slate-700 font-medium">{name}</span>
            </div>
          ))}
        </div>
        <p className="text-xs text-slate-400 mt-4">
          {t('Powered by EfficientNetB4 · 38 disease classes · 97.66% accuracy · PlantVillage dataset')}
        </p>
      </div>
    </div>
  );
}
