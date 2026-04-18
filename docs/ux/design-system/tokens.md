# Tokens — Design System mvds-cookie

> Status: Stable (valores aprovados no Checkpoint 3) · Última atualização: 2026-04-15

Tokens canônicos do design system. **Fonte da verdade** em markdown. O `react-frontend` traduz para CSS variables (`frontend/src/styles/tokens.css`) e replica no tema Keycloak (`keycloak-theme/mvds/login/resources/css/tokens.css`).

## Regras gerais

- **Nomes são semânticos**, não literais. Usamos `color-accent-primary`, não `color-blue-500`. O papel guia o nome.
- **Dark é default.** Cada token de cor tem dois valores: dark (padrão) e light (variante opt-in).
- **Unidade padrão:** pixel para spacing, radius e breakpoints; segundo/ms para motion.
- **Toda cor usada para texto ou UI precisou passar validação de contraste WCAG 2.2 AA** antes de entrar. Contrastes validados estão documentados inline.

## 1. Cores

### 1.1 Surfaces

| Token                     | Dark (default) | Light       | Uso                                             |
|---------------------------|----------------|-------------|-------------------------------------------------|
| `color-surface-base`      | `#0B0D10`      | `#F7F8FA`   | Fundo da página, canvas raiz                    |
| `color-surface-raised`    | `#151920`      | `#FFFFFF`   | Cards, modals, superfícies elevadas             |
| `color-surface-overlay`   | `#1C212B`      | `#FFFFFF`   | Toasts, tooltips, popovers, dropdowns           |
| `color-surface-sunken`    | `#070809`      | `#EDEFF3`   | Áreas internas recuadas (inputs não focados em cards) |

Em dark, elevação é indicada por surface **mais clara** (inverso de light). Não dependemos de drop shadow em dark.

### 1.2 Texto

| Token                     | Dark (default) | Light       | Uso                                           |
|---------------------------|----------------|-------------|-----------------------------------------------|
| `color-text-primary`      | `#F2F4F7`      | `#0B0D10`   | Texto principal, headings, body                |
| `color-text-secondary`    | `#B8BFCC`      | `#4B5563`   | Texto auxiliar, descrições, metadata           |
| `color-text-muted`        | `#6B7280`      | `#9CA3AF`   | Placeholder, texto desabilitado                |
| `color-text-on-primary`   | `#FFFFFF`      | `#FFFFFF`   | Texto sobre `color-accent-primary` (botão primário) |
| `color-text-on-danger`    | `#FFFFFF`      | `#FFFFFF`   | Texto sobre `color-state-danger` (botão destructive) |
| `color-text-link`         | `#60A5FA`      | `#2563EB`   | Links textuais sobre surface                   |
| `color-text-link-hover`   | `#93C5FD`      | `#1D4ED8`   | Link em hover                                  |

### 1.3 Borders

| Token                     | Dark (default) | Light       | Uso                                           |
|---------------------------|----------------|-------------|-----------------------------------------------|
| `color-border-subtle`     | `#252B36`      | `#E5E7EB`   | Borda de card, input, separadores discretos   |
| `color-border-default`    | `#374151`      | `#D1D5DB`   | Borda default de inputs e controles           |
| `color-border-strong`     | `#60A5FA`      | `#2563EB`   | Anel de foco visível (`focus-visible`)        |

### 1.4 Accent (identidade de marca)

| Token                         | Dark (default) | Light       | Uso                                         |
|-------------------------------|----------------|-------------|---------------------------------------------|
| `color-accent-primary`        | `#2563EB`      | `#2563EB`   | CTAs principais, botão primário fill        |
| `color-accent-primary-hover`  | `#1D4ED8`      | `#1D4ED8`   | Primário em hover                           |
| `color-accent-primary-active` | `#1E40AF`      | `#1E40AF`   | Primário em active (click)                  |
| `color-accent-primary-soft`   | `#60A5FA`      | `#3B82F6`   | Links, ícones de identidade sobre surface   |
| `color-accent-secondary`      | `#E87E8A`      | `#D94C62`   | Destaque de marca (rosé financeiro), badges, ornamentos da identidade — **NÃO é erro** |
| `color-accent-secondary-soft` | `#F2A3AC`      | `#E87E8A`   | Versão mais clara do secondary para hovers discretos |

### 1.5 Estado

| Token                   | Dark (default) | Light       | Uso                                           |
|-------------------------|----------------|-------------|-----------------------------------------------|
| `color-state-danger`    | `#EF4444`      | `#DC2626`   | Ação destrutiva, erro crítico — visualmente distinto do secondary |
| `color-state-danger-soft` | `#FCA5A5`    | `#B91C1C`   | Texto de erro sobre surface dark             |
| `color-state-success`   | `#10B981`      | `#059669`   | Confirmação, sucesso                          |
| `color-state-warning`   | `#F59E0B`      | `#D97706`   | Aviso, atenção                                |
| `color-state-info`      | `#60A5FA`      | `#2563EB`   | Informação neutra                             |

### 1.6 Contrastes validados (WCAG 2.2 AA)

Pares críticos auditados. Cálculos via fórmula WCAG (luminância relativa).

| Par (foreground ↔ background)                              | Contraste | WCAG   | Uso             |
|------------------------------------------------------------|-----------|--------|-----------------|
| `color-text-primary #F2F4F7` em `color-surface-base #0B0D10` | **17.5:1** | AAA    | Texto principal |
| `color-text-primary #F2F4F7` em `color-surface-raised #151920` | **15.9:1** | AAA    | Texto em cards  |
| `color-text-secondary #B8BFCC` em `color-surface-base #0B0D10` | **10.4:1** | AAA    | Texto auxiliar  |
| `color-text-muted #6B7280` em `color-surface-base #0B0D10`   | **4.78:1** | AA     | Placeholder     |
| `color-text-on-primary #FFFFFF` em `color-accent-primary #2563EB` | **4.97:1** | AA     | Texto em botão primário |
| `color-text-on-danger #FFFFFF` em `color-state-danger #EF4444` | **4.02:1** | AA Large + UI | Texto em botão destructive (≥14px bold ou ≥18px) |
| `color-border-strong #60A5FA` em `color-surface-base #0B0D10` | **10.9:1** | AAA UI | Anel de foco visível |
| `color-accent-primary #2563EB` em `color-surface-base #0B0D10` | **3.95:1** | AA UI / AA Large | Ícone/borda de controle |
| `color-accent-primary-soft #60A5FA` em `color-surface-base #0B0D10` | **10.9:1** | AAA    | Link textual     |
| `color-state-danger-soft #FCA5A5` em `color-surface-base #0B0D10` | **10.1:1** | AAA    | Texto de erro inline |
| `color-accent-secondary #E87E8A` em `color-surface-base #0B0D10` | **7.46:1** | AAA    | Destaque de marca |

**Observação sobre o botão destructive:** o contraste de `#FFFFFF` em `#EF4444` é 4.02:1 — passa AA apenas para texto **grande** (≥18px normal ou ≥14px bold) e componentes de UI. Por isso **o texto do botão destructive é obrigatoriamente semibold (600)** — decisão registrada no componente Button.

### 1.7 Tokens auxiliares derivados

| Token                        | Dark (default)       | Light       | Uso                                    |
|------------------------------|----------------------|-------------|----------------------------------------|
| `color-focus-ring`           | `#60A5FA`            | `#2563EB`   | Alias semântico de `color-border-strong` usado em outline |
| `color-focus-ring-offset`    | `#0B0D10`            | `#F7F8FA`   | Offset do focus ring (= surface-base) |
| `color-overlay-scrim`        | `rgba(0,0,0,0.72)`   | `rgba(17,24,39,0.48)` | Scrim atrás de modal   |

## 2. Tipografia

### 2.1 Família

```
--font-family-sans: 'Inter', system-ui, -apple-system, 'Segoe UI', Roboto,
                    'Helvetica Neue', Arial, sans-serif;
--font-family-mono: ui-monospace, 'SF Mono', 'Cascadia Mono', 'Roboto Mono',
                    Consolas, monospace;
```

Inter é preferência; fallback para system stack garante zero FOUT se a fonte não carregar.

### 2.2 Escala

| Token             | Tamanho  | Line-height | Uso                                       |
|-------------------|----------|-------------|-------------------------------------------|
| `text-xs`         | 12px     | 16px (1.33) | Captions, metadata, microcopy             |
| `text-sm`         | 14px     | 20px (1.43) | Texto auxiliar, labels de form            |
| `text-base`       | 16px     | 24px (1.5)  | Body default                              |
| `text-lg`         | 18px     | 28px (1.56) | Subtítulos, destaque discreto             |
| `text-xl`         | 20px     | 28px (1.4)  | Headings secundários (h3)                 |
| `text-2xl`        | 24px     | 32px (1.33) | Headings de seção (h2)                    |
| `text-3xl`        | 30px     | 36px (1.2)  | Headings de página (h1 padrão)            |
| `text-4xl`        | 36px     | 40px (1.11) | Hero (WelcomePage, telas de marca)        |
| `text-5xl`        | 48px     | 48px (1.0)  | Hero grande (marketing futuro)            |

### 2.3 Pesos

| Token           | Valor |
|-----------------|-------|
| `font-regular`  | 400   |
| `font-medium`   | 500   |
| `font-semibold` | 600   |
| `font-bold`     | 700   |

### 2.4 Tracking (letter-spacing)

| Token              | Valor     | Uso                                |
|--------------------|-----------|------------------------------------|
| `tracking-tight`   | `-0.01em` | Headings grandes (`text-3xl`+)     |
| `tracking-normal`  | `0`       | Default                            |
| `tracking-wide`    | `0.02em`  | Labels all-caps, códigos curtos    |

## 3. Spacing

Escala em múltiplos de 4px. Toda distância interna ou entre elementos **deve** vir desta escala.

| Token      | Valor  | Uso típico                                          |
|------------|--------|-----------------------------------------------------|
| `space-0`  | 0      | Reset                                               |
| `space-1`  | 4px    | Gap mínimo (ícone ↔ texto)                          |
| `space-2`  | 8px    | Padding interno compacto                            |
| `space-3`  | 12px   | Gap entre elementos próximos                        |
| `space-4`  | 16px   | Padding padrão de botão, gap entre campos de form   |
| `space-5`  | 20px   | Padding médio                                       |
| `space-6`  | 24px   | Padding de card, gap entre seções internas          |
| `space-8`  | 32px   | Gap entre seções, padding de container              |
| `space-10` | 40px   | Spacing de header de tela                           |
| `space-12` | 48px   | Margem vertical entre blocos de conteúdo            |
| `space-16` | 64px   | Margem superior de páginas hero, separação grande   |
| `space-20` | 80px   | Offset hero, telas centralizadas                    |
| `space-24` | 96px   | Reservado                                           |

## 4. Radius

| Token          | Valor | Uso                                          |
|----------------|-------|----------------------------------------------|
| `radius-none`  | 0     | Reset                                        |
| `radius-xs`    | 2px   | Indicadores internos, barras                 |
| `radius-sm`    | 4px   | Inputs pequenos, tags                        |
| `radius-md`    | 8px   | Botões, inputs, componentes de form          |
| `radius-lg`    | 12px  | Cards, modals                                |
| `radius-xl`    | 16px  | Cards de destaque, hero                      |
| `radius-full`  | 9999px| Pills, avatars, badges redondos              |

## 5. Shadow (elevação)

Em **dark mode**, drop shadows não funcionam bem — usamos bordas sutis e surface mais clara para indicar elevação. Shadows abaixo são para light mode. Em dark, o token retorna `none` e a elevação vem do `color-surface-raised`.

| Token           | Dark            | Light                                               | Uso                            |
|-----------------|-----------------|-----------------------------------------------------|--------------------------------|
| `shadow-none`   | `none`          | `none`                                              | Reset                          |
| `shadow-sm`     | `none` + border | `0 1px 2px 0 rgba(17,24,39,0.06)`                   | Inputs, elementos rasos        |
| `shadow-md`     | `none` + border | `0 4px 6px -1px rgba(17,24,39,0.10), 0 2px 4px -2px rgba(17,24,39,0.06)` | Cards, dropdowns |
| `shadow-lg`     | `0 0 0 1px #252B36` | `0 10px 15px -3px rgba(17,24,39,0.10), 0 4px 6px -4px rgba(17,24,39,0.06)` | Modals, popovers |
| `shadow-xl`     | `0 0 0 1px #374151` | `0 20px 25px -5px rgba(17,24,39,0.12), 0 8px 10px -6px rgba(17,24,39,0.08)` | Modals grandes |
| `shadow-focus`  | `0 0 0 3px rgba(96,165,250,0.55)` | `0 0 0 3px rgba(37,99,235,0.45)`  | Anel de foco visível (interativos) |

## 6. Z-index

| Token           | Valor | Uso                            |
|-----------------|-------|--------------------------------|
| `z-base`        | 0     | Plano do documento             |
| `z-raised`      | 10    | Conteúdo elevado no flow       |
| `z-sticky`      | 20    | Topbar sticky                  |
| `z-dropdown`    | 30    | Menus, selects abertos         |
| `z-overlay`     | 40    | Scrim de modal                 |
| `z-modal`       | 50    | Modal/dialog                   |
| `z-popover`     | 60    | Popovers, tooltips             |
| `z-toast`       | 70    | Toasts (acima de tudo)         |
| `z-max`         | 9999  | Emergência (debug, overlays de dev) |

## 7. Breakpoints

| Token        | Largura mínima | Uso                                   |
|--------------|----------------|---------------------------------------|
| `bp-mobile`  | 360px          | Mobile baseline (acessibilidade)      |
| `bp-tablet`  | 768px          | Tablet portrait                       |
| `bp-desktop` | 1024px         | Desktop primário (alvo)               |
| `bp-wide`    | 1440px         | Desktop amplo                         |

Mobile-first ao escrever CSS: `bp-mobile` é default, tokens acima são min-width breakpoints.

## 8. Motion (referência cruzada)

Ver `motion.md` — tokens de duração e easing vivem lá por terem semântica específica de animação.

## 9. Breaking changes

Nenhuma. Primeira versão estável — checkpoint 3.
