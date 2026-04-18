# Componentes — Design System mvds-cookie

> Última atualização: 2026-04-15

Índice dos componentes canônicos do design system. Cada entrada linka para o spec detalhado. A criação de novos componentes requer justificativa por composição — ver `foundations.md` princípio 8.

## Componentes estáveis

| Componente                        | Status | Descrição curta                                                |
|-----------------------------------|--------|----------------------------------------------------------------|
| [Button](./button.md)             | Stable | Ação disparada pelo usuário — primary, secondary, ghost, destructive |
| [Input](./input.md)               | Stable | Campo de entrada de texto, e-mail ou senha                     |
| [Label](./label.md)               | Stable | Rótulo acoplado a um campo de formulário                       |
| [Card](./card.md)                 | Stable | Container visual que agrupa conteúdo coeso                     |
| [Topbar](./topbar.md)             | Stable | Casca horizontal sticky das telas autenticadas                 |
| [Logo](./logo.md)                 | Stable | Logotipo do produto — full, mark, wordmark                     |

## Convenções

- Todos os componentes consomem tokens de `tokens.md`. Nenhum valor literal dentro dos specs.
- Todos os componentes têm seção de **Auditoria WCAG 2.2 AA** preenchida.
- Composição preferida à criação. Novo componente só entra com justificativa.
- Componente em `Draft` pode ser implementado para validação, mas não é referência estável até subir para `Stable`.
