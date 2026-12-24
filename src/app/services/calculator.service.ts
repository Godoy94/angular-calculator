import { Injectable, computed, effect, signal } from '@angular/core';
import { AngleUnit, CalculatorMode, HistoryEntry, ThemeMode } from '../models/calculator.models';
import { evaluateExpression, formatNumber } from '../utils/math-engine';

const STORAGE_KEYS = {
  history: 'angular-calculator:history',
  memory: 'angular-calculator:memory',
  mode: 'angular-calculator:mode',
  angleUnit: 'angular-calculator:angleUnit',
  theme: 'angular-calculator:theme',
} as const;

const MAX_HISTORY = 40;

@Injectable({ providedIn: 'root' })
export class CalculatorService {
  readonly expression = signal<string>('');
  readonly lastExpression = signal<string>('');
  readonly error = signal<string | null>(null);
  readonly justEvaluated = signal<boolean>(false);

  readonly mode = signal<CalculatorMode>(this.readStorage(STORAGE_KEYS.mode, 'scientific'));
  readonly angleUnit = signal<AngleUnit>(this.readStorage(STORAGE_KEYS.angleUnit, 'DEG'));
  readonly theme = signal<ThemeMode>(this.readStorage(STORAGE_KEYS.theme, 'dark'));
  readonly memory = signal<number>(this.readNumberStorage(STORAGE_KEYS.memory, 0));
  readonly history = signal<HistoryEntry[]>(this.readHistoryStorage());

  readonly displayValue = computed(() => {
    const expr = this.expression();
    return expr.length > 0 ? expr : '0';
  });

  readonly livePreview = computed(() => {
    const expr = this.expression().trim();
    if (!expr || this.justEvaluated()) {
      return '';
    }
    const outcome = evaluateExpression(expr, this.angleUnit());
    if (!outcome.ok || outcome.formatted === expr) {
      return '';
    }
    return '= ' + outcome.formatted;
  });

  readonly hasMemory = computed(() => this.memory() !== 0);

  constructor() {
    effect(() => {
      this.writeStorage(STORAGE_KEYS.history, JSON.stringify(this.history()));
    });
    effect(() => {
      this.writeStorage(STORAGE_KEYS.memory, String(this.memory()));
    });
    effect(() => {
      this.writeStorage(STORAGE_KEYS.mode, this.mode());
    });
    effect(() => {
      this.writeStorage(STORAGE_KEYS.angleUnit, this.angleUnit());
    });
    effect(() => {
      const currentTheme = this.theme();
      this.writeStorage(STORAGE_KEYS.theme, currentTheme);
      if (typeof document !== 'undefined') {
        document.documentElement.setAttribute('data-theme', currentTheme);
      }
    });
  }

  appendValue(value: string): void {
    this.error.set(null);
    const isOperator = ['+', '−', '×', '÷', '^', '-', '*', '/'].includes(value);

    if (this.justEvaluated()) {
      if (isOperator) {
        this.justEvaluated.set(false);
      } else {
        this.expression.set('');
        this.justEvaluated.set(false);
      }
    }

    const current = this.expression();

    if (value === '.') {
      const lastSegment = current.split(/[+−×÷^()*/-]/).pop() ?? '';
      if (lastSegment.includes('.')) {
        return;
      }
      if (lastSegment === '') {
        this.expression.set(current + '0.');
        return;
      }
    }

    if (isOperator && current.length === 0 && value !== '−' && value !== '-') {
      return;
    }

    if (isOperator && /[+−×÷^*/-]$/.test(current)) {
      this.expression.set(current.slice(0, -1) + value);
      return;
    }

    this.expression.set(current + value);
  }

  appendFunction(fnName: string): void {
    this.error.set(null);
    if (this.justEvaluated()) {
      const current = this.expression();
      this.justEvaluated.set(false);
      if (current && current !== '0') {
        this.expression.set(fnName + '(' + current + ')');
        return;
      }
      this.expression.set(fnName + '(');
      return;
    }
    this.expression.update((curr) => curr + fnName + '(');
  }

  applySquare(): void {
    this.error.set(null);
    if (!this.expression()) return;
    this.justEvaluated.set(false);
    this.expression.update((curr) => '(' + curr + ')^2');
  }

  applyReciprocal(): void {
    this.error.set(null);
    if (!this.expression()) return;
    this.justEvaluated.set(false);
    this.expression.update((curr) => '1÷(' + curr + ')');
  }

  toggleSign(): void {
    this.error.set(null);
    const current = this.expression();
    if (!current || current === '0') return;
    this.justEvaluated.set(false);
    if (current.startsWith('-') || current.startsWith('−')) {
      this.expression.set(current.slice(1));
    } else {
      this.expression.set('−' + current);
    }
  }

  backspace(): void {
    this.error.set(null);
    if (this.justEvaluated()) {
      this.clearAll();
      return;
    }
    this.expression.update((curr) => curr.slice(0, -1));
  }

  clearEntry(): void {
    this.error.set(null);
    this.expression.set('');
    this.justEvaluated.set(false);
  }

  clearAll(): void {
    this.error.set(null);
    this.expression.set('');
    this.lastExpression.set('');
    this.justEvaluated.set(false);
  }

  evaluate(): void {
    const raw = this.expression().trim();
    if (!raw) return;

    const balanced = this.autoCloseParentheses(raw);
    const outcome = evaluateExpression(balanced, this.angleUnit());

    if (!outcome.ok) {
      this.error.set(outcome.message);
      return;
    }

    this.error.set(null);
    this.lastExpression.set(balanced);
    this.expression.set(outcome.formatted);
    this.justEvaluated.set(true);

    const entry: HistoryEntry = {
      id: Date.now() + '-' + Math.random().toString(36).slice(2, 7),
      expression: balanced,
      result: outcome.formatted,
      timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
    };

    this.history.update((items) => [entry, ...items].slice(0, MAX_HISTORY));
  }

  memoryClear(): void {
    this.memory.set(0);
  }

  memoryRecall(): void {
    this.error.set(null);
    const formatted = formatNumber(this.memory());
    if (this.justEvaluated() || this.expression() === '') {
      this.expression.set(formatted);
      this.justEvaluated.set(false);
    } else {
      this.expression.update((curr) => curr + formatted);
    }
  }

  memoryStore(): void {
    const currentVal = this.resolveCurrentNumericValue();
    if (currentVal !== null) {
      this.memory.set(currentVal);
    }
  }

  memoryAdd(): void {
    const currentVal = this.resolveCurrentNumericValue();
    if (currentVal !== null) {
      this.memory.update((m) => m + currentVal);
    }
  }

  memorySubtract(): void {
    const currentVal = this.resolveCurrentNumericValue();
    if (currentVal !== null) {
      this.memory.update((m) => m - currentVal);
    }
  }

  loadFromHistory(entry: HistoryEntry): void {
    this.error.set(null);
    this.lastExpression.set(entry.expression);
    this.expression.set(entry.result);
    this.justEvaluated.set(true);
  }

  removeHistoryItem(id: string): void {
    this.history.update((items) => items.filter((item) => item.id !== id));
  }

  clearHistory(): void {
    this.history.set([]);
  }

  setMode(mode: CalculatorMode): void {
    this.mode.set(mode);
  }

  toggleAngleUnit(): void {
    this.angleUnit.update((unit) => (unit === 'DEG' ? 'RAD' : 'DEG'));
  }

  toggleTheme(): void {
    this.theme.update((current) => (current === 'dark' ? 'light' : 'dark'));
  }

  private resolveCurrentNumericValue(): number | null {
    const expr = this.expression().trim();
    if (!expr) return 0;
    const outcome = evaluateExpression(this.autoCloseParentheses(expr), this.angleUnit());
    return outcome.ok ? outcome.value : null;
  }

  private autoCloseParentheses(expr: string): string {
    let open = 0;
    for (const ch of expr) {
      if (ch === '(') open += 1;
      if (ch === ')') open -= 1;
    }
    return open > 0 ? expr + ')'.repeat(open) : expr;
  }

  private readStorage<T extends string>(key: string, fallback: T): T {
    try {
      const value = localStorage.getItem(key);
      return (value as T) || fallback;
    } catch {
      return fallback;
    }
  }

  private readNumberStorage(key: string, fallback: number): number {
    try {
      const raw = localStorage.getItem(key);
      if (raw === null) return fallback;
      const parsed = Number(raw);
      return Number.isFinite(parsed) ? parsed : fallback;
    } catch {
      return fallback;
    }
  }

  private readHistoryStorage(): HistoryEntry[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.history);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  private writeStorage(key: string, value: string): void {
    try {
      localStorage.setItem(key, value);
    } catch {
      // Ignore storage quota errors
    }
  }
}
