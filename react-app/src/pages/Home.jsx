import { useEffect } from 'react';
import { Link } from 'react-router-dom';

export default function Home() {
  // Re-trigger the global intersection observer when this route loads
  useEffect(() => {
    if (window.reInitAnimations) {
      window.reInitAnimations();
    }
  }, []);

  const features = [
    {
      title: 'Disease Detection',
      icon: '📷',
      description: 'Upload plant leaf images to detect diseases and get treatment recommendations using AI-powered analysis.',
      linkText: 'Get Started',
      path: '/disease-detection',
      color: 'bg-emerald-50 text-emerald-700',
    },
    {
      title: 'Disease Risk Prediction',
      icon: '⚠️',
      description: 'Predict disease risk BEFORE symptoms appear using real-time weather data and crop analysis.',
      linkText: 'Predict Risk',
      path: '/disease-risk',
      color: 'bg-amber-50 text-amber-600',
    },
    {
      title: 'Pest Risk Prediction',
      icon: '🐛',
      description: 'Predict pest pressure BEFORE infestation using weather patterns and soil analysis. Get preventive control measures.',
      linkText: 'Predict Risk',
      path: '/pest-risk',
      color: 'bg-rose-50 text-rose-600',
    },
    {
      title: 'Fertilizer Recommendation',
      icon: '🌱',
      description: 'Get personalized fertilizer advice based on your crop type, soil conditions, and growth stage.',
      linkText: 'Get Started',
      path: '/fertilizer',
      color: 'bg-sky-50 text-sky-600',
    },
  ];

  return (
    <div className="space-y-12 pb-12">
      {/* Header element */}
      <header className="mb-2 pt-4 relative animate-on-scroll [animation:animationIn_0.8s_ease-out_0.1s_both]">
        <h1 className="text-5xl md:text-6xl font-serif text-slate-800 tracking-tight leading-tight mb-4">
          Nurture the future <br /> of <span className="text-primary italic">farming.</span>
        </h1>
        <p className="text-lg text-slate-500 font-sans max-w-xl leading-relaxed">
          AgriTech AI bridges the gap between traditional agriculture and modern machine learning, delivering predictive insights right to your fields.
        </p>
      </header>

      {/* Hero Welcome Card */}
      <div className="animate-on-scroll [animation:animationIn_0.8s_ease-out_0.2s_both] relative rounded-3xl overflow-hidden min-h-[400px] flex items-end p-8 md:p-12 shadow-2xl shadow-primary/10">
        <div className="absolute inset-0 bg-gradient-to-tr from-primary/90 to-primary/40 mix-blend-multiply z-10" />
        <img
          src="https://images.unsplash.com/photo-1596195641747-38435d0034a7?q=80&w=2670&auto=format&fit=crop"
          alt="Lush green farm field"
          className="absolute inset-0 w-full h-full object-cover scale-105"
        />

        <div className="relative z-20 glass-card p-8 rounded-2xl max-w-2xl border border-white/20">
          <h2 className="text-3xl font-serif text-slate-800 font-medium mb-3">Intelligent precision.</h2>
          <p className="text-slate-600 text-lg leading-relaxed mb-6">
            Upload images of symptomatic leaves, predict atmospheric risks, and optimize your soil nutrient balance in one unified platform.
          </p>
          <button className="bg-primary hover:bg-primary-hover text-white px-6 py-3 rounded-xl font-medium transition-colors shadow-lg shadow-primary/20">
            Explore Capabilities
          </button>
        </div>
      </div>

      {/* Feature Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 relative">
        {features.map((feature, idx) => (
          <Link
            key={idx}
            to={feature.path}
            className={`group animate-on-scroll glass-card rounded-3xl p-8 hover:-translate-y-1 transition-all duration-400 flex flex-col h-full cursor-pointer relative overflow-hidden`}
            style={{ animation: `animationIn 0.8s ease-out ${0.2 + idx * 0.15}s both` }}
          >
            <div className={`w-16 h-16 rounded-2xl flex items-center justify-center text-3xl mb-6 shadow-sm border border-white/50 backdrop-blur-sm ${feature.color}`}>
              {feature.icon}
            </div>
            <h3 className="text-2xl font-serif text-slate-800 mb-3 group-hover:text-primary transition-colors">
              {feature.title}
            </h3>
            <p className="text-slate-500 mb-8 flex-1 leading-relaxed text-lg">
              {feature.description}
            </p>

            <div className="flex items-center text-primary font-medium tracking-wide">
              <span>{feature.linkText}</span>
              <svg className="w-5 h-5 ml-2 group-hover:translate-x-2 transition-transform duration-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
              </svg>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
