import { useEffect } from 'react';

export default function Fertilizer() {
  useEffect(() => {
    if (window.reInitAnimations) window.reInitAnimations();
  }, []);

  return (
    <div className="space-y-10 pb-12">
      <header className="mb-8 pt-4 relative animate-on-scroll [animation:animationIn_0.8s_ease-out_0.1s_both]">
        <h1 className="text-4xl md:text-5xl font-serif text-slate-800 tracking-tight leading-tight mb-3 flex items-center">
          <span className="mr-4 text-sky-500">🌱</span> Fertilizer Recommendation
        </h1>
        <p className="text-lg text-slate-500 font-sans max-w-2xl leading-relaxed">
          Optimize your nutrient strategy. Input soil profiles and crop variants to receive precise, scientifically-backed fertilizer ratios.
        </p>
      </header>
      
      <div className="glass-card rounded-3xl p-8 md:p-12 animate-on-scroll [animation:animationIn_0.8s_ease-out_0.2s_both] relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-sky-500/5 rounded-full blur-3xl -mt-20 -mr-20 pointer-events-none" />
        
        <h2 className="text-2xl font-serif mb-8 text-slate-800 font-medium">
          Soil Metrics (N-P-K)
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative z-10 mb-10">
          <div className="space-y-3">
            <label className="text-sm font-semibold text-slate-600 uppercase tracking-wider">Nitrogen (N)</label>
            <input type="number" placeholder="Ratio" className="w-full bg-white/50 border border-slate-200/60 focus:border-sky-400 focus:ring-2 focus:ring-sky-400/20 rounded-xl px-5 py-3.5 outline-none transition-all" />
          </div>
          <div className="space-y-3">
            <label className="text-sm font-semibold text-slate-600 uppercase tracking-wider">Phosphorous (P)</label>
            <input type="number" placeholder="Ratio" className="w-full bg-white/50 border border-slate-200/60 focus:border-sky-400 focus:ring-2 focus:ring-sky-400/20 rounded-xl px-5 py-3.5 outline-none transition-all" />
          </div>
          <div className="space-y-3">
            <label className="text-sm font-semibold text-slate-600 uppercase tracking-wider">Potassium (K)</label>
            <input type="number" placeholder="Ratio" className="w-full bg-white/50 border border-slate-200/60 focus:border-sky-400 focus:ring-2 focus:ring-sky-400/20 rounded-xl px-5 py-3.5 outline-none transition-all" />
          </div>
        </div>

        <h2 className="text-2xl font-serif mb-8 text-slate-800 font-medium pt-4">
          Atmospheric Conditions
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 relative z-10 mb-10">
          <div className="space-y-3">
            <label className="text-sm font-semibold text-slate-600 uppercase tracking-wider">Soil Moisture</label>
            <input type="number" placeholder="%" className="w-full bg-white/50 border border-slate-200/60 focus:border-sky-400 focus:ring-2 focus:ring-sky-400/20 rounded-xl px-5 py-3.5 outline-none transition-all" />
          </div>
          <div className="space-y-3">
            <label className="text-sm font-semibold text-slate-600 uppercase tracking-wider">Crop Target</label>
            <select className="w-full bg-white/50 border border-slate-200/60 focus:border-sky-400 focus:ring-2 focus:ring-sky-400/20 rounded-xl px-5 py-3.5 outline-none transition-all appearance-none">
              <option value="">Select crop...</option>
              <option value="wheat">Wheat</option>
              <option value="rice">Rice</option>
              <option value="maize">Maize</option>
            </select>
          </div>
        </div>

        <div className="pt-8 border-t border-slate-100/50">
          <button className="w-full bg-sky-500/80 hover:bg-sky-500 text-white px-8 py-4 rounded-xl font-medium transition-colors shadow-lg shadow-sky-500/20 flex items-center justify-center text-lg">
            Generate Prescription
          </button>
        </div>
      </div>
    </div>
  );
}
