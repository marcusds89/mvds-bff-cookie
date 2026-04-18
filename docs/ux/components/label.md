# Componente: Label

> Status: Stable · Última atualização: 2026-04-15

## Propósito

Rotular um campo de formulário (`Input`, `Select`, `Textarea`). Componente simples, sempre acoplado a um input via `htmlFor`. Nunca aparece sozinho sem um campo correspondente.

## Anatomia

```
[label]
  ├── [text]               (o rótulo textual)
  └── [requiredIndicator]  (asterisco visual + aria-label="obrigatório", opcional)
```

## API de props

| Prop       | Tipo conceitual | Default | Obrigatório | Descrição                                                                |
|------------|-----------------|---------|-------------|--------------------------------------------------------------------------|
| `htmlFor`  | string          | —       | Sim         | `id` do input associado                                                  |
| `children` | texto           | —       | Sim         | Texto do rótulo — substantivo curto, sem dois-pontos final               |
| `required` | boolean         | `false` | Não         | Mostra asterisco `*` e adiciona `aria-label="obrigatório"` ao asterisco  |
| `size`     | enum: `sm` \| `md` | `md`  | Não         | Tamanho tipográfico; default alinha com `Input` size `md`                |
| `visuallyHidden` | boolean   | `false` | Não         | Oculta visualmente mas preserva no DOM para leitores de tela            |

## Variants

Sem variants visuais além de `size`.

## States

- **default** — texto em `color-text-primary`, `font-medium`, `text-sm`.
- **disabled** — quando o input associado está desabilitado, o label recebe `opacity: 0.5` por herança visual do container.
- **error** — o label **não muda** em estado de erro do input; apenas o input e a mensagem inline mudam. O foco do erro fica no input e na mensagem, não no label. Isso evita "colorir tudo de vermelho" sem propósito semântico.

## Acessibilidade

- Usa elemento nativo `<label htmlFor={id}>` — clicar no label foca o input automaticamente.
- Indicador de obrigatório:
  - Visual: `*` em `color-state-danger` ou `color-accent-secondary` (decidir com consistência — spec usa `color-state-danger` para alinhar com padrão do mercado, mesmo sendo "vermelho").
  - Acessível: asterisco é envolvido em `<span aria-label="obrigatório">*</span>` para anunciar por leitor de tela.
- **Nunca** use só o asterisco para indicar obrigatoriedade — idealmente complemente com texto "*Campos obrigatórios" em formulários longos (ou marque os opcionais em vez disso em forms curtos, como o login, onde ambos são obrigatórios).

### Auditoria (checklist WCAG 2.2 AA)

- ✅ **1. Contraste** — texto `color-text-primary` em qualquer surface consumida = ≥ 15.9:1.
- ✅ **2. Teclado** — não é interativo; clicar foca o input via HTML nativo.
- N/A **3. Foco visível** — label não recebe foco.
- ✅ **4. ARIA** — asterisco de obrigatório tem `aria-label="obrigatório"`.
- N/A **5. Imagens/ícones**
- ✅ **6. Formulários** — componente central do padrão de forms acessíveis.
- N/A **7. Hierarquia**
- N/A **8. Landmarks**
- ✅ **9. Cor não-exclusiva** — obrigatório é sinalizado por símbolo `*` + aria-label, não só cor.
- N/A **10. Motion**
- ✅ **11. Zoom 200%** — tipografia em token escalável.
- N/A **12. Target size**
- N/A **13. Live regions**
- N/A **14. Mudança de rota**

## Tokens consumidos

- **Cores:** `color-text-primary`, `color-state-danger` (asterisco).
- **Typography:** `text-sm`, `font-medium`.
- **Spacing:** `space-1` (gap entre texto e asterisco), `space-2` (margin-bottom entre label e input).

## Exemplos de uso

1. **Label padrão:**
   `<Label htmlFor="email">E-mail</Label>`
2. **Label obrigatório:**
   `<Label htmlFor="password" required>Senha</Label>`
3. **Label oculto visualmente (busca icônica):**
   `<Label htmlFor="search" visuallyHidden>Buscar</Label>`

## Anti-patterns

- **Não** usar `Label` sem `htmlFor`.
- **Não** colocar placeholder no input como substituto do label.
- **Não** colorir o label de vermelho quando o campo está em erro — o feedback visual do erro é no input e na mensagem.
- **Não** usar dois-pontos ao final do texto do label ("E-mail:"). Tipografia resolve a separação visual.
