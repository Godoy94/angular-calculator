import { AngleUnit, EvaluationOutcome } from '../models/calculator.models';

type TokenType = 'number' | 'operator' | 'function' | 'constant' | 'lparen' | 'rparen' | 'postfix';

interface Token {
  type: TokenType;
  value: string;
}

const FUNCTIONS = new Set([
  'sin',
  'cos',
  'tan',
  'asin',
  'acos',
  'atan',
  'sqrt',
  'cbrt',
  'ln',
  'log',
  'abs',
  'exp',
]);

const CONSTANTS: Record<string, number> = {
  pi: Math.PI,
  'π': Math.PI,
  e: Math.E,
};

export function normalizeExpression(raw: string): string {
  return raw
    .replaceAll('×', '*')
    .replaceAll('÷', '/')
    .replaceAll('−', '-')
    .replaceAll(',', '.')
    .replaceAll('√', 'sqrt')
    .replace(/\s+/g, '');
}

export function tokenize(raw: string): Token[] {
  const input = normalizeExpression(raw);
  const tokens: Token[] = [];
  let i = 0;

  while (i < input.length) {
    const ch = input[i];

    if (/\d|\./.test(ch)) {
      let num = '';
      let dotCount = 0;
      while (i < input.length && /[\d.]/.test(input[i])) {
        if (input[i] === '.') {
          dotCount += 1;
          if (dotCount > 1) {
            throw new Error('Expressão inválida');
          }
        }
        num += input[i];
        i += 1;
      }
      if (num === '.') {
        throw new Error('Expressão inválida');
      }
      tokens.push({ type: 'number', value: num });
      continue;
    }

    if (ch === 'π') {
      tokens.push({ type: 'constant', value: 'π' });
      i += 1;
      continue;
    }

    if (/[a-zA-Z]/.test(ch)) {
      let ident = '';
      while (i < input.length && /[a-zA-Z]/.test(input[i])) {
        ident += input[i].toLowerCase();
        i += 1;
      }
      if (FUNCTIONS.has(ident)) {
        tokens.push({ type: 'function', value: ident });
      } else if (ident in CONSTANTS) {
        tokens.push({ type: 'constant', value: ident });
      } else {
        throw new Error('Função desconhecida');
      }
      continue;
    }

    if ('+-*/^'.includes(ch)) {
      tokens.push({ type: 'operator', value: ch });
      i += 1;
      continue;
    }

    if (ch === '!' || ch === '%') {
      tokens.push({ type: 'postfix', value: ch });
      i += 1;
      continue;
    }

    if (ch === '(') {
      tokens.push({ type: 'lparen', value: '(' });
      i += 1;
      continue;
    }

    if (ch === ')') {
      tokens.push({ type: 'rparen', value: ')' });
      i += 1;
      continue;
    }

    throw new Error('Expressão inválida');
  }

  const expanded: Token[] = [];
  for (const current of tokens) {
    const prev = expanded[expanded.length - 1];
    if (
      prev &&
      (prev.type === 'number' ||
        prev.type === 'constant' ||
        prev.type === 'rparen' ||
        prev.type === 'postfix') &&
      (current.type === 'lparen' || current.type === 'function' || current.type === 'constant')
    ) {
      expanded.push({ type: 'operator', value: '*' });
    }
    expanded.push(current);
  }

  return expanded;
}

function factorial(n: number): number {
  if (!Number.isInteger(n) || n < 0) {
    throw new Error('Fatorial exige inteiro não negativo');
  }
  if (n > 170) {
    throw new Error('Resultado excede o limite');
  }
  let acc = 1;
  for (let i = 2; i <= n; i += 1) {
    acc *= i;
  }
  return acc;
}

class Parser {
  private pos = 0;

  constructor(
    private readonly tokens: Token[],
    private readonly angleUnit: AngleUnit,
  ) {}

  parse(): number {
    if (this.tokens.length === 0) {
      throw new Error('Expressão vazia');
    }
    const result = this.parseAddSub();
    if (this.pos < this.tokens.length) {
      throw new Error('Expressão inválida');
    }
    return result;
  }

  private peek(): Token | undefined {
    return this.tokens[this.pos];
  }

  private consume(): Token {
    const token = this.tokens[this.pos];
    this.pos += 1;
    return token;
  }

  private parseAddSub(): number {
    let left = this.parseMulDiv();
    while (this.peek()?.type === 'operator' && (this.peek()?.value === '+' || this.peek()?.value === '-')) {
      const op = this.consume().value;
      const right = this.parseMulDiv();
      left = op === '+' ? left + right : left - right;
    }
    return left;
  }

  private parseMulDiv(): number {
    let left = this.parseUnary();
    while (this.peek()?.type === 'operator' && (this.peek()?.value === '*' || this.peek()?.value === '/')) {
      const op = this.consume().value;
      const right = this.parseUnary();
      if (op === '/') {
        if (right === 0) {
          throw new Error('Divisão por zero');
        }
        left /= right;
      } else {
        left *= right;
      }
    }
    return left;
  }

  private parseUnary(): number {
    if (this.peek()?.type === 'operator' && (this.peek()?.value === '+' || this.peek()?.value === '-')) {
      const op = this.consume().value;
      const operand = this.parseUnary();
      return op === '-' ? -operand : operand;
    }
    return this.parsePower();
  }

  private parsePower(): number {
    const base = this.parsePostfix();
    if (this.peek()?.type === 'operator' && this.peek()?.value === '^') {
      this.consume();
      const exponent = this.parseUnary();
      const value = Math.pow(base, exponent);
      if (Number.isNaN(value)) {
        throw new Error('Domínio inválido');
      }
      return value;
    }
    return base;
  }

  private parsePostfix(): number {
    let value = this.parsePrimary();
    while (this.peek()?.type === 'postfix') {
      const op = this.consume().value;
      if (op === '!') {
        value = factorial(value);
      } else if (op === '%') {
        value /= 100;
      }
    }
    return value;
  }

  private parsePrimary(): number {
    const token = this.peek();
    if (!token) {
      throw new Error('Expressão incompleta');
    }

    if (token.type === 'number') {
      this.consume();
      return Number(token.value);
    }

    if (token.type === 'constant') {
      this.consume();
      return CONSTANTS[token.value];
    }

    if (token.type === 'function') {
      const fn = this.consume().value;
      let arg: number;
      if (this.peek()?.type === 'lparen') {
        this.consume();
        arg = this.parseAddSub();
        if (this.peek()?.type !== 'rparen') {
          throw new Error('Parêntese não fechado');
        }
        this.consume();
      } else {
        arg = this.parseUnary();
      }
      return this.applyFunction(fn, arg);
    }

    if (token.type === 'lparen') {
      this.consume();
      const value = this.parseAddSub();
      if (this.peek()?.type !== 'rparen') {
        throw new Error('Parêntese não fechado');
      }
      this.consume();
      return value;
    }

    throw new Error('Expressão inválida');
  }

  private applyFunction(fn: string, arg: number): number {
    const toRad = (deg: number) => (deg * Math.PI) / 180;
    const fromRad = (rad: number) => (rad * 180) / Math.PI;

    switch (fn) {
      case 'sin':
        return Math.sin(this.angleUnit === 'DEG' ? toRad(arg) : arg);
      case 'cos':
        return Math.cos(this.angleUnit === 'DEG' ? toRad(arg) : arg);
      case 'tan': {
        const rad = this.angleUnit === 'DEG' ? toRad(arg) : arg;
        if (Math.abs(Math.cos(rad)) < 1e-12) {
          throw new Error('Tangente indefinida');
        }
        return Math.tan(rad);
      }
      case 'asin': {
        if (arg < -1 || arg > 1) throw new Error('Domínio inválido');
        const res = Math.asin(arg);
        return this.angleUnit === 'DEG' ? fromRad(res) : res;
      }
      case 'acos': {
        if (arg < -1 || arg > 1) throw new Error('Domínio inválido');
        const res = Math.acos(arg);
        return this.angleUnit === 'DEG' ? fromRad(res) : res;
      }
      case 'atan': {
        const res = Math.atan(arg);
        return this.angleUnit === 'DEG' ? fromRad(res) : res;
      }
      case 'sqrt':
        if (arg < 0) throw new Error('Raiz de número negativo');
        return Math.sqrt(arg);
      case 'cbrt':
        return Math.cbrt(arg);
      case 'ln':
        if (arg <= 0) throw new Error('Domínio inválido');
        return Math.log(arg);
      case 'log':
        if (arg <= 0) throw new Error('Domínio inválido');
        return Math.log10(arg);
      case 'abs':
        return Math.abs(arg);
      case 'exp':
        return Math.exp(arg);
      default:
        throw new Error('Função desconhecida');
    }
  }
}

export function formatNumber(value: number): string {
  if (!Number.isFinite(value)) {
    return 'Erro';
  }
  const normalized = Math.abs(value) < 1e-12 ? 0 : value;
  if (Math.abs(normalized) >= 1e12 || (Math.abs(normalized) > 0 && Math.abs(normalized) < 1e-7)) {
    return normalized.toExponential(6).replace(/\.?0+e/, 'e');
  }
  return Number(normalized.toPrecision(12)).toString();
}

export function evaluateExpression(raw: string, angleUnit: AngleUnit = 'DEG'): EvaluationOutcome {
  try {
    const tokens = tokenize(raw);
    const parser = new Parser(tokens, angleUnit);
    const value = parser.parse();
    if (!Number.isFinite(value)) {
      return { ok: false, message: 'Resultado fora do limite' };
    }
    return {
      ok: true,
      value,
      formatted: formatNumber(value),
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Expressão inválida';
    return { ok: false, message };
  }
}
