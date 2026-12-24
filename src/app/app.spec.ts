import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { App } from './app';

describe('App', () => {
  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [App],
    }).compileComponents();
  });

  it('renderiza título e visor inicial com 0', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('h1')?.textContent).toContain('Calculadora Científica');
    expect(compiled.querySelector('[data-testid="calculator-display"]')?.textContent?.trim()).toBe('0');
  });

  it('responde a atalhos de teclado e calcula expressão', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();

    for (const key of ['7', '*', '6', 'Enter']) {
      window.dispatchEvent(new KeyboardEvent('keydown', { key }));
    }
    fixture.detectChanges();

    const display = fixture.nativeElement.querySelector('[data-testid="calculator-display"]');
    expect(display?.textContent?.trim()).toBe('42');
  });
});
