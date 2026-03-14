import { useState, FormEvent, ChangeEvent, useRef, useEffect, FC } from "react";
import { FiSearch } from "react-icons/fi";
import { CommonSettings, DEFAULT_COMMON_SETTINGS, FlexbitDefinition } from '@/types';

// ============================================
// GoogleSearch Settings
// ============================================
export type SearchEngine = 'google' | 'bing' | 'duckduckgo';

export interface GoogleSearchSettings extends CommonSettings {
  theme: 'light' | 'dark';
  searchEngine: SearchEngine;
  placeholder: string;
  openInNewTab: boolean;
}

export const DEFAULT_GOOGLE_SEARCH_SETTINGS: GoogleSearchSettings = {
  ...DEFAULT_COMMON_SETTINGS,
  theme: 'dark',
  searchEngine: 'google',
  placeholder: 'Search...',
  openInNewTab: false,
};

const SEARCH_URLS: Record<SearchEngine, string> = {
  google: 'https://www.google.com/search?q=',
  bing: 'https://www.bing.com/search?q=',
  duckduckgo: 'https://duckduckgo.com/?q=',
};

// ============================================
// GoogleSearch Component
// ============================================
const GoogleSearchComponent: FC<{ settings: GoogleSearchSettings; instanceId: string }> = ({ settings }) => {
  const [query, setQuery] = useState<string>("");
  const containerRef = useRef<HTMLFormElement>(null);
  const [scaleHeight, setScaleHeight] = useState(1);
  const [scaleWidth, setScaleWidth] = useState(1);

  useEffect(() => {
    const updateScale = () => {
      if (containerRef.current) {
        const { width, height } = containerRef.current.getBoundingClientRect();
        const newScaleHeight = Math.max(0.5, Math.min(2, height / 150));
        const newScaleWidth = Math.max(0.5, Math.min(2, width / 400));
        setScaleHeight(newScaleHeight);
        setScaleWidth(newScaleWidth);
      }
    };

    updateScale();
    const resizeObserver = new ResizeObserver(updateScale);
    if (containerRef.current) {
      resizeObserver.observe(containerRef.current);
    }

    return () => resizeObserver.disconnect();
  }, []);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!query.trim()) return;
    const encoded = encodeURIComponent(query.trim());
    const url = SEARCH_URLS[settings.searchEngine] + encoded;
    
    if (settings.openInNewTab) {
      window.open(url, '_blank');
    } else {
      window.location.href = url;
    }
  };

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    setQuery(e.target.value);
  };

  const themes = {
    light: {
      wrapper: "bg-white",
      bar: "bg-gray-100 border border-gray-300",
      text: "text-gray-900",
      icon: "text-gray-600 hover:text-gray-800",
    },
    dark: {
      wrapper: "bg-gray-900",
      bar: "bg-gray-800 border border-gray-600",
      text: "text-gray-100",
      icon: "text-gray-400 hover:text-gray-200",
    },
  };

  const active = themes[settings.theme];
  const scale = Math.min(scaleHeight, scaleWidth) * settings.scale;
  
  const fontSize = `${Math.max(10, 16 * scale)}px`;
  const iconSize = Math.max(14, 20 * scale);
  const paddingX = `${Math.max(8, 16 * scaleWidth)}px`;
  const paddingY = `${Math.max(4, 12 * scaleHeight)}px`;
  const borderRadius = `${Math.max(12, 24 * scale)}px`;

  return (
    <form
      ref={containerRef}
      onSubmit={handleSubmit}
      className={`${active.wrapper} h-full w-full flex items-center justify-center p-[5%]`}
      style={{ opacity: settings.opacity }}
    >
      <div
        className={`flex items-center w-full ${active.bar}`}
        style={{
          paddingLeft: paddingX,
          paddingRight: paddingX,
          paddingTop: paddingY,
          paddingBottom: paddingY,
          borderRadius: borderRadius,
        }}
      >
        <input
          type="text"
          placeholder={settings.placeholder}
          value={query}
          onChange={handleChange}
          className={`flex-1 bg-transparent outline-none ${active.text}`}
          style={{ fontSize }}
        />

        <button
          type="submit"
          className={`transition ${active.icon}`}
          style={{ padding: `${Math.max(2, 4 * scale)}px` }}
          aria-label="Search"
        >
          <FiSearch size={iconSize} />
        </button>
      </div>
    </form>
  );
};

// ============================================
// GoogleSearch Settings Panel
// ============================================
const GoogleSearchSettingsPanel: FC<{ 
  settings: GoogleSearchSettings; 
  onChange: (settings: GoogleSearchSettings) => void 
}> = ({ settings, onChange }) => {
  return (
    <div className="flex flex-col gap-3">
      {/* Search Engine */}
      <div className="flex flex-col gap-1">
        <label className="text-xs text-gray-400">Search Engine</label>
        <select
          value={settings.searchEngine}
          onChange={(e) => onChange({ ...settings, searchEngine: e.target.value as SearchEngine })}
          className="bg-gray-700 text-white rounded px-2 py-1 text-sm"
        >
          <option value="google">Google</option>
          <option value="bing">Bing</option>
          <option value="duckduckgo">DuckDuckGo</option>
        </select>
      </div>

      {/* Placeholder */}
      <div className="flex flex-col gap-1">
        <label className="text-xs text-gray-400">Placeholder Text</label>
        <input
          type="text"
          value={settings.placeholder}
          onChange={(e) => onChange({ ...settings, placeholder: e.target.value })}
          className="bg-gray-700 text-white rounded px-2 py-1 text-sm"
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

      {/* Open in New Tab */}
      <div className="flex items-center justify-between">
        <label className="text-xs text-gray-400">Open in New Tab</label>
        <input
          type="checkbox"
          checked={settings.openInNewTab}
          onChange={(e) => onChange({ ...settings, openInNewTab: e.target.checked })}
          className="w-4 h-4 rounded"
        />
      </div>
    </div>
  );
};

// ============================================
// GoogleSearch Definition (Export)
// ============================================
export const GoogleSearchDefinition: FlexbitDefinition<GoogleSearchSettings> = {
  type: 'native',
  name: 'GoogleSearch',
  description: 'A search bar supporting multiple search engines',
  component: GoogleSearchComponent,
  defaultSettings: DEFAULT_GOOGLE_SEARCH_SETTINGS,
  settingsPanel: GoogleSearchSettingsPanel,
};

export default GoogleSearchComponent;
