# 0004 — Versionamento de API por URL

- **Status:** Accepted
- **Data:** 2026-04-15
- **Decisores:** solution-architect + humano

## Contexto

A API do portal será consumida por pelo menos dois tipos de cliente: o próprio frontend React (hoje) e aplicações externas via M2M (futuro). Isso significa que teremos consumidores que **não controlamos** — aplicações de terceiros que integram conosco. Mudanças breaking na API não podem quebrar esses consumidores de um dia pro outro; precisamos de estratégia de versionamento **desde o primeiro endpoint**, antes que o problema apareça.

Versionar API é barato quando se começa desde o começo e caro quando se tenta retrofit depois.

## Opções consideradas

1. **Versionamento por URL (`/v1/empresas`, `/v2/empresas`)** — versão aparece na rota, visível, simples de testar no navegador/curl, óbvia em logs e traces.
2. **Versionamento por header (`Api-Version: 1`)** — mantém URLs "limpas", mas é invisível em logs rasos e exige cliente configurar header corretamente. Mais difícil de testar manualmente.
3. **Versionamento por content negotiation (`Accept: application/vnd.mvds.v1+json`)** — purista do REST, mas sofrimento diário pra humanos e ferramentas.
4. **Sem versionamento (promessa de nunca quebrar)** — inviável: cedo ou tarde um contrato precisa mudar de forma incompatível.

## Decisão

Adotamos **versionamento por URL**. Todas as rotas da API vivem sob `/v1/` por padrão. A versão é materializada via `app.MapGroup("/v1")` no composition root, com subgrupos por recurso (`.MapGroup("/empresas")`, `.MapGroup("/contratos")` etc.).

Critério de bump de versão maior: **qualquer mudança incompatível** — remoção de campo, mudança de tipo, mudança de semântica, mudança de obrigatoriedade que quebre clientes existentes. Adicionar campo opcional, adicionar endpoint, adicionar status code novo não obrigatório, **não** quebra e continua em `/v1`.

Quando `/v2` nascer, `/v1` continua servido em paralelo por um período de deprecação a ser definido caso a caso (mínimo razoável: o tempo necessário para consumidores migrarem + margem). A comunicação de deprecação acontece via header `Deprecation`/`Sunset` (RFC 8594) e aviso na doc.

## Consequências

### Positivas

- Versão visível em qualquer lugar: browser, curl, logs, traces, dashboard de APM, documentação — sem precisar inspecionar headers.
- Simples de rotear no framework (`MapGroup`).
- Clientes não precisam configurar header especial; chamar `/v1/...` é suficiente.
- Compatível com OpenAPI/Swagger direto, sem gambiarra.

### Negativas

- URLs são "menos puras" do ponto de vista REST ortodoxo (a identidade do recurso muda quando a versão muda).
- Quando `/v2` nascer, precisaremos manter duas rotas servindo o mesmo recurso por um período — mais código em paralelo.
- Decidir o que é breaking e o que não é continua sendo julgamento humano — política ajuda, mas não substitui code review.

### Neutras / a observar

- `/v1` é o default absoluto enquanto não existir `/v2`. Nenhuma feature pula `v1`.
- A política de deprecação (tempo mínimo de convivência entre versões) será formalizada quando a primeira `v2` for realmente planejada.

## Referências

- Convenções: `docs/architecture/api-conventions.md`
- RFC 8594 — The Sunset HTTP Header
- ADR 0005 (erros HTTP em RFC 7807 aplicam-se a todas as versões)
