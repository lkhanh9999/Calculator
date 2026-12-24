import React from 'react';
import {Delete} from 'lucide-react';
import {AngleMode} from '../utils/mathEngine';

export type CalcMode = 'basic' | 'scientific' | 'convert';

interface CalculatorKeypadProps {
  mode: 'basic' | 'scientific';
  compact?: boolean;
  angleMode: AngleMode;
  secondFunc: boolean;
  hasMemory: boolean;
  activeOperator: string | null;
  onDigit: (digit: string) => void;
  onDecimal: () => void;
  onOperator: (op: '+' | '−' | '×' | '÷' | '^') => void;
  onEquals: () => void;
  onClear: () => void;
  onBackspace: () => void;
  onPercent: () => void;
  onToggleSign: () => void;
  onParen: (p: '(' | ')') => void;
  onFunction: (fn: string) => void;
  onConstant: (c: 'π' | 'e') => void;
  onToggleAngleMode: () => void;
  onToggleSecond: () => void;
  onMemory: (action: 'MC' | 'M+' | 'M-' | 'MR') => void;
  onRandom: () => void;
  onScientificExp: () => void;
}

export const CalculatorKeypad: React.FC<CalculatorKeypadProps> = ({
  mode,
  compact = false,
  angleMode,
  secondFunc,
  hasMemory,
  activeOperator,
  onDigit,
  onDecimal,
  onOperator,
  onEquals,
  onClear,
  onBackspace,
  onPercent,
  onToggleSign,
  onParen,
  onFunction,
  onConstant,
  onToggleAngleMode,
  onToggleSecond,
  onMemory,
  onRandom,
  onScientificExp,
}) => {
  const sciBtnClass = compact
    ? 'flex min-h-[40px] h-10 items-center justify-center rounded-xl bg-zinc-200/90 dark:bg-[#1C1C1F] text-xs font-medium text-zinc-900 dark:text-zinc-100 transition-all duration-100 active:scale-[0.94] active:brightness-110 hover:bg-zinc-300/80 dark:hover:bg-[#2C2C2E] select-none whitespace-nowrap cursor-pointer'
    : 'flex min-h-[44px] h-11 sm:h-12 items-center justify-center rounded-2xl bg-zinc-200/90 dark:bg-[#1C1C1F] text-sm font-medium text-zinc-900 dark:text-zinc-100 transition-all duration-100 active:scale-[0.94] active:brightness-110 hover:bg-zinc-300/80 dark:hover:bg-[#2C2C2E] select-none whitespace-nowrap cursor-pointer';

  const keyHeight = compact ? 'min-h-[50px] h-[50px]' : 'min-h-[58px] sm:min-h-[64px]';

  const utilBtnClass = `flex ${keyHeight} items-center justify-center rounded-full bg-zinc-300 dark:bg-[#5C5C60] text-lg sm:text-xl font-semibold text-zinc-950 dark:text-white transition-all duration-100 active:scale-[0.94] active:brightness-110 hover:bg-zinc-400/70 dark:hover:bg-[#6E6E73] select-none cursor-pointer`;

  const digitBtnClass = `flex ${keyHeight} items-center justify-center rounded-full bg-white dark:bg-[#2C2C2E] text-xl sm:text-2xl font-medium text-zinc-950 dark:text-white shadow-xs dark:shadow-none transition-all duration-100 active:scale-[0.94] active:brightness-110 hover:bg-zinc-100 dark:hover:bg-[#3A3A3C] select-none font-mono-num cursor-pointer`;

  const opBtnClass = (opSymbol: string) => {
    const isActive = activeOperator === opSymbol;
    return `flex ${keyHeight} items-center justify-center rounded-full text-2xl font-semibold transition-all duration-100 active:scale-[0.94] select-none cursor-pointer ${
      isActive
        ? 'bg-white text-[#EA7600] ring-2 ring-[#EA7600] dark:bg-white dark:text-[#EA7600]'
        : 'bg-[#EA7600] text-white hover:brightness-110 active:brightness-95'
    }`;
  };

  return (
    <div className={`flex flex-col ${compact ? 'gap-2' : 'gap-2.5 sm:gap-3'}`}>
      {mode === 'scientific' && (
        <div className={`grid grid-cols-5 ${compact ? 'gap-1.5' : 'gap-2'}`}>
          {/* Row 1 */}
          <button type="button" onClick={() => onParen('(')} className={sciBtnClass}>
            (
          </button>
          <button type="button" onClick={() => onParen(')')} className={sciBtnClass}>
            )
          </button>
          <button
            type="button"
            onClick={() => onMemory('MC')}
            className={`${sciBtnClass} ${!hasMemory ? 'opacity-50' : ''}`}
            aria-label="Xóa bộ nhớ"
          >
            mc
          </button>
          <button
            type="button"
            onClick={() => onMemory(secondFunc ? 'M-' : 'M+')}
            className={sciBtnClass}
            aria-label={secondFunc ? 'Trừ khỏi bộ nhớ' : 'Cộng vào bộ nhớ'}
          >
            {secondFunc ? 'm-' : 'm+'}
          </button>
          <button
            type="button"
            onClick={() => onMemory('MR')}
            className={`${sciBtnClass} ${hasMemory ? 'text-[#EA7600] dark:text-[#FF9F0A] font-semibold' : ''}`}
            aria-label="Gọi bộ nhớ"
          >
            mr
          </button>

          {/* Row 2 */}
          <button
            type="button"
            onClick={onToggleSecond}
            aria-pressed={secondFunc}
            className={`${sciBtnClass} ${
              secondFunc
                ? 'bg-[#EA7600] text-white dark:bg-[#EA7600] dark:text-white hover:bg-[#EA7600]'
                : ''
            }`}
          >
            2ⁿᵈ
          </button>
          <button
            type="button"
            onClick={() => onFunction(secondFunc ? 'x3' : 'x2')}
            className={sciBtnClass}
          >
            {secondFunc ? 'x³' : 'x²'}
          </button>
          <button type="button" onClick={() => onOperator('^')} className={sciBtnClass}>
            xʸ
          </button>
          <button
            type="button"
            onClick={() => onFunction(secondFunc ? '10x' : 'ex')}
            className={sciBtnClass}
          >
            {secondFunc ? '10ˣ' : 'eˣ'}
          </button>
          <button type="button" onClick={() => onFunction('inv')} className={sciBtnClass}>
            1/x
          </button>

          {/* Row 3 */}
          <button
            type="button"
            onClick={() => onFunction(secondFunc ? 'cbrt' : 'sqrt')}
            className={sciBtnClass}
          >
            {secondFunc ? '∛x' : '√x'}
          </button>
          <button
            type="button"
            onClick={() => onFunction(secondFunc ? 'log' : 'ln')}
            className={sciBtnClass}
          >
            {secondFunc ? 'log₁₀' : 'ln'}
          </button>
          <button type="button" onClick={() => onFunction('fact')} className={sciBtnClass}>
            x!
          </button>
          <button type="button" onClick={() => onConstant('π')} className={sciBtnClass}>
            π
          </button>
          <button type="button" onClick={() => onConstant('e')} className={sciBtnClass}>
            e
          </button>

          {/* Row 4 */}
          <button
            type="button"
            onClick={onToggleAngleMode}
            className={`${sciBtnClass} font-semibold text-[#EA7600] dark:text-[#FF9F0A]`}
            aria-label="Đổi đơn vị góc độ và radian"
          >
            {angleMode === 'deg' ? 'Deg' : 'Rad'}
          </button>
          <button
            type="button"
            onClick={() => onFunction(secondFunc ? 'asin' : 'sin')}
            className={sciBtnClass}
          >
            {secondFunc ? 'sin⁻¹' : 'sin'}
          </button>
          <button
            type="button"
            onClick={() => onFunction(secondFunc ? 'acos' : 'cos')}
            className={sciBtnClass}
          >
            {secondFunc ? 'cos⁻¹' : 'cos'}
          </button>
          <button
            type="button"
            onClick={() => onFunction(secondFunc ? 'atan' : 'tan')}
            className={sciBtnClass}
          >
            {secondFunc ? 'tan⁻¹' : 'tan'}
          </button>
          <button
            type="button"
            onClick={secondFunc ? onScientificExp : onRandom}
            className={sciBtnClass}
          >
            {secondFunc ? 'EE' : 'Rand'}
          </button>
        </div>
      )}

      {/* Standard 4x5 iOS Keypad */}
      <div className={`grid grid-cols-4 ${compact ? 'gap-2' : 'gap-2.5 sm:gap-3'}`}>
        <button
          type="button"
          onClick={onBackspace}
          aria-label="Xóa lùi một ký tự"
          className={utilBtnClass}
        >
          <Delete className={compact ? 'h-5 w-5' : 'h-6 w-6'} />
        </button>
        <button type="button" onClick={onClear} className={utilBtnClass}>
          AC
        </button>
        <button type="button" onClick={onPercent} className={utilBtnClass}>
          %
        </button>
        <button type="button" onClick={() => onOperator('÷')} className={opBtnClass('÷')}>
          ÷
        </button>

        <button type="button" onClick={() => onDigit('7')} className={digitBtnClass}>
          7
        </button>
        <button type="button" onClick={() => onDigit('8')} className={digitBtnClass}>
          8
        </button>
        <button type="button" onClick={() => onDigit('9')} className={digitBtnClass}>
          9
        </button>
        <button type="button" onClick={() => onOperator('×')} className={opBtnClass('×')}>
          ×
        </button>

        <button type="button" onClick={() => onDigit('4')} className={digitBtnClass}>
          4
        </button>
        <button type="button" onClick={() => onDigit('5')} className={digitBtnClass}>
          5
        </button>
        <button type="button" onClick={() => onDigit('6')} className={digitBtnClass}>
          6
        </button>
        <button type="button" onClick={() => onOperator('−')} className={opBtnClass('−')}>
          −
        </button>

        <button type="button" onClick={() => onDigit('1')} className={digitBtnClass}>
          1
        </button>
        <button type="button" onClick={() => onDigit('2')} className={digitBtnClass}>
          2
        </button>
        <button type="button" onClick={() => onDigit('3')} className={digitBtnClass}>
          3
        </button>
        <button type="button" onClick={() => onOperator('+')} className={opBtnClass('+')}>
          +
        </button>

        <button
          type="button"
          onClick={onToggleSign}
          aria-label="Đổi dấu âm dương"
          className={digitBtnClass}
        >
          ±
        </button>
        <button type="button" onClick={() => onDigit('0')} className={digitBtnClass}>
          0
        </button>
        <button type="button" onClick={onDecimal} className={digitBtnClass}>
          .
        </button>
        <button
          type="button"
          onClick={onEquals}
          aria-label="Tính kết quả"
          className={`flex ${keyHeight} items-center justify-center rounded-full bg-[#EA7600] text-2xl sm:text-3xl font-semibold text-white transition-all duration-100 active:scale-[0.94] hover:brightness-110 select-none cursor-pointer`}
        >
          =
        </button>
      </div>
    </div>
  );
};
