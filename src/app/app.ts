import { Component, HostListener, inject, signal } from '@angular/core';
import { HistoryPanelComponent } from './components/history-panel/history-panel.component';
import { CalculatorService } from './services/calculator.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [HistoryPanelComponent],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  readonly calc = inject(CalculatorService);
  readonly copied = signal(false);

  @HostListener('window:keydown', ['$event'])
  handleKeydown(event: KeyboardEvent): void {
    const target = event.target as HTMLElement | null;
    if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) {
      return;
    }

    const key = event.key;

    if (/^[0-9]$/.test(key)) {
      event.preventDefault();
      this.calc.appendValue(key);
      return;
    }

    if (key === '.' || key === ',') {
      event.preventDefault();
      this.calc.appendValue('.');
      return;
    }

    if (key === '+') {
      event.preventDefault();
      this.calc.appendValue('+');
      return;
    }

    if (key === '-') {
      event.preventDefault();
      this.calc.appendValue('−');
      return;
    }

    if (key === '*') {
      event.preventDefault();
      this.calc.appendValue('×');
      return;
    }

    if (key === '/') {
      event.preventDefault();
      this.calc.appendValue('÷');
      return;
    }

    if (key === '^' || key === '(' || key === ')' || key === '%' || key === '!') {
      event.preventDefault();
      this.calc.appendValue(key);
      return;
    }

    if (key === 'Enter' || key === '=') {
      event.preventDefault();
      this.calc.evaluate();
      return;
    }

    if (key === 'Backspace') {
      event.preventDefault();
      this.calc.backspace();
      return;
    }

    if (key === 'Escape' || key === 'Delete') {
      event.preventDefault();
      this.calc.clearAll();
    }
  }

  async copyDisplay(): Promise<void> {
    const value = this.calc.displayValue();
    try {
      await navigator.clipboard?.writeText(value);
      this.copied.set(true);
      setTimeout(() => this.copied.set(false), 1600);
    } catch {
      this.copied.set(false);
    }
  }
}
