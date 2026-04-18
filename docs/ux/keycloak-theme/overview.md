# Tema Keycloak `mvds` — Overview

> Status: Stable · Última atualização: 2026-04-15

Este documento estabelece a relação entre o tema customizado `mvds` do Keycloak e o design system do portal. O tema é implementado em `keycloak-theme/mvds/` pelo `react-frontend`; este documento e `screens.md` são a fonte da verdade do que ele precisa reproduzir.

## 1. Princípio fundamental

**O tema Keycloak consome os mesmos tokens do portal.** Nenhum token de cor, tipografia, spacing, radius ou motion é inventado para o tema. O `react-frontend` replica o arquivo `tokens.css` em dois destinos:

- `frontend/src/styles/tokens.css` — portal React.
- `keycloak-theme/mvds/login/resources/css/tokens.css` — tema Keycloak.

Os dois arquivos são **idênticos em conteúdo**. Se um token muda, muda nos dois. Isso garante que login e portal são **visualmente indistinguíveis em identidade**.

## 2. Contexto técnico

- A tela de login é **renderizada server-side pelo Keycloak** via Freemarker (`.ftl`), não é React.
- CSS é 100% livre — o tema pode ignorar o CSS default do Keycloak e aplicar o próprio.
- Imagens, fontes e assets estáticos ficam em `keycloak-theme/mvds/login/resources/`.
- Mensagens e traduções ficam em `keycloak-theme/mvds/login/messages/messages_<lang>.properties`.

## 3. O que é customizável

- **Layout HTML** via templates Freemarker (`login.ftl`, `login-reset-password.ftl`, `login-verify-email.ftl`, `error.ftl` etc.).
- **CSS 100% livre.** Import do `tokens.css` replicado + `theme.css` específico do tema que consome os mesmos tokens.
- **Imagens, fontes, logo** — assets próprios do produto.
- **Textos e labels** via `messages_pt_BR.properties` (override dos labels default do Keycloak).
- **Ordem visual** dos elementos dentro de um template (dá para mover o link "Esqueci minha senha" para antes ou depois do botão, por exemplo).

## 4. O que é imutável (vem do Keycloak)

- **Nomes dos campos do form** (`username`, `password`) — o POST vai direto para o Keycloak e os nomes precisam bater.
- **Estrutura dos flows** (credenciais → 2FA → consentimento → termos) — controlada por Authentication Flows do realm, não por tema.
- **Endpoints** `/realms/{realm}/protocol/openid-connect/auth`, `/token`, `/logout`.
- **Lógica de validação de credenciais** e mensagens de segurança neutras — o Keycloak entrega "Invalid username or password" por design, sem diferenciar.

## 5. Limites do que o tema pode fazer visualmente

**Pode:**
- Aplicar paleta, tipografia, radius, spacing do DS.
- Reorganizar layout (centralizar, adicionar logo acima, etc.).
- Usar transições CSS puras (`:hover`, `:focus-visible`, `transition`).
- Exibir mensagens de erro estilizadas que o Keycloak injeta via `<#if message??>`.

**Não pode:**
- Ter componentes reativos complexos orquestrados por JavaScript de estado cliente.
- Usar React, Vue, ou qualquer framework SPA.
- Animações orquestradas por máquina de estados (ex.: transição entre "form colapsado" e "form expandido" baseada em estado cliente complexo). Transições CSS puras funcionam — mais que isso, evitar.
- Mudar a semântica dos campos de form.

## 6. Telas do Keycloak em escopo desta feature

Apenas **login.ftl** (tela de entrada de credenciais) é especificada nesta feature. Outras telas do Keycloak (esqueci senha, verificar e-mail, erro, consent) serão especificadas em features posteriores quando o fluxo for estendido.

Detalhe em `screens.md`.

## 7. Estrutura esperada do tema

```
keycloak-theme/mvds/
├── login/
│   ├── theme.properties
│   ├── login.ftl                ← template customizado (esta feature)
│   ├── resources/
│   │   ├── css/
│   │   │   ├── tokens.css       ← réplica de frontend/src/styles/tokens.css
│   │   │   └── theme.css        ← estilos específicos do tema
│   │   ├── img/
│   │   │   └── logo.svg         ← logo do produto
│   │   └── fonts/               ← Inter (se self-hosted) — opcional
│   └── messages/
│       ├── messages_pt_BR.properties
│       └── messages_en.properties
└── account/                     ← fora de escopo desta feature
```

O conteúdo exato dos arquivos `.ftl`, `.css` e `.properties` é responsabilidade do `react-frontend`, seguindo as specs de `screens.md`.

## 8. Fidelidade visual exigida

Após a implementação, ao navegar de `/` (WelcomePage do portal) → clicar em "Entrar" → chegar na tela de login do Keycloak, o usuário **não deve perceber** transição de identidade:

- Mesma cor de fundo.
- Mesma tipografia.
- Mesmo logo.
- Mesmo estilo de botões e inputs.
- Mesmo radius, mesma densidade.

Esta é a RF-02 da spec de autenticação e é critério de aceite.
