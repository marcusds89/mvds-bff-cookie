# Componente: Topbar

> Status: Stable · Última atualização: 2026-04-15

## Propósito

Casca horizontal fixa no topo das telas autenticadas. Hospeda a identidade do produto (logo, título) à esquerda e a identificação do usuário + ações globais (menu de usuário, botão "Sair") à direita. Sempre **sticky** no topo.

## Anatomia

```
[topbar] (landmark: banner / <header>)
  ├── [leftSlot]                       (Logo + nome do produto — opcional)
  ├── [centerSlot]                     (não usado nesta feature — futuro: navegação)
  └── [rightSlot]
        ├── [userIdentity]             (nome ou e-mail do usuário + avatar opcional)
        └── [actions]                  (botão "Sair" e, futuramente, outras ações globais)
```

## API de props

| Prop         | Tipo conceitual         | Default | Obrigatório | Descrição                                                    |
|--------------|-------------------------|---------|-------------|--------------------------------------------------------------|
| `left`       | nodes                   | —       | Não         | Conteúdo do slot esquerdo (normalmente `<Logo />` + título)  |
| `center`     | nodes                   | —       | Não         | Slot central — reservado para navegação futura               |
| `right`      | nodes                   | —       | Não         | Slot direito — identificação do usuário + ações              |
| `sticky`     | boolean                 | `true`  | Não         | Se `true`, aplica `position: sticky; top: 0; z-index: z-sticky` |
| `as`         | tag HTML                | `header`| Não         | Elemento raiz                                                |

**Slots são composáveis.** O `Topbar` não conhece a semântica de quem está dentro; o consumer monta.

## Variants

Sem variants — sempre o mesmo layout. Diferenças vêm do conteúdo dos slots.

## Layout

### Desktop (≥ 768px)

```
┌───────────────────────────────────────────────────────────────┐
│ [Logo] MVDS Cookie                          Dev Portal  [Sair]│
│                                                               │
└───────────────────────────────────────────────────────────────┘
       ↑ left                                          right ↑
```

- Altura: 64px.
- Padding horizontal: `space-6` (24px).
- Border-bottom: 1px `color-border-subtle`.
- Background: `color-surface-raised`.
- Distribuição: `flex` com `justify-content: space-between`, `align-items: center`.

### Mobile (< 768px)

- Altura: 56px.
- Padding horizontal: `space-4` (16px).
- **Right slot colapsado em um botão "menu" (`IconButton`) que abre um dropdown** contendo identificação do usuário + ação "Sair".
- Dropdown fecha ao clicar fora, em Escape, ou após selecionar item.
- Dropdown posicionado alinhado à direita do botão.

## States

- **default** — sticky no topo da viewport, sempre visível.
- **on-scroll** — mesmo visual. A sticky não muda aparência ao rolar (sem "shrink" ou sombra extra). Justificativa: dark mode já tem border-bottom como separador, e mais efeito aumenta ruído.

## Acessibilidade

- **Role:** `banner` (via `<header>` nativo ou `role="banner"`).
- **Um único `<header>`** com role banner por tela. Se há outros `<header>` aninhados em cards/sections, eles são contextuais e **não** assumem role banner.
- **Teclado:** conteúdo dos slots é acessível via Tab na ordem visual (left → right).
- **Menu dropdown mobile:**
  - Botão de abertura com `aria-label="Menu do usuário"`, `aria-expanded="true/false"`, `aria-controls="{menu-id}"`.
  - Dropdown com `role="menu"`, itens com `role="menuitem"`.
  - Foco inicial no primeiro item ao abrir.
  - `Escape` fecha e retorna foco ao botão que abriu.
  - Setas navegam entre itens.
- **Identificação do usuário:** texto legível, tamanho mínimo `text-sm`. Se apenas avatar visível, `aria-label` descrevendo o usuário.

### Auditoria (checklist WCAG 2.2 AA)

- ✅ **1. Contraste** — texto `color-text-primary` em `color-surface-raised` = 15.9:1. Border bottom `color-border-subtle` contra surface raised ~1.5:1 — decorativa, não informativa, OK. Botões internos respeitam seus próprios contrastes.
- ✅ **2. Teclado** — Tab segue ordem visual; dropdown mobile com setas + Escape.
- ✅ **3. Foco visível** — herdado dos componentes internos (Button, etc.).
- ✅ **4. ARIA** — role banner, aria-expanded em dropdown, menu roles.
- ✅ **5. Imagens/ícones** — Logo com alt significativo quando é link; ícone de menu com aria-label.
- N/A **6. Formulários**
- ✅ **7. Hierarquia** — topbar não contém heading principal da tela; conteúdo é navegação/identidade.
- ✅ **8. Landmarks** — `<header role="banner">`. Único por página.
- ✅ **9. Cor não-exclusiva** — estado "menu aberto" indicado por `aria-expanded` + ícone girando (opcional) + lista visível.
- ✅ **10. Motion** — dropdown mobile abre com fade + translate pequeno (`duration-base`, `easing-decelerated`); reduced-motion → opacity only.
- ✅ **11. Zoom 200%** — flexível, altura escala; em viewport muito estreita, colapsa para mobile layout.
- ✅ **12. Target size** — botão "Sair" respeita sizes do componente Button (≥ 32px); menu trigger mobile é 44×44.
- N/A **13. Live regions**
- ✅ **14. Mudança de rota** — topbar persiste entre rotas autenticadas, não participa de transição de rota.

## Tokens consumidos

- **Cores:** `color-surface-raised`, `color-border-subtle`, `color-text-primary`, `color-text-secondary`.
- **Spacing:** `space-4`, `space-6`.
- **Typography:** `text-sm`, `font-medium`.
- **Z-index:** `z-sticky`.
- **Motion:** `duration-base`, `easing-decelerated` (apenas para o dropdown mobile).

## Exemplos de uso

1. **AuthenticatedHome:**
   ```
   <Topbar
     left={<><Logo size="sm" variant="mark" /> <span>MVDS Cookie</span></>}
     right={<>
       <span>Dev Portal</span>
       <Button variant="secondary" size="sm" leftIcon={<LogOutIcon/>}>Sair</Button>
     </>}
   />
   ```

## Anti-patterns

- **Não** duplicar Topbar por rota — ela persiste no layout autenticado, não re-renderiza a cada navegação.
- **Não** usar múltiplos `role="banner"` na mesma tela.
- **Não** esconder a ação "Sair" atrás de navegação profunda — viola RF-05 (sempre acessível).
- **Não** mudar a identificação do usuário para formato decorativo — o nome/e-mail é informação funcional.
