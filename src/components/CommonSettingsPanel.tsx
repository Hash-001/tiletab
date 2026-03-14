import React, { FC } from 'react';
import { CommonSettings } from '@/types';

interface CommonSettingsPanelProps {
  settings: CommonSettings;
  onChange: (settings: CommonSettings) => void;
}

/**
 * CommonSettingsPanel - Displays common settings controls (scale, bgColor, opacity, borderRadius)
 * This is rendered above each flexbit's specific settings panel
 */
const CommonSettingsPanel: FC<CommonSettingsPanelProps> = ({ settings, onChange }) => {
  return (
    <div className="flex flex-col gap-3 pb-3 mb-3 border-b border-gray-700">
      <div className="text-xs text-gray-500 uppercase tracking-wider">Common Settings</div>
      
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

      {/* Border Radius */}
      <div className="flex flex-col gap-1">
        <div className="flex justify-between">
          <label className="text-xs text-gray-400">Corner Radius</label>
          <span className="text-xs text-gray-500">{settings.borderRadius}px</span>
        </div>
        <input
          type="range"
          min="0"
          max="32"
          step="2"
          value={settings.borderRadius}
          onChange={(e) => onChange({ ...settings, borderRadius: parseInt(e.target.value) })}
          className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer"
        />
      </div>
    </div>
  );
};

export default CommonSettingsPanel;
