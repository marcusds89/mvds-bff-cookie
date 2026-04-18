# Componente: Card

> Status: Stable · Última atualização: 2026-04-15

## Propósito

Container visual que agrupa um conjunto coeso de conteúdo — um recorte delimitado do layout. Card é **estrutura**, não ação. Por default, não é interativo.

## Anatomia

```
[card]
  └── [children]   (qualquer conteúdo — texto, controles, listas, outros cards)
```

Sem slots canônicos obrigatórios. Composição é responsabilidade do consumer.

## API de props

| Prop        | Tipo conceitual                                       | Default | Obrigatório | Descrição                                                                 |
|-------------|-------------------------------------------------------|---------|-------------|---------------------------------------------------------------------------|
| `children`  | nodes                                                 | —       | Sim         | Conteúdo do card                                                          |
| `padding`   | enum: `none` \| `sm` \| `md` \| `lg`                  | `md`    | Não         | Padding interno uniforme                                                  |
| `elevated`  | boolean                                               | `false` | Não         | Se `true`, usa `color-surface-raised` (elevado sobre `color-surface-base`) |
| `bordered`  | boolean                                               | `true`  | Não         | Exibe borda sutil (recomendado em dark mode)                              |
| `as`        | tag HTML (`section`, `article`, `div`)                | `section` | Não       | Elemento semântico raiz                                                   |

## Variants

- **default** — `color-surface-base` com border `color-border-subtle`.
- **elevated** — `color-surface-raised` com border `color-border-subtle` mais opaca. Usar em diálogos, paineis flutuantes, telas centralizadas (ex.: WelcomePage, LoginScreen).

## Padding

| Padding | Valor              | Uso                                   |
|---------|--------------------|---------------------------------------|
| `none`  | 0                  | Controle total do interior            |
| `sm`    | `space-4` (16px)   | Cards densos, listas                  |
| `md`    | `space-6` (24px)   | Default                               |
| `lg`    | `space-8` (32px)   | Cards hero, telas centralizadas       |

## States

- **default** — container estático. Card **não** tem hover/focus/active por default.
- **interactive (opcional)** — quando o card é clicável (ex.: preview de item na listagem), consumer aplica manualmente comportamento de foco e hover via `role="button"` ou `<a>` wrapper. **Esta feature não usa card interativo** — documentado aqui apenas para referência futura.

## Acessibilidade

- **Role:** `section` por default. `as="article"` quando o card representa conteúdo independente (ex.: item de listagem).
- **Hierarquia:** se o card contém um `heading`, esse heading é parte da hierarquia da tela — `h2` ou `h3`, coerente com o nível.
- **Sem role automático:** Card **não** vira `button` ou `link` por default. Se o card precisa ser clicável, o consumer é responsável por envolver no elemento correto.

### Auditoria (checklist WCAG 2.2 AA)

- ✅ **1. Contraste** — container puro, contraste de conteúdo herda do contexto.
- N/A **2. Teclado** — não interativo.
- N/A **3. Foco visível** — não interativo.
- ✅ **4. ARIA** — `section` / `article` semântico.
- N/A **5. Imagens/ícones**
- N/A **6. Formulários**
- ✅ **7. Hierarquia** — respeitar nível de heading do contexto.
- ✅ **8. Landmarks** — `section` não é landmark sem `aria-label`; card dentro de `main` não rouba landmark.
- N/A **9. Cor não-exclusiva**
- N/A **10. Motion**
- ✅ **11. Zoom 200%** — padding em token escalável.
- N/A **12. Target size**
- N/A **13. Live regions**
- N/A **14. Mudança de rota**

## Tokens consumidos

- **Cores:** `color-surface-base`, `color-surface-raised`, `color-border-subtle`.
- **Spacing:** `space-4`, `space-6`, `space-8`.
- **Radius:** `radius-lg` (12px).
- **Shadow:** `shadow-md` (light mode), `shadow-lg` (dark mode, via border).

## Exemplos de uso

1. **Card de boas-vindas na AuthenticatedHome:**
   ```
   <Card padding="lg" elevated>
     <h1>Bem-vindo, Dev.</h1>
     <p>Novas funcionalidades chegarão em breve.</p>
   </Card>
   ```
2. **Card envolvendo form de login (Keycloak theme, paralelo visual):**
   ```
   <Card padding="lg" elevated>
     <Logo size="md" />
     <h1>Entrar</h1>
     <form>...</form>
   </Card>
   ```

## Anti-patterns

- **Não** transformar card em botão implicitamente. Se o card é clicável, envolva em `<button>` ou `<a>` explicitamente.
- **Não** usar drop shadow forte em dark mode — a elevação vem do surface raised + border.
- **Não** aninhar cards recursivamente mais que um nível (`Card > Card` só em casos muito justificados).
