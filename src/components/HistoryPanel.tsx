import React from 'react';
import {Clock, Trash2} from 'lucide-react';
import {formatExpressionGrouping, formatStoredResult} from '../utils/mathEngine';

export interface HistoryItem {
  id: string;
  expression: string;
  result: string;
  timestamp: number;
}

interface HistoryPanelProps {
  items: HistoryItem[];
  onSelectResult: (item: HistoryItem) => void;
  onClearAll: () => void;
  onDeleteItem: (id: string) => void;
}

function formatTime(ts: number): string {
  try {
    return new Intl.DateTimeFormat('vi-VN', {
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(ts));
  } catch {
    return '';
  }
}

export const HistoryPanel: React.FC<HistoryPanelProps> = ({
  items,
  onSelectResult,
  onClearAll,
  onDeleteItem,
}) => {
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between gap-4 border-b border-zinc-200 dark:border-zinc-800 pb-3.5">
        <div className="flex items-center gap-2">
          <Clock className="h-4 w-4 text-[#EA7600]" aria-hidden="true" />
          <h2 className="text-base font-semibold text-zinc-950 dark:text-white tracking-tight">
            Lịch sử phép tính
          </h2>
          <span className="text-xs text-zinc-500 dark:text-zinc-400 font-mono-num">
            · {items.length}
          </span>
        </div>

        {items.length > 0 && (
          <button
            type="button"
            onClick={onClearAll}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium text-red-600 dark:text-red-400 hover:bg-red-500/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Xóa tất cả</span>
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center py-12 text-center">
          <Clock className="h-8 w-8 text-zinc-300 dark:text-zinc-700 mb-3" aria-hidden="true" />
          <p className="text-sm font-medium text-zinc-600 dark:text-zinc-400">
            Chưa có phép tính nào
          </p>
          <p className="mt-1 max-w-[240px] text-xs text-zinc-500 dark:text-zinc-500">
            Nhấn dấu = để lưu phép tính. Chạm vào một dòng để tái sử dụng kết quả.
          </p>
        </div>
      ) : (
        <ul className="ios-scroll flex-1 divide-y divide-zinc-200/80 dark:divide-zinc-800/80 overflow-y-auto pr-1">
          {items.map((item) => (
            <li key={item.id} className="group flex items-center justify-between gap-2 py-2.5">
              <button
                type="button"
                onClick={() => onSelectResult(item)}
                className="flex min-h-[48px] flex-1 flex-col items-end justify-center rounded-xl px-3 py-2 text-right transition-colors hover:bg-zinc-100 dark:hover:bg-zinc-800/70 active:bg-zinc-200 dark:active:bg-zinc-800 cursor-pointer"
              >
                <div className="flex w-full items-start justify-between gap-3">
                  <span className="shrink-0 pt-0.5 text-[11px] text-zinc-400 dark:text-zinc-500 font-mono-num">
                    {formatTime(item.timestamp)}
                  </span>
                  <span className="min-w-0 break-all text-right text-xs leading-snug text-zinc-500 dark:text-zinc-400 font-mono-num">
                    {formatExpressionGrouping(item.expression)} =
                  </span>
                </div>
                <span className="mt-0.5 text-lg font-semibold text-zinc-950 dark:text-white font-mono-num">
                  {formatStoredResult(item.result)}
                </span>
              </button>

              <button
                type="button"
                onClick={() => onDeleteItem(item.id)}
                aria-label={`Xóa phép tính ${item.expression}`}
                className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-zinc-400 opacity-70 sm:opacity-0 sm:group-hover:opacity-100 hover:bg-red-500/10 hover:text-red-500 transition-all cursor-pointer"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
