import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';

export default function Home() {
  const { t } = useLanguage();
  // Re-trigger the global intersection observer when this route loads
  useEffect(() => {
    if (window.reInitAnimations) {
      window.reInitAnimations();
    }
  }, []);

  const features = [
    {
      title: t('disease_detection'),
      icon: '📷',
      description: t('feature_disease_desc'),
      linkText: t('get_started'),
      path: '/disease-detection',
      color: 'bg-emerald-50 text-emerald-700',
    },
    {
      title: t('disease_risk'),
      icon: '⚠️',
      description: t('feature_disease_risk_desc'),
      linkText: t('predict_risk'),
      path: '/disease-risk',
      color: 'bg-amber-50 text-amber-600',
    },
    {
      title: t('pest_risk'),
      icon: '🐛',
      description: t('feature_pest_desc'),
      linkText: t('predict_risk'),
      path: '/pest-risk',
      color: 'bg-rose-50 text-rose-600',
    },
    {
      title: t('fertilizer'),
      icon: '🌱',
      description: t('feature_fert_desc'),
      linkText: t('get_started'),
      path: '/fertilizer',
      color: 'bg-sky-50 text-sky-600',
    },
  ];

  return (
    <div className="space-y-12 pb-12">
      {/* Header element */}
      <header className="mb-2 pt-4 relative animate-on-scroll [animation:animationIn_0.8s_ease-out_0.1s_both]">
        <h1 className="text-5xl md:text-6xl font-serif text-slate-800 tracking-tight leading-tight mb-4">
          {t('hero_title_1')} <br /> {t('hero_title_2')} <span className="text-primary italic">{t('hero_title_3')}</span>
        </h1>
        <p className="text-lg text-slate-500 font-sans max-w-xl leading-relaxed">
          {t('hero_subtitle')}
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
          <h2 className="text-3xl font-serif text-slate-800 font-medium mb-3">{t('intelligent_precision')}</h2>
          <p className="text-slate-600 text-lg leading-relaxed mb-6">
            {t('intelligent_desc')}
          </p>
          <button className="bg-primary hover:bg-primary-hover text-white px-6 py-3 rounded-xl font-medium transition-colors shadow-lg shadow-primary/20">
            {t('explore_btn')}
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
