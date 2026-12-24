import { Component, inject } from '@angular/core';
import { CalculatorService } from '../../services/calculator.service';

@Component({
  selector: 'app-history-panel',
  standalone: true,
  template: `
    <aside class="history-panel" aria-label="Histórico de cálculos">
      <div class="history-header">
        <div>
          <h2>Histórico</h2>
          <p class="subtitle">Clique em um cálculo para reutilizar</p>
        </div>
        @if (calc.history().length > 0) {
          <button
            type="button"
            class="clear-btn"
            (click)="calc.clearHistory()"
            aria-label="Limpar histórico"
          >
            Limpar
          </button>
        }
      </div>

      @if (calc.history().length === 0) {
        <div class="empty-state">
          <p class="empty-title">Nenhum cálculo ainda</p>
          <p class="empty-hint">
            Os resultados aparecerão aqui e ficam salvos automaticamente no navegador.
          </p>
        </div>
      } @else {
        <ul class="history-list">
          @for (item of calc.history(); track item.id) {
            <li class="history-item">
              <button
                type="button"
                class="history-select"
                (click)="calc.loadFromHistory(item)"
              >
                <span class="history-meta">
                  <span class="history-expr">{{ item.expression }}</span>
                  <span class="history-time">{{ item.timestamp }}</span>
                </span>
                <span class="history-result">= {{ item.result }}</span>
              </button>
              <button
                type="button"
                class="remove-item"
                (click)="calc.removeHistoryItem(item.id)"
                aria-label="Remover item do histórico"
                title="Remover"
              >
                ×
              </button>
            </li>
          }
        </ul>
      }
    </aside>
  `,
  styles: [
    `
      .history-panel {
        display: flex;
        flex-direction: column;
        background: var(--surface);
        border: 1px solid var(--border);
        border-radius: 1.25rem;
        padding: 1.25rem;
        box-shadow: var(--shadow);
        min-height: 460px;
        max-height: 680px;
      }

      .history-header {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 0.75rem;
        margin-bottom: 1rem;
        padding-bottom: 0.75rem;
        border-bottom: 1px solid var(--border);
      }

      h2 {
        margin: 0;
        font-size: 1.05rem;
        font-weight: 700;
      }

      .subtitle {
        margin: 0.2rem 0 0;
        font-size: 0.78rem;
        color: var(--text-muted);
      }

      .clear-btn {
        background: var(--danger-bg);
        color: var(--danger-text);
        border: 1px solid transparent;
        border-radius: 0.5rem;
        padding: 0.35rem 0.7rem;
        font-size: 0.78rem;
        font-weight: 600;
        cursor: pointer;
        transition: opacity 0.15s ease;
      }

      .clear-btn:hover {
        opacity: 0.85;
      }

      .empty-state {
        flex: 1;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        text-align: center;
        padding: 2rem 1rem;
        color: var(--text-muted);
      }

      .empty-title {
        margin: 0 0 0.4rem;
        font-weight: 600;
        color: var(--text);
      }

      .empty-hint {
        margin: 0;
        font-size: 0.85rem;
        line-height: 1.45;
        max-width: 240px;
      }

      .history-list {
        list-style: none;
        margin: 0;
        padding: 0;
        display: flex;
        flex-direction: column;
        gap: 0.6rem;
        overflow-y: auto;
      }

      .history-item {
        display: flex;
        align-items: stretch;
        gap: 0.4rem;
      }

      .history-select {
        flex: 1;
        display: flex;
        flex-direction: column;
        align-items: flex-end;
        gap: 0.2rem;
        padding: 0.7rem 0.85rem;
        background: var(--surface-elevated);
        border: 1px solid var(--border);
        border-radius: 0.75rem;
        color: var(--text);
        cursor: pointer;
        text-align: right;
        transition: border-color 0.15s ease, transform 0.1s ease;
      }

      .history-select:hover {
        border-color: var(--accent);
        transform: translateY(-1px);
      }

      .history-meta {
        width: 100%;
        display: flex;
        justify-content: space-between;
        gap: 0.5rem;
        font-size: 0.78rem;
        color: var(--text-muted);
      }

      .history-expr {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .history-time {
        flex-shrink: 0;
      }

      .history-result {
        font-size: 1.1rem;
        font-weight: 700;
        color: var(--accent);
      }

      .remove-item {
        width: 2rem;
        background: transparent;
        border: 1px solid var(--border);
        border-radius: 0.65rem;
        color: var(--text-muted);
        font-size: 1.1rem;
        cursor: pointer;
        transition: color 0.15s ease, border-color 0.15s ease;
      }

      .remove-item:hover {
        color: var(--danger-text);
        border-color: var(--danger-text);
      }
    `,
  ],
})
export class HistoryPanelComponent {
  readonly calc = inject(CalculatorService);
}
