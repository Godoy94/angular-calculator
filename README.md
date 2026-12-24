# Calculadora Científica — Angular 22

Modernização da antiga calculadora em JavaScript puro (`js-calculator`) para uma aplicação **Angular 22** com componentes *standalone*, **Signals**, motor matemático seguro (*recursive-descent parser*, sem `eval`), memória, histórico persistente e atalhos de teclado.

![Preview da Calculadora Científica](docs/screenshot.png)

## Funcionalidades

- **Modo Padrão e Científico:** operações básicas, trigonometria (`sin`, `cos`, `tan`), logaritmos (`log`, `ln`), raízes, potências, fatorial (`n!`), recíproco (`1/x`), módulo (`|x|`), constantes (`π`, `e`) e parênteses com multiplicação implícita.
- **Unidade Angular:** alternância entre **DEG** (graus) e **RAD** (radianos).
- **Prévia em Tempo Real:** calcula e exibe o resultado parcial enquanto a expressão é digitada.
- **Memória Completa:** `MC`, `MR`, `M+`, `M−` e `MS` com indicador visual e persistência no `localStorage`.
- **Histórico Persistente:** salva automaticamente os últimos 40 cálculos com horário, permitindo reutilizar ou remover itens.
- **Atalhos de Teclado:** suporte completo para `0-9`, `+ - * /`, `( )`, `^`, `!`, `%`, `Enter`, `Backspace` e `Esc`.
- **Tema Claro e Escuro:** alternância instantânea com preferência salva localmente.

## Stack

- **Angular 22** (Standalone Components, Signals, novo control flow `@if` / `@for`)
- **TypeScript** (strict mode) + **SCSS**
- **Vitest** para testes unitários
- **ESLint** (`angular-eslint`)
- **GitHub Actions** (CI em Node 22)

## Estrutura de Pastas

```text
src/
├── app/
│   ├── components/
│   │   └── history-panel/   # Painel de histórico persistente
│   ├── models/              # Interfaces e tipos da calculadora
│   ├── services/            # Estado reativo com Signals + localStorage
│   ├── utils/               # Parser matemático seguro (sem eval)
│   ├── app.ts               # Componente principal e atalhos de teclado
│   ├── app.html             # Layout responsivo em pt-BR
│   └── app.scss             # Estilos temáticos
├── index.html
└── styles.scss
```

## Como Executar

```bash
# Instalar dependências
npm install

# Rodar em desenvolvimento
npm start

# Executar linter
npm run lint

# Executar testes unitários
npm test

# Gerar build de produção
npm run build
```
