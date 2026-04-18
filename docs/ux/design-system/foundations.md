# Foundations — Design System mvds-cookie

> Status: Draft · Última atualização: 2026-04-15

Este documento estabelece os princípios fundamentais, a voz e os fundamentos visuais do design system do portal **mvds-cookie**. É a base sobre a qual tokens, componentes e telas são construídos.

## 1. Princípios

1. **Clareza antes de decoração.** Cada elemento visual precisa ter propósito. Ornamento sem função é ruído.
2. **Consistência não-negociável.** Um componente se comporta do mesmo jeito em todas as telas. Variações só existem quando nomeadas (variants).
3. **Feedback imediato.** Toda ação do usuário tem resposta visual em até 200ms — mesmo que seja só indicar "processando". Nada de silêncio.
4. **Acessibilidade é requisito, não recurso.** WCAG 2.2 AA é linha de base, sempre. Se uma decisão de design conflita com acessibilidade, acessibilidade vence.
5. **Dark-first.** O tema padrão do produto é dark mode. Light mode existe como variante opt-in. Toda decisão de cor começa com "como isso fica no dark".
6. **Informação nunca depende só de cor.** Estado de erro tem ícone + texto + cor. Estado selecionado tem ícone ou borda + cor. Cor sozinha fala para nenhum daltônico.
7. **Motion comunica, não enfeita.** Animações só existem para transmitir mudança de estado, orientar atenção ou suavizar transição. Ornamento animado não entra.
8. **Composição sobre criação.** Componente novo precisa justificar por que não é composição dos existentes. A biblioteca cresce só quando precisa.

## 2. Voz e tom

Este é um sistema financeiro corporativo, de uso interno, para profissionais. O tom reflete isso:

- **Profissional, direto, sóbrio.** Sem jargão técnico exposto ao usuário. Sem infantilização. Sem ironia.
- **Humano, não corporativo frio.** Mensagens de erro em linguagem de pessoa, não de máquina. Em vez de "Error 401 — Unauthorized", dizer "Sua sessão expirou. Entre novamente."
- **Instrutivo quando precisa.** Empty states explicam o próximo passo. Erros explicam o que fazer.
- **Breve.** Títulos curtos, descrições diretas. Se uma frase pode ser cortada sem perder sentido, corte.

Exemplos:

| Ruim                                       | Bom                                        |
|--------------------------------------------|--------------------------------------------|
| "Ops! Algo deu errado :("                  | "Não foi possível carregar os dados. Tente novamente." |
| "Erro 500 — Internal Server Error"         | "Tivemos um problema no servidor. Tente novamente em alguns instantes." |
| "Você não tem permissão para esta ação!!!" | "Você não tem permissão para esta ação."   |
| "Bem-vindo(a) ao MVDS Cookie! :)"          | "Bem-vindo, Ana."                          |

## 3. Grid e espaçamento

- **Grid base:** 4px. Todo espaçamento é múltiplo de 4.
- **Gutter padrão:** 16px (desktop) / 12px (mobile).
- **Container máximo:** 1280px centralizado. Acima disso, o conteúdo respira com margem automática.
- **Alinhamento:** sempre à esquerda em contextos de leitura. Centralizado só em estados pontuais (empty, welcome, auth).

## 4. Iconografia

- **Estilo:** linha (outline), stroke de 1.5px a 2px, traço uniforme.
- **Tamanhos canônicos:** 16px, 20px, 24px. Tamanhos fora desses precisam de justificativa.
- **Cor:** herda do contexto via `currentColor`. Ícones informativos respeitam o contraste do texto onde estão.
- **Ícone decorativo:** `aria-hidden="true"`, sem label. Ícone informativo: `aria-label` obrigatório ou texto adjacente.
- **Biblioteca sugerida:** Lucide (open source, coerente, licença MIT). O `react-frontend` decide import oficial.

## 5. Tipografia fundacional

- **Família padrão:** system font stack com fallback para **Inter**, quando disponível no host. Garante legibilidade e rendering consistente no target (desktop corporativo).
- **Hierarquia em markdown de spec:** referências a tokens `typography-*` em `tokens.md`.
- **Peso:** quatro pesos — 400 (regular), 500 (medium), 600 (semibold), 700 (bold). Mais que isso polui.

## 6. Dark-first como postura

O dark mode não é um tema alternativo. É o modo padrão.

Consequências práticas:

- Todas as validações de contraste acontecem **primeiro** contra surfaces dark.
- Shadows drop (elevação por sombra) **não funcionam bem** em dark — use borders sutis e surfaces mais claras para indicar elevação.
- Cores saturadas puras (primário máximo) ficam agressivas em dark — prefira tonalidades levemente dessaturadas.
- Texto branco puro (#FFFFFF) em fundo preto puro (#000000) causa halation (borrão visual). Prefira `#0B0D10` e `#F2F4F7`.

Light mode existe como variante secundária — cada token tem valor light — mas o design-system nasce dark.

## 7. Público e dispositivos-alvo

- **Primário:** desktop/laptop, navegador moderno (últimas 2 versões de Chrome, Firefox, Edge, Safari).
- **Secundário:** tablet (comportamento adaptado por breakpoint).
- **Mobile:** suportado como baseline de acessibilidade (layout responsivo até 360px), mas **não** é alvo de otimização de fluxo nesta fase. Ver premissa P-06 da spec de autenticação.

## 8. O que este DS não é

- Não é um framework CSS. É um conjunto de decisões documentadas que o `react-frontend` implementa.
- Não é uma biblioteca de componentes infinita. Cresce por necessidade.
- Não é imutável. Mudanças acontecem via update explícito nos arquivos `.md` e comunicação ao `react-frontend`.
