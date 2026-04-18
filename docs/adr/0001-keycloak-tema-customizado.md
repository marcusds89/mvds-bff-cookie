# 0001 — Keycloak com tema customizado (Authorization Code + PKCE)

- **Status:** Accepted
- **Data:** 2026-04-15
- **Decisores:** solution-architect + humano

## Contexto

O portal mvds-cookie precisa de autenticação corporativa para usuários internos, com possibilidade futura de abrir acesso M2M para aplicações externas consumindo a API. A identidade visual do produto precisa ser preservada em toda a jornada, inclusive na tela de login — a spec `autenticacao-e-portal-inicial` é explícita em que o usuário não deve perceber que "saiu do produto".

Temos três forças em jogo: (1) não reinventar fluxos de autenticação (senha, reset, MFA, bloqueio de usuário), (2) manter identidade visual contínua, (3) preparar terreno para M2M futuro sem retrabalho. Construir autenticação caseira está fora de cogitação por custo e superfície de risco.

## Opções consideradas

1. **Keycloak com tema customizado (Authorization Code + PKCE)** — Keycloak hospeda a tela de login, mas vestida com um tema Freemarker+CSS próprio que reproduz a identidade do produto. O backend .NET só valida JWT.
2. **Keycloak sem tema customizado** — usa tela padrão do Keycloak. Mais rápido de configurar, mas quebra RF-02 (identidade visual contínua).
3. **Autenticação caseira no próprio backend** — portal hospeda tela de login, valida credenciais contra banco próprio, emite token próprio. Máxima liberdade visual, mas coloca sobre o time a responsabilidade de senha, hashing, reset, MFA, rate limiting, auditoria de sessão — superfície de risco grande e retrabalho garantido quando M2M entrar.
4. **Provedor SaaS (Auth0, Azure AD B2C, Cognito)** — terceiriza identidade, com custos recorrentes e dependência de vendor. Customização de tela costuma ser mais restrita que Keycloak.

## Decisão

Adotamos **Keycloak auto-hospedado com tema customizado**. Flow primário: **Authorization Code Grant com PKCE (S256)** para o portal React (client público). Um realm dedicado `mvds-cookie` hospeda os clients, roles, usuários e o tema. O tema `mvds` é versionado junto com o código em `keycloak-theme/` e é carregado como theme do realm.

Keycloak resolve fluxos padrão (senha, reset, MFA, lockout) e deixa liberdade total pra customizar a tela de login via Freemarker/CSS. Authorization Code + PKCE é o fluxo recomendado pela OAuth 2.1 para SPAs — elimina a necessidade de client secret no frontend.

## Consequências

### Positivas

- Fluxos sensíveis (senha, reset, MFA, bloqueio) ficam fora do nosso código — menos superfície de bug/segurança.
- Tema Freemarker permite reproduzir a identidade visual do produto com fidelidade alta na tela de login.
- Preparado para M2M: o mesmo Keycloak pode emitir tokens via Client Credentials Grant quando a feature chegar.
- PKCE elimina o risco de armazenar client secret no browser.
- Decisão bem-documentada pela comunidade OAuth/OIDC.

### Negativas

- Operar Keycloak é responsabilidade do time: upgrades, backup, disponibilidade, monitoramento.
- Desenvolver um tema Freemarker tem curva de aprendizado específica (não é React/Tailwind puro).
- Dependência operacional: se o Keycloak cair, ninguém entra no portal (mitigável com HA em produção).
- Customização de tema é limitada à estrutura de flow do Keycloak — certos elementos (nomes de campos internos, sequência de passos de um flow) não são negociáveis.

### Neutras / a observar

- A decisão de M2M via Client Credentials Grant fica **pendente** — vira ADR quando a primeira feature que exija acesso de aplicação externa for priorizada.
- Realm export JSON fica versionado em `infra/keycloak/import/` para que o ambiente de dev seja reprodutível.

## Referências

- Spec: `docs/specs/autenticacao-e-portal-inicial.md`
- Convenções: `docs/architecture/auth-strategy.md`
- OAuth 2.1 (RFC draft) — seção sobre PKCE obrigatório para clients públicos
- Keycloak Server Theme documentation
