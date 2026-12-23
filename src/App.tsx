import { useCallback, useState } from 'react';
import { Navbar } from './components/Navbar';
import { PhasePlaceholder } from './components/PhasePlaceholder';
import { SettingsModal } from './components/SettingsModal';
import {
  ALL_PROGRESS_KEYS,
  DEFAULT_PROGRESS,
  DEFAULT_SETTINGS,
  STORAGE_KEYS,
} from './constants/storage';
import { removeStorageKeys, useLocalStorage } from './hooks/useLocalStorage';
import type { AppSettings, NavTab, ProgressState } from './types';
import { isValidAppSettings, isValidProgressState } from './utils/validators';

export function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('dashboard');
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  const [settings, setSettings] = useLocalStorage<AppSettings>(
    STORAGE_KEYS.SETTINGS,
    DEFAULT_SETTINGS,
    isValidAppSettings,
  );

  const [, setProgress] = useLocalStorage<ProgressState>(
    STORAGE_KEYS.PROGRESS,
    DEFAULT_PROGRESS,
    isValidProgressState,
  );

  const handleResetProgress = useCallback(() => {
    removeStorageKeys(ALL_PROGRESS_KEYS);
    setProgress(DEFAULT_PROGRESS);
  }, [setProgress]);

  return (
    <div className="flex min-h-screen flex-col bg-slate-950 text-slate-100">
      <Navbar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        settings={settings}
        onOpenSettings={() => setIsSettingsOpen(true)}
      />

      <div className="flex-1">
        <PhasePlaceholder
          activeTab={activeTab}
          settings={settings}
          onSelectTab={setActiveTab}
          onOpenSettings={() => setIsSettingsOpen(true)}
        />
      </div>

      <footer className="border-t border-slate-900 bg-slate-950 px-4 py-4 text-center text-xs text-slate-500">
        ExcellerPrep — Local, privacy-first practice portal for Capgemini Exceller 2027. All data
        and API keys remain in your browser&apos;s localStorage.
      </footer>

      <SettingsModal
        isOpen={isSettingsOpen}
        settings={settings}
        onUpdateSettings={setSettings}
        onResetProgress={handleResetProgress}
        onClose={() => setIsSettingsOpen(false)}
      />
    </div>
  );
}

export default App;
