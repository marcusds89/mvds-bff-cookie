# Tela: AuthenticatedHome

> Feature: `autenticacao-e-portal-inicial` · Rota: `/home` · Última atualização: 2026-04-15

## Propósito

Casca autenticada **mínima** do portal. Confirma visualmente que a autenticação funcionou, identifica o usuário logado e oferece o comando "Sair". **Nenhum conteúdo de negócio.** Atende US-05 (confirmar estado autenticado), US-06 (encerrar sessão) e US-07 (retorno com sessão ativa).

## Rota e proteção

- **Path:** `/home`
- **Proteção:** `RequireAuth` (redireciona para `signinRedirect()` se não autenticado)
- **User stories:** US-05, US-06, US-07
- **Critérios de aceite cobertos:** CA-05.1, CA-05.2, CA-05.3, CA-T1, CA-T2

## Layout

### Desktop (≥ 1024px)

```
┌──────────────────────────────────────────────────────────────┐
│ [Logo] MVDS Cookie                      Dev Portal  [⏻ Sair]│  ← Topbar (sticky, 64px)
├──────────────────────────────────────────────────────────────┤
│                                                              │
│                                                              │
│                                                              │
│                                                              │
│                    ┌──────────────────────┐                  │
│                    │                      │                  │
│                    │  Bem-vindo, Dev.     │   (h1, text-3xl) │
│                    │                      │                  │
│                    └──────────────────────┘                  │
│                    ↑ Card elevated, padding lg,             │
│                       max-width 560px, centralizado         │
│                                                              │
│                                                              │
│                                                              │
└──────────────────────────────────────────────────────────────┘
```

- **Topbar:** sticky no topo, 64px altura, border-bottom sutil.
  - Left: Logo `size="sm" variant="full"`.
  - Right: identificação do usuário (`text-sm`, `color-text-secondary`) + Button `variant="secondary" size="sm"` com ícone de logout e label "Sair".
- **Main:** flex centralizado (horizontal e vertical no viewport sob a topbar), padding vertical `space-12`.
- **Card:** `elevated`, `padding="lg"`, max-width 560px.
  - Dentro do card: **apenas** o `h1` "Bem-vindo, {primeiroNome}." — sem parágrafo descritivo, sem subtítulo, sem qualquer conteúdo adicional (refinamento explícito do Checkpoint 3).
  - O card existe apenas pra dar contenção visual e hierarquia ao heading de boas-vindas.

### Tablet (≥ 768px)

- Topbar permanece 64px.
- Card max-width 480px.
- Padding lateral da tela `space-6`.

### Mobile (< 768px)

- **Topbar 56px.**
- **Right slot da topbar colapsa** em dropdown menu (ícone 3 pontos ou avatar → dropdown com nome do usuário + "Sair").
  - Ver `components/topbar.md` seção "Mobile".
- Card `padding="md"`, `fullWidth` dentro do `main` com padding lateral `space-4`.
- `h1` em `text-2xl`.

## Componentes usados

| Componente | Variant                               | States em uso                                  | Referência                             |
|------------|---------------------------------------|------------------------------------------------|----------------------------------------|
| Topbar     | default, `sticky`                     | default                                        | [topbar.md](../../components/topbar.md) |
| Logo       | `full`, size `sm`                     | default                                        | [logo.md](../../components/logo.md)     |
| Card       | `elevated`, `padding="lg"`            | default                                        | [card.md](../../components/card.md)     |
| Button     | `secondary`, size `sm`                | default / hover / focus-visible / loading (durante signout) | [button.md](../../components/button.md) |

## Estados da tela

### Loading

**Quando:** primeira renderização enquanto o perfil do usuário (`user.profile`) ainda está sendo carregado. Curtíssimo — normalmente < 200ms.

**Forma:** **Skeleton** mínimo no card central:
- Um bloco skeleton para o `h1` (20px altura × 240px largura).
- Dois blocos skeleton para o parágrafo (14px × 100% cada, um mais curto).
- Shimmer sutil via `opacity` oscilando, conforme `motion.md` 4.6.

A Topbar renderiza imediatamente com os dados disponíveis; a identificação do usuário pode aparecer como `—` ou skeleton de 80px de largura até o profile carregar.

### Empty

**Não se aplica** no sentido canônico. O propósito da tela é a "casca mínima pós-login" — a ausência de conteúdo de negócio é **intencional e permanente nesta feature**, não empty state. O próprio heading "Bem-vindo, {primeiroNome}." é todo o conteúdo que a tela precisa mostrar.

### Error

**Quando:** falha em obter o profile do usuário (ex.: `userinfo` falhou silenciosamente, ou o token foi revogado server-side).

**Forma:** toast não-bloqueante no canto inferior direito:

```
┌────────────────────────────────────────────┐
│ ⚠ Não foi possível carregar seus dados.   │
│   Tente recarregar a página.               │
└────────────────────────────────────────────┘
```

- `role="alert"` + `aria-live="polite"`.
- Duração: 6s, dismissível via botão X.
- O conteúdo do card mantém placeholder "Bem-vindo." (sem nome) para não bloquear a tela.

### Success

**Quando:** renderização completa com profile carregado.

**Forma:** o h1 mostra "Bem-vindo, {primeiroNome}." com o nome vindo do `user.profile.given_name` ou, fallback, `user.profile.name` ou `user.profile.preferred_username` ou `user.profile.email`.

**Nenhum toast de sucesso** — a própria presença da tela autenticada é o feedback. Evitar duplicação.

### Partial/stale

**Quando:** navegação de volta à `/home` após um refresh de token silencioso, ou re-render por revalidação do profile. Dados antigos permanecem visíveis enquanto revalidam.

**Forma:** card permanece visível com conteúdo atual; se houver atualização do profile (raro nesta feature), a mudança é instantânea sem flash de loading.

## Interações

| Ação do usuário                 | Feedback                                                | Referência                       |
|---------------------------------|----------------------------------------------------------|-----------------------------------|
| Hover em "Sair"                 | Transição suave para estado hover do Button secondary   | `components/button.md`            |
| Focus teclado em "Sair"         | Ring visível em `shadow-focus`                           | `accessibility.md` 3              |
| Clique/Enter em "Sair"          | Botão vira `loading` ("Saindo…") e chama `signoutRedirect()` | `patterns.md` 2.4, `auth-strategy.md` |
| (Mobile) Clique no trigger do menu | Dropdown abre com fade + translate                     | `motion.md` 4.2                   |
| Escape com dropdown aberto      | Dropdown fecha, foco retorna ao trigger                  | `accessibility.md` 2              |
| Falha ao carregar profile       | Toast de erro, conteúdo placeholder preservado           | Estado Error acima                |

## Dados

- **Consumidos:**
  - `useAuth().user.profile` — objeto do OIDC com `name`, `given_name`, `family_name`, `email`, `preferred_username`.
  - `useAuth().isAuthenticated` — decide se renderiza (garantido pelo `RequireAuth`, mas a tela verifica por segurança).
- **Produzidos:** nenhum. O único side-effect é `signoutRedirect()` ao clicar em "Sair".
- **Referência ao contrato:** seções §5.5 (rotas) e §5.8 (logout) do contrato técnico.

## Motion

### Entrada da tela

- **Trigger:** navegação de `/auth/callback` para `/home` (ou acesso direto com sessão ativa).
- **Propriedades:** `opacity 0 → 1` no card central. Topbar **não** anima (persiste do layout — já estava montada).
- **Duração:** `duration-base` (200ms).
- **Easing:** `easing-standard`.
- **Reduced-motion:** instant.

### Saída da tela (logout)

- **Trigger:** clique em "Sair".
- **Propriedades:** `opacity 1 → 0` no card, topbar persiste brevemente. Então `signoutRedirect()` assume e o browser redireciona.
- **Duração:** `duration-fast` (120ms) para o fade do card antes do redirect.
- **Reduced-motion:** instant.

### Skeleton de loading do card

- Ver `motion.md` 4.6.

### Toast de erro

- Ver `motion.md` 4.2 (entrada) e 4.3 (saída).

## Acessibilidade

### Hierarquia de headings

- `<h1>Bem-vindo, {nome}.</h1>` — heading principal.
- Nenhum `h2`/`h3` nesta feature (conteúdo é único card).

### Landmarks

- `<header role="banner">` — Topbar (uma única por tela).
- `<main>` — container do card central.
- Sem `<nav>` (ainda não há navegação).
- Sem `<aside>`.

### Ordem de tab

1. Skip link → conteúdo principal.
2. Logo (se for link clicável — nesta feature, não é obrigatório).
3. Botão "Sair" (ou trigger do menu mobile).
4. (Nada mais focável no card — é puramente informativo.)

### Anúncios para leitor de tela

- Ao montar a tela, foco inicial vai para o `<h1>` via `tabIndex=-1` programático — anuncia "Bem-vindo, {nome}. Heading, nível 1."
- Toast de erro anunciado via `aria-live="polite"`.
- Estado de loading do botão "Sair" anunciado via `aria-busy="true"` ("botão Sair, ocupado").

### Auditoria (checklist WCAG 2.2 AA)

- ✅ **1. Contraste** — h1 15.9:1 sobre card, p 10.4:1 (secondary), topbar 15.9:1, botão secondary 15.9:1.
- ✅ **2. Teclado** — Tab alcança todos os interativos (Sair / menu trigger).
- ✅ **3. Foco visível** — ring em todos os focáveis.
- ✅ **4. ARIA** — `role="banner"` na topbar, `role="main"` no container, `aria-busy` no botão em loading, `role="alert"` no toast.
- ✅ **5. Imagens/ícones** — Logo com title; ícone de logout decorativo (`aria-hidden`) porque o label "Sair" carrega o significado.
- N/A **6. Formulários**
- ✅ **7. Hierarquia** — um `h1`, sem pulos.
- ✅ **8. Landmarks** — `banner` + `main`.
- ✅ **9. Cor não-exclusiva** — estado autenticado indicado por texto ("Bem-vindo") + presença da topbar, não por cor.
- ✅ **10. Motion** — fade de entrada, skeleton, toast — todos respeitam reduced-motion.
- ✅ **11. Zoom 200%** — layout flex escalável, card `max-width` em px mas conteúdo flui; zoom 200% em viewport 1024 funciona sem scroll horizontal em 512 efetivo.
- ✅ **12. Target size** — Botão "Sair" size `sm` = 32px; trigger mobile = 44px.
- ✅ **13. Live regions** — toast anuncia erro.
- ✅ **14. Mudança de rota** — foco ao h1 na entrada; logout dispara redirect externo (browser assume).

## Conteúdo textual (copy)

| Elemento       | Texto                                                                  |
|----------------|-------------------------------------------------------------------------|
| Topbar left    | `MVDS Cookie` (ao lado do logo)                                        |
| Topbar right   | `{primeiroNome} {ultimoNome}` ou fallback para `{email}` ou `{username}`|
| Botão "Sair"   | `Sair` (label); `Saindo…` em loading                                   |
| `<h1>`         | `Bem-vindo, {primeiroNome}.`                                           |
| Toast de erro  | `Não foi possível carregar seus dados. Tente recarregar a página.`    |

**Nota:** o parágrafo descritivo foi removido no Checkpoint 3. O único conteúdo textual do card é o `<h1>` de boas-vindas — nada mais.

## Casca mínima — alinhamento com spec

Esta tela é **deliberadamente mínima**. Registrado aqui para não haver ambiguidade:

- **Nenhum** menu lateral.
- **Nenhum** dashboard, listagem, gráfico.
- **Nenhuma** ação além de "Sair".
- **Nenhuma** funcionalidade de negócio.
- **Nenhum** item de navegação no centro da topbar.

Esta é a Premissa P-05 e os critérios CA-05.3 da spec. Funcionalidades futuras serão introduzidas por features próprias; elas vão adicionar navegação (provavelmente no centro da topbar ou num `<nav>` abaixo dela), áreas no `<main>` e itens de negócio — mas **não nesta feature**.
