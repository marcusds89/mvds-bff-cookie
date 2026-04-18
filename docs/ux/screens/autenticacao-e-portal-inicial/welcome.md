# Tela: WelcomePage

> Feature: `autenticacao-e-portal-inicial` · Rota: `/` · Última atualização: 2026-04-15

## Propósito

Página pública de boas-vindas do portal. É a porta de entrada para visitantes não autenticados, apresenta a identidade visual do produto e oferece **um único** chamado à ação: "Entrar". Atende US-01 e US-02 da spec.

## Rota e proteção

- **Path:** `/`
- **Proteção:** pública
- **User stories:** US-01 (chegada ao portal não autenticado), US-02 (iniciar autenticação), US-07 (retorno com sessão ativa)
- **Critérios de aceite cobertos:** CA-01.1, CA-01.2, CA-01.3, CA-T1 (identidade visual), CA-T3 (indisponibilidade do provedor de identidade), US-07 (redirect silencioso)

## Comportamento em caso de sessão já ativa (auto-redirect)

**Decisão refinada no Checkpoint 3 (humano):** se o usuário chega em `/` com uma sessão ativa do `react-oidc-context` (`isAuthenticated === true` após o provider hidratar), o componente **redireciona automaticamente** para `/home` **sem renderizar** a WelcomePage.

- Mecanismo: `useEffect` (ou equivalente do router) observa `isAuthenticated` e dispara `navigate('/home', { replace: true })` assim que verdadeiro.
- Durante a hidratação inicial do provider (enquanto `isLoading === true`), a tela mantém o estado **Loading** descrito abaixo. O redirect só dispara **depois** que o provider decide (`isLoading === false`).
- O histórico do browser é substituído com `replace: true` — voltar não trás o usuário para `/`.
- Atende US-07 ("Retorno com sessão ativa" da spec): usuário com sessão válida não vê a tela de boas-vindas, vai direto pro portal autenticado.

**Nota de UX:** isso é "magia" intencional — o usuário não vê a WelcomePage quando já está autenticado. A alternativa (renderizar sempre e exigir clique explícito no botão "Entrar") foi discutida e rejeitada pelo humano no Checkpoint 3.

## Layout

### Desktop (≥ 1024px)

```
┌──────────────────────────────────────────────────────────────┐
│                                                              │
│                                                              │
│                                                              │
│                                                              │
│                      ┌────────────────┐                      │
│                      │                │                      │
│                      │  [Logo XL]     │                      │
│                      │                │                      │
│                      │  MVDS Cookie   │   (h1, text-4xl)    │
│                      │                │                      │
│                      │  Gestão de     │   (text-lg,         │
│                      │  instalações   │    secondary)       │
│                      │  de sistemas   │                      │
│                      │                │                      │
│                      │  [  Entrar  ]  │   (Button primary lg)│
│                      │                │                      │
│                      └────────────────┘                      │
│                                                              │
│                                                              │
│                                                              │
│                                                              │
│   © MVDS Cookie                                        v0.1  │   (footer discreto)
└──────────────────────────────────────────────────────────────┘
```

- **Container:** flex column, centralizado vertical e horizontalmente no `<main>`, max-width 480px.
- **Background:** `color-surface-base`.
- **Card interno:** **opcional** (a spec permite renderizar o bloco central sem `Card` — decisão de clareza visual em dark mode). Recomendação: **sem Card** nesta tela para manter respiração e foco no CTA único; em light mode, um Card `elevated` pode ajudar a destacar o conteúdo do fundo claro. A decisão final fica com o `react-frontend` — ambos são conformes.
- **Gap vertical** entre elementos internos: logo → headline `space-6` (24px); headline → subheadline `space-2` (8px); subheadline → botão `space-8` (32px).
- **Footer:** minúsculo, `text-xs` em `color-text-muted`, absolute bottom com padding `space-6`. Contém nome do produto e versão.

### Tablet (≥ 768px)

- Mesmo layout, container max-width 440px.

### Mobile (< 768px)

- Padding lateral da tela: `space-6` (24px) para evitar conteúdo colado nas bordas.
- Logo reduz para `size="lg"` (48px de altura).
- Headline reduz para `text-3xl`.
- Botão `fullWidth`.
- Footer empilha em duas linhas se necessário.

## Componentes usados

| Componente | Variant | States em uso          | Referência                        |
|------------|---------|------------------------|------------------------------------|
| Logo       | `full` + size `xl` (desktop) / `lg` (mobile) | default | [logo.md](../../components/logo.md) |
| Button     | `primary`, size `lg`, `fullWidth` em mobile | default / hover / focus-visible / active / loading / error(disabled) | [button.md](../../components/button.md) |

**Nenhum outro componente.** Headline e subheadline são `<h1>` e `<p>` diretos, sem componente wrapper.

## Estados da tela

### Loading

**Quando:** bootstrap inicial do React + `react-oidc-context` hidratando. Mostra splash de 200-800ms até o provider decidir se há sessão.

**Forma:** logo centralizado com opacity pulsante (`duration: 1200ms`, `opacity: 0.5 ↔ 1`), sem headline nem botão visíveis. Reduced-motion: logo estático com `opacity: 0.7`.

**Duração esperada:** < 1s. Acima disso, mostrar o layout completo mesmo que estado de auth ainda decidindo — evita "tela branca longa".

### Empty

**Não se aplica.** Tela estática sem conteúdo dinâmico listável.

### Error

**Quando:** o `signinRedirect()` falhou (provedor de identidade indisponível, FA-07 / CA-T3).

**Forma:** o layout completo permanece visível, mas acima do botão "Entrar" aparece uma mensagem inline:

```
┌────────────────────────────────────────┐
│ ⚠ Não foi possível contactar o serviço │
│   de autenticação. Tente novamente em  │
│   alguns instantes.                    │
└────────────────────────────────────────┘
```

- Container: border `color-state-danger`, fundo `color-surface-raised`, padding `space-4`, radius `radius-md`.
- Ícone: alerta triangular, `color-state-danger`.
- Texto: `color-text-primary` (a cor do erro está na borda e ícone; o texto é legível por contraste).
- `role="alert"` + `aria-live="assertive"`.
- Aparece com fade-in `duration-base`, `easing-decelerated`. Reduced-motion: instant.
- **Preserva** o botão "Entrar" habilitado — usuário pode tentar de novo imediatamente.
- Desaparece no próximo clique de "Entrar" (reset do estado de erro antes de nova tentativa).

### Success

**Não se aplica diretamente.** O "sucesso" da tela é o usuário clicar em "Entrar" e sair da tela via `signinRedirect()`. Não há feedback de sucesso local — o sucesso é a transição para a `LoginScreen` do Keycloak.

### Partial/stale

**Não se aplica.** Sem dados dinâmicos.

## Interações

| Ação do usuário                    | Feedback                                             | Referência                        |
|------------------------------------|------------------------------------------------------|------------------------------------|
| Hover no botão "Entrar"            | Transição suave para `color-accent-primary-hover`   | `motion.md` 4.1                    |
| Focus teclado no botão "Entrar"    | Ring visível em `shadow-focus`                       | `accessibility.md` 3               |
| Clique/Enter em "Entrar"           | Botão vira `loading` ("Conectando…") e dispara `signinRedirect()` | `patterns.md` 2.4  |
| Falha ao redirecionar (erro)       | Mensagem inline de erro aparece, botão volta a `default` | Estado Error acima               |
| Clique em "Entrar" após erro       | Mensagem de erro desaparece, botão vira `loading`    | —                                  |

## Dados

- **Consumidos:** nenhum dado de negócio. Apenas estado de auth do `react-oidc-context` (`isAuthenticated`, `isLoading`, `error` do signin).
- **Produzidos:** nenhum. O botão dispara `signinRedirect()` — efeito colateral é redirect externo ao React.

## Motion

### Entrada da tela

- **Trigger:** montagem do componente (primeira renderização).
- **Propriedades:** `opacity 0 → 1` no container principal.
- **Duração:** `duration-base` (200ms).
- **Easing:** `easing-standard`.
- **Reduced-motion:** instant (sem transição).

### Estado de loading (splash)

- **Trigger:** bootstrap inicial do OIDC provider.
- **Propriedades:** pulsação de opacity do logo (0.5 ↔ 1), 1200ms loop.
- **Reduced-motion:** logo estático em 0.7.

### Entrada do estado de erro

- **Trigger:** falha em `signinRedirect()`.
- **Propriedades:** `opacity 0 → 1`, `transform: translateY(-4px) → translateY(0)`.
- **Duração:** `duration-base` (200ms).
- **Easing:** `easing-decelerated`.
- **Reduced-motion:** apenas opacity, sem translate.

### Botão em loading

- Ver `components/button.md` estado `loading`.

## Acessibilidade

### Hierarquia de headings

- `<h1>MVDS Cookie</h1>` — heading principal da tela.
- Nenhum `h2`/`h3`.
- Subheadline é `<p>`, não heading.

### Landmarks

- `<main>` envolvendo todo o conteúdo central.
- `<footer>` global ao final da viewport.
- **Sem** `<header>` — a WelcomePage não tem topbar (estado visitante).

### Ordem de tab

1. (se existir) skip link → conteúdo principal.
2. Botão "Entrar".
3. (nada mais focável na tela).

### Anúncios para leitor de tela

- Ao montar a tela, o foco inicial vai para o `<h1>` ou, via skip-link, diretamente para o conteúdo principal. O `react-oidc-context` gerencia redirect de forma que o botão é o único interativo.
- Estado de erro em `role="alert"` + `aria-live="assertive"` anuncia imediatamente quando aparece.

### Auditoria (checklist WCAG 2.2 AA)

- ✅ **1. Contraste** — texto 17.5:1, botão primário 4.97:1, texto muted footer 4.78:1.
- ✅ **2. Teclado** — botão único focável, ordem trivial.
- ✅ **3. Foco visível** — ring do botão (10.9:1).
- ✅ **4. ARIA** — `role="alert"` + `aria-live="assertive"` no erro, `aria-busy` no botão em loading.
- ✅ **5. Imagens/ícones** — Logo com `<title>"MVDS Cookie"</title>`; ícone de erro `aria-hidden` porque texto carrega o significado.
- N/A **6. Formulários** — não há form nesta tela (o form vive na LoginScreen do Keycloak).
- ✅ **7. Hierarquia** — um `h1`, sem pulos.
- ✅ **8. Landmarks** — `<main>` e `<footer>`.
- ✅ **9. Cor não-exclusiva** — erro tem ícone + borda + texto.
- ✅ **10. Motion** — pulsação, fade, hover respeitam reduced-motion.
- ✅ **11. Zoom 200%** — layout centralizado escalável, texto em tokens.
- ✅ **12. Target size** — botão `lg` = 48px altura. Bem acima do mínimo.
- ✅ **13. Live regions** — erro anunciado via `role="alert"`.
- ✅ **14. Mudança de rota** — ao montar, foco vai para `<h1>`; ao clicar "Entrar", redirect externo (Keycloak assume).

## Conteúdo textual (copy)

| Elemento    | Texto                                                        |
|-------------|--------------------------------------------------------------|
| `<h1>`      | `MVDS Cookie`                                                |
| Subheadline | `Gestão de instalações de sistemas.`                        |
| CTA         | `Entrar`                                                     |
| CTA loading | `Conectando…`                                                |
| Erro        | `Não foi possível contactar o serviço de autenticação. Tente novamente em alguns instantes.` |
| Footer      | `© MVDS Cookie` (esquerda) · `v0.1` (direita)               |

**Nota sobre copy:** a frase do subheadline é uma proposta conservadora. O humano pode refinar no Checkpoint 3 — é texto, não decisão estrutural.
