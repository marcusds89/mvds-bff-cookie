# Fluxos — Feature `autenticacao-e-portal-inicial`

> Última atualização: 2026-04-15 · Spec de origem: [`docs/specs/autenticacao-e-portal-inicial.md`](../../../specs/autenticacao-e-portal-inicial.md)

Este documento descreve o fluxo de navegação entre as telas desta feature. A especificação de cada tela vive nos arquivos irmãos (`welcome.md`, `authenticated-home.md`) e no tema Keycloak (`../../keycloak-theme/screens.md` para `LoginScreen`).

## 1. Fluxo principal — primeira autenticação

```
[Visitante]
     │
     ▼
  ┌──────────────────┐
  │  /               │
  │  WelcomePage     │   ← portal/React (pública)
  │                  │
  │  Logo + headline │
  │  [Entrar]        │
  └────────┬─────────┘
           │ clique em "Entrar"
           │ dispara signinRedirect()
           ▼
  ┌──────────────────┐
  │  Keycloak        │
  │  LoginScreen     │   ← keycloak-theme (server-side Freemarker)
  │                  │
  │  Logo + título   │
  │  [email/user]    │
  │  [senha]         │
  │  [Entrar]        │
  │  "esqueci senha" │
  └────────┬─────────┘
           │ credenciais válidas
           │ Keycloak valida + emite code
           ▼
  ┌──────────────────┐
  │  /auth/callback  │
  │  AuthCallback    │   ← portal/React (pública, invisível ao usuário)
  │                  │
  │  Splash ≤ 1s     │
  │  troca code →    │
  │  token e limpa   │
  │  URL             │
  └────────┬─────────┘
           │ login finalizado
           ▼
  ┌──────────────────┐
  │  /home           │
  │  AuthenticatedH. │   ← portal/React (RequireAuth)
  │                  │
  │  Topbar sticky   │
  │  Boas-vindas     │
  │  [Sair]          │
  └──────────────────┘
```

## 2. Fluxo alternativo — credenciais inválidas (FA-01)

```
  /  WelcomePage
     │ clica "Entrar"
     ▼
  Keycloak LoginScreen
     │ usuário digita credencial errada → submit
     ▼
  Keycloak LoginScreen (permanece)
     │ mensagem de erro neutra é injetada pelo Freemarker
     │ acima dos campos, formato inline, aria-live
     │
     │ "E-mail ou nome de usuário ou senha inválidos"
     │
     │ os valores digitados pelo usuário permanecem
     │ no campo identificador; senha é limpa
     │
     └── usuário corrige → submit novamente → fluxo principal
```

## 3. Fluxo alternativo — desistência na tela de login (FA-02)

```
  Keycloak LoginScreen
     │ usuário navega de volta ou fecha e reabre o portal
     ▼
  /  WelcomePage
     (estado visitante, sessão nunca foi estabelecida)
```

## 4. Fluxo alternativo — sessão ativa (FA-03)

```
[Usuário com sessão SSO ativa]
     │ abre a URL do portal
     ▼
  /  WelcomePage     ← ver nota abaixo
     │
     │ se o usuário clicar em "Entrar",
     │ Keycloak reconhece sessão ativa e
     │ emite code sem exibir tela de login
     │ (transição silenciosa)
     ▼
  /auth/callback → /home
```

**Nota:** nesta feature, `/` sempre exibe a WelcomePage mesmo quando há sessão ativa — o botão "Entrar" é o gatilho explícito de login, e o fluxo silencioso acontece quando o usuário o clica. Redirecionar automaticamente `/` para `/home` quando há sessão é comportamento **opcional** que pode ser introduzido em feature posterior; aqui mantemos simplicidade e explicitude. O contrato técnico §5.5 não define redirect automático — confirmado com `solution-architect`.

## 5. Fluxo alternativo — sair (FA-04)

```
  /home  AuthenticatedHome
     │ clica "Sair"
     │ dispara signoutRedirect()
     ▼
  Keycloak /logout endpoint
     │ encerra sessão SSO
     │
     ▼
  /  WelcomePage
     (estado visitante)
```

## 6. Fluxo alternativo — sessão expirada (FA-05)

```
[Usuário autenticado durante navegação]
     │ session SSO expira silenciosamente
     │ próxima ação que depende de auth falha
     │ (nesta feature, nenhuma ação ainda existe —
     │  o estado se manifesta só no próximo acesso)
     ▼
  RequireAuth detecta !isAuthenticated
     │
     ▼
  signinRedirect() → Keycloak LoginScreen
     │ credenciais novamente → fluxo principal
```

Ver seção 9.2 do contrato técnico — comportamento é redirect silencioso sem modal de aviso.

## 7. Fluxo alternativo — provedor de identidade indisponível (FA-07)

```
  /  WelcomePage
     │ clica "Entrar"
     │ signinRedirect() falha (Keycloak offline)
     ▼
  [portal detecta erro de rede ou timeout]
     │
     ▼
  /  WelcomePage (permanece)
     │ exibe mensagem inline no topo:
     │ "Não foi possível contactar o serviço de autenticação.
     │  Tente novamente em alguns instantes."
     │ botão "Entrar" permanece habilitado para retry
```

A tela `WelcomePage` documenta este estado de error em detalhe.

## 8. Máquina de estados simplificada

```
[visitante] ──clica "Entrar"──▶ [indo ao login]
                                      │
                                      ▼
                                 [login] ──desiste──▶ [visitante]
                                   │
                                   │ credenciais ok
                                   ▼
                              [callback] ──ok──▶ [autenticado]
                                   │
                                   └──falha──▶ [visitante + erro]

[autenticado] ──clica "Sair"──▶ [visitante]
[autenticado] ──sessão expira─▶ [visitante] (próximo acesso)
```

## 9. Telas desta feature

| Tela                                            | Onde mora                   | Tipo                             |
|-------------------------------------------------|-----------------------------|----------------------------------|
| [WelcomePage](./welcome.md) — `/`              | `frontend/` (React)         | Pública                          |
| LoginScreen — Keycloak                          | `keycloak-theme/mvds/login/` | Server-side (Freemarker)        |
| AuthCallback — `/auth/callback`                 | `frontend/` (React)         | Pública, invisível               |
| [AuthenticatedHome](./authenticated-home.md) — `/home` | `frontend/` (React)  | Protegida via `RequireAuth`     |

A `AuthCallback` **não** é especificada neste documento porque é tecnicamente invisível (splash ≤ 1s). Usa o padrão **Loading → Splash tela inteira** de `patterns.md` seção 1.1. Erro é tratado redirecionando para `/` com mensagem inline (mesmo estado de error da WelcomePage).
