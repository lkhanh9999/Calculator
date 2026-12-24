import React, {useCallback, useEffect, useMemo, useState} from 'react';
import {
  ArrowLeftRight,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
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
import {AngleMode, evaluateExpression, formatNumber} from '../utils/mathEngine';
import {convertUnitValue, UNIT_CATEGORIES, UnitCategoryId} from '../utils/unitConverter';

type ConverterCategoryId = 'currency' | UnitCategoryId;

export interface CurrencyPickerRequest {
  side: 'from' | 'to';
  selectedCode: string;
  currencies: CurrencyInfo[];
  onSelect: (code: string) => void;
}

interface UnifiedConverterPanelProps {
  calculatorExpression: string;
  angleMode: AngleMode;
  onApplyValueToCalculator: (formattedRaw: string) => void;
  onTap: () => void;
  onOpenCurrencyPicker?: (req: CurrencyPickerRequest) => void;
}

export const UnifiedConverterPanel: React.FC<UnifiedConverterPanelProps> = ({
  calculatorExpression,
  angleMode,
  onApplyValueToCalculator,
  onTap,
  onOpenCurrencyPicker,
}) => {
  const [categoryId, setCategoryId] = useState<ConverterCategoryId>('currency');
  const [fromId, setFromId] = useState<string>('VND');
  const [toId, setToId] = useState<string>('USD');
  const [expanded, setExpanded] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);

  const [fxData, setFxData] = useState<ExchangeRatesData | null>(() => getCachedExchangeRates());
  const [fxLoading, setFxLoading] = useState<boolean>(false);
  const [fxError, setFxError] = useState<string | null>(null);
  const [useCustomRate, setUseCustomRate] = useState<boolean>(false);
  const [customRateInput, setCustomRateInput] = useState<string>('');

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
      setFxError(
        err instanceof Error ? err.message : 'Không thể tải tỷ giá trực tuyến.',
      );
    } finally {
      setFxLoading(false);
    }
  }, []);

  useEffect(() => {
    if (categoryId === 'currency' && !fxData) {
      void refreshRates();
    }
  }, [categoryId, fxData, refreshRates]);

  const currentNumericValue = useMemo(() => {
    try {
      const clean = calculatorExpression.replace(/,/g, '').trim();
      if (!clean) return 0;
      const opens = (clean.match(/\(/g) || []).length;
      const closes = (clean.match(/\)/g) || []).length;
      const balanced = opens > closes ? `${clean}${')'.repeat(opens - closes)}` : clean;
      const val = evaluateExpression(balanced, angleMode);
      return Number.isFinite(val) ? val : 0;
    } catch {
      const fallback = Number(calculatorExpression.replace(/[^0-9.-]/g, ''));
      return Number.isFinite(fallback) ? fallback : 0;
    }
  }, [calculatorExpression, angleMode]);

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
    } else {
      const cat = UNIT_CATEGORIES.find((c) => c.id === nextId);
      if (cat && cat.units.length >= 2) {
        setFromId(cat.units[0].id);
        setToId(cat.units[1].id);
      }
    }
  };

  const handleSwap = () => {
    onTap();
    setFromId(toId);
    setToId(fromId);
  };

  const customRateNumber = useMemo(() => {
    const parsed = Number(customRateInput.replace(/,/g, ''));
    return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
  }, [customRateInput]);

  const convertedNumeric = useMemo(() => {
    if (categoryId === 'currency') {
      if (useCustomRate && customRateNumber !== null) {
        return currentNumericValue * customRateNumber;
      }
      if (!fxData) return null;
      return convertCurrencyAmount(currentNumericValue, fromId, toId, fxData.rates);
    }
    return convertUnitValue(categoryId, fromId, toId, currentNumericValue);
  }, [categoryId, fromId, toId, currentNumericValue, fxData, useCustomRate, customRateNumber]);

  const convertedDisplay = useMemo(() => {
    if (convertedNumeric === null) return '—';
    if (categoryId === 'currency') {
      return formatCurrencyResult(convertedNumeric, toId);
    }
    return formatNumber(convertedNumeric);
  }, [convertedNumeric, categoryId, toId]);

  const inputDisplay = useMemo(() => {
    if (categoryId === 'currency') {
      return formatCurrencyResult(currentNumericValue, fromId);
    }
    return formatNumber(currentNumericValue);
  }, [currentNumericValue, categoryId, fromId]);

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

  const fromLabel =
    categoryId === 'currency'
      ? fromId
      : (activeUnitCategory?.units.find((u) => u.id === fromId)?.symbol ?? fromId);

  const toLabel =
    categoryId === 'currency'
      ? toId
      : (activeUnitCategory?.units.find((u) => u.id === toId)?.symbol ?? toId);

  const currentCategoryLabel =
    categoryId === 'currency'
      ? `Tiền tệ (${allWorldCurrencies.length})`
      : (activeUnitCategory?.label ?? 'Đơn vị');

  const handleCopyConverted = async () => {
    if (convertedDisplay === '—') return;
    try {
      await navigator.clipboard.writeText(convertedDisplay.replace(/,/g, ''));
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Ignore clipboard failure
    }
  };

  const fromCurrencyInfo = categoryId === 'currency' ? getCurrencyInfo(fromId) : null;
  const toCurrencyInfo = categoryId === 'currency' ? getCurrencyInfo(toId) : null;

  return (
    <div className="shrink-0 rounded-2xl border border-zinc-200/90 dark:border-zinc-800/90 bg-white dark:bg-[#161618] p-2.5 sm:p-3">
      {/* Row 1: Balanced 3-Column Unit Selector Bar (From | Swap | To) */}
      <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-1.5">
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
            className="flex h-9 w-full min-w-0 items-center justify-between gap-1 rounded-xl bg-zinc-100 dark:bg-[#242426] px-2.5 text-xs font-semibold text-zinc-950 dark:text-white hover:bg-zinc-200/70 dark:hover:bg-[#323236] transition-colors cursor-pointer"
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
            className="h-9 w-full min-w-0 rounded-xl bg-zinc-100 dark:bg-[#242426] px-2.5 text-xs font-semibold text-zinc-950 dark:text-white outline-none focus-visible:ring-2 focus-visible:ring-[#EA7600] truncate cursor-pointer"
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
          onClick={handleSwap}
          aria-label="Đảo chiều quy đổi"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-zinc-100 dark:bg-[#242426] text-[#EA7600] hover:bg-zinc-200 dark:hover:bg-[#323236] active:scale-90 transition-all cursor-pointer"
        >
          <ArrowLeftRight className="h-3.5 w-3.5" />
        </button>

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
            className="flex h-9 w-full min-w-0 items-center justify-between gap-1 rounded-xl bg-zinc-100 dark:bg-[#242426] px-2.5 text-xs font-semibold text-zinc-950 dark:text-white hover:bg-zinc-200/70 dark:hover:bg-[#323236] transition-colors cursor-pointer"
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
            className="h-9 w-full min-w-0 rounded-xl bg-zinc-100 dark:bg-[#242426] px-2.5 text-xs font-semibold text-zinc-950 dark:text-white outline-none focus-visible:ring-2 focus-visible:ring-[#EA7600] truncate cursor-pointer"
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
      </div>

      {/* Row 2: Live Conversion Readout + Category Expand Toggle */}
      <div className="mt-2 flex items-center justify-between gap-2 border-t border-zinc-200/70 dark:border-zinc-800/80 pt-2">
        <button
          type="button"
          onClick={() => {
            if (convertedNumeric !== null) {
              onTap();
              onApplyValueToCalculator(String(Number(convertedNumeric.toPrecision(12))));
            }
          }}
          title="Chạm để đưa kết quả quy đổi lên màn hình tính"
          className="flex min-w-0 flex-1 items-baseline justify-between gap-2 rounded-lg px-1 py-0.5 text-left hover:bg-zinc-100 dark:hover:bg-[#242426] transition-colors cursor-pointer"
        >
          <span className="truncate text-[11px] text-zinc-500 dark:text-zinc-400 font-mono-num">
            {inputDisplay} {fromLabel} =
          </span>
          <span className="shrink-0 text-sm font-bold text-[#EA7600] dark:text-[#FF9F0A] font-mono-num">
            {convertedDisplay} {toLabel}
          </span>
        </button>

        <button
          type="button"
          onClick={() => {
            onTap();
            setExpanded((prev) => !prev);
          }}
          aria-expanded={expanded}
          aria-label={expanded ? 'Thu gọn danh mục quy đổi' : 'Mở rộng danh mục quy đổi'}
          className="inline-flex h-8 shrink-0 items-center gap-1 rounded-lg bg-zinc-100 dark:bg-[#242426] px-2 text-[11px] font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-[#323236] transition-colors whitespace-nowrap cursor-pointer"
        >
          <span>{currentCategoryLabel}</span>
          {expanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
        </button>
      </div>

      {/* Expandable Unit Categories & Exchange Rate Controls */}
      {expanded && (
        <div className="mt-2.5 space-y-2 border-t border-zinc-200/80 dark:border-zinc-800 pt-2.5">
          <div className="ios-scroll flex items-center gap-1.5 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => handleCategoryChange('currency')}
              className={`min-h-[34px] rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                categoryId === 'currency'
                  ? 'bg-[#EA7600] text-white'
                  : 'bg-zinc-100 dark:bg-[#242426] text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-[#323236]'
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
                    : 'bg-zinc-100 dark:bg-[#242426] text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-[#323236]'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-zinc-600 dark:text-zinc-400">
            <div className="font-mono-num">
              {categoryId === 'currency' ? (
                fxLoading ? (
                  <span>Đang cập nhật tỷ giá...</span>
                ) : rateSummary ? (
                  <span>{rateSummary}</span>
                ) : fxError ? (
                  <span className="text-red-600 dark:text-red-400">{fxError}</span>
                ) : (
                  <span>Chưa có dữ liệu tỷ giá</span>
                )
              ) : (
                <span>Đang quy đổi theo số trên máy tính</span>
              )}
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => void handleCopyConverted()}
                className="inline-flex min-h-[32px] items-center gap-1 rounded-lg bg-zinc-100 dark:bg-[#242426] px-2 py-1 text-[11px] font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-[#323236] whitespace-nowrap cursor-pointer"
              >
                {copied ? (
                  <Check className="h-3 w-3 text-emerald-500" />
                ) : (
                  <Copy className="h-3 w-3" />
                )}
                <span>{copied ? 'Đã chép' : 'Chép'}</span>
              </button>

              {categoryId === 'currency' && (
                <>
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
                    className={`inline-flex min-h-[32px] items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium whitespace-nowrap cursor-pointer ${
                      useCustomRate
                        ? 'bg-[#EA7600]/15 text-[#EA7600] dark:text-[#FF9F0A]'
                        : 'bg-zinc-100 dark:bg-[#242426] text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-[#323236]'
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
                    className="inline-flex min-h-[32px] items-center gap-1 rounded-lg bg-zinc-100 dark:bg-[#242426] px-2 py-1 text-[11px] font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-[#323236] whitespace-nowrap cursor-pointer disabled:opacity-50"
                  >
                    <RefreshCw className={`h-3 w-3 ${fxLoading ? 'animate-spin' : ''}`} />
                    <span>Mới nhất</span>
                  </button>
                </>
              )}
            </div>
          </div>

          {categoryId === 'currency' && useCustomRate && (
            <div className="flex items-center gap-2 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-[#111113] px-3 py-1.5 text-xs">
              <label htmlFor="unified-custom-fx" className="text-zinc-500 dark:text-zinc-400 whitespace-nowrap">
                1 {fromId} =
              </label>
              <input
                id="unified-custom-fx"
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
        </div>
      )}
    </div>
  );
};
