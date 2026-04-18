# 0005 — Erros HTTP no formato RFC 7807 Problem Details

- **Status:** Accepted
- **Data:** 2026-04-15
- **Decisores:** solution-architect + humano

## Contexto

Todo erro que sai da API precisa ter um formato previsível para o cliente consumir. Sem padrão, cada rota inventa seu formato, cada dev escolhe entre `{"error": "..."}` vs `{"message": "..."}` vs `{"errors": [...]}`, o frontend vira uma confusão de parsers e a experiência de debugging degrada. Esse é o tipo de coisa que a gente precisa decidir **antes** da primeira rota existir, porque retrofit em 15 rotas é caro e em 150 é impossível.

O .NET 10 já entrega por default respostas de erro em **RFC 7807 Problem Details** via `IProblemDetailsService` e `app.UseExceptionHandler()`. A pergunta não é "inventar formato", é "aceitar o default ou inventar outro".

## Opções consideradas

1. **RFC 7807 Problem Details (default do .NET 10)** — formato padronizado, adotado pela comunidade, suportado nativamente, com campos bem definidos (`type`, `title`, `status`, `detail`, `instance` + extensões).
2. **Formato proprietário** (`{"code": "...", "message": "...", "details": {...}}`) — liberdade total de design, mas zero aproveitamento de ferramental.
3. **Formato do JSON:API** — robusto, mas feito pra um estilo mais opinativo de API (links, included, relationships). Overkill aqui.

## Decisão

Adotamos **RFC 7807 Problem Details** como formato único de resposta de erro. Toda resposta com status `4xx` ou `5xx` retorna `Content-Type: application/problem+json` com estrutura:

```json
{
  "type": "https://mvds-cookie.local/errors/validation",
  "title": "Requisição inválida",
  "status": 400,
  "detail": "<descrição humana não sensível>",
  "instance": "/v1/empresas/123",
  "traceId": "00-abc...-def...-01",
  "errors": { "campo": ["mensagem 1", "mensagem 2"] }
}
```

- `type` é uma URI estável por categoria de erro — atua como "código de erro" semântico que o cliente pode comparar.
- `traceId` vem do `Activity.Current?.Id` (W3C Trace Context) e vira correlation id pro debugging.
- `errors` é extensão para erros de validação (mapa `campo → lista de mensagens`), alimentado pelo FluentValidation.
- **Em produção, `detail` nunca vaza stack trace, nome de tabela, query SQL ou nome de exceção interna.** Mensagem é humana e neutra.

Implementação: `app.UseExceptionHandler()` + `AddProblemDetails()` no startup. Um exception handler customizado mapeia exceções de domínio (`DomainException`, `NotFoundException`, `ValidationException`) pros status/types corretos.

## Consequências

### Positivas

- Formato padronizado — clientes usam libraries prontas.
- `.NET 10` entrega como default: zero cerimônia pra adotar.
- `traceId` no corpo da resposta permite correlacionar rapidamente com logs estruturados.
- `type` como URI dá extensibilidade sem quebrar contrato.
- OpenAPI/Swagger já entende `ProblemDetails` e documenta bonito.

### Negativas

- RFC 7807 é "pouco ergonômico" pra consumidores acostumados com `{"error": "..."}` simples — exige documentação pro cliente humano.
- Precisa disciplina pra não vazar informação sensível em `detail` (code review catches).
- Catálogo de `type` URIs precisa ser mantido em algum lugar — vamos consolidar em `docs/architecture/api-conventions.md`.

### Neutras / a observar

- Em **dev**, pode-se habilitar mais detalhe (stack trace em campo de extensão) sob flag — nunca em prod.
- Validação de input produz `status: 400` com `errors`; domain rule violation também é `400` com `type` distinto.

## Referências

- RFC 7807 — Problem Details for HTTP APIs
- Convenções: `docs/architecture/api-conventions.md` (catálogo de `type` URIs)
- .NET 10 `IProblemDetailsService` documentation
