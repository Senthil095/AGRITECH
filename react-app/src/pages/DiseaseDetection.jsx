import { useEffect } from 'react';

export default function DiseaseDetection() {
  useEffect(() => {
    if (window.reInitAnimations) window.reInitAnimations();
  }, []);

  return (
    <div className="space-y-10 pb-12">
      <header className="mb-8 pt-4 relative animate-on-scroll [animation:animationIn_0.8s_ease-out_0.1s_both]">
        <h1 className="text-4xl md:text-5xl font-serif text-slate-800 tracking-tight leading-tight mb-3 flex items-center">
          <span className="mr-4 text-primary">📷</span> Disease Detection
        </h1>
        <p className="text-lg text-slate-500 font-sans max-w-2xl leading-relaxed">
          Upload a high-resolution image of a symptomatic leaf. Our AI models will analyze it to detect diseases and suggest treatments.
        </p>
      </header>
      
      <div className="glass-card rounded-3xl p-8 md:p-12 animate-on-scroll [animation:animationIn_0.8s_ease-out_0.2s_both] relative overflow-hidden group">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />
        
        <h2 className="text-2xl font-serif mb-8 text-slate-800 font-medium">
          Leaf Specimen Upload
        </h2>
        
        <div className="border-2 border-dashed border-primary/20 rounded-2xl p-12 text-center bg-white/40 hover:bg-white/60 transition-colors duration-300 cursor-pointer relative overflow-hidden group/upload">
          <div className="absolute inset-0 bg-primary/5 scale-0 group-hover/upload:scale-100 transition-transform duration-500 rounded-2xl origin-center" />
          <div className="relative z-10 flex flex-col items-center">
            <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center text-4xl mb-6 text-primary group-hover/upload:-translate-y-2 transition-transform duration-300 shadow-sm">
              <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
              </svg>
            </div>
            <p className="text-xl font-medium text-slate-700 mb-2">Drag and drop your image here</p>
            <p className="text-slate-500 text-sm mb-8">Supports JPG, PNG and HEIC up to 10MB.</p>
            
            <button className="bg-white border border-slate-200 text-slate-700 hover:text-primary hover:border-primary/50 px-6 py-2.5 rounded-xl font-medium transition-all shadow-sm">
              Browse Files
            </button>
          </div>
        </div>

        <div className="mt-10 pt-8 border-t border-slate-100/50">
          <button disabled className="w-full bg-primary/40 text-white px-8 py-4 rounded-xl font-medium transition-colors shadow-lg shadow-primary/10 cursor-not-allowed flex items-center justify-center text-lg">
            <svg className="w-6 h-6 mr-3 opacity-50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            Analyze Image
          </button>
          <p className="text-center text-xs text-slate-400 mt-4 uppercase tracking-wider font-semibold">Backend integration pending</p>
        </div>
      </div>
    </div>
  );
}
