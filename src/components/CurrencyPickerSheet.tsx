import React, {useEffect, useMemo, useRef, useState} from 'react';
import {Check, Search, X} from 'lucide-react';
import {CurrencyInfo, normalizeSearchText} from '../utils/currencyService';

interface CurrencyPickerSheetProps {
  open: boolean;
  title: string;
  currencies: CurrencyInfo[];
  selectedCode: string;
  onSelect: (code: string) => void;
  onClose: () => void;
}

export const CurrencyPickerSheet: React.FC<CurrencyPickerSheetProps> = ({
  open,
  title,
  currencies,
  selectedCode,
  onSelect,
  onClose,
}) => {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      const timer = setTimeout(() => inputRef.current?.focus(), 60);
      return () => clearTimeout(timer);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const filteredCurrencies = useMemo(() => {
    const trimmed = normalizeSearchText(query.trim());
    if (!trimmed) return currencies;
    return currencies.filter((c) => {
      const codeNorm = normalizeSearchText(c.code);
      const nameNorm = normalizeSearchText(c.name);
      const symNorm = normalizeSearchText(c.symbol);
      return (
        codeNorm.includes(trimmed) ||
        nameNorm.includes(trimmed) ||
        symNorm.includes(trimmed)
      );
    });
  }, [currencies, query]);

  if (!open) return null;

  return (
    <div
      className="absolute inset-0 z-30 flex items-end bg-black/60 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
    >
      <div
        className="flex h-[82%] w-full flex-col rounded-t-3xl bg-white dark:bg-[#1C1C1E] border-t border-zinc-200 dark:border-zinc-800 p-4 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto mb-2.5 h-1.5 w-10 shrink-0 rounded-full bg-zinc-300 dark:bg-zinc-700" />

        <div className="flex items-center justify-between gap-2 pb-2.5">
          <div className="min-w-0">
            <h2 className="text-base font-bold tracking-tight text-zinc-950 dark:text-white truncate">
              {title}
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              {filteredCurrencies.length} / {currencies.length} đơn vị tiền tệ thế giới
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng danh sách tiền tệ"
            className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Search Field */}
        <div className="relative mb-3 shrink-0">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400"
            aria-hidden="true"
          />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm mã hoặc tên (VD: USD, Yên, Lào, EUR...)"
            className="h-11 w-full rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-100/90 dark:bg-[#2C2C2E] pl-9 pr-9 text-sm text-zinc-950 dark:text-white placeholder:text-zinc-400 outline-none focus:border-[#EA7600] dark:focus:border-[#FF9F0A]"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Xóa từ khóa tìm kiếm"
              className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* Scrollable World Currencies List */}
        <div className="ios-scroll flex-1 min-h-0 overflow-y-auto divide-y divide-zinc-100 dark:divide-zinc-800/80">
          {filteredCurrencies.length === 0 ? (
            <div className="py-12 text-center text-sm text-zinc-500 dark:text-zinc-400">
              Không tìm thấy tiền tệ phù hợp với “{query}”.
            </div>
          ) : (
            filteredCurrencies.map((currency) => {
              const isSelected = currency.code === selectedCode;
              return (
                <button
                  key={currency.code}
                  type="button"
                  onClick={() => {
                    onSelect(currency.code);
                    onClose();
                  }}
                  className={`flex min-h-[48px] w-full items-center justify-between gap-3 px-2 py-2.5 text-left transition-colors rounded-lg cursor-pointer ${
                    isSelected
                      ? 'bg-[#EA7600]/10 dark:bg-[#FF9F0A]/15'
                      : 'hover:bg-zinc-100/80 dark:hover:bg-zinc-800/60'
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="w-11 shrink-0 font-mono-num text-sm font-bold text-zinc-950 dark:text-white">
                      {currency.code}
                    </span>
                    <div className="min-w-0">
                      <div className="truncate text-sm font-medium text-zinc-900 dark:text-zinc-100">
                        {currency.name}
                      </div>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <span className="font-mono-num text-xs text-zinc-500 dark:text-zinc-400">
                      {currency.symbol}
                    </span>
                    {isSelected && (
                      <Check className="h-4 w-4 text-[#EA7600] dark:text-[#FF9F0A]" />
                    )}
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
