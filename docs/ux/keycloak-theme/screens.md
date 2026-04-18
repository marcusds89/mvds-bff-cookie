# Telas do tema Keycloak `mvds`

> Status: Stable (feature `autenticacao-e-portal-inicial`) · Última atualização: 2026-04-15

Especificação das telas do tema customizado do Keycloak. Ver `overview.md` para o contexto e limites do tema. Cada tela aqui é **renderizada server-side** via Freemarker (`.ftl`) com CSS customizado consumindo os tokens compartilhados com o portal.

## 1. Índice de telas

| Tela          | Template `.ftl`            | Escopo desta feature | Status   |
|---------------|----------------------------|-----------------------|----------|
| LoginScreen   | `login/login.ftl`          | Sim                   | Stable   |
| Reset senha   | `login/login-reset-password.ftl` | Fora de escopo — feature futura | — |
| Verify email  | `login/login-verify-email.ftl`   | Fora de escopo | — |
| Error         | `login/error.ftl`          | Fora de escopo | — |

Esta feature especifica **apenas `LoginScreen`**. As demais são telas do Keycloak que permanecem com o layout default do theme base Keycloak até serem especificadas em feature própria. Não há regressão de identidade porque o fluxo de login padrão **não expõe** essas outras telas ao usuário feliz — só quando ele aciona "esqueci senha", primeiro acesso, etc.

---

## 2. LoginScreen

### 2.1 Propósito

Tela de entrada de credenciais do portal. Atende US-02 (iniciar autenticação) e US-04 (credenciais inválidas) da spec de `autenticacao-e-portal-inicial`. Deve ser **visualmente indistinguível** da WelcomePage em termos de identidade — o usuário não deve perceber que saiu do portal (RF-02).

### 2.2 Template e contexto

- **Template:** `keycloak-theme/mvds/login/login.ftl`
- **Renderização:** Freemarker server-side, response inline HTML.
- **Campos de form fixos (imutáveis do Keycloak):**
  - `username` — aceita e-mail ou username (realm configurado com `loginWithEmailAllowed: true`).
  - `password` — senha.
  - `rememberMe` (opcional, `rememberMe: true` no realm) — **não exibido nesta feature** (pode ser reintroduzido em refinamento futuro; a spec não pede).
- **Endpoint do POST:** `${url.loginAction}` — Keycloak injeta.
- **Mensagens disponíveis via Freemarker:**
  - `${msg("doLogIn")}` → "Entrar" (override via `messages_pt_BR.properties`)
  - `${msg("usernameOrEmail")}` → "E-mail ou nome de usuário"
  - `${msg("password")}` → "Senha"
  - `${msg("doForgotPassword")}` → "Esqueci minha senha"
  - `message.summary` → mensagem de erro injetada quando credenciais são inválidas.

### 2.3 Layout

#### Desktop (≥ 1024px)

```
┌──────────────────────────────────────────────────────────────┐
│                                                              │
│                                                              │
│                    ┌────────────────────────┐                │
│                    │                        │                │
│                    │      [Logo lg]         │                │
│                    │                        │                │
│                    │      Entrar            │   (h1, text-3xl)│
│                    │                        │                │
│                    │ ⚠ Credenciais inválidas│  ← mostrado só  │
│                    │                        │    se há erro   │
│                    │  E-mail ou nome de     │                │
│                    │  usuário *             │   (Label)       │
│                    │ ┌────────────────────┐ │                │
│                    │ │                    │ │  (Input text)  │
│                    │ └────────────────────┘ │                │
│                    │                        │                │
│                    │  Senha *               │   (Label)       │
│                    │ ┌────────────────────┐ │                │
│                    │ │                    │ │  (Input password)│
│                    │ └────────────────────┘ │                │
│                    │                        │                │
│                    │            Esqueci     │  (link,         │
│                    │            minha senha │   align-right)  │
│                    │                        │                │
│                    │ ┌────────────────────┐ │                │
│                    │ │      Entrar        │ │  (Button        │
│                    │ └────────────────────┘ │   primary lg    │
│                    │                        │   fullWidth)    │
│                    │                        │                │
│                    └────────────────────────┘                │
│                                                              │
│   © MVDS Cookie                                      v0.1    │
└──────────────────────────────────────────────────────────────┘
```

- **Background:** `color-surface-base`.
- **Card:** `elevated`, `padding="lg"`, max-width 440px, centralizado vertical e horizontal. Border sutil + surface raised (paralelo visual ao Card do portal).
- **Gap interno:** logo → h1 `space-6`; h1 → mensagem-de-erro-se-houver `space-4`; erro → primeiro campo `space-4`; entre campos `space-4`; campo senha → link "esqueci" `space-2`; link → botão `space-6`.
- **Footer:** igual à WelcomePage.

#### Mobile (< 768px)

- Card ocupa largura da viewport menos `space-4` em cada lado.
- `padding="md"` em vez de `lg`.
- Logo em `size="md"`.
- h1 em `text-2xl`.
- Botão `fullWidth` (já é o default).

### 2.4 Componentes visualmente equivalentes

A tela **não usa** os componentes React do portal diretamente — ela é HTML gerado por Freemarker. Mas o visual deve ser **paralelo visual 1:1** dos componentes do DS, via CSS consumindo os mesmos tokens. Equivalências:

| Elemento na LoginScreen           | Paralelo visual no DS               |
|-----------------------------------|--------------------------------------|
| Container centralizado            | Equivalente a `Card elevated padding="lg"` |
| Logo                              | `<Logo size="lg" variant="full" />` |
| `<h1>Entrar</h1>`                  | `text-3xl font-semibold color-text-primary` |
| Mensagem de erro acima do form    | `patterns.md` erro inline (`Card bordered` vermelho) |
| Labels                            | Equivalentes a `<Label required>` do DS |
| Inputs `username` e `password`    | `<Input size="md">` — default/focus/error |
| Link "Esqueci minha senha"         | `color-text-link`, `underline` em hover, alinhado à direita |
| Botão submit                       | `<Button variant="primary" size="lg" fullWidth>` |
| Footer                             | `text-xs color-text-muted` |

O `react-frontend` implementa o CSS de forma que, abrindo a WelcomePage e a LoginScreen lado a lado, **os botões, inputs, bordas, radius, cores e tipografia sejam visualmente idênticos**.

### 2.5 Estados da tela

#### Loading

**Quando:** submit do form clicou — o browser está navegando para o endpoint do Keycloak. Estado muito curto (< 300ms).

**Forma:** botão submit recebe classe `is-loading` via JS mínimo inline no template (ou nenhuma, se aceitarmos estado visual básico). Texto muda para "Entrando…", cursor muda para `wait`, botão fica `aria-busy="true"`. Sem spinner complexo — transição CSS pura em `opacity` no label.

**Alternativa conservadora:** nenhuma animação, apenas `disabled` no botão durante o submit. Decisão: **nenhuma animação JS** — basta `disabled` nativo do form submit. O estado é tão rápido que animar é ruído.

#### Empty

**Não se aplica.**

#### Error

**Quando:** credenciais inválidas (FA-01) ou qualquer falha retornada pelo Keycloak que injeta `message` no template.

**Forma:** Freemarker `<#if message?? && message.type = 'error'>` renderiza um bloco acima do form:

```
┌────────────────────────────────────────┐
│ ⚠ E-mail ou nome de usuário ou senha  │
│   inválidos.                           │
└────────────────────────────────────────┘
```

- **Mensagem:** vem do Keycloak via `${message.summary}`. Override opcional em `messages_pt_BR.properties`:
  - `invalidUserMessage=E-mail ou nome de usuário ou senha inválidos.`
- Container: border `color-state-danger`, fundo derivado sutil (`color-state-danger` com 8% opacidade sobre base), padding `space-4`, radius `radius-md`.
- Ícone: `⚠` em `color-state-danger`. Pode ser SVG inline ou caractere Unicode.
- Texto: `color-text-primary`, `text-sm`.
- `role="alert"` + `aria-live="assertive"`.
- **Preservação:** Keycloak por default preserva o username digitado (repopula via `${login.username!''}`). A senha é sempre limpa. O tema respeita esse comportamento.
- **Mensagem permanece neutra** conforme RF-03 — não diferencia "usuário inválido" de "senha errada".

#### Success

**Não se aplica dentro desta tela.** Sucesso é a transição para `/auth/callback` do portal, após o Keycloak emitir o code. A LoginScreen simplesmente desaparece.

#### Partial/stale

**Não se aplica.** Server-side, sem refetch.

### 2.6 Interações (todas via CSS + HTML nativo, sem JS de estado)

| Ação do usuário                   | Feedback                                                        | Mecanismo           |
|-----------------------------------|-----------------------------------------------------------------|---------------------|
| Hover em input                    | Border vira `color-border-strong` com opacidade. `transition: border-color 120ms` | CSS `:hover`        |
| Focus teclado em input             | Ring `shadow-focus` + border `color-accent-primary`             | CSS `:focus-visible`|
| Digitar em input                  | Valor visível em tempo real, nativo                             | HTML                |
| Hover em link "Esqueci"           | `color-text-link-hover`, `underline`                            | CSS `:hover`        |
| Focus em link "Esqueci"           | Ring de foco visível                                             | CSS `:focus-visible`|
| Hover em botão "Entrar"           | Fill `color-accent-primary-hover`, transition 120ms             | CSS `:hover`        |
| Focus em botão "Entrar"           | Ring `shadow-focus`                                              | CSS `:focus-visible`|
| Submit do form (Enter ou clique)  | Browser envia POST para `${url.loginAction}`                    | HTML form nativo    |
| Credenciais inválidas             | Keycloak re-renderiza a tela com `message` populada             | Server-side         |
| Clique em "Esqueci minha senha"   | Navega para `login-reset-password.ftl` (tela do Keycloak)       | Link HTML           |

**Zero JavaScript necessário para estados reativos.** O tema pode incluir JS opcional apenas para toggle de visibilidade de senha (ver abaixo).

### 2.7 Toggle de visibilidade de senha

**Obrigatório nesta feature** (decidido no Checkpoint 3): botão minimalista posicionado dentro do input de senha (no lado direito) que alterna `type="password" ↔ type="text"`. Padrão esperado em telas de login modernas.

- **Implementação:** botão HTML inline no template `.ftl` com 6-10 linhas de JavaScript vanilla inline ou em um arquivo `resources/js/password-toggle.js` do tema. Sem framework, sem dependências.
- **Visual:** ícone olho (`👁` ou SVG inline) quando senha oculta; ícone olho-cortado quando visível. Tamanho 20px, posicionado absolute dentro do input com padding à direita para não sobrepor o texto. Hover/focus com ring igual aos outros controles.
- **ARIA:** `aria-label="Mostrar senha"` quando oculta, alternando para "Ocultar senha" quando visível. `aria-pressed` refletindo o estado booleano. `aria-controls="password"` apontando para o input controlado.
- **Fallback sem JS:** se o JavaScript não carregar, o botão é renderizado com `hidden` via `<noscript>` trick ou simplesmente não renderizado (via classe default `hidden`, removida pelo JS quando carregar). O input permanece `type="password"` e o login funciona 100% sem JS. **Regra inegociável:** o login **nunca** depende de JS pra funcionar — o toggle é uma melhoria de UX, não um bloqueio.
- **Ordem de tab:** o botão de toggle entra na ordem de tab **após** o input de senha e **antes** do link "Esqueci minha senha" (ver seção 2.10).

### 2.8 Internacionalização

- **Idioma padrão:** pt-BR.
- Arquivo principal: `keycloak-theme/mvds/login/messages/messages_pt_BR.properties`.
- Fallback: `messages_en.properties`.
- Overrides mínimos:
  ```properties
  doLogIn=Entrar
  usernameOrEmail=E-mail ou nome de usuário
  password=Senha
  doForgotPassword=Esqueci minha senha
  invalidUserMessage=E-mail ou nome de usuário ou senha inválidos.
  ```
- Demais mensagens (reset, verify email, etc.) podem herdar do base theme Keycloak nesta feature — serão refinadas quando aquelas telas forem especificadas.

### 2.9 Motion

**Transições CSS puras, sem orquestração JS.**

- Hover de controles: `transition: background-color 120ms cubic-bezier(0.2, 0, 0, 1), border-color 120ms, box-shadow 120ms` (= `duration-fast` + `easing-standard`).
- Foco: mesmo comportamento dos controles do portal — ring aparece instantâneo (não animado).
- Entrada da tela: **nenhuma animação** — a tela aparece quando o HTML carrega. Animar a entrada de uma tela renderizada server-side cria flash que atrapalha leitores de tela.
- Mensagem de erro: também sem animação de entrada — ela já está no HTML quando o Keycloak re-renderiza após submit falho.
- Reduced-motion: regra global `@media (prefers-reduced-motion: reduce) { * { transition-duration: 0.01ms !important; } }` — inclusa no `theme.css` do tema.

### 2.10 Acessibilidade

#### Hierarquia de headings

- `<h1>Entrar</h1>` — heading principal. **Um único.**
- Sem `h2`/`h3`.

#### Landmarks

- `<main>` envolvendo o card central.
- `<footer>` global.
- Sem `<header>` (estado de autenticação, tela minimalista).

#### Ordem de tab

1. Input `username`.
2. Input `password`.
3. Botão toggle de visibilidade de senha (se presente).
4. Link "Esqueci minha senha".
5. Botão "Entrar" (submit).

**Foco inicial:** o primeiro campo (`username`) recebe foco via `autofocus` HTML. Justificativa: o propósito único da tela é preencher o form — auto-focus é ganho de UX consistente com padrões da indústria.

#### Form e validação

- `<label for="username">E-mail ou nome de usuário *</label>` + `<input id="username" name="username" type="text" autocomplete="username" required>`.
- `<label for="password">Senha *</label>` + `<input id="password" name="password" type="password" autocomplete="current-password" required>`.
- Asterisco com `<span aria-label="obrigatório">*</span>`.
- HTML `required` aciona validação nativa do browser se o usuário tentar submeter vazio — mensagem do browser em pt-BR.
- Keycloak também valida server-side.
- Quando há erro de credencial, inputs **não** recebem `aria-invalid` (o erro é da combinação, não de um campo específico) — a mensagem no topo do form carrega o significado via `role="alert"`.

#### Live region

- Mensagem de erro em elemento com `role="alert"` + `aria-live="assertive"`.
- Mesmo sendo conteúdo server-rendered (o browser carrega a tela com o erro já presente), `aria-live` garante que leitores de tela anunciem o erro ao carregar.

#### Auditoria (checklist WCAG 2.2 AA)

- ✅ **1. Contraste** — todos os pares validados (h1 15.9:1 em card raised, inputs 15.9:1 texto, botão primário 4.97:1, link `color-text-link` 10.9:1, erro 10.1:1).
- ✅ **2. Teclado** — Tab linear, Enter submete o form, `autofocus` no username.
- ✅ **3. Foco visível** — ring em todos os controles, contraste 10.9:1.
- ✅ **4. ARIA** — `role="alert"`, `aria-live`, `aria-label` do toggle de senha, `aria-labelledby` via `<label for>`.
- ✅ **5. Imagens/ícones** — Logo com `<title>`, ícone de alerta decorativo (texto carrega significado), ícone de olho com `aria-label` dinâmico.
- ✅ **6. Formulários** — labels obrigatórios, erro em live region, required HTML, autocomplete correto, asterisco com aria-label.
- ✅ **7. Hierarquia** — um `h1`, sem pulos.
- ✅ **8. Landmarks** — `main` e `footer`.
- ✅ **9. Cor não-exclusiva** — erro tem ícone + borda + texto + `role="alert"`. Campos obrigatórios têm `*` e `required`, não só cor.
- ✅ **10. Motion** — transições CSS respeitam reduced-motion via media query global no `theme.css`.
- ✅ **11. Zoom 200%** — card max-width escala; zoom 200% em 1024px → layout funciona em 512px efetivo sem scroll horizontal.
- ✅ **12. Target size** — inputs 40px, botão 48px, link com padding vertical suficiente para atingir 24×24 (ajustado via CSS — spec exige).
- ✅ **13. Live regions** — erro anunciado via `aria-live="assertive"`.
- ✅ **14. Mudança de rota** — ao carregar a tela com erro, foco inicial ainda vai ao username (autofocus), mas o live region anuncia o erro em paralelo. Aceitável — ambos os comportamentos acontecem.

### 2.11 Conteúdo textual (copy — via `messages_pt_BR.properties`)

| Chave                        | Valor                                                         |
|------------------------------|---------------------------------------------------------------|
| `doLogIn`                    | `Entrar`                                                      |
| `usernameOrEmail`            | `E-mail ou nome de usuário`                                   |
| `password`                   | `Senha`                                                       |
| `doForgotPassword`           | `Esqueci minha senha`                                         |
| `invalidUserMessage`         | `E-mail ou nome de usuário ou senha inválidos.`               |
| `accountTemporarilyDisabledMessage` | `Conta temporariamente bloqueada. Tente novamente mais tarde.` |
| `loginTitle`                 | `Entrar`                                                      |

### 2.12 Tokens consumidos

Idênticos ao `AuthenticatedHome` + `WelcomePage` + componentes Button/Input/Label/Card/Logo do portal. **Nenhum token novo.**

Referência canônica: `docs/ux/design-system/tokens.md`.

### 2.13 Estrutura técnica mínima do `login.ftl`

Esta é a **intenção estrutural** (não código literal) que o `react-frontend` materializa:

```
<@layout.registrationLayout displayMessage=!messagesPerField.existsError('username','password'); section>
  <#if section = "header">
    <h1>${msg("loginTitle")}</h1>
  <#elseif section = "form">
    <#if message?? && message.type = "error">
      <div role="alert" aria-live="assertive" class="alert alert-error">
        <span class="icon" aria-hidden="true">⚠</span>
        <span>${kcSanitize(message.summary)?no_esc}</span>
      </div>
    </#if>

    <form id="kc-form-login" action="${url.loginAction}" method="post">
      <label for="username">
        ${msg("usernameOrEmail")}
        <span aria-label="obrigatório">*</span>
      </label>
      <input id="username" name="username" type="text"
             autocomplete="username" autofocus required
             value="${(login.username!'')}" />

      <label for="password">
        ${msg("password")}
        <span aria-label="obrigatório">*</span>
      </label>
      <input id="password" name="password" type="password"
             autocomplete="current-password" required />

      <#if realm.resetPasswordAllowed>
        <a href="${url.loginResetCredentialsUrl}">${msg("doForgotPassword")}</a>
      </#if>

      <button type="submit">${msg("doLogIn")}</button>
    </form>
  </#if>
</@layout.registrationLayout>
```

**Intenção, não literal.** O `react-frontend` pode adaptar nomes de classes, wrappers e organização — contanto que respeite os elementos semânticos e ARIA declarados acima, e que o visual final seja paralelo aos componentes do DS.
