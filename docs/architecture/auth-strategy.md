# Estratégia de autenticação e autorização — mvds-cookie

> Consolida ADR 0001 (Keycloak com tema customizado) e detalha como o Keycloak é configurado, como o backend .NET valida tokens, e como o frontend React consome o fluxo OIDC.

## 1. Visão geral

- **Provedor de identidade único:** Keycloak, auto-hospedado.
- **Flow para usuário humano via portal:** Authorization Code Grant com **PKCE (S256)**.
- **Flow para aplicação M2M:** Client Credentials Grant — **pendente** (ver seção 7).
- **Token:** JWT emitido pelo Keycloak, validado pelo backend via middleware `JwtBearer` que consulta a JWKS do realm.
- **Tema:** `mvds`, versionado em `keycloak-theme/`, carregado pelo realm via import JSON.

## 2. Realm Keycloak

### 2.1 Identificação

- **Nome do realm:** `mvds-cookie`
- **Display name:** `MVDS Cookie`
- **Login theme:** `mvds`
- **Account theme:** `mvds` (quando houver)
- **Email theme:** `mvds` (quando houver)
- **Enabled:** `true`
- **Registration allowed:** `false` (P-04: provisionamento é administrativo, não autosserviço)
- **Reset password:** `true` (o usuário pode pedir reset via e-mail — responsabilidade do Keycloak)
- **Remember me:** `true`
- **Verify email:** `true` em produção, `false` em dev (para não travar desenvolvimento)
- **Login with email allowed:** `true`
- **Duplicate emails allowed:** `false`
- **Registration email as username:** `false` — username e email são campos separados, ambos imutáveis; login aceita qualquer um dos dois (decisão refinada no Checkpoint 2, ver seção 6)

### 2.2 Token lifespan

Política recomendada para **dev**:

| Parâmetro                        | Valor dev | Justificativa                                  |
|----------------------------------|-----------|------------------------------------------------|
| SSO Session Idle                 | 30 min    | Curto o suficiente pra testar expiração        |
| SSO Session Max                  | 10 h      | Cabe um dia de trabalho                        |
| Access Token Lifespan            | 5 min     | Curto, força refresh frequente (testa renova)  |
| Client Session Idle              | 30 min    | igual ao SSO idle                              |
| Client Session Max               | 10 h      | igual ao SSO max                               |
| Refresh Token Max Reuse          | 0         | rotação de refresh token                       |

Política recomendada para **produção** (a ser formalizada em ADR próprio quando a feature de deploy for priorizada):

| Parâmetro                        | Valor prod sugerido | Justificativa                            |
|----------------------------------|---------------------|------------------------------------------|
| SSO Session Idle                 | 15 min              | portal corporativo, inatividade curta    |
| SSO Session Max                  | 8 h                 | jornada de trabalho                      |
| Access Token Lifespan            | 5 min               | curto, propagação rápida de revoke       |
| Refresh Token rotation           | ligada              | mitiga token roubado                     |

## 3. Clients

### 3.1 Client do portal React (público, PKCE)

- **Client ID:** `mvds-cookie-portal`
- **Name:** `MVDS Cookie Portal (SPA)`
- **Client Protocol:** `openid-connect`
- **Access Type:** `public` (client público, sem secret)
- **Standard Flow Enabled:** `true` (Authorization Code)
- **Implicit Flow Enabled:** `false` (obsoleto, proibido)
- **Direct Access Grants Enabled:** `false` — **proibido**. Direct Access Grants (Resource Owner Password Credentials) permitiriam o portal coletar senha e enviar pro Keycloak, anulando a separação entre portal e tela de login e impedindo MFA, reset e outros fluxos do Keycloak. Não é opção.
- **Service Accounts Enabled:** `false` (M2M é futuro; esse client é só SPA)
- **PKCE Code Challenge Method:** `S256` (obrigatório)
- **Valid Redirect URIs (dev):**
  - `http://localhost:5173/*`
  - `http://localhost:5173/auth/callback`
- **Web Origins (dev):**
  - `http://localhost:5173`
- **Valid Post Logout Redirect URIs (dev):**
  - `http://localhost:5173/`
  - `http://localhost:5173/auth/logout/callback`
- **Default Scopes:** `openid`, `profile`, `email`, `roles`
- **Optional Scopes:** (nenhum extra no bootstrap)

Em produção, os URIs serão substituídos pelos domínios reais. Em hipótese alguma usar `*` no Web Origins em produção.

### 3.2 Clients M2M (futuro)

Cada aplicação cadastrada no portal será também um client confidencial no Keycloak, usando **Client Credentials Grant**. Cada client M2M terá scopes específicos que mapeiam para as rotas da API que ele pode chamar. **Pendente** de ADR quando a primeira feature que exija M2M for priorizada.

## 4. Roles do realm

Roles iniciais (realm-level):

- `portal-user` — único papel de negócio desta fase. Mapeia o único papel da spec `autenticacao-e-portal-inicial`.

Roles futuras (`portal-admin`, `portal-auditor`, etc.) são adições posteriores, conforme features com necessidade de segregação surgirem. **Cada role nova precisa ter justificativa de negócio documentada** — não criamos role preventivamente.

Todos os usuários criados em dev recebem `portal-user`. Default role do realm é `portal-user`.

## 5. Usuários iniciais (dev-only)

Um usuário pré-cadastrado no realm de dev, para testar o fluxo sem precisar provisionar manualmente:

- **Username/e-mail:** `dev@mvds-cookie.local`
- **First name:** `Dev`
- **Last name:** `Portal`
- **Email verified:** `true`
- **Enabled:** `true`
- **Credenciais:** senha `dev` (senha fraca proposital, ambiente de desenvolvimento apenas)
- **Roles:** `portal-user`
- **Temporary password:** `false` (não forçar troca no primeiro login em dev)

Este usuário **só existe em dev**, via realm import. Produção provisiona usuários administrativamente via console do Keycloak.

## 6. Identificador de login — decisão

Adotamos **e-mail OU nome de usuário** como identificadores de login (refinado no Checkpoint 2 da feature `autenticacao-e-portal-inicial`). Os dois campos existem independentemente, são imutáveis após criação, e a tela de login aceita qualquer um.

Justificativa:

- **Flexibilidade de provisionamento:** administrador pode cadastrar usuários com `username` técnico (ex.: `jdoe`) e `email` corporativo separado, sem forçar que um seja derivado do outro.
- **Usabilidade:** usuário digita o identificador que preferir memorizar; Keycloak resolve internamente qual campo bateu.
- **Campo `email` permanece obrigatório e único** — continua sendo o canal de reset de senha e comunicação futura.

Config: `registrationEmailAsUsername: false`, `loginWithEmailAllowed: true`, `duplicateEmailsAllowed: false`, `editUsernameAllowed: false`. O rótulo do campo na tela de login do Keycloak é **"E-mail ou nome de usuário"** (override em `messages_pt_BR.properties`). Mensagem de erro em credenciais inválidas permanece neutra (RF-03) — não diferencia se falhou identificador ou senha.

## 7. Backend .NET — validação de JWT

Middleware de autenticação configurado no composition root (`Program.cs`):

```
AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options => {
        options.Authority = "http://localhost:8090/realms/mvds-cookie";
        options.Audience  = "mvds-cookie-portal";
        options.RequireHttpsMetadata = false; // dev; true em prod
        options.TokenValidationParameters = new TokenValidationParameters {
            ValidateIssuer           = true,
            ValidateAudience         = true,
            ValidateLifetime         = true,
            ValidateIssuerSigningKey = true,
            ClockSkew                = TimeSpan.FromSeconds(30)
        };
    });
```

- **Issuer (`iss`)** é validado contra o Authority do realm.
- **Audience (`aud`)** é validada contra o client ID (`mvds-cookie-portal`).
- **Expiração (`exp`)** é validada com clock skew mínimo de 30s.
- **Assinatura** é validada contra a JWKS pública do realm, buscada e cacheada pelo middleware (default do .NET).
- `RequireHttpsMetadata = true` em produção.

`AddAuthorization()` é registrado mas fica **vazio** nesta feature — policies serão adicionadas conforme rotas protegidas surgirem em features futuras. Cada rota protegida declara `.RequireAuthorization("NomeDaPolicy")` explicitamente; nunca depender só de "está autenticado".

### 7.1 Claims esperadas no JWT

Claims relevantes emitidas pelo Keycloak (realm mapper default):

| Claim                  | Origem Keycloak              | Uso no backend                   |
|------------------------|------------------------------|----------------------------------|
| `sub`                  | ID do usuário no Keycloak    | identificador único do usuário   |
| `preferred_username`   | username (que é o e-mail)    | logging, display                 |
| `email`                | email                        | logging, display                 |
| `name` / `given_name`  | nome completo / primeiro nome| display                          |
| `realm_access.roles`   | roles do realm               | mapeamento para policies         |
| `iss`, `aud`, `exp`    | padrões OIDC                 | validação pelo middleware        |

### 7.2 Mapeamento role Keycloak → policy .NET

Quando a primeira policy existir, o padrão é:

- Role Keycloak `portal-user` → policy `.NET` `PortalUser` → `options.AddPolicy("PortalUser", p => p.RequireRole("portal-user"))`.
- O `JwtBearer` handler precisa mapear `realm_access.roles` para `ClaimTypes.Role`. Isso é feito via `TokenValidationParameters.RoleClaimType` ou via `OnTokenValidated` custom se o formato do Keycloak exigir.

Nesta feature **nenhuma policy existe ainda** — o scaffold apenas planta `AddAuthorization()` vazio.

## 8. Frontend React — consumo OIDC

- **Biblioteca:** `oidc-client-ts` + `react-oidc-context` (decisão fixa).
- **Config (dev):**
  - `authority: "http://localhost:8090/realms/mvds-cookie"`
  - `client_id: "mvds-cookie-portal"`
  - `redirect_uri: "http://localhost:5173/auth/callback"`
  - `post_logout_redirect_uri: "http://localhost:5173/"`
  - `scope: "openid profile email"`
  - `response_type: "code"`
  - `automaticSilentRenew: true`
  - `loadUserInfo: true`
- **Armazenamento de tokens:** deixar na memória do react-oidc-context (default). Não persistir access token em `localStorage`.
- **Route guard:** componente `RequireAuth` que consulta `useAuth()` — se `isAuthenticated === false`, redireciona para `signinRedirect()`. Se `isLoading`, mostra splash. Se autenticado, renderiza filhos.
- **Propagação do token:** interceptor do client HTTP (ex.: `fetch` wrapper ou `axios` instance) anexa `Authorization: Bearer <access_token>` em toda chamada para `/v1/*`.
- **Sessão expirada durante uso:** `oidc-client-ts` tenta refresh silencioso via `automaticSilentRenew`. Se o refresh falhar (refresh token expirado/revogado), o client HTTP recebe `401` da API, dispara `signinRedirect()` e volta para o login com mensagem neutra ("Sua sessão expirou. Entre novamente.").

## 9. Decisões pendentes

- **M2M via Client Credentials Grant** — ADR a criar quando a feature que exige acesso de aplicação externa for priorizada. Até lá, o backend valida apenas JWT de usuário humano e nenhum client M2M existe no realm.
- **Política definitiva de token lifespan em produção** — os valores da seção 2.2 são recomendação; viram ADR próprio junto da feature de deploy/operação em produção.
- **Rotação de chave de assinatura do realm** — operacional; tratar quando formalizar operação de produção.

## 10. Referências

- ADR 0001 — Keycloak com tema customizado
- ADR 0005 — Erros HTTP em RFC 7807 (inclui `401 unauthenticated` e `403 forbidden`)
- Spec: `docs/specs/autenticacao-e-portal-inicial.md`
- Contrato: `docs/contracts/autenticacao-e-portal-inicial.md`
