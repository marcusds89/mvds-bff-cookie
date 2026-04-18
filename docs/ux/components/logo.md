# Componente: Logo

> Status: Stable · Última atualização: 2026-04-15

## Propósito

Renderizar o logotipo do produto **mvds-cookie** de forma consistente em todas as telas do portal e do tema Keycloak. Componente visual puro, sem comportamento. Quando usado como link para home, é responsabilidade do consumer envolver em `<a>`.

## Anatomia

```
[logo-svg] (inline SVG)
  ├── [mark]       (símbolo — ex.: inicial M estilizada ou ícone de cookie)
  └── [wordmark]   (nome textual "MVDS Cookie")
```

O SVG é inline e usa `currentColor` para todas as cores não-fixas (mark e wordmark), de forma que o contexto do parent define a cor via CSS.

## API de props

| Prop       | Tipo conceitual                       | Default  | Obrigatório | Descrição                                              |
|------------|---------------------------------------|----------|-------------|--------------------------------------------------------|
| `size`     | enum: `sm` \| `md` \| `lg` \| `xl`    | `md`     | Não         | Tamanho da altura do logo                              |
| `variant`  | enum: `full` \| `mark` \| `wordmark`  | `full`   | Não         | Quais partes renderizar                                |
| `title`    | string                                | `"MVDS Cookie"` | Não  | Texto para leitor de tela (`<title>` do SVG)          |
| `decorative` | boolean                             | `false`  | Não         | Se `true`, aplica `aria-hidden="true"` e omite `title`|

## Variants

- **full** — mark + wordmark lado a lado. Usar em WelcomePage, tela de login, hero de marca.
- **mark** — apenas o símbolo compacto. Usar em topbar, favicon-like, espaços restritos.
- **wordmark** — apenas o texto "MVDS Cookie". Raramente usado; reservado para headers onde o símbolo aparece em outro lugar.

## Sizes

| Size | Altura  | Uso                                            |
|------|---------|------------------------------------------------|
| `sm` | 20px    | Topbar                                         |
| `md` | 28px    | Headers de seção, cartões internos            |
| `lg` | 48px    | Tela de login, cards de identidade            |
| `xl` | 72px    | Hero — WelcomePage, tela inicial de marca     |

Largura escala proporcionalmente mantendo aspect ratio.

## States

- **default** — cor derivada do contexto via `currentColor`. Em dark mode sobre `color-surface-base`, o texto fica `color-text-primary` e o acento do mark fica `color-accent-primary-soft` (via `fill` fixo dentro do SVG, único ponto que **não** usa currentColor).
- **hover** — apenas quando envolvido em link/botão; muda opacidade para 0.85, transição `duration-fast`. Logo por si só não tem hover.
- **no focus** — logo não é focável por padrão. Se envolvido em link, o link recebe foco visível padrão.

## Direção visual do asset SVG

**Responsabilidade do `react-frontend` materializar o SVG.** Esta spec define o que o asset precisa representar e obedecer:

- **Estilo:** geométrico, limpo, corporativo. Nada de degradês complexos ou efeitos 3D.
- **Mark:** letra inicial `M` estilizada, ou símbolo sutil derivado do conceito "cookie" (sem cartoons). Sugestão: `M` com um recorte circular representando o conceito metafórico de cookie — sóbrio, monograma-like.
- **Cores embutidas no SVG:**
  - `currentColor` para o wordmark (herda do texto do contexto).
  - `currentColor` para o traço/fill principal do mark.
  - **Um único acento fixo** — o recorte ou detalhe do mark usa `fill="var(--color-accent-primary-soft)"` (referenciado diretamente via CSS variable). Isso preserva a identidade de marca em qualquer contexto de cor, desde que o tema carregue os tokens.
  - **Fallback**: se a CSS variable não estiver disponível (ex.: contexto técnico fora do tema), fallback `#60A5FA`.
- **Proporção:** wordmark tem altura aproximadamente igual à do mark (em `full`), spacing `space-2` entre eles.
- **Formato de arquivo:** SVG otimizado (SVGO) com `viewBox` definido, sem width/height hardcoded no SVG raiz (o componente aplica altura via prop `size`).

## Acessibilidade

- **Default:** SVG com `role="img"` e `<title>{title}</title>` primeiro filho do SVG. Leitores de tela leem o título.
- **Decorativo:** se `decorative` é `true`, adiciona `aria-hidden="true"` e omite `<title>`.
- **Quando usado como link para home:** o `<a>` wrapper recebe o `aria-label="Início"` ou "Ir para a página inicial", e o logo fica `decorative` internamente para evitar dupla leitura.
- **Nunca** usar `alt="logo"` ou `alt="imagem"` em variantes que materializem como `<img>`.

### Auditoria (checklist WCAG 2.2 AA)

- ✅ **1. Contraste** — texto em `color-text-primary` sobre surfaces dark ≥ 15.9:1. Acento `color-accent-primary-soft` sobre base = 10.9:1.
- N/A **2. Teclado** — logo não é focável por si só.
- N/A **3. Foco visível** — herdado do wrapper link/button quando aplicável.
- ✅ **4. ARIA** — `role="img"` + `<title>`, ou `aria-hidden` decorativo.
- ✅ **5. Imagens/ícones** — SVG com título significativo; decorativo quando adjacente a texto.
- N/A **6. Formulários**
- N/A **7. Hierarquia**
- N/A **8. Landmarks**
- ✅ **9. Cor não-exclusiva** — o logo carrega significado por forma + texto do wordmark, não só por cor.
- N/A **10. Motion**
- ✅ **11. Zoom 200%** — SVG escala sem perda de qualidade.
- N/A **12. Target size** — não interativo por si só.
- N/A **13. Live regions**
- N/A **14. Mudança de rota**

## Tokens consumidos

- **Cores:** `color-text-primary` (via `currentColor` do contexto), `color-accent-primary-soft` (CSS variable direta para o acento).
- **Spacing:** `space-2` (gap mark↔wordmark em `full`).
- **Typography:** wordmark usa `font-semibold` e a família `font-family-sans` do contexto.

## Exemplos de uso

1. **WelcomePage hero:**
   `<Logo size="xl" variant="full" />`
2. **Topbar compacta:**
   `<Logo size="sm" variant="mark" decorative /> <span>MVDS Cookie</span>`
3. **Tela de login (Keycloak):**
   `<Logo size="lg" variant="full" />`
4. **Como link para home:**
   ```
   <a href="/" aria-label="Ir para a página inicial">
     <Logo size="sm" variant="full" decorative />
   </a>
   ```

## Anti-patterns

- **Não** usar cores fora dos tokens do DS para o logo.
- **Não** aplicar drop shadow ou efeitos ao logo — ele é plano e limpo.
- **Não** distorcer aspect ratio.
- **Não** usar `alt="logo"` em versões raster. Sempre SVG inline.
- **Não** duplicar a leitura para leitor de tela (wrapper link com aria-label **+** logo com title).

## Nota sobre o asset SVG

O `react-frontend` produz **dois** arquivos idênticos em conteúdo:

- `frontend/src/assets/logo.svg` (ou componente React inline)
- `keycloak-theme/mvds/login/resources/img/logo.svg`

Ambos respeitam as regras acima. A sincronização é manual até que o bundler do tema Keycloak possa consumir direto do frontend (fora de escopo desta feature).
