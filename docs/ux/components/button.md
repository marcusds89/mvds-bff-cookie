# Componente: Button

> Status: Stable · Última atualização: 2026-04-15

## Propósito

Ação primária ou secundária disparada pelo usuário. Todo clique que resulta em uma ação do sistema passa por este componente. Não usar `Button` para navegação visual entre rotas sem ação — para isso usar link estilizado.

## Anatomia

```
[root]
  ├── [leadingIcon]    (opcional)
  ├── [label]          (texto do botão)
  ├── [trailingIcon]   (opcional)
  └── [loadingSpinner] (mostrado quando loading, substitui leadingIcon)
```

## API de props

| Prop         | Tipo conceitual                                              | Default    | Obrigatório | Descrição                                              |
|--------------|--------------------------------------------------------------|------------|-------------|--------------------------------------------------------|
| `variant`    | enum: `primary` \| `secondary` \| `ghost` \| `destructive`   | `primary`  | Não         | Estilo visual do botão                                 |
| `size`       | enum: `sm` \| `md` \| `lg`                                   | `md`       | Não         | Tamanho do botão                                       |
| `children`   | texto (preferido) ou nodes                                   | —          | Sim         | Rótulo do botão — verbo claro no imperativo            |
| `leftIcon`   | componente de ícone                                          | —          | Não         | Ícone antes do label                                   |
| `rightIcon`  | componente de ícone                                          | —          | Não         | Ícone depois do label                                  |
| `loading`    | boolean                                                       | `false`    | Não         | Estado de ação em andamento                            |
| `disabled`   | boolean                                                       | `false`    | Não         | Desabilita interação                                   |
| `fullWidth`  | boolean                                                       | `false`    | Não         | Ocupa 100% da largura do container                     |
| `type`       | enum: `button` \| `submit` \| `reset`                        | `button`   | Não         | Tipo nativo do HTML                                    |
| `onClick`    | callback                                                      | —          | Não         | Handler de clique                                      |
| `aria-label` | texto                                                         | —          | Condicional | Obrigatório quando o botão é só ícone (sem `children`) |

## Variants

- **primary** — CTA da tela. Fill sólido `color-accent-primary`, texto `color-text-on-primary`. Um por tela idealmente, no máximo dois.
- **secondary** — ação secundária ao lado do primary. Fill `color-surface-raised`, border `color-border-default`, texto `color-text-primary`. Pode aparecer múltiplas vezes.
- **ghost** — ação terciária, com mínima presença visual. Sem fill, sem border; texto `color-text-primary`, hover revela background `color-surface-raised`. Usar em toolbars, topbars, ações discretas.
- **destructive** — ação irreversível (excluir, desvincular). Fill `color-state-danger`, texto `color-text-on-danger` com `font-semibold` **obrigatório** (contraste 4.02:1 é AA apenas para texto grande/bold).

## Sizes

| Size | Altura | Padding horizontal | Font size     | Uso                                    |
|------|--------|--------------------|--------------|-----------------------------------------|
| `sm` | 32px   | `space-3` (12px)   | `text-sm`    | Ações secundárias compactas, toolbars  |
| `md` | 40px   | `space-4` (16px)   | `text-sm`    | Default                                 |
| `lg` | 48px   | `space-5` (20px)   | `text-base`  | CTAs principais, telas hero (Welcome)  |

**Target size** (WCAG 2.2): `sm` tem 32px de altura — acima do mínimo 24×24.

## States

- **default** — aparência base da variant.
- **hover** — (apenas mouse/ponteiro) fill escurece/clareia conforme variant:
  - primary: `color-accent-primary-hover`.
  - secondary: border `color-border-strong`, fill `color-surface-overlay`.
  - ghost: fill `color-surface-raised`.
  - destructive: fill derivado 10% mais escuro de `color-state-danger`.
  - Transição: `duration-fast` (120ms) em `background-color` e `border-color`.
- **focus-visible** — anel de foco obrigatório:
  - `outline: 2px solid color-focus-ring; outline-offset: 2px`
  - Ou `box-shadow: 0 0 0 3px rgba(96,165,250,0.55)` (token `shadow-focus`).
  - Contraste ≥ 3:1 contra o fundo (validado: 10.9:1).
- **active** — visual "pressed":
  - primary: `color-accent-primary-active`.
  - Ligeiro `transform: translateY(1px)` (opcional, com reduced-motion fallback).
- **disabled** — `opacity: 0.5`, `cursor: not-allowed`, remove hover/active, `aria-disabled="true"`, `pointer-events: none`. Foco ainda é tecnicamente acessível via Tab para leitura (comportamento HTML default).
- **loading** — `aria-busy="true"`, `disabled` visualmente, leftIcon substituído por spinner rotativo em `color-text-on-primary` (ou atual), label permanece ou muda para verbo de progresso ("Entrando…"). Cliques ignorados.

## Acessibilidade

- **Role:** `button` (nativo).
- **Teclado:** `Tab` para focar, `Enter` e `Space` para ativar.
- **Labels:** `children` é o rótulo default. Se não há texto visível (botão só ícone), `aria-label` obrigatório descrevendo a ação.
- **Loading:** `aria-busy="true"` anuncia "ocupado" para leitores de tela.
- **Disabled:** `disabled` nativo (preferido) ou `aria-disabled="true"`.
- **Cor não-exclusiva:** variant destructive é identificada por cor **e** por posição (em diálogo de confirmação) **e** por semântica do label ("Excluir").

### Auditoria (checklist WCAG 2.2 AA)

- ✅ **1. Contraste** — primary texto 4.97:1 (AA), destructive texto 4.02:1 (AA Large, mitigado por `font-semibold` obrigatório), secondary 15.9:1 sobre raised, ghost 17.5:1 sobre base.
- ✅ **2. Teclado** — Tab, Enter, Space funcionam nativamente em `<button>`.
- ✅ **3. Foco visível** — outline/shadow ring com contraste 10.9:1 (AAA).
- ✅ **4. ARIA** — `aria-busy` em loading, `aria-label` quando só-ícone, `aria-disabled` quando aplicável.
- ✅ **5. Imagens/ícones** — `leftIcon`/`rightIcon` são decorativos quando há texto (aria-hidden); obrigatório `aria-label` no botão quando só ícone.
- N/A **6. Formulários** — botões podem ser submit mas não são campos.
- N/A **7. Hierarquia**
- N/A **8. Landmarks**
- ✅ **9. Cor não-exclusiva** — variant não é identificada apenas por cor; label e posição reforçam.
- ✅ **10. Motion** — hover/active respeitam reduced-motion (transição vira 0.01ms); active `translateY` desliga.
- ✅ **11. Zoom 200%** — padding em token escalável; sem px fixo não-escalável.
- ✅ **12. Target size** — `sm` = 32px, `md` = 40px, `lg` = 48px. Todos ≥ 24×24.
- N/A **13. Live regions**
- N/A **14. Mudança de rota**

## Tokens consumidos

- **Cores:** `color-accent-primary`, `color-accent-primary-hover`, `color-accent-primary-active`, `color-text-on-primary`, `color-text-on-danger`, `color-state-danger`, `color-surface-raised`, `color-surface-overlay`, `color-border-default`, `color-border-strong`, `color-focus-ring`, `color-text-primary`.
- **Spacing:** `space-3`, `space-4`, `space-5`, `space-1` (gap ícone↔label).
- **Radius:** `radius-md` (8px).
- **Typography:** `text-sm`, `text-base`, `font-medium`, `font-semibold`.
- **Motion:** `duration-fast`, `easing-standard`.
- **Shadow:** `shadow-focus`.

## Exemplos de uso

1. **CTA principal em WelcomePage:** `<Button variant="primary" size="lg">Entrar</Button>`
2. **Sair na Topbar:** `<Button variant="secondary" size="sm" leftIcon={<LogOutIcon/>}>Sair</Button>`
3. **Ação destrutiva em diálogo de confirmação:** `<Button variant="destructive">Excluir</Button>`
4. **Submit de form em loading:** `<Button type="submit" loading>Entrando…</Button>`

## Anti-patterns

- **Não** usar mais de um `primary` na mesma tela sem justificativa forte.
- **Não** remover o foco visível (`outline: none`) sem substituto equivalente.
- **Não** usar texto em minúsculas para ações destrutivas ("apagar" → preferir "Excluir").
- **Não** usar `variant="destructive"` para navegação (ex.: "Sair" é secondary, não destructive — sair não é irreversível, é um fluxo normal).
- **Não** omitir `aria-label` em botão só-ícone.
- **Não** usar tooltip como **único** modo de descobrir o rótulo de um botão.
