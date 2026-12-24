import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { CalculatorService } from './calculator.service';

describe('CalculatorService', () => {
  let service: CalculatorService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    service = TestBed.inject(CalculatorService);
    service.clearAll();
    service.clearHistory();
    service.memoryClear();
  });

  it('concatena dígitos, operadores e calcula resultado salvando no histórico', () => {
    service.appendValue('1');
    service.appendValue('2');
    service.appendValue('+');
    service.appendValue('8');
    service.evaluate();

    expect(service.displayValue()).toBe('20');
    expect(service.history().length).toBe(1);
    expect(service.history()[0].expression).toBe('12+8');
    expect(service.history()[0].result).toBe('20');
  });

  it('executa operações de memória MS, M+, M-, MR e MC', () => {
    service.appendValue('5');
    service.appendValue('0');
    service.memoryStore();
    expect(service.memory()).toBe(50);

    service.clearEntry();
    service.appendValue('1');
    service.appendValue('5');
    service.memoryAdd();
    expect(service.memory()).toBe(65);

    service.memorySubtract();
    expect(service.memory()).toBe(50);

    service.clearEntry();
    service.memoryRecall();
    expect(service.displayValue()).toBe('50');

    service.memoryClear();
    expect(service.hasMemory()).toBe(false);
  });

  it('alterna modo, unidade angular e tema', () => {
    service.setMode('standard');
    expect(service.mode()).toBe('standard');
    service.setMode('scientific');
    expect(service.mode()).toBe('scientific');

    const prevUnit = service.angleUnit();
    service.toggleAngleUnit();
    expect(service.angleUnit()).not.toBe(prevUnit);

    const prevTheme = service.theme();
    service.toggleTheme();
    expect(service.theme()).not.toBe(prevTheme);
  });

  it('reutiliza e remove itens do histórico', () => {
    service.appendValue('9');
    service.appendValue('×');
    service.appendValue('9');
    service.evaluate();

    const item = service.history()[0];
    service.clearAll();
    service.loadFromHistory(item);
    expect(service.displayValue()).toBe('81');

    service.removeHistoryItem(item.id);
    expect(service.history().length).toBe(0);
  });
});
