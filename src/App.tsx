import React, {useCallback, useEffect, useState} from 'react';
import {Calculator, Home, Maximize2, Minimize2, Moon, Smartphone, Sun} from 'lucide-react';
import {CalculatorAppView} from './components/CalculatorAppView';
import {HistoryItem, HistoryPanel} from './components/HistoryPanel';
import {IOSDeviceShell} from './components/IOSDeviceShell';
import {OfflineIndicator} from './components/OfflineIndicator';
import {IOSInstallModal, PWAInstallButton} from './components/PWAInstallButton';
import {usePWAInstall} from './hooks/usePWAInstall';

const HISTORY_STORAGE_KEY = 'ios_calc_history_v1';
const THEME_STORAGE_KEY = 'ios_calc_theme_v1';
const SOUND_STORAGE_KEY = 'ios_calc_sound_v1';

export default function App() {
  const {isInstalled, isIOS} = usePWAInstall();

  const [fullscreenApp, setFullscreenApp] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return window.innerWidth < 1024;
    }
    return false;
  });
  const [iosAppOpened, setIosAppOpened] = useState<boolean>(true);
  const [installGuideOpen, setInstallGuideOpen] = useState<boolean>(false);

  const [history, setHistory] = useState<HistoryItem[]>(() => {
    try {
      const saved = localStorage.getItem(HISTORY_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as HistoryItem[]) : [];
    } catch {
      return [];
    }
  });
  const [selectedHistoryItem, setSelectedHistoryItem] = useState<HistoryItem | null>(null);

  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      return saved ? saved === 'dark' : true;
    } catch {
      return true;
    }
  });

  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(SOUND_STORAGE_KEY);
      return saved !== null ? saved === 'true' : true;
    } catch {
      return true;
    }
  });

  const [logoError, setLogoError] = useState<boolean>(false);

  // Automatically open full-screen mode when installed as a standalone PWA or on iPhone Safari
  useEffect(() => {
    if (isInstalled || isIOS) {
      setFullscreenApp(true);
    }
  }, [isInstalled, isIOS]);

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', isDark ? '#000000' : '#F5F5F7');
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, isDark ? 'dark' : 'light');
    } catch {
      // Ignore storage error
    }
  }, [isDark]);

  useEffect(() => {
    try {
      localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history.slice(0, 60)));
    } catch {
      // Ignore storage error
    }
  }, [history]);

  useEffect(() => {
    try {
      localStorage.setItem(SOUND_STORAGE_KEY, String(soundEnabled));
    } catch {
      // Ignore storage error
    }
  }, [soundEnabled]);

  const handleAddHistory = useCallback((item: HistoryItem) => {
    setHistory((prev) => [item, ...prev].slice(0, 60));
  }, []);

  const handleClearHistory = useCallback(() => {
    setHistory([]);
  }, []);

  const handleDeleteHistoryItem = useCallback((id: string) => {
    setHistory((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const handleConsumeSelectedHistory = useCallback(() => {
    setSelectedHistoryItem(null);
  }, []);

  return (
    <div className="min-h-dvh bg-[#ECEEF2] dark:bg-[#09090B] text-zinc-950 dark:text-white flex flex-col pt-safe pb-safe px-safe transition-colors duration-200">
      {/* Compact Top Bar */}
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 py-2.5">
        <div className="flex items-center gap-2.5 whitespace-nowrap shrink-0">
          {!logoError ? (
            <img
              src="/src/assets/images/app_logo_1798088765203.jpg"
              alt="Logo Máy Tính iOS"
              referrerPolicy="no-referrer"
              onError={() => setLogoError(true)}
              className="h-8 w-8 rounded-[9px] object-cover shadow-xs ring-1 ring-black/10 dark:ring-white/15"
            />
          ) : (
            <div className="flex h-8 w-8 items-center justify-center rounded-[9px] bg-[#18181B] text-[#EA7600] ring-1 ring-black/10 dark:ring-white/15">
              <Calculator className="h-4 w-4" aria-hidden="true" />
            </div>
          )}
          <span className="text-base sm:text-lg font-bold tracking-tight text-zinc-950 dark:text-white">
            Máy Tính iOS
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {!isInstalled && (
            <button
              type="button"
              onClick={() => setFullscreenApp((f) => !f)}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-zinc-200/85 dark:bg-[#1C1C1E] px-3 py-2 text-xs font-semibold text-zinc-800 dark:text-zinc-200 hover:bg-zinc-300/80 dark:hover:bg-[#2C2C2E] transition-colors whitespace-nowrap cursor-pointer"
            >
              {fullscreenApp ? (
                <>
                  <Minimize2 className="h-4 w-4 text-[#EA7600]" aria-hidden="true" />
                  <span>Khung iPhone</span>
                </>
              ) : (
                <>
                  <Maximize2 className="h-4 w-4 text-[#EA7600]" aria-hidden="true" />
                  <span>Toàn màn hình</span>
                </>
              )}
            </button>
          )}

          <button
            type="button"
            onClick={() => setIsDark((d) => !d)}
            aria-label={isDark ? 'Chuyển giao diện sáng' : 'Chuyển giao diện tối'}
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full bg-zinc-200/85 dark:bg-[#1C1C1E] text-zinc-700 dark:text-zinc-300 hover:bg-zinc-300/80 dark:hover:bg-[#2C2C2E] transition-colors cursor-pointer"
          >
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          <PWAInstallButton />
        </div>
      </header>

      {/* Main Content */}
      {fullscreenApp ? (
        <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col lg:grid lg:grid-cols-[minmax(420px,540px)_1fr] lg:gap-6 px-0 pb-0 pt-0 lg:px-6 lg:pb-6 lg:pt-1">
          <section className="flex flex-1 flex-col overflow-hidden rounded-none lg:rounded-3xl border-0 lg:border lg:border-zinc-200/90 lg:dark:border-zinc-800/90 bg-[#F5F5F7] dark:bg-black">
            <CalculatorAppView
              history={history}
              onAddHistory={handleAddHistory}
              onClearHistory={handleClearHistory}
              onDeleteHistoryItem={handleDeleteHistoryItem}
              selectedHistoryItem={selectedHistoryItem}
              onConsumeSelectedHistory={handleConsumeSelectedHistory}
              soundEnabled={soundEnabled}
              onToggleSound={() => setSoundEnabled((s) => !s)}
              keyboardActive
            />
          </section>

          <aside className="hidden lg:flex flex-col rounded-3xl border border-zinc-200/90 dark:border-zinc-800/90 bg-white/80 dark:bg-[#121214] p-6 max-h-[calc(100vh-110px)]">
            <HistoryPanel
              items={history}
              onSelectResult={(item) => setSelectedHistoryItem(item)}
              onClearAll={handleClearHistory}
              onDeleteItem={handleDeleteHistoryItem}
            />
          </aside>
        </main>
      ) : (
        <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col lg:grid lg:grid-cols-[420px_1fr] lg:items-start lg:gap-8 px-4 sm:px-6 pb-6 pt-2">
          {/* Interactive iOS Phone Shell */}
          <section aria-label="Giao diện iPhone iOS" className="flex flex-col items-center">
            <IOSDeviceShell
              isOpenApp={iosAppOpened}
              onOpenApp={() => setIosAppOpened(true)}
              onCloseApp={() => setIosAppOpened(false)}
              onOpenFullscreen={() => setFullscreenApp(true)}
              onOpenInstallGuide={() => setInstallGuideOpen(true)}
              isDark={isDark}
              onToggleTheme={() => setIsDark((d) => !d)}
              soundEnabled={soundEnabled}
              onToggleSound={() => setSoundEnabled((s) => !s)}
              history={history}
              onAddHistory={handleAddHistory}
              onClearHistory={handleClearHistory}
              onDeleteHistoryItem={handleDeleteHistoryItem}
              selectedHistoryItem={selectedHistoryItem}
              onConsumeSelectedHistory={handleConsumeSelectedHistory}
            />
          </section>

          {/* Desktop Companion Panel: Live Controls + Synced History */}
          <aside className="hidden lg:flex flex-col gap-5 h-[790px] max-h-[84dvh]">
            <div className="rounded-3xl border border-zinc-200/90 dark:border-zinc-800/90 bg-white/80 dark:bg-[#121214] p-6">
              <h1 className="text-xl font-bold tracking-tight text-zinc-950 dark:text-white">
                Mô phỏng iOS · Máy Tính Hợp Nhất
              </h1>
              <p className="mt-1.5 text-sm text-zinc-600 dark:text-zinc-400">
                Ứng dụng Máy Tính chạy trực tiếp bên trong giao diện iPhone iOS, tích hợp sẵn Cơ bản, Khoa học và Quy đổi VND ⇄ USD. Chạm thanh ngang dưới cùng hoặc Dynamic Island để về Màn hình chính iOS.
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setIosAppOpened((open) => !open)}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#EA7600] px-4 py-2 text-xs font-semibold text-white hover:brightness-110 active:scale-[0.98] transition-all cursor-pointer"
                >
                  {iosAppOpened ? (
                    <>
                      <Home className="h-4 w-4" aria-hidden="true" />
                      <span>Về Màn hình chính iOS</span>
                    </>
                  ) : (
                    <>
                      <Calculator className="h-4 w-4" aria-hidden="true" />
                      <span>Mở app Máy Tính</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setInstallGuideOpen(true)}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-[#1C1C1E] px-4 py-2 text-xs font-semibold text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                >
                  <Smartphone className="h-4 w-4 text-[#EA7600]" aria-hidden="true" />
                  <span>Hướng dẫn cài lên iPhone thật</span>
                </button>
              </div>
            </div>

            <div className="flex flex-1 min-h-0 flex-col rounded-3xl border border-zinc-200/90 dark:border-zinc-800/90 bg-white/80 dark:bg-[#121214] p-6">
              <HistoryPanel
                items={history}
                onSelectResult={(item) => {
                  setSelectedHistoryItem(item);
                  setIosAppOpened(true);
                }}
                onClearAll={handleClearHistory}
                onDeleteItem={handleDeleteHistoryItem}
              />
            </div>
          </aside>
        </main>
      )}

      <IOSInstallModal open={installGuideOpen} onClose={() => setInstallGuideOpen(false)} />
      <OfflineIndicator />
    </div>
  );
}
