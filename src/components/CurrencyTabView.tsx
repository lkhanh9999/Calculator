import React, {useCallback, useEffect, useMemo, useState} from 'react';
import {
  ArrowUpDown,
  Check,
  ChevronDown,
  Copy,
  Delete,
  RefreshCw,
  SlidersHorizontal,
} from 'lucide-react';
import {
  convertCurrencyAmount,
  CurrencyInfo,
  ExchangeRatesData,
  fetchLiveExchangeRates,
  formatCurrencyResult,
  getAllWorldCurrencies,
  getCachedExchangeRates,
  getCurrencyInfo,
} from '../utils/currencyService';
import {formatNumber, parseStoredResult, unformatDisplayNumber} from '../utils/mathEngine';
import {convertUnitValue, UNIT_CATEGORIES, UnitCategoryId} from '../utils/unitConverter';

type ConverterCategoryId = 'currency' | UnitCategoryId;

export interface CurrencyPickerRequest {
  side: 'from' | 'to';
  selectedCode: string;
  currencies: CurrencyInfo[];
  onSelect: (code: string) => void;
}

interface CurrencyTabViewProps {
  isLandscape?: boolean;
  compact?: boolean;
  onTap: () => void;
  onOpenCurrencyPicker?: (req: CurrencyPickerRequest) => void;
}

function formatInputWithCommas(raw: string): string {
  if (!raw) return '0';
  const negative = raw.startsWith('-');
  const unsigned = negative ? raw.slice(1) : raw;
  const [intPart, decPart] = unsigned.split('.');
  const formattedInt = (intPart || '0').replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const prefix = negative ? '-' : '';
  return decPart !== undefined ? `${prefix}${formattedInt},${decPart}` : `${prefix}${formattedInt}`;
}

export const CurrencyTabView: React.FC<CurrencyTabViewProps> = ({
  isLandscape = false,
  compact = false,
  onTap,
  onOpenCurrencyPicker,
}) => {
  const [categoryId, setCategoryId] = useState<ConverterCategoryId>('currency');
  const [fromId, setFromId] = useState<string>('VND');
  const [toId, setToId] = useState<string>('USD');
  const [inputStr, setInputStr] = useState<string>('0');
  const [copied, setCopied] = useState(false);

  const [fxData, setFxData] = useState<ExchangeRatesData | null>(() => getCachedExchangeRates());
  const [fxLoading, setFxLoading] = useState(false);
  const [fxError, setFxError] = useState<string | null>(null);
  const [useCustomRate, setUseCustomRate] = useState(false);
  const [customRateInput, setCustomRateInput] = useState('');

  const allWorldCurrencies = useMemo(
    () => getAllWorldCurrencies(fxData?.rates),
    [fxData],
  );

  const refreshRates = useCallback(async () => {
    setFxLoading(true);
    setFxError(null);
    try {
      const fresh = await fetchLiveExchangeRates();
      setFxData(fresh);
    } catch (err) {
      setFxError(err instanceof Error ? err.message : 'Không thể tải tỷ giá.');
    } finally {
      setFxLoading(false);
    }
  }, []);

  useEffect(() => {
    if (categoryId === 'currency' && !fxData) {
      void refreshRates();
    }
  }, [categoryId, fxData, refreshRates]);

  const activeUnitCategory = useMemo(
    () =>
      categoryId === 'currency'
        ? null
        : (UNIT_CATEGORIES.find((c) => c.id === categoryId) ?? UNIT_CATEGORIES[0]),
    [categoryId],
  );

  const handleCategoryChange = (nextId: ConverterCategoryId) => {
    onTap();
    setCategoryId(nextId);
    if (nextId === 'currency') {
      setFromId('VND');
      setToId('USD');
      setInputStr('0');
    } else {
      const cat = UNIT_CATEGORIES.find((c) => c.id === nextId);
      if (cat && cat.units.length >= 2) {
        setFromId(cat.units[0].id);
        setToId(cat.units[1].id);
        setInputStr('0');
      }
    }
  };

  const handleSwap = () => {
    onTap();
    setFromId(toId);
    setToId(fromId);
  };

  const customRateNumber = useMemo(() => {
    const parsed = Number(parseStoredResult(customRateInput));
    return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
  }, [customRateInput]);

  const convertedValue = useMemo(() => {
    const parsed = Number(inputStr);
    if (inputStr === '' || inputStr === '-' || Number.isNaN(parsed)) {
      return '0';
    }
    if (categoryId === 'currency') {
      if (parsed === 0) return '0';
      if (useCustomRate && customRateNumber !== null) {
        return formatCurrencyResult(parsed * customRateNumber, toId);
      }
      if (!fxData) return '—';
      const res = convertCurrencyAmount(parsed, fromId, toId, fxData.rates);
      return res === null ? '—' : formatCurrencyResult(res, toId);
    }
    const res = convertUnitValue(categoryId, fromId, toId, parsed);
    return formatNumber(res);
  }, [categoryId, fromId, toId, inputStr, fxData, useCustomRate, customRateNumber]);

  const rateSummary = useMemo(() => {
    if (categoryId !== 'currency') return null;
    if (useCustomRate && customRateNumber) {
      return `1 ${fromId} = ${formatCurrencyResult(customRateNumber, toId)} ${toId} (Tùy chỉnh)`;
    }
    if (!fxData) return null;
    if (fromId === 'VND' && toId !== 'VND') {
      const oneInVnd = convertCurrencyAmount(1, toId, 'VND', fxData.rates);
      if (oneInVnd !== null) {
        return `1 ${toId} = ${formatCurrencyResult(oneInVnd, 'VND')} VND`;
      }
    }
    const direct = convertCurrencyAmount(1, fromId, toId, fxData.rates);
    return direct !== null ? `1 ${fromId} = ${formatCurrencyResult(direct, toId)} ${toId}` : null;
  }, [categoryId, useCustomRate, customRateNumber, fromId, toId, fxData]);

  const handleKeyPress = (key: string) => {
    onTap();
    if (key === 'AC') {
      setInputStr('0');
      return;
    }
    if (key === '⌫') {
      setInputStr((prev) => {
        if (prev.length <= 1 || (prev.length === 2 && prev.startsWith('-'))) return '0';
        return prev.slice(0, -1);
      });
      return;
    }
    if (key === '000') {
      setInputStr((prev) => {
        if (prev === '0') return '0';
        return prev.length + 3 <= 15 ? `${prev}000` : prev;
      });
      return;
    }
    if (key === '±') {
      if (categoryId !== 'temperature') return;
      setInputStr((prev) => (prev.startsWith('-') ? prev.slice(1) : prev === '0' ? '0' : `-${prev}`));
      return;
    }
    if (key === '.') {
      setInputStr((prev) => (prev.includes('.') ? prev : `${prev}.`));
      return;
    }
    setInputStr((prev) => (prev === '0' ? key : prev.length < 15 ? `${prev}${key}` : prev));
  };

  const handleCopy = async () => {
    if (convertedValue === '—') return;
    try {
      await navigator.clipboard.writeText(unformatDisplayNumber(convertedValue));
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Ignore clipboard failure
    }
  };

  const fromCurrencyInfo = categoryId === 'currency' ? getCurrencyInfo(fromId) : null;
  const toCurrencyInfo = categoryId === 'currency' ? getCurrencyInfo(toId) : null;

  const fromSymbol =
    categoryId === 'currency'
      ? (fromCurrencyInfo?.symbol ?? fromId)
      : (activeUnitCategory?.units.find((u) => u.id === fromId)?.symbol ?? '');

  const toSymbol =
    categoryId === 'currency'
      ? (toCurrencyInfo?.symbol ?? toId)
      : (activeUnitCategory?.units.find((u) => u.id === toId)?.symbol ?? '');

  const keyHeight = isLandscape ? 'h-10' : compact ? 'h-11' : 'h-13 sm:h-14';

  const converterCards = (
    <div className="flex flex-col gap-2">
      {/* Category Scroller */}
      <div className="ios-scroll flex items-center gap-1.5 overflow-x-auto pb-0.5">
        <button
          type="button"
          onClick={() => handleCategoryChange('currency')}
          className={`min-h-[34px] rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            categoryId === 'currency'
              ? 'bg-[#EA7600] text-white'
              : 'bg-zinc-200/80 dark:bg-[#242426] text-zinc-700 dark:text-zinc-300'
          }`}
        >
          Tiền tệ ({allWorldCurrencies.length})
        </button>
        {UNIT_CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => handleCategoryChange(cat.id)}
            className={`min-h-[34px] rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              categoryId === cat.id
                ? 'bg-[#EA7600] text-white'
                : 'bg-zinc-200/80 dark:bg-[#242426] text-zinc-700 dark:text-zinc-300'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Exchange Rate Meta Strip */}
      {categoryId === 'currency' && (
        <div className="flex flex-wrap items-center justify-between gap-1.5 px-0.5 text-[11px] text-zinc-600 dark:text-zinc-400">
          <div className="font-mono-num truncate">
            {fxLoading
              ? 'Đang cập nhật tỷ giá...'
              : rateSummary
                ? rateSummary
                : fxError
                  ? fxError
                  : 'Chưa có tỷ giá'}
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => {
                onTap();
                setUseCustomRate((prev) => {
                  const next = !prev;
                  if (next && !customRateInput && fxData) {
                    const direct = convertCurrencyAmount(1, fromId, toId, fxData.rates);
                    if (direct !== null) {
                      setCustomRateInput(String(Number(direct.toPrecision(6))));
                    }
                  }
                  return next;
                });
              }}
              className={`inline-flex h-7 items-center gap-1 rounded-lg px-2 text-[11px] font-medium cursor-pointer ${
                useCustomRate
                  ? 'bg-[#EA7600]/15 text-[#EA7600] dark:text-[#FF9F0A]'
                  : 'bg-zinc-200/75 dark:bg-[#242426] text-zinc-700 dark:text-zinc-300'
              }`}
            >
              <SlidersHorizontal className="h-3 w-3" />
              <span>Tùy chỉnh</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onTap();
                setUseCustomRate(false);
                void refreshRates();
              }}
              disabled={fxLoading}
              aria-label="Cập nhật tỷ giá"
              className="inline-flex h-7 items-center gap-1 rounded-lg bg-zinc-200/75 dark:bg-[#242426] px-2 text-[11px] font-medium text-zinc-700 dark:text-zinc-300 cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`h-3 w-3 ${fxLoading ? 'animate-spin' : ''}`} />
              <span>Mới nhất</span>
            </button>
          </div>
        </div>
      )}

      {categoryId === 'currency' && useCustomRate && (
        <div className="flex items-center gap-2 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-[#1C1C1E] px-3 py-1.5 text-xs">
          <label htmlFor="tab-custom-fx" className="text-zinc-500 dark:text-zinc-400 whitespace-nowrap">
            1 {fromId} =
          </label>
          <input
            id="tab-custom-fx"
            type="number"
            inputMode="decimal"
            step="any"
            min="0"
            value={customRateInput}
            onChange={(e) => setCustomRateInput(e.target.value)}
            placeholder="Nhập tỷ giá..."
            className="min-w-0 flex-1 bg-transparent font-mono-num text-sm font-semibold text-zinc-950 dark:text-white outline-none"
          />
          <span className="font-semibold text-zinc-700 dark:text-zinc-300">{toId}</span>
        </div>
      )}

      {/* From & To Cards */}
      <div className="relative space-y-1.5">
        <div className="rounded-2xl bg-white dark:bg-[#1C1C1E] border border-zinc-200 dark:border-zinc-800 px-3.5 py-2.5">
          <div className="flex items-center justify-between gap-2">
            {categoryId === 'currency' && onOpenCurrencyPicker ? (
              <button
                type="button"
                aria-label="Chọn tiền tệ nguồn"
                onClick={() => {
                  onTap();
                  onOpenCurrencyPicker({
                    side: 'from',
                    selectedCode: fromId,
                    currencies: allWorldCurrencies,
                    onSelect: (code) => {
                      onTap();
                      setFromId(code);
                    },
                  });
                }}
                className="inline-flex h-8 max-w-[78%] items-center gap-1.5 rounded-lg bg-zinc-100 dark:bg-[#2C2C2E] px-2.5 text-xs font-semibold text-zinc-950 dark:text-white hover:bg-zinc-200/70 dark:hover:bg-[#3A3A3C] transition-colors cursor-pointer"
              >
                <span className="truncate">
                  {fromCurrencyInfo?.code} · {fromCurrencyInfo?.name}
                </span>
                <ChevronDown className="h-3.5 w-3.5 shrink-0 text-zinc-400" />
              </button>
            ) : (
              <select
                aria-label="Đơn vị nguồn"
                value={fromId}
                onChange={(e) => {
                  onTap();
                  setFromId(e.target.value);
                }}
                className="h-8 max-w-[78%] rounded-lg bg-zinc-100 dark:bg-[#2C2C2E] px-2.5 text-xs font-semibold text-zinc-950 dark:text-white outline-none truncate"
              >
                {categoryId === 'currency'
                  ? allWorldCurrencies.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.code} · {c.name}
                      </option>
                    ))
                  : activeUnitCategory?.units.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.symbol} · {u.name}
                      </option>
                    ))}
              </select>
            )}
            <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
              {fromSymbol}
            </span>
          </div>
          <div className="mt-1.5 text-right text-2xl font-semibold text-zinc-950 dark:text-white font-mono-num truncate">
            {formatInputWithCommas(inputStr)}
          </div>
        </div>

        <div className="flex justify-center -my-2.5 relative z-10">
          <button
            type="button"
            onClick={handleSwap}
            aria-label="Đảo chiều quy đổi"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-[#2C2C2E] text-[#EA7600] shadow-xs active:scale-90 transition-transform cursor-pointer"
          >
            <ArrowUpDown className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="rounded-2xl bg-white dark:bg-[#1C1C1E] border border-zinc-200 dark:border-zinc-800 px-3.5 py-2.5">
          <div className="flex items-center justify-between gap-2">
            {categoryId === 'currency' && onOpenCurrencyPicker ? (
              <button
                type="button"
                aria-label="Chọn tiền tệ đích"
                onClick={() => {
                  onTap();
                  onOpenCurrencyPicker({
                    side: 'to',
                    selectedCode: toId,
                    currencies: allWorldCurrencies,
                    onSelect: (code) => {
                      onTap();
                      setToId(code);
                    },
                  });
                }}
                className="inline-flex h-8 max-w-[78%] items-center gap-1.5 rounded-lg bg-zinc-100 dark:bg-[#2C2C2E] px-2.5 text-xs font-semibold text-zinc-950 dark:text-white hover:bg-zinc-200/70 dark:hover:bg-[#3A3A3C] transition-colors cursor-pointer"
              >
                <span className="truncate">
                  {toCurrencyInfo?.code} · {toCurrencyInfo?.name}
                </span>
                <ChevronDown className="h-3.5 w-3.5 shrink-0 text-zinc-400" />
              </button>
            ) : (
              <select
                aria-label="Đơn vị đích"
                value={toId}
                onChange={(e) => {
                  onTap();
                  setToId(e.target.value);
                }}
                className="h-8 max-w-[78%] rounded-lg bg-zinc-100 dark:bg-[#2C2C2E] px-2.5 text-xs font-semibold text-zinc-950 dark:text-white outline-none truncate"
              >
                {categoryId === 'currency'
                  ? allWorldCurrencies.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.code} · {c.name}
                      </option>
                    ))
                  : activeUnitCategory?.units.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.symbol} · {u.name}
                      </option>
                    ))}
              </select>
            )}
            <button
              type="button"
              onClick={() => void handleCopy()}
              aria-label="Sao chép kết quả"
              className="inline-flex h-8 items-center gap-1 rounded-lg px-2 text-xs font-semibold text-zinc-500 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white cursor-pointer"
            >
              {copied ? (
                <Check className="h-3.5 w-3.5 text-emerald-500" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
              <span>{toSymbol}</span>
            </button>
          </div>
          <div className="mt-1.5 text-right text-2xl font-bold text-[#EA7600] dark:text-[#FF9F0A] font-mono-num truncate">
            {convertedValue}
          </div>
        </div>
      </div>
    </div>
  );

  const numericKeypad = (
    <div className="flex flex-col gap-2">
      <div className="grid grid-cols-3 gap-2">
        {['7', '8', '9', '4', '5', '6', '1', '2', '3'].map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => handleKeyPress(k)}
            className={`flex ${keyHeight} items-center justify-center rounded-2xl bg-white dark:bg-[#2C2C2E] text-xl font-medium text-zinc-950 dark:text-white shadow-xs transition-all duration-100 active:scale-[0.95] hover:bg-zinc-100 dark:hover:bg-[#3A3A3C] font-mono-num cursor-pointer`}
          >
            {k}
          </button>
        ))}

        {categoryId === 'currency' ? (
          <button
            type="button"
            onClick={() => handleKeyPress('000')}
            className={`flex ${keyHeight} items-center justify-center rounded-2xl bg-white dark:bg-[#2C2C2E] text-lg font-semibold text-zinc-950 dark:text-white shadow-xs transition-all duration-100 active:scale-[0.95] hover:bg-zinc-100 dark:hover:bg-[#3A3A3C] font-mono-num cursor-pointer`}
          >
            000
          </button>
        ) : (
          <button
            type="button"
            disabled={categoryId !== 'temperature'}
            onClick={() => handleKeyPress('±')}
            className={`flex ${keyHeight} items-center justify-center rounded-2xl text-xl font-medium transition-all duration-100 ${
              categoryId !== 'temperature'
                ? 'bg-zinc-200/40 dark:bg-[#1C1C1E]/50 text-zinc-400 dark:text-zinc-600 cursor-not-allowed'
                : 'bg-white dark:bg-[#2C2C2E] text-zinc-950 dark:text-white shadow-xs active:scale-[0.95] cursor-pointer'
            }`}
          >
            ±
          </button>
        )}

        <button
          type="button"
          onClick={() => handleKeyPress('0')}
          className={`flex ${keyHeight} items-center justify-center rounded-2xl bg-white dark:bg-[#2C2C2E] text-xl font-medium text-zinc-950 dark:text-white shadow-xs transition-all duration-100 active:scale-[0.95] hover:bg-zinc-100 dark:hover:bg-[#3A3A3C] font-mono-num cursor-pointer`}
        >
          0
        </button>

        <button
          type="button"
          onClick={() => handleKeyPress('.')}
          className={`flex ${keyHeight} items-center justify-center rounded-2xl bg-white dark:bg-[#2C2C2E] text-xl font-medium text-zinc-950 dark:text-white shadow-xs transition-all duration-100 active:scale-[0.95] hover:bg-zinc-100 dark:hover:bg-[#3A3A3C] font-mono-num cursor-pointer`}
        >
          ,
        </button>
      </div>

      {/* Perfectly Balanced 50/50 Bottom Row: AC | Xóa lùi */}
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => handleKeyPress('AC')}
          className={`flex ${keyHeight} items-center justify-center rounded-2xl bg-zinc-300 dark:bg-[#505054] text-base font-semibold text-zinc-950 dark:text-white transition-all duration-100 active:scale-[0.95] hover:brightness-105 cursor-pointer`}
        >
          AC
        </button>
        <button
          type="button"
          onClick={() => handleKeyPress('⌫')}
          aria-label="Xóa lùi"
          className={`flex ${keyHeight} items-center justify-center gap-1.5 rounded-2xl bg-zinc-300 dark:bg-[#505054] text-sm font-semibold text-zinc-950 dark:text-white transition-all duration-100 active:scale-[0.95] hover:brightness-105 cursor-pointer`}
        >
          <Delete className="h-4 w-4" />
          <span>Xóa lùi</span>
        </button>
      </div>
    </div>
  );

  if (isLandscape) {
    return (
      <div className="grid flex-1 min-h-0 grid-cols-[1.05fr_1fr] items-center gap-4">
        <div className="overflow-y-auto ios-scroll max-h-full pr-1">{converterCards}</div>
        <div className="flex flex-col justify-center">{numericKeypad}</div>
      </div>
    );
  }

  return (
    <div className="flex flex-1 min-h-0 flex-col justify-between gap-2.5 overflow-y-auto ios-scroll">
      {converterCards}
      <div className="mt-auto shrink-0 pt-1">{numericKeypad}</div>
    </div>
  );
};
