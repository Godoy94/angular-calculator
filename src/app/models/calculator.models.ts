export type CalculatorMode = 'standard' | 'scientific';
export type AngleUnit = 'DEG' | 'RAD';
export type ThemeMode = 'dark' | 'light';

export interface HistoryEntry {
  id: string;
  expression: string;
  result: string;
  timestamp: string;
}

export interface EvalResult {
  ok: true;
  value: number;
  formatted: string;
}

export interface EvalError {
  ok: false;
  message: string;
}

export type EvaluationOutcome = EvalResult | EvalError;
