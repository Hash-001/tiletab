import React, { FC } from 'react';
import { CommonSettings, DEFAULT_COMMON_SETTINGS, FlexbitDefinition } from '@/types';

// ============================================
// Blank Settings
// ============================================
export interface BlankSettings extends CommonSettings {
  // Blank has no additional settings beyond common ones
}

export const DEFAULT_BLANK_SETTINGS: BlankSettings = {
  ...DEFAULT_COMMON_SETTINGS,
  bgColor: '#1f2937', // gray-800
};

// ============================================
// Blank Component
// ============================================
const BlankComponent: FC<{ settings: BlankSettings; instanceId: string }> = ({ settings }) => {
  return (
    <div 
      style={{ 
        backgroundColor: settings.bgColor, 
        width: '100%', 
        height: '100%',
        opacity: settings.opacity,
        borderRadius: `${settings.borderRadius}px`,
        transform: `scale(${settings.scale})`,
        transformOrigin: 'center center',
      }} 
    />
  );
};

// ============================================
// Blank Settings Panel (includes common settings)
// ============================================
const BlankSettingsPanel: FC<{ 
  settings: BlankSettings; 
  onChange: (settings: BlankSettings) => void 
}> = ({ settings, onChange }) => {
  return (
    <div className="flex flex-col gap-3">
      {/* Background Color */}
      <div className="flex flex-col gap-1">
        <label className="text-xs text-gray-400">Background Color</label>
        <input
          type="color"
          value={settings.bgColor === 'transparent' ? '#000000' : settings.bgColor}
          onChange={(e) => onChange({ ...settings, bgColor: e.target.value })}
          className="w-full h-8 rounded cursor-pointer"
        />
      </div>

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

// ============================================
// Blank Definition (Export)
// ============================================
export const BlankDefinition: FlexbitDefinition<BlankSettings> = {
  type: 'native',
  name: 'Blank',
  description: 'A blank tile with customizable background color',
  component: BlankComponent,
  defaultSettings: DEFAULT_BLANK_SETTINGS,
  settingsPanel: BlankSettingsPanel,
};

export default BlankComponent;


