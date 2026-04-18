# Motion — Design System mvds-cookie

> Status: Stable · Última atualização: 2026-04-15

Padrões de movimento e animação do produto. Motion comunica mudança de estado, orienta atenção e suaviza transições. Nunca é decorativo.

## 1. Regras invariantes

1. **Propriedades animáveis:** `transform` e `opacity`. **Nunca** `width`, `height`, `top`, `left`, `margin`, `padding` — causam reflow e travam o frame.
2. **`prefers-reduced-motion: reduce`** tem fallback em **todas** as animações. Mínimo: estado final instantâneo (sem transição) ou fade-only (opacity, sem transform).
3. **Duração máxima de 500ms** em micro-interações. Algo maior precisa de justificativa escrita no spec da tela.
4. **Motion nunca é decorativo.** Se a animação não comunica estado nem orienta atenção, ela não entra.
5. **Nada "rebate" (bounce) sem razão semântica.** Easing elástico é reservado para feedback de ação bem-sucedida (ex.: check de confirmação).

## 2. Tokens de duração

| Token              | Valor  | Uso                                           |
|--------------------|--------|-----------------------------------------------|
| `duration-instant` | 0ms    | Sem transição (reduced-motion fallback)       |
| `duration-fast`    | 120ms  | Hover, focus, mudanças de cor/borda           |
| `duration-base`    | 200ms  | Default — entrada/saída de componentes pequenos, toast |
| `duration-slow`    | 320ms  | Transições maiores — modal, drawer, slide entre etapas |
| `duration-slower`  | 500ms  | Teto absoluto — transições de página inteira  |

## 3. Tokens de easing

Cubic-béziers padronizados. Nomes guiam o uso.

| Token                    | Curve                              | Uso                                           |
|--------------------------|------------------------------------|-----------------------------------------------|
| `easing-linear`          | `linear`                           | Progressos determinísticos (progress bar)     |
| `easing-standard`        | `cubic-bezier(0.2, 0, 0, 1)`       | Default — elementos entrando e saindo         |
| `easing-decelerated`     | `cubic-bezier(0, 0, 0, 1)`         | Elemento entrando em cena (vem de fora)       |
| `easing-accelerated`     | `cubic-bezier(0.4, 0, 1, 1)`       | Elemento saindo de cena (indo embora)         |
| `easing-emphasized`      | `cubic-bezier(0.2, 0, 0, 1)` (mesmo da standard, mais lento) | Foco em elemento hero/destacado |
| `easing-spring-subtle`   | `cubic-bezier(0.34, 1.3, 0.64, 1)` | Feedback positivo (ex.: check de sucesso) — usar com parcimônia |

## 4. Padrões canônicos

### 4.1 Hover/focus de controle interativo

- **Duração:** `duration-fast` (120ms).
- **Easing:** `easing-standard`.
- **Propriedades:** `background-color`, `border-color`, `box-shadow` (focus ring), `transform` (opcional, até `translateY(-1px)`).
- **Reduced-motion:** estado final aplicado instantâneo.

### 4.2 Entrada de toast

- **Duração:** `duration-base` (200ms).
- **Easing:** `easing-decelerated`.
- **Propriedades:** `opacity 0 → 1`, `transform: translateY(8px) → translateY(0)`.
- **Reduced-motion:** apenas `opacity 0 → 1`, sem translate.

### 4.3 Saída de toast

- **Duração:** `duration-fast` (120ms).
- **Easing:** `easing-accelerated`.
- **Propriedades:** `opacity 1 → 0`.
- **Reduced-motion:** instant.

### 4.4 Abertura de modal

- **Duração:** `duration-slow` (320ms).
- **Easing:** `easing-standard`.
- **Propriedades:** scrim `opacity 0 → 1`; diálogo `opacity 0 → 1`, `transform: scale(0.98) → scale(1)`.
- **Reduced-motion:** `opacity 0 → 1` apenas, sem scale.

### 4.5 Fechamento de modal

- **Duração:** `duration-base` (200ms).
- **Easing:** `easing-accelerated`.
- **Propriedades:** inverso da abertura.
- **Reduced-motion:** instant.

### 4.6 Skeleton / shimmer de loading

- **Duração:** 1200ms loop.
- **Easing:** `easing-linear`.
- **Propriedades:** `opacity` oscilando entre 0.4 e 0.8, ou gradiente `transform: translateX(-100% → 100%)`.
- **Reduced-motion:** skeleton estático em `opacity: 0.5`, sem animação.

### 4.7 Spinner de botão em loading

- **Duração:** 800ms loop.
- **Easing:** `easing-linear`.
- **Propriedades:** `transform: rotate(0deg → 360deg)`.
- **Reduced-motion:** substituir por três pontos (•••) estáticos com `opacity` cíclico de step (equivalente sem rotação). Em casos extremos, mostrar só o texto "Processando…".

### 4.8 Fade de troca de rota (route transition)

- **Duração:** `duration-base` (200ms).
- **Easing:** `easing-standard`.
- **Propriedades:** `opacity 0 → 1` no container da rota entrante.
- **Reduced-motion:** instant.

## 5. Prefer-reduced-motion — implementação esperada

O `react-frontend` implementa uma media query global:

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
```

Esse é o **fallback global** — zera praticamente toda animação. Componentes que têm fallback específico (ex.: spinner → texto, skeleton → estático) sobrescrevem esse comportamento com regras próprias que são ligadas na mesma media query.

## 6. Quando animação **não** entra

- Listagens de dados (linhas de tabela não animam na entrada individual).
- Ícones decorativos em tela estática.
- Qualquer elemento que o usuário já viu na rota anterior (evita "tudo se mexendo").
- Textos que mudam de valor por refresh (não anima o número "pulando").

Se um designer achar que uma animação é "bonita" mas não comunica estado nem orienta atenção, ela não entra no spec.

## 7. Breaking changes

Nenhuma. Primeira versão estável — checkpoint 3.
