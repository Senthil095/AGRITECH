import { useEffect } from 'react';

export default function DiseaseRisk() {
  useEffect(() => {
    if (window.reInitAnimations) window.reInitAnimations();
  }, []);

  return (
    <div className="space-y-10 pb-12">
      <header className="mb-8 pt-4 relative animate-on-scroll [animation:animationIn_0.8s_ease-out_0.1s_both]">
        <h1 className="text-4xl md:text-5xl font-serif text-slate-800 tracking-tight leading-tight mb-3 flex items-center">
          <span className="mr-4 text-amber-500">⚠️</span> Disease Risk Prediction
        </h1>
        <p className="text-lg text-slate-500 font-sans max-w-2xl leading-relaxed">
          Anticipate outbreaks before they happen. Input current atmospheric conditions and crop metrics to calculate localized disease probability.
        </p>
      </header>
      
      <div className="glass-card rounded-3xl p-8 md:p-12 animate-on-scroll [animation:animationIn_0.8s_ease-out_0.2s_both] relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/5 rounded-full blur-3xl -mt-20 -mr-20 pointer-events-none" />
        
        <h2 className="text-2xl font-serif mb-8 text-slate-800 font-medium">
          Environmental Parameters
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 relative z-10 mb-10">
          <div className="space-y-3">
            <label className="text-sm font-semibold text-slate-600 uppercase tracking-wider">Temperature (°C)</label>
            <input type="number" placeholder="e.g. 24" className="w-full bg-white/50 border border-slate-200/60 focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20 rounded-xl px-5 py-3.5 outline-none transition-all" />
          </div>
          <div className="space-y-3">
            <label className="text-sm font-semibold text-slate-600 uppercase tracking-wider">Humidity (%)</label>
            <input type="number" placeholder="e.g. 75" className="w-full bg-white/50 border border-slate-200/60 focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20 rounded-xl px-5 py-3.5 outline-none transition-all" />
          </div>
          <div className="space-y-3">
            <label className="text-sm font-semibold text-slate-600 uppercase tracking-wider">Crop Age (Days)</label>
            <input type="number" placeholder="e.g. 45" className="w-full bg-white/50 border border-slate-200/60 focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20 rounded-xl px-5 py-3.5 outline-none transition-all" />
          </div>
          <div className="space-y-3">
            <label className="text-sm font-semibold text-slate-600 uppercase tracking-wider">Crop Type</label>
            <select className="w-full bg-white/50 border border-slate-200/60 focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20 rounded-xl px-5 py-3.5 outline-none transition-all appearance-none">
              <option value="">Select crop...</option>
              <option value="tomato">Tomato</option>
              <option value="potato">Potato</option>
              <option value="wheat">Wheat</option>
            </select>
          </div>
        </div>

        <div className="pt-8 border-t border-slate-100/50">
          <button className="w-full bg-amber-500/80 hover:bg-amber-500 text-white px-8 py-4 rounded-xl font-medium transition-colors shadow-lg shadow-amber-500/20 flex items-center justify-center text-lg">
            Calculate Risk probability
          </button>
        </div>
      </div>
    </div>
  );
}
