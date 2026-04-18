# Contrato técnico — Autenticação e portal inicial

> Slug: `autenticacao-e-portal-inicial` · Autor: solution-architect · Última atualização: 2026-04-15
>
> Spec de origem: [`docs/specs/autenticacao-e-portal-inicial.md`](../specs/autenticacao-e-portal-inicial.md)

## 1. Resumo técnico

Esta feature entrega a **porta de entrada autenticada** do portal. Não há negócio pós-login — o valor é **estabelecer a base** (realm Keycloak configurado, backend .NET bootstrapado com validação de JWT pronta, frontend React consumindo OIDC, tema customizado funcional) sobre a qual todas as features seguintes serão construídas.

Em termos técnicos concretos, a entrega é composta por:

1. **Realm Keycloak** `mvds-cookie` configurado via export JSON, com client SPA (PKCE), role `portal-user`, usuário de dev e tema `mvds`.
2. **Tema Keycloak** `mvds` implementado em `keycloak-theme/`, reproduzindo a identidade visual do produto na tela de login.
3. **Solution backend** `Mvds.Cookie.*` bootstrapada em Clean Architecture (4 projetos), com `Program.cs` já configurando autenticação JWT contra o realm, handler de erro RFC 7807, correlation id e health check.
4. **Frontend React** bootstrapado em Vite, com design system mínimo (Button/Input/Label/Card), integração OIDC via `react-oidc-context`, rotas `/`, `/auth/callback`, `/home` e route guard `RequireAuth`.

**Nenhuma entidade de domínio de negócio é criada nesta feature.** Nenhuma migration Postgres é gerada. O backend expõe apenas `GET /health`. Tudo que é "cadastro" fica explicitamente fora de escopo.

## 2. Rotas de API

**Esta feature não introduz rotas de API de negócio.** Toda a autenticação ocorre entre o browser e o Keycloak — o backend .NET, nesta feature, é apenas bootstrapado e ganha validação de JWT pronta para as features seguintes.

Única rota HTTP exposta:

| Método | Path      | Auth | Descrição                                           | Sucesso | Erros (tipos RFC 7807)                     |
|--------|-----------|------|-----------------------------------------------------|---------|--------------------------------------------|
| GET    | `/health` | Não  | Health check básico (processo vivo)                 | 200 OK  | 503 `.../unavailable` (se alguma check falhar no futuro) |

Resposta de sucesso:
```json
{ "status": "healthy" }
```

Nada mais. Nenhuma rota `/v1/*` é criada nesta feature. Nenhum endpoint de negócio. Se for necessário validar "o token funciona", o teste é fazer o fluxo completo no frontend — não há endpoint de eco.

## 3. Configuração do realm Keycloak

Este é **o coração** desta feature. O documento abaixo é a fonte da verdade para o export JSON que o leader vai materializar em `infra/keycloak/import/mvds-cookie-realm.json`.

### 3.1 Realm

| Parâmetro                       | Valor                             |
|---------------------------------|-----------------------------------|
| `realm`                         | `mvds-cookie`                     |
| `displayName`                   | `MVDS Cookie`                     |
| `enabled`                       | `true`                            |
| `loginTheme`                    | `mvds`                            |
| `accountTheme`                  | `mvds`                            |
| `emailTheme`                    | `mvds`                            |
| `adminTheme`                    | `keycloak` (default)              |
| `registrationAllowed`           | `false`                           |
| `registrationEmailAsUsername`   | `false` (refinado no Checkpoint 2 — ver §9.3) |
| `rememberMe`                    | `true`                            |
| `verifyEmail`                   | `false` (dev) / `true` (prod)     |
| `loginWithEmailAllowed`         | `true`                            |
| `duplicateEmailsAllowed`        | `false`                           |
| `resetPasswordAllowed`          | `true`                            |
| `editUsernameAllowed`           | `false`                           |
| `bruteForceProtected`           | `true`                            |
| `permanentLockout`              | `false`                           |
| `defaultSignatureAlgorithm`     | `RS256`                           |
| `revokeRefreshToken`            | `true`                            |
| `refreshTokenMaxReuse`          | `0`                               |
| `ssoSessionIdleTimeout`         | `1800` (30 min, dev)              |
| `ssoSessionMaxLifespan`         | `36000` (10 h, dev)               |
| `accessTokenLifespan`           | `300` (5 min, dev)                |
| `accessTokenLifespanForImplicitFlow` | `300` (irrelevante, implicit desligado) |
| `offlineSessionIdleTimeout`     | `2592000` (30 dias, default)      |

### 3.2 Client do portal React

| Parâmetro                           | Valor                                                    |
|-------------------------------------|----------------------------------------------------------|
| `clientId`                          | `mvds-cookie-portal`                                     |
| `name`                              | `MVDS Cookie Portal (SPA)`                               |
| `description`                       | `SPA React do portal mvds-cookie (client público, PKCE)` |
| `protocol`                          | `openid-connect`                                         |
| `publicClient`                      | `true` (client público, sem secret)                      |
| `standardFlowEnabled`               | `true` (Authorization Code)                              |
| `implicitFlowEnabled`               | `false`                                                  |
| `directAccessGrantsEnabled`         | `false` (**proibido** — ver justificativa abaixo)        |
| `serviceAccountsEnabled`            | `false` (M2M é futuro)                                   |
| `frontchannelLogout`                | `true`                                                   |
| `attributes["pkce.code.challenge.method"]` | `S256`                                            |
| `attributes["post.logout.redirect.uris"]`  | `http://localhost:5173/##http://localhost:5173/auth/logout/callback` |
| `redirectUris`                      | `["http://localhost:5173/*", "http://localhost:5173/auth/callback"]` |
| `webOrigins`                        | `["http://localhost:5173"]`                              |
| `defaultClientScopes`               | `["openid", "profile", "email", "roles", "web-origins"]` |
| `optionalClientScopes`              | `[]`                                                     |

**Por que `directAccessGrantsEnabled: false`:** Direct Access Grants permite que o client colete username/password e envie direto para o endpoint de token do Keycloak. Isso anula a separação entre portal e tela de login (o portal passaria a ver a senha do usuário), impede MFA, reset de senha e demais flows do Keycloak, e quebra frontalmente a RF-02 (identidade visual contínua sem o usuário sair do "produto" — porque o portal passaria a ser o host da senha). Não é opção.

**Por que `serviceAccountsEnabled: false`:** este client é exclusivamente o SPA humano. M2M entra num **client separado** no futuro, com seu próprio ADR.

### 3.3 Roles do realm

| Role         | Descrição                                    | Default role |
|--------------|----------------------------------------------|--------------|
| `portal-user`| Único papel de negócio desta fase            | sim          |

Roles futuras (`portal-admin`, `portal-auditor`, etc.) são adições posteriores e **não** são criadas preventivamente. A role `portal-user` é marcada como **default role** do realm, para que qualquer usuário novo criado administrativamente já receba o papel sem etapa extra.

### 3.4 Usuário de dev (realm de desenvolvimento apenas)

Pré-cadastrado no realm export para permitir testar o fluxo ponta-a-ponta sem provisionamento manual:

| Campo            | Valor                            |
|------------------|----------------------------------|
| `username`       | `dev`                            |
| `email`          | `dev@mvds-cookie.local`          |
| `emailVerified`  | `true`                           |
| `firstName`      | `Dev`                            |
| `lastName`       | `Portal`                         |
| `enabled`        | `true`                           |
| `credentials`    | tipo `password`, valor `dev`, `temporary: false` |
| `realmRoles`     | `["portal-user"]`                |

Este usuário **existe apenas no realm de dev**. Em produção, o realm nasce vazio e os usuários são provisionados administrativamente via console do Keycloak (confirma P-04 — ver seção 9.5).

### 3.5 Tema `mvds`

- Diretório `keycloak-theme/mvds/` hospeda o tema.
- Realm referencia `loginTheme: "mvds"` e `accountTheme: "mvds"`.
- O Keycloak local é configurado para carregar temas de `/opt/keycloak/themes/` via mount do diretório `keycloak-theme/` (já previsto no docker-compose).
- Implementação do tema é responsabilidade do `react-frontend` (materializa HTML Freemarker + CSS + imagens).

## 4. Autenticação e autorização — backend .NET

### 4.1 Pacotes a adicionar em `Mvds.Cookie.Api`

- `Microsoft.AspNetCore.Authentication.JwtBearer`

### 4.2 Configuração em `Program.cs` (receita, não código)

```
builder.Services
    .AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.Authority  = builder.Configuration["Authentication:Authority"];
        options.Audience   = builder.Configuration["Authentication:Audience"];
        options.RequireHttpsMetadata = builder.Environment.IsProduction();
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer           = true,
            ValidateAudience         = true,
            ValidateLifetime         = true,
            ValidateIssuerSigningKey = true,
            ClockSkew                = TimeSpan.FromSeconds(30),
            RoleClaimType            = "realm_access.roles" // ajuste via mapper se o formato exigir
        };
    });

builder.Services.AddAuthorization(); // vazio por ora — nenhuma policy nesta feature
```

### 4.3 `appsettings.Development.json` (placeholders)

```json
{
  "Authentication": {
    "Authority": "http://localhost:8090/realms/mvds-cookie",
    "Audience":  "mvds-cookie-portal"
  },
  "ConnectionStrings": {
    "Cookie": "Host=localhost;Port=5442;Database=mvds_cookie;Username=postgres;Password=postgres"
  }
}
```

Em produção esses valores vêm de user-secrets ou variável de ambiente (`Authentication__Authority`, `ConnectionStrings__Cookie`) — **não** são versionados com valores reais.

### 4.4 Middleware pipeline (ordem importa)

```
app.UseSerilogRequestLogging();       // correlation id via enricher
app.UseExceptionHandler();            // RFC 7807 (ADR 0005)
app.UseStatusCodePages();             // RFC 7807 para 401/403/404 sem body
app.UseAuthentication();
app.UseAuthorization();
app.MapHealthChecks("/health");
// Nenhum MapGroup("/v1") nesta feature.
```

### 4.5 Problem Details handler global

- `builder.Services.AddProblemDetails()` — habilita o default do .NET 10.
- Um `IExceptionHandler` custom é registrado para mapear exceções de domínio (ainda não existem nesta feature — só o shim fica pronto para as próximas).
- Em **prod**, nenhum `detail` carrega stack trace, nome de exceção interna, nome de tabela, query SQL. Em **dev**, pode carregar para facilitar debug.

### 4.6 Correlation ID

- Middleware padrão do ASP.NET já popula `Activity.Current?.Id` via W3C Trace Context.
- Serilog enricher `FromLogContext` + `UseSerilogRequestLogging` bota o `TraceId` em toda linha de log do request.
- RFC 7807 handler inclui `traceId` no body dos erros.

### 4.7 Autorização — policies nesta feature

**Nenhuma.** `AddAuthorization()` é registrado vazio. Zero rotas protegidas existem hoje. A semente está plantada: a primeira feature com endpoint de negócio vai adicionar a primeira policy e, aí sim, mapear `realm_access.roles` → `PortalUser`.

## 5. Integração OIDC — frontend React

### 5.1 Pacotes

- `oidc-client-ts`
- `react-oidc-context`

### 5.2 Config `UserManager`

```ts
const oidcConfig = {
  authority:           "http://localhost:8090/realms/mvds-cookie",
  client_id:           "mvds-cookie-portal",
  redirect_uri:        "http://localhost:5173/auth/callback",
  post_logout_redirect_uri: "http://localhost:5173/",
  response_type:       "code",              // Authorization Code
  scope:               "openid profile email",
  automaticSilentRenew: true,
  loadUserInfo:        true,
  onSigninCallback:    (user) => {
    // remove query string de callback da URL sem recarregar
    window.history.replaceState({}, document.title, window.location.pathname);
  }
};
```

### 5.3 Valores vêm de `.env`

Frontend lê via `import.meta.env.VITE_OIDC_*`. Em dev:

```
VITE_OIDC_AUTHORITY=http://localhost:8090/realms/mvds-cookie
VITE_OIDC_CLIENT_ID=mvds-cookie-portal
VITE_OIDC_REDIRECT_URI=http://localhost:5173/auth/callback
VITE_OIDC_POST_LOGOUT_REDIRECT_URI=http://localhost:5173/
```

### 5.4 Provider na raiz

```tsx
<AuthProvider {...oidcConfig}>
  <RouterProvider router={router} />
</AuthProvider>
```

### 5.5 Rotas

| Path                  | Componente            | Proteção          | Descrição                                          |
|-----------------------|-----------------------|-------------------|----------------------------------------------------|
| `/`                   | `<WelcomePage />`     | pública           | Página de boas-vindas. **Se sessão ativa, auto-redirect para `/home` com `replace: true`** (refinamento Checkpoint 3). |
| `/auth/callback`      | `<AuthCallback />`    | pública           | Recebe `code` do Keycloak e finaliza login         |
| `/home`               | `<AuthenticatedHome/>`| `RequireAuth`     | Casca autenticada: apenas h1 "Bem-vindo, {nome}." + Topbar com botão "Sair" (refinamento Checkpoint 3 — sem parágrafo descritivo). |

Rotas futuras de negócio se juntam a `/home` sob `RequireAuth`.

### 5.6 `RequireAuth` route guard

Componente que:
1. Lê `useAuth()` do `react-oidc-context`.
2. Se `isLoading` → renderiza splash.
3. Se `!isAuthenticated` → chama `signinRedirect()` (redireciona ao Keycloak).
4. Se `isAuthenticated` → renderiza `children`.

### 5.7 Propagação do token em chamadas futuras à API

Nenhuma chamada à API existe nesta feature, mas o **wrapper de HTTP client** precisa ser plantado para a próxima feature usar:

- Um helper `apiFetch(input, init)` pega o `access_token` do `useAuth()` (via store/context) e injeta `Authorization: Bearer <token>`.
- Em resposta `401` (sessão expirada servidor-side), dispara `signinRedirect()` e mostra mensagem neutra ("Sua sessão expirou. Entre novamente.").
- O wrapper **não** persiste token em `localStorage` — fica na memória do `react-oidc-context`.

### 5.8 Logout

- `useAuth().signoutRedirect()` chama o endpoint de logout do Keycloak, que termina a sessão SSO e redireciona de volta para `post_logout_redirect_uri` (= `/`).
- Após logout, `isAuthenticated` vira `false`, e uma nova tentativa de ir a `/home` aciona o `RequireAuth` e manda pro login.

## 6. Mudanças no schema Postgres

**Nenhuma.** Esta feature não cria nem altera tabelas. `CookieDbContext` é bootstrapado com zero `DbSet<T>`. A primeira migration nasce na primeira feature que introduz uma entidade de negócio.

O backend **abre conexão com o Postgres no startup** (para falhar rápido se o banco estiver fora) via `context.Database.CanConnectAsync()` no health check — mas isso é opcional nesta feature e pode ficar para a próxima.

## 7. Camadas impactadas no backend

Todos os projetos nascem **esqueleto**, apenas com estrutura e 1 teste dummy cada.

### `Mvds.Cookie.Domain`
- Pasta `Abstractions/` vazia (ou com `IDomainEvent` marker interface).
- Nenhuma entidade concreta.
- Pacote referenciado: nenhum externo (é a regra da camada).

### `Mvds.Cookie.Application`
- Referencia `Domain`.
- Pacotes: `MediatR`, `FluentValidation`.
- Classes marker: `ApplicationAssemblyMarker` (para registro via assembly scan).
- Pipeline behaviors esperados (esqueleto, não obrigatórios nesta feature): `ValidationBehavior`, `LoggingBehavior`, `TransactionBehavior` (este só é útil quando houver banco envolvido).

### `Mvds.Cookie.Infrastructure`
- Referencia `Application`.
- Pacotes: `Microsoft.EntityFrameworkCore`, `Npgsql.EntityFrameworkCore.PostgreSQL`, `EFCore.NamingConventions`, `Serilog.AspNetCore`.
- `CookieDbContext : DbContext` vazio, configurado com `UseNpgsql(...)` + `UseSnakeCaseNamingConvention()`.
- Nenhuma migration inicial criada nesta feature (há debate se deve criar uma "zero migration" vazia — **não criamos**, para evitar poluição do histórico; a primeira migration nasce com a primeira entidade).

### `Mvds.Cookie.Api`
- Referencia `Application` e `Infrastructure`.
- Pacotes: `Microsoft.AspNetCore.Authentication.JwtBearer`, `Serilog.AspNetCore`.
- `Program.cs` configura: Serilog, problem details, authentication (JwtBearer), authorization (vazio), DbContext, health checks, pipeline.
- Endpoint `GET /health` mapeado.
- **Nenhum `MapGroup("/v1")` ainda** — primeiro recurso de negócio introduz.

## 8. Impacto no frontend (alto nível)

Telas que o `ux-design-system` vai especificar e o `react-frontend` vai implementar:

1. **`WelcomePage` (`/`)** — home pública não autenticada.
   - Logo do produto centralizado.
   - Headline com a proposta de valor.
   - CTA único "Entrar" → dispara `signinRedirect()`.
   - Respeita identidade visual (paleta dark mode default, tipografia).
   - CA-01.1, CA-01.2, CA-01.3 da spec.

2. **`LoginScreen`** — **NÃO é uma rota do React**. É uma tela hospedada pelo Keycloak com tema `mvds` aplicado. O React **redireciona** para ela via `signinRedirect()`.
   - Implementação em `keycloak-theme/mvds/login/` (templates Freemarker + CSS + imagens).
   - Reproduz identidade visual (logo, paleta, tipografia) com fidelidade — ver seção 9.4 sobre limites de customização.
   - Mensagem de erro neutra em credenciais inválidas (RF-03) — o tema **não** precisa implementar isso, pois é default do Keycloak.

3. **`AuthCallback` (`/auth/callback`)** — página técnica invisível ao usuário.
   - Recebe `?code=...&state=...` do Keycloak.
   - `react-oidc-context` finaliza o login automaticamente via `onSigninCallback`.
   - Redireciona para `/home`.
   - UX: splash por ≤ 1s; se falhar, mensagem neutra + link para voltar.

4. **`AuthenticatedHome` (`/home`)** — casca autenticada.
   - Topbar com identificação do usuário (nome ou e-mail vindo do `user.profile`) e botão "Sair" sempre visível (RF-05).
   - Área principal **vazia** — um placeholder tipo "Bem-vindo, {nome}. Novas funcionalidades chegarão em breve." confirmando visualmente o sucesso do login (CA-05.1, CA-05.2, CA-05.3).
   - **Nenhum menu lateral com itens de negócio**, **nenhum dashboard**, **nenhuma listagem**.
   - Protegido por `RequireAuth`.

### Componentes de design system que esta feature obriga a existir

- `Button` (primário, secundário, ghost, destructive).
- `Input` (text, password).
- `Label` (acoplado a Input).
- `Card` (container de conteúdo).
- `Topbar` (casca do `/home`).
- `Logo` (SVG do produto).

Design system detalhado é responsabilidade do `ux-design-system`; este contrato apenas lista o mínimo que a feature obriga.

## 9. Respostas às perguntas do product-analyst (seção 9 da spec)

### 9.1 Política de expiração de sessão

**Recomendação dev:**

| Parâmetro                | Valor dev |
|--------------------------|-----------|
| SSO Session Idle         | 30 min    |
| SSO Session Max          | 10 h      |
| Access Token Lifespan    | 5 min     |
| Refresh rotation         | ligada    |

**Recomendação prod (a formalizar em ADR próprio quando a feature de deploy chegar):**

| Parâmetro                | Valor prod sugerido |
|--------------------------|---------------------|
| SSO Session Idle         | 15 min              |
| SSO Session Max          | 8 h                 |
| Access Token Lifespan    | 5 min               |
| Refresh rotation         | ligada              |

Motivação: portal corporativo, sessões curtas reduzem janela de token roubado e exposição em máquinas compartilhadas. Access token de 5 min é curto para propagar revogações rapidamente; refresh silencioso mantém UX fluida. **Não vira ADR agora** — os valores de dev vão no realm export JSON e os de prod ficam anotados em `auth-strategy.md` como recomendação. ADR será criado quando produção for formalizada.

### 9.2 Comportamento ao detectar sessão expirada durante uso

**Recomendação:** dois casos distintos.

1. **Access token expirado mas sessão SSO ainda viva** — `react-oidc-context` com `automaticSilentRenew: true` renova em background via refresh token, **transparente** para o usuário. Nenhuma interrupção.
2. **Refresh falha (sessão SSO expirada ou revogada)** — a próxima chamada à API retorna `401`. O wrapper HTTP do frontend detecta `401`, limpa estado local e chama `signinRedirect()`, levando ao login com mensagem neutra ("Sua sessão expirou. Entre novamente."). **Sem modal de aviso, sem "você tem 30 segundos"** — mensagem e redirect diretos, porque (a) aviso prévio depende de timers no cliente que são imprecisos e geram bugs, (b) o usuário perde pouco: estado de formulário ainda não é uma realidade nesta fase; quando for, a feature que introduzir formulários pesados avalia se vale plantar rascunho local.

Registrado em `auth-strategy.md` seção 8.

### 9.3 Identificador de login

**Decisão (refinada no Checkpoint 2 a pedido do humano):** aceitar **e-mail OU nome de usuário** como identificador. Ambos os campos existem independentemente no usuário, são imutáveis após criação, e a tela de login aceita qualquer um dos dois.

- Flexibilidade de provisionamento: admin cria usuários com username técnico (ex.: `jdoe`) e um e-mail corporativo separado, sem precisar que um seja derivado do outro.
- Usabilidade: usuário pode digitar o que preferir na tela de login; Keycloak resolve internamente.
- O campo **e-mail permanece obrigatório e único** — continua sendo o canal para reset de senha e comunicação futura.

Config no realm: `registrationEmailAsUsername: false`, `loginWithEmailAllowed: true`, `duplicateEmailsAllowed: false`, `editUsernameAllowed: false`.

**Implicação no tema:** o rótulo do campo de entrada na tela de login deve ser "E-mail ou nome de usuário" (não "E-mail"). O `ux-design-system` precisa saber disso ao especificar a tela de login.

**Mensagem de erro em credenciais inválidas permanece neutra** (RF-03): o Keycloak já entrega essa mensagem neutra por default, não diferenciando "identificador inválido" de "senha errada".

### 9.4 Limites de customização da tela de login do Keycloak

Keycloak usa **Freemarker templates** (`.ftl`) para renderizar as telas. O tema customizado pode sobrescrever:

- **HTML (via Freemarker):** estrutura dos templates de `login/login.ftl`, `login/error.ftl`, `login/login-reset-password.ftl`, etc. Dá para reorganizar layout, adicionar elementos, remover elementos não essenciais.
- **CSS:** 100% livre. Pode-se ignorar completamente o CSS default do Keycloak e aplicar Tailwind, custom CSS, o que for.
- **Imagens / fontes / assets estáticos:** totalmente livre.
- **Mensagens:** arquivos `messages_xx.properties` permitem traduzir e reescrever labels, mensagens de erro, textos de botões.
- **Seleção de providers sociais:** controlado pelo realm, renderizado pelo tema.

**O que é imutável:**

- **Nomes dos campos de formulário internos** (`username`, `password`) — o POST é recebido pelo Keycloak e os nomes precisam bater.
- **Estrutura dos flows de autenticação** (ordem de passos: credenciais → 2FA → consentimento). Reordenar exige configurar authentication flows no realm, não é tema.
- **Endpoints** `/realms/{realm}/protocol/openid-connect/auth`, `/token`, `/logout` — são do Keycloak.
- **Mensagens de segurança neutras** (credenciais inválidas) — por design, não diferenciam usuário vs senha.

**Veredito:** **sim**, é viável reproduzir a identidade visual do produto com **fidelidade alta** na tela de login. O usuário não precisa perceber que saiu do produto (RF-02). As limitações acima não interferem no aspecto visual; interferem apenas em tentativas de **mudar a mecânica** do fluxo — o que não é nosso objetivo. A única "pegadinha" que o `ux-design-system` precisa saber é que a tela é renderizada server-side pelo Keycloak (HTML estático), **não** é React — então animações de entrada, componentes interativos complexos e lógica reativa não existem ali. Para o que a spec pede (tela limpa com logo + form + CTA + mensagem de erro neutra), isso é mais do que suficiente.

Registrado em `auth-strategy.md` seção 2.

### 9.5 Confirmação de P-04 (provisionamento administrativo, sem autosserviço)

**Recomendação: mantém administrativo.** Justificativa:

- Portal corporativo para uso interno — número de usuários é controlado.
- Autosserviço de cadastro num portal interno é um vetor de abuso sem contrapartida funcional.
- Reset de senha via e-mail continua disponível (`resetPasswordAllowed: true`), cobrindo o caso real que os usuários têm ("esqueci minha senha").
- Quando (e **se**) a necessidade de autosserviço surgir, ela vira feature própria com análise de produto — não é premissa default.

Config: `registrationAllowed: false`, `resetPasswordAllowed: true`. **P-04 é assumption aprovada.**

## 10. Testes mínimos esperados desta feature

### 10.1 Backend

- **Build + test passam:** `dotnet build` e `dotnet test` (todos os 4 projetos `.Tests`) terminam sem erro.
- **1 teste dummy por projeto de teste:**
  - `Mvds.Cookie.Domain.Tests` → `SanityTests.Truth_is_true()`.
  - `Mvds.Cookie.Application.Tests` → `SanityTests.Truth_is_true()`.
  - `Mvds.Cookie.Infrastructure.Tests` → `SanityTests.Truth_is_true()` + 1 teste Testcontainers que sobe Postgres e faz `DbContext.Database.CanConnectAsync()` retornar `true` (prova que o setup de integration test funciona).
  - `Mvds.Cookie.Api.Tests` → `SanityTests.Truth_is_true()` + 1 integration test que usa `WebApplicationFactory<Program>` para `GET /health` e valida `200 { "status": "healthy" }`.

### 10.2 Frontend

- **Componentes do design system:** testes RTL cobrindo `Button`, `Input`, `Label`, `Card` — estados visuais, acessibilidade (`jest-axe`/`vitest-axe`), eventos.
- **Integração de login com OIDC mockado:** teste que renderiza `RequireAuth` + rota `/home` com provider OIDC fake; caso não autenticado, verifica que `signinRedirect` foi chamado; caso autenticado, renderiza filhos com identificação do usuário.
- **Teste de wrapper HTTP:** `apiFetch` injeta `Authorization: Bearer <token>` quando há user; dispara `signinRedirect` em `401`.
- **E2E Playwright:** **adiado**. Recomendação de **adiar** para a primeira feature que tiver rota de negócio real. Motivo: E2E nesta feature testaria o fluxo Keycloak + frontend, mas o valor de regressão é baixo (o fluxo quase não muda) enquanto o custo de manter o stack completo rodando no CI é alto. Quando existir uma rota `/v1/*` de negócio, o mesmo E2E cobre login + ação de negócio, e aí vale a pena.

Os testes mínimos acima são o que o `code-reviewer` vai cobrar.

## 11. Riscos e decisões em aberto

- **Nada precisa virar ADR novo nesta feature.** Todas as decisões cabem nos ADRs fundacionais 0001–0006 ou nos documentos de architecture. Em particular:
  - Valores de token lifespan em dev — ficam em `auth-strategy.md` (recomendação).
  - Valores de token lifespan em prod — **pendentes** de ADR quando deploy real for formalizado.
  - M2M — **pendente** de ADR quando a primeira feature que o exija for priorizada.
- **Riscos abertos:**
  - Se alguém subir Keycloak com realm diferente de `mvds-cookie`, o backend falha na validação de `iss`. Mitigação: centralizar `Authority` em config e documentar no `auth-strategy.md`.
  - Se o tema `mvds` não for carregado corretamente (path errado no mount), o Keycloak usa o tema default e quebra a RF-02. Mitigação: teste manual do fluxo completo é item de aceite da feature.
  - Se a porta `5173` do Vite for alterada, `redirectUris` e `webOrigins` do realm precisam ser ajustados em sincronia. Mitigação: documentado aqui e em `auth-strategy.md`.

## 12. Riscos de segurança considerados (checklist `assess-security-impact`)

1. **Validação de tokens Keycloak** — ✅ OK. O middleware `JwtBearer` valida `iss`, `aud`, `exp`, assinatura contra JWKS pública do realm, com clock skew de 30s. Chaves públicas são buscadas e cacheadas pelo middleware automaticamente.
2. **Autorização (least privilege)** — ⚠️ risco mitigado. Nesta feature **nenhuma rota protegida existe** (só `/health` público). A semente de `AddAuthorization()` vazia garante que a próxima feature **precisa** declarar policy explicitamente; rota nunca fica "aberta por esquecimento" num `/v1/*` porque `/v1/*` nem existe ainda.
3. **Separação humano vs M2M** — ⚠️ risco mitigado. M2M ainda não existe, mas a decisão está documentada em `auth-strategy.md` seção 7 de forma que não fechará portas: será um **client separado**, com scopes dedicados; a distinção será por `typ` do token / scopes, não por roles de humano.
4. **Input validation** — ✅ OK. Nesta feature o único input externo é o JWT, já validado pelo middleware.
5. **Logs (PII e tokens)** — ✅ OK. `observability.md` proíbe logar access/refresh/ID token, senha e credenciais. `UserId`/`UserEmail` são permitidos para correlação. `traceId` aparece em todas as linhas via Serilog LogContext.
6. **Erros (RFC 7807)** — ✅ OK. `ADR 0005` + `api-conventions.md` proíbem stack trace e detalhe interno em `detail` em produção. Handler global devolve tipos neutros.
7. **CORS** — ⚠️ risco mitigado. `webOrigins` do realm whitelist `http://localhost:5173` em dev; em prod, domínios reais. **Proibido `*`** — documentado em `auth-strategy.md`.
8. **Rate limiting** — ⚠️ **risco não totalmente mitigado nesta feature**. O Keycloak tem `bruteForceProtected: true` para proteger contra brute force na tela de login — isso cobre o vetor mais óbvio. Rate limiting de `/health` é irrelevante (endpoint público trivial). Rate limiting de rotas de negócio será tratado quando rotas existirem — entra como item no primeiro ADR de rotas protegidas.
9. **SQL injection** — ✅ OK. Nenhuma query nesta feature. Regra geral (persistence.md): LINQ tipado, raw SQL só via `FromSqlInterpolated`, concatenação proibida.
10. **Segredos** — ✅ OK. Connection string e Authority são placeholders em `appsettings.Development.json`; produção usa env vars. Client do Keycloak é **público** (sem secret), PKCE elimina necessidade de secret no browser. Usuário de dev `dev@mvds-cookie.local` / `dev` é **credencial fraca proposital, dev-only**, documentada como tal e não é portada para produção.
11. **Direct Access Grants desabilitado** — ✅ OK. Decisão crítica: `directAccessGrantsEnabled: false` no client SPA, impedindo que o portal colete senha.
12. **PKCE obrigatório** — ✅ OK. `pkce.code.challenge.method: S256` no client, e `oidc-client-ts` envia PKCE automaticamente para client público em response_type=code.

Nenhum item do checklist exigiu escalonamento. O único parcialmente em aberto (rate limiting de rotas de negócio) é legítimo porque **não há rota de negócio nesta feature**; o item é repassado para a primeira feature que introduzir `/v1/*` protegido.

## 13. Referências

- Spec: [`docs/specs/autenticacao-e-portal-inicial.md`](../specs/autenticacao-e-portal-inicial.md)
- Glossário: [`docs/glossary.md`](../glossary.md)
- ADR 0001 — Keycloak com tema customizado
- ADR 0002 — Clean Architecture + CQRS
- ADR 0003 — PostgreSQL via EF Core + Npgsql
- ADR 0004 — Versionamento de API por URL
- ADR 0005 — Erros HTTP em RFC 7807
- ADR 0006 — Single-tenant
- [`docs/architecture/auth-strategy.md`](../architecture/auth-strategy.md)
- [`docs/architecture/api-conventions.md`](../architecture/api-conventions.md)
- [`docs/architecture/persistence.md`](../architecture/persistence.md)
- [`docs/architecture/testing-strategy.md`](../architecture/testing-strategy.md)
- [`docs/architecture/observability.md`](../architecture/observability.md)
