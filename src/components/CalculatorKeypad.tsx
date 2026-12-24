import React from 'react';
import {Delete} from 'lucide-react';
import {AngleMode} from '../utils/mathEngine';

export type CalcMode = 'basic' | 'scientific' | 'convert';

interface CalculatorKeypadProps {
  mode: 'basic' | 'scientific';
  compact?: boolean;
  isLandscape?: boolean;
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
  isLandscape = false,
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
  // Landscape Scientific: authentic 9-column iOS layout (5 scientific + 4 basic side-by-side)
  if (isLandscape && mode === 'scientific') {
    const h = compact ? 'h-[39px] min-h-[39px]' : 'h-[46px] sm:h-[50px] min-h-[46px]';
    const lSci = `flex ${h} items-center justify-center rounded-xl bg-zinc-200/90 dark:bg-[#1C1C1F] text-xs sm:text-sm font-medium text-zinc-900 dark:text-zinc-100 transition-all duration-100 active:scale-[0.94] hover:bg-zinc-300/80 dark:hover:bg-[#2C2C2E] select-none whitespace-nowrap cursor-pointer`;
    const lUtil = `flex ${h} items-center justify-center rounded-full bg-zinc-300 dark:bg-[#5C5C60] text-sm sm:text-base font-semibold text-zinc-950 dark:text-white transition-all duration-100 active:scale-[0.94] hover:bg-zinc-400/70 dark:hover:bg-[#6E6E73] select-none cursor-pointer`;
    const lDigit = `flex ${h} items-center justify-center rounded-full bg-white dark:bg-[#2C2C2E] text-base sm:text-lg font-medium text-zinc-950 dark:text-white shadow-xs dark:shadow-none transition-all duration-100 active:scale-[0.94] hover:bg-zinc-100 dark:hover:bg-[#3A3A3C] select-none font-mono-num cursor-pointer`;
    const lOp = (opSymbol: string) => {
      const isActive = activeOperator === opSymbol;
      return `flex ${h} items-center justify-center rounded-full text-lg sm:text-xl font-semibold transition-all duration-100 active:scale-[0.94] select-none cursor-pointer ${
        isActive
          ? 'bg-white text-[#EA7600] ring-2 ring-[#EA7600] dark:bg-white dark:text-[#EA7600]'
          : 'bg-[#EA7600] text-white hover:brightness-110 active:brightness-95'
      }`;
    };

    return (
      <div className="grid grid-cols-9 gap-1.5">
        {/* Row 1: Sci (5) + Basic (4) */}
        <button type="button" onClick={() => onParen('(')} className={lSci}>
          (
        </button>
        <button type="button" onClick={() => onParen(')')} className={lSci}>
          )
        </button>
        <button
          type="button"
          onClick={() => onMemory('MC')}
          className={`${lSci} ${!hasMemory ? 'opacity-50' : ''}`}
          aria-label="Xóa bộ nhớ"
        >
          mc
        </button>
        <button type="button" onClick={() => onMemory('M+')} className={lSci} aria-label="Cộng bộ nhớ">
          m+
        </button>
        <button type="button" onClick={() => onMemory('M-')} className={lSci} aria-label="Trừ bộ nhớ">
          m-
        </button>

        <button type="button" onClick={onBackspace} aria-label="Xóa lùi" className={lUtil}>
          <Delete className="h-4 w-4" />
        </button>
        <button type="button" onClick={onClear} className={lUtil}>
          AC
        </button>
        <button type="button" onClick={onPercent} className={lUtil}>
          %
        </button>
        <button type="button" onClick={() => onOperator('÷')} className={lOp('÷')}>
          ÷
        </button>

        {/* Row 2: Sci (5) + Basic (4) */}
        <button
          type="button"
          onClick={onToggleSecond}
          aria-pressed={secondFunc}
          className={`${lSci} ${
            secondFunc ? 'bg-[#EA7600] text-white dark:bg-[#EA7600] dark:text-white' : ''
          }`}
        >
          2ⁿᵈ
        </button>
        <button
          type="button"
          onClick={() => onFunction(secondFunc ? 'x3' : 'x2')}
          className={lSci}
        >
          {secondFunc ? 'x³' : 'x²'}
        </button>
        <button type="button" onClick={() => onOperator('^')} className={lSci}>
          xʸ
        </button>
        <button
          type="button"
          onClick={() => onFunction(secondFunc ? '10x' : 'ex')}
          className={lSci}
        >
          {secondFunc ? '10ˣ' : 'eˣ'}
        </button>
        <button type="button" onClick={() => onFunction('inv')} className={lSci}>
          1/x
        </button>

        <button type="button" onClick={() => onDigit('7')} className={lDigit}>
          7
        </button>
        <button type="button" onClick={() => onDigit('8')} className={lDigit}>
          8
        </button>
        <button type="button" onClick={() => onDigit('9')} className={lDigit}>
          9
        </button>
        <button type="button" onClick={() => onOperator('×')} className={lOp('×')}>
          ×
        </button>

        {/* Row 3: Sci (5) + Basic (4) */}
        <button
          type="button"
          onClick={() => onFunction(secondFunc ? 'cbrt' : 'sqrt')}
          className={lSci}
        >
          {secondFunc ? '∛x' : '√x'}
        </button>
        <button
          type="button"
          onClick={() => onFunction(secondFunc ? 'log' : 'ln')}
          className={lSci}
        >
          {secondFunc ? 'log₁₀' : 'ln'}
        </button>
        <button type="button" onClick={() => onFunction('fact')} className={lSci}>
          x!
        </button>
        <button
          type="button"
          onClick={() => onFunction(secondFunc ? 'asin' : 'sin')}
          className={lSci}
        >
          {secondFunc ? 'sin⁻¹' : 'sin'}
        </button>
        <button
          type="button"
          onClick={() => onFunction(secondFunc ? 'acos' : 'cos')}
          className={lSci}
        >
          {secondFunc ? 'cos⁻¹' : 'cos'}
        </button>

        <button type="button" onClick={() => onDigit('4')} className={lDigit}>
          4
        </button>
        <button type="button" onClick={() => onDigit('5')} className={lDigit}>
          5
        </button>
        <button type="button" onClick={() => onDigit('6')} className={lDigit}>
          6
        </button>
        <button type="button" onClick={() => onOperator('−')} className={lOp('−')}>
          −
        </button>

        {/* Row 4: Sci (5) + Basic (4) */}
        <button
          type="button"
          onClick={() => onFunction(secondFunc ? 'atan' : 'tan')}
          className={lSci}
        >
          {secondFunc ? 'tan⁻¹' : 'tan'}
        </button>
        <button type="button" onClick={onScientificExp} className={lSci}>
          EE
        </button>
        <button type="button" onClick={() => onConstant('π')} className={lSci}>
          π
        </button>
        <button type="button" onClick={() => onConstant('e')} className={lSci}>
          e
        </button>
        <button
          type="button"
          onClick={() => onMemory('MR')}
          className={`${lSci} ${hasMemory ? 'text-[#EA7600] dark:text-[#FF9F0A] font-semibold' : ''}`}
          aria-label="Gọi bộ nhớ"
        >
          mr
        </button>

        <button type="button" onClick={() => onDigit('1')} className={lDigit}>
          1
        </button>
        <button type="button" onClick={() => onDigit('2')} className={lDigit}>
          2
        </button>
        <button type="button" onClick={() => onDigit('3')} className={lDigit}>
          3
        </button>
        <button type="button" onClick={() => onOperator('+')} className={lOp('+')}>
          +
        </button>

        {/* Row 5: Sci (5) + Basic (4) */}
        <button
          type="button"
          onClick={onToggleAngleMode}
          className={`${lSci} font-semibold text-[#EA7600] dark:text-[#FF9F0A]`}
        >
          {angleMode === 'deg' ? 'Deg' : 'Rad'}
        </button>
        <button type="button" onClick={onRandom} className={lSci}>
          Rand
        </button>
        <button type="button" onClick={() => onFunction('x3')} className={lSci}>
          x³
        </button>
        <button type="button" onClick={() => onFunction('10x')} className={lSci}>
          10ˣ
        </button>
        <button type="button" onClick={() => onFunction('log')} className={lSci}>
          log₁₀
        </button>

        <button type="button" onClick={onToggleSign} aria-label="Đổi dấu" className={lDigit}>
          ±
        </button>
        <button type="button" onClick={() => onDigit('0')} className={lDigit}>
          0
        </button>
        <button type="button" onClick={onDecimal} className={lDigit}>
          .
        </button>
        <button
          type="button"
          onClick={onEquals}
          aria-label="Tính kết quả"
          className={`flex ${h} items-center justify-center rounded-full bg-[#EA7600] text-lg sm:text-xl font-semibold text-white transition-all duration-100 active:scale-[0.94] hover:brightness-110 select-none cursor-pointer`}
        >
          =
        </button>
      </div>
    );
  }

  // Portrait (Basic or Scientific) OR Landscape Basic (4x5 right panel)
  const sciBtnClass = compact
    ? 'flex min-h-[38px] h-[38px] items-center justify-center rounded-xl bg-zinc-200/90 dark:bg-[#1C1C1F] text-xs font-medium text-zinc-900 dark:text-zinc-100 transition-all duration-100 active:scale-[0.94] hover:bg-zinc-300/80 dark:hover:bg-[#2C2C2E] select-none whitespace-nowrap cursor-pointer'
    : 'flex min-h-[44px] h-11 sm:h-12 items-center justify-center rounded-2xl bg-zinc-200/90 dark:bg-[#1C1C1F] text-sm font-medium text-zinc-900 dark:text-zinc-100 transition-all duration-100 active:scale-[0.94] hover:bg-zinc-300/80 dark:hover:bg-[#2C2C2E] select-none whitespace-nowrap cursor-pointer';

  const keyHeight = isLandscape
    ? compact
      ? 'min-h-[44px] h-[44px]'
      : 'min-h-[50px] h-[50px]'
    : compact
      ? mode === 'scientific'
        ? 'min-h-[50px] h-[50px]'
        : 'min-h-[64px] h-[64px]'
      : 'min-h-[58px] sm:min-h-[66px]';

  const textScale = isLandscape ? 'text-lg' : 'text-xl sm:text-2xl';
  const utilScale = isLandscape ? 'text-base' : 'text-lg sm:text-xl';

  const utilBtnClass = `flex ${keyHeight} items-center justify-center rounded-full bg-zinc-300 dark:bg-[#5C5C60] ${utilScale} font-semibold text-zinc-950 dark:text-white transition-all duration-100 active:scale-[0.94] hover:bg-zinc-400/70 dark:hover:bg-[#6E6E73] select-none cursor-pointer`;

  const digitBtnClass = `flex ${keyHeight} items-center justify-center rounded-full bg-white dark:bg-[#2C2C2E] ${textScale} font-medium text-zinc-950 dark:text-white shadow-xs dark:shadow-none transition-all duration-100 active:scale-[0.94] hover:bg-zinc-100 dark:hover:bg-[#3A3A3C] select-none font-mono-num cursor-pointer`;

  const opBtnClass = (opSymbol: string) => {
    const isActive = activeOperator === opSymbol;
    return `flex ${keyHeight} items-center justify-center rounded-full ${isLandscape ? 'text-xl' : 'text-2xl'} font-semibold transition-all duration-100 active:scale-[0.94] select-none cursor-pointer ${
      isActive
        ? 'bg-white text-[#EA7600] ring-2 ring-[#EA7600] dark:bg-white dark:text-[#EA7600]'
        : 'bg-[#EA7600] text-white hover:brightness-110 active:brightness-95'
    }`;
  };

  return (
    <div className={`flex flex-col ${isLandscape ? 'gap-1.5' : compact ? 'gap-2' : 'gap-2.5 sm:gap-3'}`}>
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
      <div className={`grid grid-cols-4 ${isLandscape ? 'gap-1.5' : compact ? 'gap-2' : 'gap-2.5 sm:gap-3'}`}>
        <button
          type="button"
          onClick={onBackspace}
          aria-label="Xóa lùi một ký tự"
          className={utilBtnClass}
        >
          <Delete className={isLandscape || compact ? 'h-5 w-5' : 'h-6 w-6'} />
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
          className={`flex ${keyHeight} items-center justify-center rounded-full bg-[#EA7600] ${isLandscape ? 'text-xl' : 'text-2xl sm:text-3xl'} font-semibold text-white transition-all duration-100 active:scale-[0.94] hover:brightness-110 select-none cursor-pointer`}
        >
          =
        </button>
      </div>
    </div>
  );
};
