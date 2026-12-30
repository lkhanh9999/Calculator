import React, {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {
  Check,
  Copy,
  History,
  RotateCw,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {CalcMode, CalculatorKeypad} from './CalculatorKeypad';
import {CurrencyPickerSheet} from './CurrencyPickerSheet';
import {CurrencyPickerRequest, CurrencyTabView} from './CurrencyTabView';
import {HistoryItem, HistoryPanel} from './HistoryPanel';
import {playTapFeedback} from '../utils/hapticAudio';
import {
  AngleMode,
  evaluateExpression,
  formatExpressionGrouping,
  formatNumber,
  parseStoredResult,
  unformatDisplayNumber,
} from '../utils/mathEngine';

const TAB_STORAGE_KEY = 'ios_calc_tab_v1';
const OPERATORS = new Set(['+', '−', '×', '÷', '^']);

function formatSymbolsOnly(expr: string): string {
  return expr
    .replace(/,/g, '')
    .replace(/sqrt\(/g, '√(')
    .replace(/cbrt\(/g, '∛(')
    .replace(/asin\(/g, 'sin⁻¹(')
    .replace(/acos\(/g, 'cos⁻¹(')
    .replace(/atan\(/g, 'tan⁻¹(');
}

function formatLiveDisplay(expr: string): string {
  if (!expr) return '0';
  return formatExpressionGrouping(expr)
    .replace(/sqrt\(/g, '√(')
    .replace(/cbrt\(/g, '∛(')
    .replace(/asin\(/g, 'sin⁻¹(')
    .replace(/acos\(/g, 'cos⁻¹(')
    .replace(/atan\(/g, 'tan⁻¹(');
}

function hasTopLevelAddSub(expr: string): boolean {
  let depth = 0;
  for (let i = 0; i < expr.length; i++) {
    const ch = expr[i];
    if (ch === '(') depth++;
    else if (ch === ')') depth = Math.max(0, depth - 1);
    else if (depth === 0 && i > 0 && (ch === '+' || ch === '−' || ch === '-')) {
      return true;
    }
  }
  return false;
}

function mergeChainedExpression(
  prevExpr: string,
  prevResult: string,
  currentExpr: string,
): string {
  if (!prevExpr || !prevResult || !currentExpr.startsWith(prevResult)) {
    return currentExpr;
  }
  if (currentExpr.length <= prevResult.length) {
    return currentExpr;
  }
  const suffix = currentExpr.slice(prevResult.length);
  const firstChar = suffix[0];
  if (!['+', '−', '-', '×', '÷', '^', '!', '%'].includes(firstChar)) {
    return currentExpr;
  }
  if (['×', '÷', '^', '!', '%'].includes(firstChar) && hasTopLevelAddSub(prevExpr)) {
    return `(${prevExpr})${suffix}`;
  }
  return `${prevExpr}${suffix}`;
}

interface CalculatorAppViewProps {
  history: HistoryItem[];
  onAddHistory: (item: HistoryItem) => void;
  onUpdateHistory: (item: HistoryItem) => void;
  onClearHistory: () => void;
  onDeleteHistoryItem: (id: string) => void;
  selectedHistoryItem: HistoryItem | null;
  onConsumeSelectedHistory: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  compact?: boolean;
  isLandscape?: boolean;
  onToggleLandscape?: () => void;
  keyboardActive?: boolean;
  onCloseToHome?: () => void;
}

export const CalculatorAppView: React.FC<CalculatorAppViewProps> = ({
  history,
  onAddHistory,
  onUpdateHistory,
  onClearHistory,
  onDeleteHistoryItem,
  selectedHistoryItem,
  onConsumeSelectedHistory,
  soundEnabled,
  onToggleSound,
  compact = false,
  isLandscape = false,
  onToggleLandscape,
  keyboardActive = true,
  onCloseToHome,
}) => {
  const [activeTab, setActiveTab] = useState<CalcMode>(() => {
    try {
      const saved = localStorage.getItem(TAB_STORAGE_KEY);
      if (saved === 'basic' || saved === 'scientific' || saved === 'convert') {
        return saved;
      }
      return 'basic';
    } catch {
      return 'basic';
    }
  });
  const [angleMode, setAngleMode] = useState<AngleMode>('deg');
  const [secondFunc, setSecondFunc] = useState(false);

  const [expression, setExpression] = useState<string>('0');
  const [evaluatedExpr, setEvaluatedExpr] = useState<string>('');
  const [justEvaluated, setJustEvaluated] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [memory, setMemory] = useState<number>(0);
  const [hasMemory, setHasMemory] = useState<boolean>(false);

  const [historySheetOpen, setHistorySheetOpen] = useState<boolean>(false);
  const [currencyPickerReq, setCurrencyPickerReq] = useState<CurrencyPickerRequest | null>(null);
  const [copied, setCopied] = useState<boolean>(false);

  const touchStartX = useRef<number | null>(null);
  const activeHistoryIdRef = useRef<string | null>(null);
  const activeChainExprRef = useRef<string>('');
  const activeChainResultRef = useRef<string>('');

  const resetActiveHistoryChain = useCallback(() => {
    activeHistoryIdRef.current = null;
    activeChainExprRef.current = '';
    activeChainResultRef.current = '';
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(TAB_STORAGE_KEY, activeTab);
    } catch {
      // Ignore storage error
    }
  }, [activeTab]);

  useEffect(() => {
    if (!selectedHistoryItem) return;
    const clean = parseStoredResult(selectedHistoryItem.result);
    setExpression(clean);
    setEvaluatedExpr(formatLiveDisplay(selectedHistoryItem.expression));
    setJustEvaluated(true);
    setErrorMsg(null);
    resetActiveHistoryChain();
    if (activeTab === 'convert') {
      setActiveTab('basic');
    }
    onConsumeSelectedHistory();
  }, [selectedHistoryItem, onConsumeSelectedHistory, activeTab, resetActiveHistoryChain]);

  const tap = useCallback(
    (kind: 'digit' | 'operator' | 'equals' | 'clear' = 'digit') => {
      if (soundEnabled) {
        playTapFeedback(kind);
      }
    },
    [soundEnabled],
  );

  const livePreview = useMemo(() => {
    if (errorMsg || justEvaluated) return null;
    const hasOperator = /[+−×÷^()]|sin|cos|tan|ln|log|sqrt|cbrt|!|%/.test(
      expression.replace(/^-/, ''),
    );
    if (!hasOperator) return null;
    try {
      const opens = (expression.match(/\(/g) || []).length;
      const closes = (expression.match(/\)/g) || []).length;
      const balanced =
        opens > closes ? `${expression}${')'.repeat(opens - closes)}` : expression;
      const val = evaluateExpression(balanced, angleMode);
      return formatNumber(val);
    } catch {
      return null;
    }
  }, [expression, angleMode, errorMsg, justEvaluated]);

  const activeOperator = useMemo(() => {
    const lastChar = expression.slice(-1);
    return OPERATORS.has(lastChar) ? lastChar : null;
  }, [expression]);

  const handleDigit = useCallback(
    (digit: string) => {
      tap('digit');
      setErrorMsg(null);
      if (justEvaluated) {
        setExpression(digit);
        setEvaluatedExpr('');
        setJustEvaluated(false);
        return;
      }
      setExpression((prev) => {
        if (prev === '0') return digit;
        if (/(?:[+−×÷^(]|^)0$/.test(prev)) {
          return `${prev.slice(0, -1)}${digit}`;
        }
        return `${prev}${digit}`;
      });
    },
    [justEvaluated, tap],
  );

  const handleAppendTripleZero = useCallback(() => {
    tap('digit');
    setErrorMsg(null);
    if (justEvaluated) {
      setJustEvaluated(false);
      setEvaluatedExpr('');
    }
    setExpression((prev) => {
      if (prev === '0') return '0';
      if (/[0-9]$/.test(prev)) return `${prev}000`;
      return prev;
    });
  }, [justEvaluated, tap]);

  const handleDecimal = useCallback(() => {
    tap('digit');
    setErrorMsg(null);
    if (justEvaluated) {
      setExpression('0.');
      setEvaluatedExpr('');
      setJustEvaluated(false);
      return;
    }
    setExpression((prev) => {
      const lastSegment = prev.split(/[+−×÷^()]/).pop() ?? '';
      if (lastSegment.includes('.')) return prev;
      if (prev === '' || /[+−×÷^(]$/.test(prev)) {
        return `${prev}0.`;
      }
      return `${prev}.`;
    });
  }, [justEvaluated, tap]);

  const handleOperator = useCallback(
    (op: '+' | '−' | '×' | '÷' | '^') => {
      tap('operator');
      setErrorMsg(null);
      setJustEvaluated(false);
      setExpression((prev) => {
        const cleanPrev = prev.replace(/,/g, '');
        const last = cleanPrev.slice(-1);
        if (OPERATORS.has(last)) {
          return `${cleanPrev.slice(0, -1)}${op}`;
        }
        if (cleanPrev === '' || cleanPrev === '(') {
          return op === '−' ? '-' : cleanPrev;
        }
        return `${cleanPrev}${op}`;
      });
    },
    [tap],
  );

  const handleClear = useCallback(() => {
    tap('clear');
    setExpression('0');
    setEvaluatedExpr('');
    setJustEvaluated(false);
    setErrorMsg(null);
    resetActiveHistoryChain();
  }, [resetActiveHistoryChain, tap]);

  const handleBackspace = useCallback(() => {
    tap('clear');
    setErrorMsg(null);
    if (justEvaluated) {
      setJustEvaluated(false);
      setEvaluatedExpr('');
    }
    setExpression((prev) => {
      if (prev.length <= 1) return '0';
      const fnMatch = prev.match(/(asin|acos|atan|sqrt|cbrt|sin|cos|tan|log|ln)\($/);
      if (fnMatch) {
        const next = prev.slice(0, -fnMatch[0].length);
        return next || '0';
      }
      return prev.slice(0, -1);
    });
  }, [justEvaluated, tap]);

  const handlePercent = useCallback(() => {
    tap('operator');
    setErrorMsg(null);
    setJustEvaluated(false);
    setExpression((prev) => {
      if (/[0-9)πe]$/.test(prev)) {
        return `${prev}%`;
      }
      return prev;
    });
  }, [tap]);

  const handleToggleSign = useCallback(() => {
    tap('operator');
    setErrorMsg(null);
    if (justEvaluated) {
      setJustEvaluated(false);
      setEvaluatedExpr('');
    }
    setExpression((prev) => {
      const clean = prev.replace(/,/g, '');
      if (clean === '0') return '0';
      if (/^-?[0-9.]+$/.test(clean)) {
        return clean.startsWith('-') ? clean.slice(1) : `-${clean}`;
      }
      const match = clean.match(/^(.*?)(\(-([0-9.]+)\)|([0-9.]+))$/);
      if (match) {
        const prefix = match[1];
        if (match[3]) return `${prefix}${match[3]}`;
        if (match[4]) return `${prefix}(-${match[4]})`;
      }
      return `-(${clean})`;
    });
  }, [justEvaluated, tap]);

  const handleParen = useCallback(
    (p: '(' | ')') => {
      tap('operator');
      setErrorMsg(null);
      if (justEvaluated && p === '(') {
        setExpression('(');
        setEvaluatedExpr('');
        setJustEvaluated(false);
        return;
      }
      setJustEvaluated(false);
      setExpression((prev) => {
        if (p === '(' && prev === '0') return '(';
        return `${prev}${p}`;
      });
    },
    [justEvaluated, tap],
  );

  const handleConstant = useCallback(
    (c: 'π' | 'e') => {
      tap('digit');
      setErrorMsg(null);
      if (justEvaluated) {
        setExpression(c);
        setEvaluatedExpr('');
        setJustEvaluated(false);
        return;
      }
      setExpression((prev) => (prev === '0' ? c : `${prev}${c}`));
    },
    [justEvaluated, tap],
  );

  const handleFunction = useCallback(
    (fn: string) => {
      tap('operator');
      setErrorMsg(null);
      const wrapOrInsert = (prefix: string, suffix = '') => {
        if (justEvaluated) {
          setJustEvaluated(false);
          setEvaluatedExpr('');
          setExpression(`${prefix}${expression.replace(/,/g, '')}${suffix}`);
          return;
        }
        setExpression((prev) => {
          if (prev === '0') return suffix ? `0${suffix}` : prefix;
          return suffix ? `${prev}${suffix}` : `${prev}${prefix}`;
        });
      };

      switch (fn) {
        case 'x2':
          wrapOrInsert('', '^2');
          break;
        case 'x3':
          wrapOrInsert('', '^3');
          break;
        case 'ex':
          if (justEvaluated || expression === '0') {
            setExpression('e^');
            setJustEvaluated(false);
          } else {
            setExpression((prev) => `${prev}e^`);
          }
          break;
        case '10x':
          if (justEvaluated || expression === '0') {
            setExpression('10^');
            setJustEvaluated(false);
          } else {
            setExpression((prev) => `${prev}10^`);
          }
          break;
        case 'inv':
          setJustEvaluated(false);
          setExpression((prev) => (prev === '0' ? '1÷' : `1÷(${prev})`));
          break;
        case 'fact':
          setJustEvaluated(false);
          setExpression((prev) => `${prev}!`);
          break;
        case 'sqrt':
        case 'cbrt':
        case 'ln':
        case 'log':
        case 'sin':
        case 'cos':
        case 'tan':
        case 'asin':
        case 'acos':
        case 'atan':
          if (justEvaluated) {
            setJustEvaluated(false);
            setEvaluatedExpr('');
            setExpression(`${fn}(${expression.replace(/,/g, '')})`);
          } else {
            setExpression((prev) => (prev === '0' ? `${fn}(` : `${prev}${fn}(`));
          }
          break;
      }
    },
    [expression, justEvaluated, tap],
  );

  const handleRandom = useCallback(() => {
    tap('digit');
    setErrorMsg(null);
    const r = Number(Math.random().toFixed(6)).toString();
    if (justEvaluated || expression === '0') {
      setExpression(r);
      setJustEvaluated(false);
      setEvaluatedExpr('');
    } else {
      setExpression((prev) => `${prev}${r}`);
    }
  }, [expression, justEvaluated, tap]);

  const handleScientificExp = useCallback(() => {
    tap('operator');
    setErrorMsg(null);
    setJustEvaluated(false);
    setExpression((prev) => (/[0-9)]$/.test(prev) ? `${prev}×10^` : prev));
  }, [tap]);

  const handleEquals = useCallback(() => {
    tap('equals');
    try {
      const cleanInput = expression.replace(/,/g, '');
      const opens = (cleanInput.match(/\(/g) || []).length;
      const closes = (cleanInput.match(/\)/g) || []).length;
      const balanced =
        opens > closes ? `${cleanInput}${')'.repeat(opens - closes)}` : cleanInput;

      const value = evaluateExpression(balanced, angleMode);
      const rawResult = String(value);

      const symbolExpr = formatSymbolsOnly(balanced);
      setEvaluatedExpr(formatLiveDisplay(balanced));
      setExpression(rawResult);
      setJustEvaluated(true);
      setErrorMsg(null);

      if (balanced !== rawResult) {
        const activeId = activeHistoryIdRef.current;
        const activeExists =
          activeId !== null && history.length > 0 && history[0].id === activeId;

        if (activeExists && activeId) {
          const mergedExpr = mergeChainedExpression(
            activeChainExprRef.current,
            activeChainResultRef.current,
            symbolExpr,
          );
          onUpdateHistory({
            id: activeId,
            expression: mergedExpr,
            result: rawResult,
            timestamp: Date.now(),
          });
          activeChainExprRef.current = mergedExpr;
          activeChainResultRef.current = rawResult;
        } else {
          const newItem: HistoryItem = {
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            expression: symbolExpr,
            result: rawResult,
            timestamp: Date.now(),
          };
          onAddHistory(newItem);
          activeHistoryIdRef.current = newItem.id;
          activeChainExprRef.current = symbolExpr;
          activeChainResultRef.current = rawResult;
        }
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Lỗi biểu thức');
    }
  }, [angleMode, expression, history, onAddHistory, onUpdateHistory, tap]);

  const handleMemory = useCallback(
    (action: 'MC' | 'M+' | 'M-' | 'MR') => {
      tap('operator');
      if (action === 'MC') {
        setMemory(0);
        setHasMemory(false);
        return;
      }
      if (action === 'MR') {
        if (!hasMemory) return;
        const memStr = String(memory);
        setErrorMsg(null);
        if (justEvaluated || expression === '0') {
          setExpression(memStr);
          setJustEvaluated(false);
        } else {
          setExpression((prev) => `${prev}${memStr}`);
        }
        return;
      }
      try {
        const current = evaluateExpression(expression.replace(/,/g, ''), angleMode);
        setMemory((prev) => (action === 'M+' ? prev + current : prev - current));
        setHasMemory(true);
      } catch {
        setErrorMsg('Không thể lưu giá trị lỗi');
      }
    },
    [angleMode, expression, hasMemory, justEvaluated, memory, tap],
  );

  useEffect(() => {
    if (!keyboardActive || activeTab === 'convert') return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'SELECT')) {
        return;
      }
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const k = e.key;
      if (/^[0-9]$/.test(k)) {
        e.preventDefault();
        handleDigit(k);
      } else if (k === '.' || k === ',') {
        e.preventDefault();
        handleDecimal();
      } else if (k === '+') {
        e.preventDefault();
        handleOperator('+');
      } else if (k === '-') {
        e.preventDefault();
        handleOperator('−');
      } else if (k === '*') {
        e.preventDefault();
        handleOperator('×');
      } else if (k === '/') {
        e.preventDefault();
        handleOperator('÷');
      } else if (k === '^') {
        e.preventDefault();
        handleOperator('^');
      } else if (k === '%') {
        e.preventDefault();
        handlePercent();
      } else if (k === '(' || k === ')') {
        e.preventDefault();
        handleParen(k);
      } else if (k === 'Enter' || k === '=') {
        e.preventDefault();
        handleEquals();
      } else if (k === 'Backspace') {
        e.preventDefault();
        handleBackspace();
      } else if (k === 'Escape' || k === 'Delete') {
        e.preventDefault();
        handleClear();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    keyboardActive,
    activeTab,
    handleBackspace,
    handleClear,
    handleDecimal,
    handleDigit,
    handleEquals,
    handleOperator,
    handleParen,
    handlePercent,
  ]);

  const displayText = useMemo(() => {
    if (justEvaluated) {
      const n = Number(expression);
      return Number.isNaN(n) ? expression : formatNumber(n);
    }
    if (/^-?[0-9]+(\.[0-9]*)?$/.test(expression)) {
      const [intPart, decPart] = expression.split('.');
      const formattedInt = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
      return decPart !== undefined ? `${formattedInt},${decPart}` : formattedInt;
    }
    return formatLiveDisplay(expression);
  }, [expression, justEvaluated]);

  const displaySizeClass = useMemo(() => {
    const len = displayText.length;
    if (isLandscape) {
      if (activeTab === 'scientific') {
        return len <= 12 ? 'text-2xl sm:text-3xl' : 'text-xl sm:text-2xl';
      }
      if (len <= 9) return 'text-4xl';
      if (len <= 14) return 'text-3xl';
      return 'text-2xl';
    }
    if (compact) {
      if (activeTab === 'basic') {
        if (len <= 8) return 'text-5xl';
        if (len <= 13) return 'text-4xl';
        return 'text-2xl';
      }
      if (len <= 9) return 'text-4xl';
      if (len <= 14) return 'text-3xl';
      return 'text-2xl';
    }
    if (len <= 8) return 'text-5xl sm:text-6xl';
    if (len <= 13) return 'text-4xl sm:text-5xl';
    if (len <= 19) return 'text-3xl sm:text-4xl';
    if (len <= 25) return 'text-2xl sm:text-3xl';
    return 'text-xl sm:text-2xl';
  }, [displayText, compact, isLandscape, activeTab]);

  const handleCopyDisplay = async () => {
    try {
      await navigator.clipboard.writeText(unformatDisplayNumber(displayText));
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Ignore clipboard failure
    }
  };

  const tabs: {id: CalcMode; label: string}[] = [
    {id: 'basic', label: 'Cơ bản'},
    {id: 'scientific', label: 'Khoa học'},
    {id: 'convert', label: 'Tiền tệ'},
  ];

  const keypadBlock = (
    <CalculatorKeypad
      mode={activeTab === 'scientific' ? 'scientific' : 'basic'}
      compact={compact}
      isLandscape={isLandscape}
      angleMode={angleMode}
      secondFunc={secondFunc}
      hasMemory={hasMemory}
      activeOperator={activeOperator}
      onDigit={handleDigit}
      onDecimal={handleDecimal}
      onOperator={handleOperator}
      onEquals={handleEquals}
      onClear={handleClear}
      onBackspace={handleBackspace}
      onPercent={handlePercent}
      onToggleSign={handleToggleSign}
      onParen={handleParen}
      onFunction={handleFunction}
      onConstant={handleConstant}
      onToggleAngleMode={() => {
        tap('operator');
        setAngleMode((a) => (a === 'deg' ? 'rad' : 'deg'));
      }}
      onToggleSecond={() => {
        tap('operator');
        setSecondFunc((s) => !s);
      }}
      onMemory={handleMemory}
      onRandom={handleRandom}
      onScientificExp={handleScientificExp}
    />
  );

  return (
    <div
      className={`relative flex h-full flex-col bg-[#F5F5F7] dark:bg-black text-zinc-950 dark:text-white select-none ${
        isLandscape ? 'px-3 pb-1.5 pt-1 gap-1.5' : 'px-3 pb-2.5 pt-1.5 gap-2 overflow-y-auto ios-scroll'
      }`}
    >
      {/* Top Bar: History | Single-line 3 Segmented Tabs | Rotate + Sound */}
      <div className="flex shrink-0 items-center justify-between gap-1.5">
        <button
          type="button"
          onClick={() => setHistorySheetOpen(true)}
          aria-label="Mở lịch sử phép tính"
          className={`flex ${isLandscape ? 'h-8 w-8' : 'h-9 w-9'} shrink-0 items-center justify-center rounded-full bg-zinc-200/80 dark:bg-[#1C1C1E] text-zinc-800 dark:text-zinc-200 active:scale-95 transition-transform cursor-pointer`}
        >
          <History className="h-4 w-4" />
        </button>

        {/* 3 Separate Tabs Segmented Control */}
        <div
          role="tablist"
          aria-label="Chế độ máy tính"
          className="flex items-center rounded-xl bg-zinc-200/85 dark:bg-[#1C1C1E] p-0.5 border border-zinc-300/60 dark:border-zinc-800 shrink-0"
        >
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => {
                  tap('operator');
                  setActiveTab(tab.id);
                }}
                className={`rounded-[10px] px-2.5 sm:px-3 ${
                  isLandscape ? 'py-1 text-[11px]' : 'py-1.5 text-[11px] sm:text-xs'
                } font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#EA7600] text-white shadow-xs'
                    : 'text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {onToggleLandscape && (
            <button
              type="button"
              onClick={() => {
                tap('operator');
                onToggleLandscape();
              }}
              aria-label={isLandscape ? 'Xoay dọc màn hình' : 'Xoay ngang màn hình'}
              title={isLandscape ? 'Xoay dọc' : 'Xoay ngang'}
              className={`flex ${isLandscape ? 'h-8 w-8' : 'h-9 w-9'} items-center justify-center rounded-full transition-colors cursor-pointer ${
                isLandscape
                  ? 'bg-[#EA7600]/15 text-[#EA7600] dark:text-[#FF9F0A]'
                  : 'bg-zinc-200/80 dark:bg-[#1C1C1E] text-zinc-700 dark:text-zinc-300 hover:bg-zinc-300/80 dark:hover:bg-[#2C2C2E]'
              }`}
            >
              <RotateCw className="h-4 w-4" />
            </button>
          )}

          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'Tắt âm thanh phím' : 'Bật âm thanh phím'}
            className={`flex ${isLandscape ? 'h-8 w-8' : 'h-9 w-9'} items-center justify-center rounded-full bg-zinc-200/80 dark:bg-[#1C1C1E] text-zinc-700 dark:text-zinc-300 hover:bg-zinc-300/80 dark:hover:bg-[#2C2C2E] transition-colors cursor-pointer`}
          >
            {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          </button>

          {onCloseToHome && (
            <button
              type="button"
              onClick={onCloseToHome}
              className="hidden sm:inline-flex h-9 items-center rounded-full bg-zinc-200/80 dark:bg-[#1C1C1E] px-2.5 text-xs font-medium text-zinc-700 dark:text-zinc-300 whitespace-nowrap cursor-pointer"
            >
              iOS
            </button>
          )}
        </div>
      </div>

      {/* Main View Content per Tab */}
      {activeTab === 'convert' ? (
        <CurrencyTabView
          isLandscape={isLandscape}
          compact={compact}
          onTap={() => tap('digit')}
          onOpenCurrencyPicker={(req) => setCurrencyPickerReq(req)}
        />
      ) : isLandscape && activeTab === 'scientific' ? (
        <div className="flex flex-1 min-h-0 flex-col justify-between gap-1.5">
          <div
            onTouchStart={(e) => {
              touchStartX.current = e.touches[0]?.clientX ?? null;
            }}
            onTouchEnd={(e) => {
              if (touchStartX.current === null) return;
              const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
              if (Math.abs(endX - touchStartX.current) > 42) {
                handleBackspace();
              }
              touchStartX.current = null;
            }}
            className="flex shrink-0 items-center justify-between gap-3 rounded-2xl bg-white/75 dark:bg-[#141416] border border-zinc-200/80 dark:border-zinc-800/80 px-3 py-1.5"
          >
            <div className="flex items-center gap-1.5 text-[11px] text-zinc-500 dark:text-zinc-400 shrink-0">
              <span className="font-semibold text-[#EA7600] dark:text-[#FF9F0A]">
                {angleMode === 'deg' ? 'Deg' : 'Rad'}
              </span>
              {hasMemory && (
                <span className="font-mono-num font-medium">· M={formatNumber(memory)}</span>
              )}
              <button
                type="button"
                onClick={handleAppendTripleZero}
                className="ml-1 inline-flex h-7 items-center rounded-lg bg-zinc-200/80 dark:bg-[#242426] px-2 text-[11px] font-semibold text-zinc-700 dark:text-zinc-300 font-mono-num cursor-pointer"
              >
                +000
              </button>
              <button
                type="button"
                onClick={() => void handleCopyDisplay()}
                className="inline-flex h-7 items-center gap-1 rounded-lg bg-zinc-200/80 dark:bg-[#242426] px-2 text-[11px] font-medium text-zinc-600 dark:text-zinc-300 cursor-pointer"
              >
                {copied ? (
                  <Check className="h-3 w-3 text-emerald-500" />
                ) : (
                  <Copy className="h-3 w-3" />
                )}
              </button>
            </div>

            <div className="flex min-w-0 flex-1 items-baseline justify-end gap-2.5">
              {errorMsg ? (
                <span className="text-xs font-medium text-red-600 dark:text-red-400 truncate">
                  {errorMsg}
                </span>
              ) : (
                <span className="text-xs text-zinc-500 dark:text-zinc-400 font-mono-num truncate">
                  {evaluatedExpr
                    ? `${evaluatedExpr} =`
                    : livePreview
                      ? `= ${livePreview}`
                      : ''}
                </span>
              )}
              <span
                className={`font-semibold tracking-tight text-zinc-950 dark:text-white font-mono-num truncate ${displaySizeClass}`}
              >
                {displayText}
              </span>
            </div>
          </div>

          <div className="mt-auto shrink-0">{keypadBlock}</div>
        </div>
      ) : isLandscape && activeTab === 'basic' ? (
        <div className="grid flex-1 min-h-0 grid-cols-[1fr_1.22fr] items-center gap-4">
          <div
            onTouchStart={(e) => {
              touchStartX.current = e.touches[0]?.clientX ?? null;
            }}
            onTouchEnd={(e) => {
              if (touchStartX.current === null) return;
              const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
              if (Math.abs(endX - touchStartX.current) > 42) {
                handleBackspace();
              }
              touchStartX.current = null;
            }}
            className="flex h-full flex-col justify-between rounded-2xl bg-white/75 dark:bg-[#141416] border border-zinc-200/80 dark:border-zinc-800/80 p-3.5"
          >
            <div className="flex items-center justify-between gap-1.5">
              <span className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                {hasMemory ? `M=${formatNumber(memory)}` : 'Chế độ ngang'}
              </span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={handleAppendTripleZero}
                  className="inline-flex h-7 items-center rounded-lg bg-zinc-200/80 dark:bg-[#242426] px-2 text-[11px] font-semibold text-zinc-700 dark:text-zinc-300 font-mono-num cursor-pointer"
                >
                  +000
                </button>
                <button
                  type="button"
                  onClick={() => void handleCopyDisplay()}
                  className="inline-flex h-7 items-center gap-1 rounded-lg bg-zinc-200/80 dark:bg-[#242426] px-2 text-[11px] font-medium text-zinc-600 dark:text-zinc-300 cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="h-3 w-3 text-emerald-500" />
                      <span className="text-emerald-600 dark:text-emerald-400">Đã chép</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" />
                      <span>Chép</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="my-auto text-right">
              <div className="min-h-[18px] text-xs text-zinc-500 dark:text-zinc-400 font-mono-num truncate">
                {evaluatedExpr ? `${evaluatedExpr} =` : ''}
              </div>
              <div
                className={`mt-1 font-semibold tracking-tight text-zinc-950 dark:text-white font-mono-num break-all leading-tight ${displaySizeClass}`}
              >
                {displayText}
              </div>
              <div className="mt-1 min-h-[18px] text-xs font-mono-num">
                {errorMsg ? (
                  <span className="text-red-600 dark:text-red-400 font-medium">{errorMsg}</span>
                ) : livePreview ? (
                  <span className="text-zinc-500 dark:text-zinc-400">= {livePreview}</span>
                ) : null}
              </div>
            </div>

            <div className="text-[11px] text-zinc-400 dark:text-zinc-500">
              Vuốt vùng số để xóa nhanh
            </div>
          </div>

          <div className="flex flex-col justify-center">{keypadBlock}</div>
        </div>
      ) : (
        <>
          <div
            onTouchStart={(e) => {
              touchStartX.current = e.touches[0]?.clientX ?? null;
            }}
            onTouchEnd={(e) => {
              if (touchStartX.current === null) return;
              const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
              if (Math.abs(endX - touchStartX.current) > 42) {
                handleBackspace();
              }
              touchStartX.current = null;
            }}
            className="mt-auto flex shrink-0 flex-col justify-end px-1.5 py-1"
          >
            <div className="flex items-center justify-between gap-2 text-[11px] text-zinc-500 dark:text-zinc-400">
              <div className="flex items-center gap-1.5">
                {activeTab === 'scientific' && (
                  <span className="font-semibold text-[#EA7600] dark:text-[#FF9F0A]">
                    {angleMode === 'deg' ? 'Deg' : 'Rad'}
                  </span>
                )}
                {hasMemory && (
                  <>
                    {activeTab === 'scientific' && <span aria-hidden="true">·</span>}
                    <span className="text-[#EA7600] dark:text-[#FF9F0A] font-medium font-mono-num">
                      M={formatNumber(memory)}
                    </span>
                  </>
                )}
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={handleAppendTripleZero}
                  aria-label="Thêm nhanh ba số không"
                  className="inline-flex min-h-[32px] items-center rounded-lg bg-zinc-200/75 dark:bg-[#1C1C1E] px-2 py-0.5 text-[11px] font-semibold text-zinc-700 dark:text-zinc-300 hover:bg-zinc-300/80 dark:hover:bg-[#2C2C2E] font-mono-num cursor-pointer"
                >
                  +000
                </button>
                <button
                  type="button"
                  onClick={() => void handleCopyDisplay()}
                  className="inline-flex min-h-[32px] items-center gap-1 rounded-lg px-2 py-0.5 text-[11px] font-medium text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="h-3 w-3 text-emerald-500" />
                      <span className="text-emerald-600 dark:text-emerald-400">Đã chép</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" />
                      <span>Chép</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="min-h-[18px] text-right text-xs text-zinc-500 dark:text-zinc-400 font-mono-num truncate">
              {evaluatedExpr ? `${evaluatedExpr} =` : ''}
            </div>

            <div
              className={`mt-0.5 text-right font-semibold tracking-tight text-zinc-950 dark:text-white font-mono-num break-all leading-tight ${displaySizeClass}`}
            >
              {displayText}
            </div>

            <div className="mt-0.5 min-h-[18px] text-right text-xs font-mono-num">
              {errorMsg ? (
                <span className="text-red-600 dark:text-red-400 font-medium">{errorMsg}</span>
              ) : livePreview ? (
                <span className="text-zinc-500 dark:text-zinc-400">= {livePreview}</span>
              ) : null}
            </div>
          </div>

          <div className="shrink-0 pt-0.5">{keypadBlock}</div>
        </>
      )}

      {/* In-Screen History Sheet */}
      {historySheetOpen && (
        <div
          className="absolute inset-0 z-30 flex items-end bg-black/60 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Lịch sử phép tính"
          onClick={() => setHistorySheetOpen(false)}
        >
          <div
            className={`flex ${isLandscape ? 'h-[86%]' : 'h-[74%]'} w-full flex-col rounded-t-3xl bg-white dark:bg-[#1C1C1E] border-t border-zinc-200 dark:border-zinc-800 p-4 shadow-2xl`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto mb-2.5 h-1.5 w-10 rounded-full bg-zinc-300 dark:bg-zinc-700" />
            <div className="flex justify-end mb-1">
              <button
                type="button"
                onClick={() => setHistorySheetOpen(false)}
                aria-label="Đóng lịch sử"
                className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 min-h-0">
              <HistoryPanel
                items={history}
                onSelectResult={(item) => {
                  tap('digit');
                  const clean = parseStoredResult(item.result);
                  setExpression(clean);
                  setEvaluatedExpr(formatLiveDisplay(item.expression));
                  setJustEvaluated(true);
                  setErrorMsg(null);
                  resetActiveHistoryChain();
                  if (activeTab === 'convert') {
                    setActiveTab('basic');
                  }
                  setHistorySheetOpen(false);
                }}
                onClearAll={() => {
                  resetActiveHistoryChain();
                  onClearHistory();
                }}
                onDeleteItem={(id) => {
                  if (id === activeHistoryIdRef.current) {
                    resetActiveHistoryChain();
                  }
                  onDeleteHistoryItem(id);
                }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Searchable World Currency Picker Sheet */}
      <CurrencyPickerSheet
        open={currencyPickerReq !== null}
        title={currencyPickerReq?.side === 'from' ? 'Chọn tiền tệ nguồn' : 'Chọn tiền tệ đích'}
        currencies={currencyPickerReq?.currencies ?? []}
        selectedCode={currencyPickerReq?.selectedCode ?? 'VND'}
        onSelect={(code) => currencyPickerReq?.onSelect(code)}
        onClose={() => setCurrencyPickerReq(null)}
      />
    </div>
  );
};
