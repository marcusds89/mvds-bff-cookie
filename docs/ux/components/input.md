# Componente: Input

> Status: Stable · Última atualização: 2026-04-15

## Propósito

Campo de entrada de texto, senha ou e-mail. Toda captura de texto curto do usuário usa `Input`. Sempre acompanhado de um `Label` explícito.

## Anatomia

```
[field]
  ├── [leadingIcon]      (opcional)
  ├── [nativeInput]      (o <input> real, editável)
  ├── [trailingIcon]     (opcional — ex.: olho de password)
  └── [errorIcon]        (visível em estado error, à direita de tudo)
```

O elemento `Input` renderiza **apenas o campo**. O `Label` acima e a mensagem de erro abaixo são compostos pelo consumer (ver exemplos) ou por um wrapper `FormField` que o `react-frontend` pode criar.

## API de props

| Prop            | Tipo conceitual                              | Default    | Obrigatório | Descrição                                                  |
|-----------------|----------------------------------------------|------------|-------------|------------------------------------------------------------|
| `type`          | enum: `text` \| `email` \| `password`        | `text`     | Não         | Tipo nativo do input                                       |
| `value`         | texto                                        | —          | Não         | Valor controlado                                           |
| `defaultValue`  | texto                                        | —          | Não         | Valor não-controlado                                       |
| `placeholder`   | texto                                        | —          | Não         | **Nunca** substitui label. Dá exemplo de formato          |
| `disabled`      | boolean                                      | `false`    | Não         | Desabilita interação                                       |
| `readOnly`      | boolean                                      | `false`    | Não         | Valor visível mas não editável                             |
| `error`         | texto \| boolean                              | —          | Não         | Se string: mensagem de erro. Se true: estado de erro sem mensagem própria |
| `leftIcon`     | componente de ícone                          | —          | Não         | Ícone à esquerda (decorativo)                              |
| `rightIcon`    | componente de ícone                          | —          | Não         | Ícone/botão à direita (ex.: olho de password)              |
| `size`          | enum: `sm` \| `md` \| `lg`                    | `md`       | Não         | Altura e padding                                           |
| `fullWidth`     | boolean                                      | `true`     | Não         | Ocupa 100% da largura do form                              |
| `id`            | string                                       | gerado     | Recomendado | `id` associado ao `htmlFor` do `Label`                     |
| `aria-describedby` | string                                    | —          | Condicional | Obrigatório quando há mensagem de erro/ajuda               |
| `aria-invalid`  | boolean                                      | derivado de `error` | Não | Default derivado de `error`                              |
| `autoComplete`  | string                                       | conforme `type` | Não     | Dica de autofill para browser                              |

## Variants

Não há variants visuais — todos os inputs compartilham o mesmo visual. Diferenças de comportamento vêm do `type` nativo HTML.

### Comportamento por type

- **text** — input genérico. `autoComplete="off"` por default, override via prop.
- **email** — teclado otimizado em mobile, validação HTML básica, `autoComplete="email"` por default.
- **password** — oculta caracteres. `autoComplete="current-password"` por default. **Suporta `rightIcon` com botão "mostrar senha"** — quando ativado, alterna para `type="text"` visualmente e volta após blur ou ação explícita. O botão de toggle tem `aria-label` "Mostrar senha" / "Ocultar senha" e `aria-pressed`.

## Sizes

| Size | Altura | Padding horizontal | Font size     |
|------|--------|--------------------|--------------|
| `sm` | 32px   | `space-3` (12px)   | `text-sm`    |
| `md` | 40px   | `space-4` (16px)   | `text-base`  |
| `lg` | 48px   | `space-5` (20px)   | `text-base`  |

## States

- **default** — fundo `color-surface-base` (ou `color-surface-sunken` quando aninhado em card), border `color-border-default`, texto `color-text-primary`, placeholder `color-text-muted`.
- **hover** — border passa a `color-border-strong` com 60% de opacidade (ou `color-border-subtle` com tom mais forte). Transição `duration-fast`.
- **focus-visible** — border `color-accent-primary`, ring `shadow-focus` (2px + 3px blur). `outline: none` no elemento nativo, mas ring visível via box-shadow.
- **filled** — mesmo visual do default; o valor digitado indica o estado.
- **disabled** — `opacity: 0.5`, background `color-surface-sunken`, cursor `not-allowed`. `aria-disabled="true"`.
- **readOnly** — visualmente igual a disabled mas texto legível em contraste cheio, sem `cursor: not-allowed`.
- **error** — border `color-state-danger`, ring de foco também vermelho (`shadow: 0 0 0 3px rgba(239,68,68,0.45)`), ícone de alerta no `trailing` (antes do `rightIcon` user se existir), `aria-invalid="true"`, `aria-describedby` aponta para mensagem de erro abaixo.

## Acessibilidade

- **Role:** nativo (`input`).
- **Teclado:** totalmente nativo — Tab, Shift+Tab, setas em `type="text"`, etc.
- **Label:** **sempre** associada via `<label for={id}>` (ver componente `Label`).
- **Placeholder:** **nunca** substitui label. Usado só como dica complementar de formato ("ex.: você@empresa.com").
- **Erro:** mensagem em elemento separado com `id={input-id}-error`, input recebe `aria-describedby="{input-id}-error"` e `aria-invalid="true"`. Mensagem tem ícone + texto (não depende só de cor).
- **Password toggle:** botão com `aria-label` dinâmico ("Mostrar senha" / "Ocultar senha") e `aria-pressed` refletindo estado.
- **autoComplete:** valores nativos ajudam gerenciadores de senha e autofill.

### Auditoria (checklist WCAG 2.2 AA)

- ✅ **1. Contraste** — texto 17.5:1, placeholder 4.78:1, border default ~3:1 (validado), border focus 10.9:1, border error contra base ~5.4:1.
- ✅ **2. Teclado** — nativo HTML, comportamento padrão.
- ✅ **3. Foco visível** — ring distinto via `shadow-focus`, contraste ≥ 3:1.
- ✅ **4. ARIA** — `aria-invalid`, `aria-describedby`, `aria-disabled`.
- ✅ **5. Imagens/ícones** — `leftIcon`/`rightIcon` decorativos `aria-hidden`; ícone de erro decorativo (mensagem textual carrega significado); botão toggle de password tem `aria-label`.
- ✅ **6. Formulários** — label obrigatório, erro associado, aria-invalid, preservação de valor.
- N/A **7. Hierarquia**
- N/A **8. Landmarks**
- ✅ **9. Cor não-exclusiva** — estado de erro tem ícone + texto + cor.
- ✅ **10. Motion** — apenas transições de border/shadow em hover/focus, respeitam reduced-motion.
- ✅ **11. Zoom 200%** — escalável.
- ✅ **12. Target size** — `sm` = 32px altura.
- N/A **13. Live regions** — a mensagem de erro em si, quando aparece após submit, é anunciada via `aria-live` do container do form, não do input.
- N/A **14. Mudança de rota**

## Tokens consumidos

- **Cores:** `color-surface-base`, `color-surface-sunken`, `color-border-default`, `color-border-subtle`, `color-border-strong`, `color-accent-primary`, `color-text-primary`, `color-text-muted`, `color-state-danger`, `color-state-danger-soft`, `color-focus-ring`.
- **Spacing:** `space-3`, `space-4`, `space-5`, `space-2` (gap ícone↔valor).
- **Radius:** `radius-md` (8px).
- **Typography:** `text-sm`, `text-base`, `font-regular`.
- **Motion:** `duration-fast`, `easing-standard`.
- **Shadow:** `shadow-focus`.

## Exemplos de uso

1. **Campo de e-mail obrigatório:**
   ```
   <Label htmlFor="email" required>E-mail</Label>
   <Input id="email" type="email" autoComplete="email" />
   ```
2. **Campo de senha com toggle:**
   ```
   <Label htmlFor="password" required>Senha</Label>
   <Input id="password" type="password" autoComplete="current-password" />
   ```
3. **Campo com erro:**
   ```
   <Label htmlFor="email">E-mail</Label>
   <Input id="email" type="email" error="Informe um e-mail válido." />
   <p id="email-error">Informe um e-mail válido.</p>
   ```

## Anti-patterns

- **Não** usar placeholder como label.
- **Não** indicar erro apenas com borda vermelha sem ícone e texto.
- **Não** ocultar o label em contextos onde dependência de contexto visual já é clara — labels são essenciais para acessibilidade. Se o label precisa ser oculto visualmente, usar `sr-only` / visually-hidden (ainda presente no DOM).
- **Não** auto-focar campos na carga da tela **exceto** em telas cujo propósito único é preencher o form (login, busca). Auto-focus indiscriminado quebra navegação de teclado.
- **Não** usar `type="text"` para senha em nenhuma circunstância "por conveniência".
