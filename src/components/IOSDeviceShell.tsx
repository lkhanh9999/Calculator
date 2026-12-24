import React, {useEffect, useState} from 'react';
import {
  BatteryCharging,
  Maximize2,
  Moon,
  RefreshCw,
  Smartphone,
  Sun,
  Wifi,
  WifiOff,
} from 'lucide-react';
import {useOnlineStatus} from '../hooks/useOnlineStatus';
import {
  convertCurrencyAmount,
  ExchangeRatesData,
  fetchLiveExchangeRates,
  formatCurrencyResult,
  getCachedExchangeRates,
} from '../utils/currencyService';
import {CalculatorAppView} from './CalculatorAppView';
import {HistoryItem} from './HistoryPanel';

interface IOSDeviceShellProps {
  isOpenApp: boolean;
  onOpenApp: () => void;
  onCloseApp: () => void;
  onOpenFullscreen: () => void;
  onOpenInstallGuide: () => void;
  isDark: boolean;
  onToggleTheme: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  history: HistoryItem[];
  onAddHistory: (item: HistoryItem) => void;
  onClearHistory: () => void;
  onDeleteHistoryItem: (id: string) => void;
  selectedHistoryItem: HistoryItem | null;
  onConsumeSelectedHistory: () => void;
}

export const IOSDeviceShell: React.FC<IOSDeviceShellProps> = ({
  isOpenApp,
  onOpenApp,
  onCloseApp,
  onOpenFullscreen,
  onOpenInstallGuide,
  isDark,
  onToggleTheme,
  soundEnabled,
  onToggleSound,
  history,
  onAddHistory,
  onClearHistory,
  onDeleteHistoryItem,
  selectedHistoryItem,
  onConsumeSelectedHistory,
}) => {
  const isOnline = useOnlineStatus();
  const [clock, setClock] = useState<string>(() => {
    const d = new Date();
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  });
  const [fxData, setFxData] = useState<ExchangeRatesData | null>(() => getCachedExchangeRates());
  const [fxRefreshing, setFxRefreshing] = useState(false);
  const [iconSrc, setIconSrc] = useState('/src/assets/images/app_logo_1798088765203.jpg');

  useEffect(() => {
    const timer = setInterval(() => {
      const d = new Date();
      setClock(
        `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`,
      );
    }, 15000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!fxData) {
      void fetchLiveExchangeRates()
        .then(setFxData)
        .catch(() => {});
    }
  }, [fxData]);

  const usdToVndText = fxData
    ? (() => {
        const val = convertCurrencyAmount(1, 'USD', 'VND', fxData.rates);
        return val ? formatCurrencyResult(val, 'VND') : '—';
      })()
    : '—';

  const handleRefreshWidget = async (e: React.MouseEvent) => {
    e.stopPropagation();
    setFxRefreshing(true);
    try {
      const fresh = await fetchLiveExchangeRates();
      setFxData(fresh);
    } catch {
      // Ignore offline error
    } finally {
      setFxRefreshing(false);
    }
  };

  return (
    <div className="relative mx-auto w-full max-w-[402px] select-none">
      {/* Hardware Frame (Titanium edge) */}
      <div className="relative rounded-[48px] border-[7px] border-zinc-800 dark:border-zinc-700/90 bg-black p-1 shadow-[0_25px_70px_-15px_rgba(0,0,0,0.55)]">
        {/* Side buttons subtle detail */}
        <div
          aria-hidden="true"
          className="absolute -left-[10px] top-28 h-10 w-[3px] rounded-l-sm bg-zinc-700"
        />
        <div
          aria-hidden="true"
          className="absolute -left-[10px] top-42 h-12 w-[3px] rounded-l-sm bg-zinc-700"
        />
        <div
          aria-hidden="true"
          className="absolute -right-[10px] top-36 h-16 w-[3px] rounded-r-sm bg-zinc-700"
        />

        {/* iPhone Viewport Screen */}
        <div
          className={`relative flex h-[790px] max-h-[85dvh] w-full flex-col overflow-hidden rounded-[40px] transition-colors duration-200 ${
            isOpenApp
              ? 'bg-[#F5F5F7] dark:bg-black'
              : isDark
                ? 'bg-gradient-to-b from-[#0C172B] via-[#13213B] to-[#0B111E] text-white'
                : 'bg-gradient-to-b from-[#CFE0F7] via-[#E3ECF9] to-[#F3F6FB] text-zinc-950'
          }`}
        >
          {/* iOS Status Bar + Dynamic Island */}
          <div
            className={`relative z-20 flex h-12 shrink-0 items-center justify-between px-6 pt-1 text-xs font-semibold ${
              isOpenApp
                ? 'text-zinc-950 dark:text-white'
                : isDark
                  ? 'text-white'
                  : 'text-zinc-950'
            }`}
          >
            <span className="font-mono-num tracking-tight">{clock}</span>

            {/* Dynamic Island */}
            <div
              onClick={isOpenApp ? onCloseApp : onOpenApp}
              title={isOpenApp ? 'Chạm để về Màn hình chính iOS' : 'Chạm để mở Máy Tính'}
              className="flex h-7 w-[112px] cursor-pointer items-center justify-between rounded-full bg-black px-2.5 shadow-inner transition-transform active:scale-95"
            >
              <span className="h-2.5 w-2.5 rounded-full bg-zinc-900 ring-1 ring-zinc-800" />
              <span className="text-[10px] font-medium text-zinc-300 truncate">
                {isOpenApp ? 'Máy Tính' : 'iOS'}
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              {isOnline ? (
                <Wifi className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <WifiOff className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
              )}
              <BatteryCharging className="h-4 w-4" aria-hidden="true" />
            </div>
          </div>

          {/* Screen Content: Either iOS Home Screen or Opened Unified Máy Tính App */}
          <div className="relative flex-1 min-h-0">
            {/* iOS Home Screen */}
            <div
              aria-hidden={isOpenApp}
              className={`absolute inset-0 flex flex-col justify-between overflow-y-auto ios-scroll px-5 pb-4 pt-3 transition-all duration-200 ${
                isOpenApp
                  ? 'pointer-events-none scale-95 opacity-0'
                  : 'scale-100 opacity-100'
              }`}
            >
              <div className="space-y-6">
                {/* Interactive VND <-> USD iOS Widget */}
                <div
                  role="button"
                  tabIndex={0}
                  onClick={onOpenApp}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onOpenApp();
                    }
                  }}
                  className="w-full rounded-3xl border border-white/25 dark:border-white/10 bg-white/65 dark:bg-zinc-900/65 p-4 backdrop-blur-xl shadow-sm transition-transform active:scale-[0.98] cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-zinc-600 dark:text-zinc-300">
                      Tỷ giá nhanh · USD → VND
                    </span>
                    <button
                      type="button"
                      onClick={(e) => void handleRefreshWidget(e)}
                      aria-label="Cập nhật tỷ giá trên widget"
                      className="flex h-8 w-8 items-center justify-center rounded-full bg-black/5 dark:bg-white/10 text-zinc-700 dark:text-zinc-200 hover:bg-black/10 dark:hover:bg-white/20 cursor-pointer"
                    >
                      <RefreshCw
                        className={`h-3.5 w-3.5 ${fxRefreshing ? 'animate-spin' : ''}`}
                      />
                    </button>
                  </div>

                  <div className="mt-2 flex items-baseline justify-between gap-2">
                    <div className="text-2xl font-bold tracking-tight text-zinc-950 dark:text-white font-mono-num">
                      {usdToVndText} ₫
                    </div>
                    <span className="text-xs font-medium text-[#EA7600] dark:text-[#FF9F0A]">
                      Mở Máy Tính →
                    </span>
                  </div>

                  <p className="mt-1.5 text-[11px] text-zinc-600 dark:text-zinc-400">
                    Gồm Cơ bản · Khoa học · Đổi đơn vị & VND/USD
                  </p>
                </div>

                {/* iOS App Grid */}
                <div className="grid grid-cols-4 gap-x-3 gap-y-5">
                  {/* Main Unified App Icon */}
                  <button
                    type="button"
                    onClick={onOpenApp}
                    className="group flex flex-col items-center gap-1.5 cursor-pointer"
                  >
                    <div className="flex h-[60px] w-[60px] items-center justify-center overflow-hidden rounded-[15px] bg-[#18181B] shadow-md ring-1 ring-black/10 dark:ring-white/15 transition-transform duration-150 group-active:scale-90">
                      <img
                        src={iconSrc}
                        alt="Biểu tượng Máy Tính"
                        referrerPolicy="no-referrer"
                        onError={() => setIconSrc('/icon.svg')}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <span className="text-[11px] font-medium tracking-tight">Máy Tính</span>
                  </button>

                  {/* Theme Toggle App Icon */}
                  <button
                    type="button"
                    onClick={onToggleTheme}
                    className="group flex flex-col items-center gap-1.5 cursor-pointer"
                  >
                    <div className="flex h-[60px] w-[60px] items-center justify-center rounded-[15px] bg-white/85 dark:bg-zinc-800/90 text-zinc-900 dark:text-amber-300 shadow-md ring-1 ring-black/10 dark:ring-white/10 transition-transform duration-150 group-active:scale-90">
                      {isDark ? <Sun className="h-7 w-7" /> : <Moon className="h-7 w-7" />}
                    </div>
                    <span className="text-[11px] font-medium tracking-tight">
                      {isDark ? 'Nền Sáng' : 'Nền Tối'}
                    </span>
                  </button>

                  {/* Fullscreen Mode Icon */}
                  <button
                    type="button"
                    onClick={onOpenFullscreen}
                    className="group flex flex-col items-center gap-1.5 cursor-pointer"
                  >
                    <div className="flex h-[60px] w-[60px] items-center justify-center rounded-[15px] bg-zinc-900 dark:bg-zinc-700 text-white shadow-md ring-1 ring-black/10 dark:ring-white/10 transition-transform duration-150 group-active:scale-90">
                      <Maximize2 className="h-6 w-6" />
                    </div>
                    <span className="text-[11px] font-medium tracking-tight">Toàn màn</span>
                  </button>

                  {/* Install on Real iPhone Icon */}
                  <button
                    type="button"
                    onClick={onOpenInstallGuide}
                    className="group flex flex-col items-center gap-1.5 cursor-pointer"
                  >
                    <div className="flex h-[60px] w-[60px] items-center justify-center rounded-[15px] bg-[#EA7600] text-white shadow-md ring-1 ring-black/10 transition-transform duration-150 group-active:scale-90">
                      <Smartphone className="h-7 w-7" />
                    </div>
                    <span className="text-[11px] font-medium tracking-tight">Cài iPhone</span>
                  </button>
                </div>

                {/* Recent Calculation Card on Home Screen if any */}
                {history.length > 0 && (
                  <button
                    type="button"
                    onClick={onOpenApp}
                    className="w-full rounded-2xl border border-white/25 dark:border-white/10 bg-white/55 dark:bg-zinc-900/55 px-4 py-3 text-left backdrop-blur-lg transition-transform active:scale-[0.98] cursor-pointer"
                  >
                    <div className="text-[11px] text-zinc-600 dark:text-zinc-400">
                      Phép tính gần nhất
                    </div>
                    <div className="mt-0.5 flex items-baseline justify-between gap-2 font-mono-num">
                      <span className="truncate text-xs text-zinc-700 dark:text-zinc-300">
                        {history[0].expression}
                      </span>
                      <span className="text-base font-bold text-zinc-950 dark:text-white shrink-0">
                        = {history[0].result}
                      </span>
                    </div>
                  </button>
                )}
              </div>

              {/* iOS Bottom Glass Dock */}
              <div className="space-y-3">
                <div className="mx-auto flex items-center justify-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-current opacity-90" />
                  <span className="h-1.5 w-1.5 rounded-full bg-current opacity-30" />
                </div>

                <div className="flex items-center justify-around rounded-[28px] border border-white/30 dark:border-white/10 bg-white/40 dark:bg-white/10 p-2.5 backdrop-blur-xl">
                  <button
                    type="button"
                    onClick={onOpenApp}
                    aria-label="Mở Máy Tính"
                    className="flex h-[54px] w-[54px] items-center justify-center overflow-hidden rounded-[14px] bg-[#18181B] shadow-md transition-transform active:scale-90 cursor-pointer"
                  >
                    <img
                      src={iconSrc}
                      alt="Máy Tính"
                      referrerPolicy="no-referrer"
                      onError={() => setIconSrc('/icon.svg')}
                      className="h-full w-full object-cover"
                    />
                  </button>

                  <button
                    type="button"
                    onClick={onToggleTheme}
                    aria-label="Đổi giao diện Sáng Tối"
                    className="flex h-[54px] w-[54px] items-center justify-center rounded-[14px] bg-white/85 dark:bg-zinc-800/90 text-zinc-900 dark:text-amber-300 shadow-md transition-transform active:scale-90 cursor-pointer"
                  >
                    {isDark ? <Sun className="h-6 w-6" /> : <Moon className="h-6 w-6" />}
                  </button>

                  <button
                    type="button"
                    onClick={onOpenFullscreen}
                    aria-label="Mở toàn màn hình"
                    className="flex h-[54px] w-[54px] items-center justify-center rounded-[14px] bg-zinc-900 dark:bg-zinc-700 text-white shadow-md transition-transform active:scale-90 cursor-pointer"
                  >
                    <Maximize2 className="h-5 w-5" />
                  </button>

                  <button
                    type="button"
                    onClick={onOpenInstallGuide}
                    aria-label="Cài đặt lên iPhone"
                    className="flex h-[54px] w-[54px] items-center justify-center rounded-[14px] bg-[#EA7600] text-white shadow-md transition-transform active:scale-90 cursor-pointer"
                  >
                    <Smartphone className="h-6 w-6" />
                  </button>
                </div>
              </div>
            </div>

            {/* Opened Unified Calculator App inside iOS */}
            <div
              aria-hidden={!isOpenApp}
              className={`absolute inset-0 transition-all duration-200 ${
                isOpenApp
                  ? 'scale-100 opacity-100'
                  : 'pointer-events-none scale-95 opacity-0'
              }`}
            >
              <CalculatorAppView
                history={history}
                onAddHistory={onAddHistory}
                onClearHistory={onClearHistory}
                onDeleteHistoryItem={onDeleteHistoryItem}
                selectedHistoryItem={selectedHistoryItem}
                onConsumeSelectedHistory={onConsumeSelectedHistory}
                soundEnabled={soundEnabled}
                onToggleSound={onToggleSound}
                compact
                keyboardActive={isOpenApp}
              />
            </div>
          </div>

          {/* iOS Home Indicator Bar */}
          <div
            className={`relative z-20 flex h-6 shrink-0 items-center justify-center ${
              isOpenApp ? 'bg-[#F5F5F7] dark:bg-black' : ''
            }`}
          >
            <button
              type="button"
              onClick={isOpenApp ? onCloseApp : onOpenApp}
              aria-label={isOpenApp ? 'Về màn hình chính iOS' : 'Mở Máy Tính'}
              className="flex h-6 w-36 items-center justify-center cursor-pointer group"
            >
              <span
                className={`h-1.5 w-28 rounded-full transition-all group-hover:w-32 ${
                  isOpenApp
                    ? 'bg-zinc-900/75 dark:bg-white/80'
                    : isDark
                      ? 'bg-white/80'
                      : 'bg-zinc-900/70'
                }`}
              />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
