import { NavLink } from 'react-router-dom';
import { Home, Camera, AlertTriangle, Bug, Leaf } from 'lucide-react';

export default function Sidebar() {
  const navItems = [
    { name: 'Home', path: '/', icon: Home },
    { name: 'Disease Detection', path: '/disease-detection', icon: Camera },
    { name: 'Disease Risk Prediction', path: '/disease-risk', icon: AlertTriangle },
    { name: 'Pest Risk Prediction', path: '/pest-risk', icon: Bug },
    { name: 'Fertilizer Recommendation', path: '/fertilizer', icon: Leaf },
  ];

  return (
    <nav className="w-72 bg-white border-r border-slate-200 h-full flex flex-col hidden md:flex shadow-sm z-10">
      <div className="h-20 flex items-center px-8 border-b border-slate-100">
        <span className="text-2xl mr-3">🌱</span>
        <h2 className="text-xl font-bold text-slate-800 tracking-tight">AgriTech AI</h2>
      </div>

      <div className="flex-1 overflow-y-auto py-6 px-4">
        <ul className="space-y-2">
          {navItems.map((item) => (
            <li key={item.path}>
              <NavLink
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center px-4 py-3.5 rounded-xl transition-all duration-200 group font-medium ${
                    isActive
                      ? 'bg-emerald-50 text-emerald-700 font-semibold shadow-sm'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-emerald-600'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <item.icon
                      className={`w-5 h-5 mr-4 transition-colors ${
                        isActive ? 'text-emerald-600' : 'text-slate-400 group-hover:text-emerald-500'
                      }`}
                    />
                    {item.name}
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </div>

      <div className="p-6 border-t border-slate-100">
        <div className="bg-slate-50 rounded-xl p-4 border border-slate-100 flex items-center cursor-pointer hover:bg-slate-100 transition-colors">
          <span className="text-lg mr-3">🌐</span>
          <div className="flex-1">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-0.5">Language</p>
            <p className="text-sm font-medium text-slate-800">English (Mock)</p>
          </div>
        </div>
      </div>
    </nav>
  );
}
