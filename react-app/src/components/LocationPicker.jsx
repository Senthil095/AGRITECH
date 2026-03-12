import { useState, useCallback } from 'react';

/**
 * Reusable location picker component.
 * Supports GPS coordinates or text-based location (city/pincode).
 * Calls onChange({ location, latitude, longitude, method }) whenever values change.
 */
export default function LocationPicker({ onChange, accentColor = 'emerald' }) {
  const [method, setMethod] = useState('text'); // 'text' | 'gps'
  const [location, setLocation] = useState('');
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');
  const [gettingGPS, setGettingGPS] = useState(false);

  const colorMap = {
    emerald: {
      focus: 'focus:border-emerald-400 focus:ring-emerald-400/20',
      btn: 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200',
      active: 'bg-emerald-500 text-white',
      inactive: 'bg-white/50 text-slate-600 hover:bg-slate-50',
    },
    amber: {
      focus: 'focus:border-amber-400 focus:ring-amber-400/20',
      btn: 'bg-amber-100 text-amber-700 hover:bg-amber-200',
      active: 'bg-amber-500 text-white',
      inactive: 'bg-white/50 text-slate-600 hover:bg-slate-50',
    },
    rose: {
      focus: 'focus:border-rose-400 focus:ring-rose-400/20',
      btn: 'bg-rose-100 text-rose-700 hover:bg-rose-200',
      active: 'bg-rose-500 text-white',
      inactive: 'bg-white/50 text-slate-600 hover:bg-slate-50',
    },
    sky: {
      focus: 'focus:border-sky-400 focus:ring-sky-400/20',
      btn: 'bg-sky-100 text-sky-700 hover:bg-sky-200',
      active: 'bg-sky-500 text-white',
      inactive: 'bg-white/50 text-slate-600 hover:bg-slate-50',
    },
  };

  const colors = colorMap[accentColor] || colorMap.emerald;

  const notify = useCallback(
    (overrides = {}) => {
      const data = {
        location,
        latitude: parseFloat(latitude) || null,
        longitude: parseFloat(longitude) || null,
        method,
        ...overrides,
      };
      onChange?.(data);
    },
    [location, latitude, longitude, method, onChange]
  );

  const handleMethodChange = (m) => {
    setMethod(m);
    if (m === 'text') {
      setLatitude('');
      setLongitude('');
      notify({ method: m, latitude: null, longitude: null });
    } else {
      setLocation('');
      notify({ method: m, location: '' });
    }
  };

  const handleLocationChange = (val) => {
    setLocation(val);
    notify({ location: val });
  };

  const handleLatChange = (val) => {
    setLatitude(val);
    notify({ latitude: parseFloat(val) || null });
  };

  const handleLonChange = (val) => {
    setLongitude(val);
    notify({ longitude: parseFloat(val) || null });
  };

  const getCurrentLocation = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser');
      return;
    }
    setGettingGPS(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude.toFixed(4);
        const lon = pos.coords.longitude.toFixed(4);
        setLatitude(lat);
        setLongitude(lon);
        setGettingGPS(false);
        notify({ latitude: parseFloat(lat), longitude: parseFloat(lon) });
      },
      (err) => {
        alert('Unable to get location: ' + err.message);
        setGettingGPS(false);
      }
    );
  };

  return (
    <div className="space-y-4">
      <label className="text-sm font-semibold text-slate-600 uppercase tracking-wider">
        Location Method
      </label>

      {/* Toggle */}
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => handleMethodChange('text')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${method === 'text' ? colors.active : colors.inactive} border border-slate-200/60`}
        >
          🏙️ City / Pincode
        </button>
        <button
          type="button"
          onClick={() => handleMethodChange('gps')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${method === 'gps' ? colors.active : colors.inactive} border border-slate-200/60`}
        >
          📍 GPS Coordinates
        </button>
      </div>

      {method === 'text' ? (
        <input
          type="text"
          placeholder="e.g. Chennai or 600001"
          value={location}
          onChange={(e) => handleLocationChange(e.target.value)}
          className={`w-full bg-white/50 border border-slate-200/60 ${colors.focus} focus:ring-2 rounded-xl px-5 py-3.5 outline-none transition-all`}
        />
      ) : (
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-4">
            <input
              type="number"
              step="any"
              placeholder="Latitude"
              value={latitude}
              onChange={(e) => handleLatChange(e.target.value)}
              className={`w-full bg-white/50 border border-slate-200/60 ${colors.focus} focus:ring-2 rounded-xl px-5 py-3.5 outline-none transition-all`}
            />
            <input
              type="number"
              step="any"
              placeholder="Longitude"
              value={longitude}
              onChange={(e) => handleLonChange(e.target.value)}
              className={`w-full bg-white/50 border border-slate-200/60 ${colors.focus} focus:ring-2 rounded-xl px-5 py-3.5 outline-none transition-all`}
            />
          </div>
          <button
            type="button"
            onClick={getCurrentLocation}
            disabled={gettingGPS}
            className={`text-sm font-medium px-4 py-2 rounded-lg transition-all ${colors.btn}`}
          >
            {gettingGPS ? '🔄 Getting location...' : '📍 Use My Current Location'}
          </button>
        </div>
      )}
    </div>
  );
}
