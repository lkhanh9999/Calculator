export type AngleMode = 'deg' | 'rad';

const FUNC_NAMES = new Set([
  'sin',
  'cos',
  'tan',
  'asin',
  'acos',
  'atan',
  'sinh',
  'cosh',
  'tanh',
  'ln',
  'log',
  'sqrt',
  'cbrt',
  'abs',
]);

type Token =
  | {type: 'number'; value: number}
  | {type: 'op'; value: string}
  | {type: 'func'; value: string}
  | {type: 'lparen'}
  | {type: 'rparen'}
  | {type: 'postfix'; value: '!' | '%'};

function factorial(n: number): number {
  if (!Number.isFinite(n) || n < 0 || !Number.isInteger(n)) {
    return NaN;
  }
  if (n > 170) return Infinity;
  let result = 1;
  for (let i = 2; i <= n; i++) {
    result *= i;
  }
  return result;
}

export function cleanPrecision(num: number): number {
  if (!Number.isFinite(num)) return num;
  if (Math.abs(num) < 1e-14) return 0;
  return Number(num.toPrecision(14));
}

export function formatNumber(num: number): string {
  if (Number.isNaN(num)) return 'Lỗi';
  if (!Number.isFinite(num)) return num > 0 ? '∞' : '-∞';

  const cleaned = cleanPrecision(num);
  if (cleaned === 0) return '0';

  const abs = Math.abs(cleaned);
  if (abs >= 1e14 || (abs > 0 && abs < 1e-7)) {
    return cleaned.toExponential(6).replace(/\.?0+e/, 'e');
  }

  const str = String(cleaned);
  if (str.includes('e') || str.includes('E')) return str;
  const [intPart, decPart] = str.split('.');
  const formattedInt = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return decPart !== undefined ? `${formattedInt},${decPart}` : formattedInt;
}

export function unformatDisplayNumber(display: string): string {
  return display.replace(/\./g, '').replace(/,/g, '.');
}

export function parseStoredResult(raw: string): string {
  const trimmed = raw.trim();
  if (trimmed.includes('.') && trimmed.includes(',')) {
    if (trimmed.lastIndexOf(',') > trimmed.lastIndexOf('.')) {
      return trimmed.replace(/\./g, '').replace(/,/g, '.');
    }
    return trimmed.replace(/,/g, '');
  }
  if (trimmed.includes(',')) {
    if (/^-?\d{1,3}(,\d{3})+$/.test(trimmed)) {
      return trimmed.replace(/,/g, '');
    }
    return trimmed.replace(/,/g, '.');
  }
  return trimmed;
}

export function formatStoredResult(raw: string): string {
  const canonical = parseStoredResult(raw);
  const n = Number(canonical);
  return Number.isNaN(n) ? raw : formatNumber(n);
}

export function formatExpressionGrouping(raw: string): string {
  const clean = raw.replace(/,/g, '');
  let result = '';
  let i = 0;

  while (i < clean.length) {
    const ch = clean[i];
    if (ch >= '0' && ch <= '9') {
      let intDigits = '';
      while (i < clean.length && clean[i] >= '0' && clean[i] <= '9') {
        intDigits += clean[i];
        i++;
      }
      result += intDigits.replace(/\B(?=(\d{3})+(?!\d))/g, '.');

      if (i < clean.length && clean[i] === '.') {
        result += ',';
        i++;
        while (i < clean.length && clean[i] >= '0' && clean[i] <= '9') {
          result += clean[i];
          i++;
        }
      }

      if (i < clean.length && (clean[i] === 'e' || clean[i] === 'E')) {
        const next = clean[i + 1];
        const nextAfterSign = clean[i + 2];
        const isSciExp =
          (next >= '0' && next <= '9') ||
          ((next === '+' || next === '-') && nextAfterSign >= '0' && nextAfterSign <= '9');
        if (isSciExp) {
          result += clean[i];
          i++;
          if (i < clean.length && (clean[i] === '+' || clean[i] === '-')) {
            result += clean[i];
            i++;
          }
          while (i < clean.length && clean[i] >= '0' && clean[i] <= '9') {
            result += clean[i];
            i++;
          }
        }
      }
    } else {
      result += ch;
      i++;
    }
  }

  return result;
}

export function tokenizeExpression(raw: string): Token[] {
  const expr = raw
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/−/g, '-')
    .replace(/,/g, '')
    .replace(/\s+/g, '');

  const tokens: Token[] = [];
  let i = 0;

  while (i < expr.length) {
    const ch = expr[i];

    // Numbers including scientific notation (e.g. 1.5e-4 or 2e10)
    if (/[0-9.]/.test(ch)) {
      let numStr = '';
      let hasDot = false;
      while (i < expr.length && /[0-9.]/.test(expr[i])) {
        if (expr[i] === '.') {
          if (hasDot) throw new Error('Số thập phân không hợp lệ');
          hasDot = true;
        }
        numStr += expr[i];
        i++;
      }
      if (i < expr.length && (expr[i] === 'E' || expr[i] === 'e') && i + 1 < expr.length && /[0-9+-]/.test(expr[i + 1])) {
        // Distinguish Euler's constant e vs scientific E notation
        const nextChar = expr[i + 1];
        if (/[0-9]/.test(nextChar) || ((nextChar === '+' || nextChar === '-') && i + 2 < expr.length && /[0-9]/.test(expr[i + 2]))) {
          numStr += 'e';
          i++;
          if (expr[i] === '+' || expr[i] === '-') {
            numStr += expr[i];
            i++;
          }
          while (i < expr.length && /[0-9]/.test(expr[i])) {
            numStr += expr[i];
            i++;
          }
        }
      }
      const val = Number(numStr);
      if (Number.isNaN(val)) throw new Error('Số không hợp lệ');
      tokens.push({type: 'number', value: val});
      continue;
    }

    if (ch === 'π') {
      tokens.push({type: 'number', value: Math.PI});
      i++;
      continue;
    }

    if (ch === '(') {
      tokens.push({type: 'lparen'});
      i++;
      continue;
    }

    if (ch === ')') {
      tokens.push({type: 'rparen'});
      i++;
      continue;
    }

    if (ch === '!' || ch === '%') {
      tokens.push({type: 'postfix', value: ch});
      i++;
      continue;
    }

    if (ch === '+' || ch === '-' || ch === '*' || ch === '/' || ch === '^') {
      tokens.push({type: 'op', value: ch});
      i++;
      continue;
    }

    if (/[a-zA-Z]/.test(ch)) {
      let ident = '';
      while (i < expr.length && /[a-zA-Z]/.test(expr[i])) {
        ident += expr[i];
        i++;
      }
      if (ident === 'e') {
        tokens.push({type: 'number', value: Math.E});
      } else if (ident === 'pi') {
        tokens.push({type: 'number', value: Math.PI});
      } else if (FUNC_NAMES.has(ident)) {
        tokens.push({type: 'func', value: ident});
      } else {
        throw new Error(`Hàm không xác định: ${ident}`);
      }
      continue;
    }

    throw new Error(`Ký tự không hợp lệ: ${ch}`);
  }

  // Insert implicit multiplication where appropriate:
  // e.g. 2π, 2(3), )(, )2, 2sin(x), π(2)
  const expanded: Token[] = [];
  for (let idx = 0; idx < tokens.length; idx++) {
    const curr = tokens[idx];
    const prev = expanded[expanded.length - 1];
    if (prev) {
      const prevProducesValue =
        prev.type === 'number' || prev.type === 'rparen' || prev.type === 'postfix';
      const currStartsValue =
        curr.type === 'number' || curr.type === 'lparen' || curr.type === 'func';
      if (prevProducesValue && currStartsValue) {
        expanded.push({type: 'op', value: '*'});
      }
    }
    expanded.push(curr);
  }

  return expanded;
}

export function evaluateExpression(raw: string, angleMode: AngleMode = 'deg'): number {
  const tokens = tokenizeExpression(raw);
  if (tokens.length === 0) return 0;

  let pos = 0;
  const peek = (): Token | undefined => tokens[pos];
  const consume = (): Token => tokens[pos++];

  const toRad = (v: number) => (angleMode === 'deg' ? (v * Math.PI) / 180 : v);
  const fromRad = (v: number) => (angleMode === 'deg' ? (v * 180) / Math.PI : v);

  function parseExpression(): number {
    let left = parseTerm();
    while (peek()?.type === 'op' && (peek() as {type: 'op'; value: string}).value.match(/^[+-]$/)) {
      const op = (consume() as {type: 'op'; value: string}).value;
      const right = parseTerm();
      left = op === '+' ? left + right : left - right;
    }
    return left;
  }

  function parseTerm(): number {
    let left = parsePower();
    while (peek()?.type === 'op' && (peek() as {type: 'op'; value: string}).value.match(/^[*/]$/)) {
      const op = (consume() as {type: 'op'; value: string}).value;
      const right = parsePower();
      if (op === '*') {
        left = left * right;
      } else {
        if (right === 0) throw new Error('Không thể chia cho 0');
        left = left / right;
      }
    }
    return left;
  }

  // Right-associative exponentiation, unary binds lower than ^ on base? Wait: -2^2 = -(2^2) in math
  function parsePower(): number {
    const left = parseUnary();
    if (peek()?.type === 'op' && (peek() as {type: 'op'; value: string}).value === '^') {
      consume();
      const right = parsePower();
      return Math.pow(left, right);
    }
    return left;
  }

  function parseUnary(): number {
    if (peek()?.type === 'op' && (peek() as {type: 'op'; value: string}).value === '-') {
      consume();
      return -parseUnary();
    }
    if (peek()?.type === 'op' && (peek() as {type: 'op'; value: string}).value === '+') {
      consume();
      return parseUnary();
    }
    return parsePostfix();
  }

  function parsePostfix(): number {
    let val = parsePrimary();
    while (peek()?.type === 'postfix') {
      const post = (consume() as {type: 'postfix'; value: '!' | '%'}).value;
      if (post === '!') {
        val = factorial(val);
      } else if (post === '%') {
        val = val / 100;
      }
    }
    return val;
  }

  function applyFunc(name: string, arg: number): number {
    switch (name) {
      case 'sin':
        return Math.sin(toRad(arg));
      case 'cos':
        return Math.cos(toRad(arg));
      case 'tan': {
        const rad = toRad(arg);
        if (Math.abs(Math.cos(rad)) < 1e-15) throw new Error('Không xác định');
        return Math.tan(rad);
      }
      case 'asin':
        return fromRad(Math.asin(arg));
      case 'acos':
        return fromRad(Math.acos(arg));
      case 'atan':
        return fromRad(Math.atan(arg));
      case 'sinh':
        return Math.sinh(arg);
      case 'cosh':
        return Math.cosh(arg);
      case 'tanh':
        return Math.tanh(arg);
      case 'ln':
        if (arg <= 0) throw new Error('Ngoài miền xác định');
        return Math.log(arg);
      case 'log':
        if (arg <= 0) throw new Error('Ngoài miền xác định');
        return Math.log10(arg);
      case 'sqrt':
        if (arg < 0) throw new Error('Số âm không có căn bậc 2 thực');
        return Math.sqrt(arg);
      case 'cbrt':
        return Math.cbrt(arg);
      case 'abs':
        return Math.abs(arg);
      default:
        throw new Error(`Hàm không hỗ trợ: ${name}`);
    }
  }

  function parsePrimary(): number {
    const tok = peek();
    if (!tok) throw new Error('Biểu thức chưa hoàn chỉnh');

    if (tok.type === 'number') {
      consume();
      return tok.value;
    }

    if (tok.type === 'func') {
      consume();
      if (peek()?.type === 'lparen') {
        consume();
        const inner = parseExpression();
        if (peek()?.type !== 'rparen') {
          throw new Error('Thiếu dấu ngoặc đóng');
        }
        consume();
        return applyFunc(tok.value, inner);
      }
      const arg = parseUnary();
      return applyFunc(tok.value, arg);
    }

    if (tok.type === 'lparen') {
      consume();
      const val = parseExpression();
      if (peek()?.type !== 'rparen') {
        throw new Error('Thiếu dấu ngoặc đóng');
      }
      consume();
      return val;
    }

    throw new Error('Cú pháp biểu thức không hợp lệ');
  }

  const result = parseExpression();
  if (pos < tokens.length) {
    throw new Error('Cú pháp biểu thức không hợp lệ');
  }
  if (Number.isNaN(result)) {
    throw new Error('Lỗi phép tính');
  }
  return cleanPrecision(result);
}
