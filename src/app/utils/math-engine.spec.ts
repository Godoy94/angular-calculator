import { describe, expect, it } from 'vitest';
import { evaluateExpression, formatNumber } from './math-engine';

describe('math-engine', () => {
  it('avalia operações básicas respeitando precedência', () => {
    const res = evaluateExpression('2 + 3 × 4');
    expect(res.ok).toBe(true);
    if (res.ok) expect(res.value).toBe(14);
  });

  it('avalia parênteses e multiplicação implícita', () => {
    const res = evaluateExpression('2(3 + 4)');
    expect(res.ok).toBe(true);
    if (res.ok) expect(res.value).toBe(14);
  });

  it('suporta potência, raiz quadrada e fatorial', () => {
    const pow = evaluateExpression('2^10');
    expect(pow.ok && pow.value).toBe(1024);

    const root = evaluateExpression('sqrt(81)');
    expect(root.ok && root.value).toBe(9);

    const fact = evaluateExpression('5!');
    expect(fact.ok && fact.value).toBe(120);
  });

  it('calcula trigonometria em graus e radianos', () => {
    const deg = evaluateExpression('sin(30)', 'DEG');
    expect(deg.ok).toBe(true);
    if (deg.ok) expect(deg.value).toBeCloseTo(0.5, 8);

    const rad = evaluateExpression('cos(π)', 'RAD');
    expect(rad.ok).toBe(true);
    if (rad.ok) expect(rad.value).toBeCloseTo(-1, 8);
  });

  it('retorna erro amigável em divisão por zero e raiz negativa', () => {
    const divZero = evaluateExpression('10 ÷ 0');
    expect(divZero.ok).toBe(false);
    if (!divZero.ok) expect(divZero.message).toBe('Divisão por zero');

    const negSqrt = evaluateExpression('sqrt(-9)');
    expect(negSqrt.ok).toBe(false);
    if (!negSqrt.ok) expect(negSqrt.message).toBe('Raiz de número negativo');
  });

  it('formata números evitando ruído de ponto flutuante', () => {
    expect(formatNumber(0.1 + 0.2)).toBe('0.3');
    expect(formatNumber(1e-15)).toBe('0');
  });
});
