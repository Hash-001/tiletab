import React, { FC } from 'react';
import { useState, useEffect } from 'react';
import { CommonSettings, DEFAULT_COMMON_SETTINGS, FlexbitDefinition } from '@/types';

// ============================================
// Clock Settings
// ============================================
export interface ClockSettings extends CommonSettings {
  format: '12h' | '24h';
  showSeconds: boolean;
  theme: 'light' | 'dark';
}

export const DEFAULT_CLOCK_SETTINGS: ClockSettings = {
  ...DEFAULT_COMMON_SETTINGS,
  format: '12h',
  showSeconds: true,
  theme: 'dark',
};

// ============================================
// Clock Component
// ============================================
const ClockComponent: FC<{ settings: ClockSettings; instanceId: string }> = ({ settings }) => {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const t = setInterval(() => {
      setTime(new Date());
    }, 1000);
    return () => clearInterval(t);
  }, []);

  const formatTime = () => {
    const options: Intl.DateTimeFormatOptions = {
      hour: '2-digit',
      minute: '2-digit',
      second: settings.showSeconds ? '2-digit' : undefined,
      hour12: settings.format === '12h',
    };
    return time.toLocaleTimeString(undefined, options);
  };

  const isDark = settings.theme === 'dark';

  return (
    <div 
      className={`h-full w-full flex items-center justify-center ${isDark ? 'bg-gray-900' : 'bg-white'}`}
      style={{ 
        opacity: settings.opacity,
        backgroundColor: settings.bgColor !== 'transparent' ? settings.bgColor : undefined,
      }}
    >
      <div 
        className={`font-bold ${isDark ? 'text-green-400' : 'text-green-600'}`}
        style={{ 
          fontSize: `${1.25 * settings.scale}rem`,
        }}
      >
        {formatTime()}
      </div>
    </div>
  );
};

// ============================================
// Clock Settings Panel (includes common settings)
// ============================================
const ClockSettingsPanel: FC<{ 
  settings: ClockSettings; 
  onChange: (settings: ClockSettings) => void 
}> = ({ settings, onChange }) => {
  return (
    <div className="flex flex-col gap-3">
      {/* Format */}
      <div className="flex flex-col gap-1">
        <label className="text-xs text-gray-400">Time Format</label>
        <div className="flex gap-2">
          <button
            onClick={() => onChange({ ...settings, format: '12h' })}
            className={`px-3 py-1 rounded text-sm ${settings.format === '12h' ? 'bg-blue-600 text-white' : 'bg-gray-700 text-gray-300'}`}
          >
            12h
          </button>
          <button
            onClick={() => onChange({ ...settings, format: '24h' })}
            className={`px-3 py-1 rounded text-sm ${settings.format === '24h' ? 'bg-blue-600 text-white' : 'bg-gray-700 text-gray-300'}`}
          >
            24h
          </button>
        </div>
      </div>

      {/* Show Seconds */}
      <div className="flex items-center justify-between">
        <label className="text-xs text-gray-400">Show Seconds</label>
        <input
          type="checkbox"
          checked={settings.showSeconds}
          onChange={(e) => onChange({ ...settings, showSeconds: e.target.checked })}
          className="w-4 h-4 rounded"
        />
      </div>

      {/* Theme */}
      <div className="flex flex-col gap-1">
        <label className="text-xs text-gray-400">Theme</label>
        <div className="flex gap-2">
          <button
            onClick={() => onChange({ ...settings, theme: 'dark' })}
            className={`px-3 py-1 rounded text-sm ${settings.theme === 'dark' ? 'bg-blue-600 text-white' : 'bg-gray-700 text-gray-300'}`}
          >
            Dark
          </button>
          <button
            onClick={() => onChange({ ...settings, theme: 'light' })}
            className={`px-3 py-1 rounded text-sm ${settings.theme === 'light' ? 'bg-blue-600 text-white' : 'bg-gray-700 text-gray-300'}`}
          >
            Light
          </button>
        </div>
      </div>

      {/* Divider */}
      <div className="border-t border-gray-700 my-1" />

      {/* Scale */}
      <div className="flex flex-col gap-1">
        <div className="flex justify-between">
          <label className="text-xs text-gray-400">Scale</label>
          <span className="text-xs text-gray-500">{settings.scale.toFixed(1)}x</span>
        </div>
        <input
          type="range"
          min="0.5"
          max="2"
          step="0.1"
          value={settings.scale}
          onChange={(e) => onChange({ ...settings, scale: parseFloat(e.target.value) })}
          className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer"
        />
      </div>

      {/* Background Color */}
      <div className="flex flex-col gap-1">
        <label className="text-xs text-gray-400">Background Color</label>
        <div className="flex gap-2 items-center">
          <input
            type="color"
            value={settings.bgColor === 'transparent' ? '#000000' : settings.bgColor}
            onChange={(e) => onChange({ ...settings, bgColor: e.target.value })}
            className="w-8 h-8 rounded cursor-pointer border-0"
          />
          <button
            onClick={() => onChange({ ...settings, bgColor: 'transparent' })}
            className={`px-2 py-1 rounded text-xs ${settings.bgColor === 'transparent' ? 'bg-blue-600 text-white' : 'bg-gray-700 text-gray-300'}`}
          >
            Transparent
          </button>
        </div>
      </div>

      {/* Opacity */}
      <div className="flex flex-col gap-1">
        <div className="flex justify-between">
          <label className="text-xs text-gray-400">Opacity</label>
          <span className="text-xs text-gray-500">{Math.round(settings.opacity * 100)}%</span>
        </div>
        <input
          type="range"
          min="0"
          max="1"
          step="0.05"
          value={settings.opacity}
          onChange={(e) => onChange({ ...settings, opacity: parseFloat(e.target.value) })}
          className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer"
        />
      </div>
    </div>
  );
};

// ============================================
// Clock Definition (Export)
// ============================================
export const ClockDefinition: FlexbitDefinition<ClockSettings> = {
  type: 'native',
  name: 'Clock',
  description: 'A digital clock with customizable format',
  component: ClockComponent,
  defaultSettings: DEFAULT_CLOCK_SETTINGS,
  settingsPanel: ClockSettingsPanel,
};

export default ClockComponent;