# Accessibility — Design System mvds-cookie

> Status: Stable · Última atualização: 2026-04-15

**Baseline obrigatório: WCAG 2.2 AA.** Nenhuma spec passa com violação aberta. Este documento é a referência canônica do checklist aplicado por `audit-accessibility`.

## 1. Contraste de cor

- **Texto normal** (< 18px ou < 14px bold): **≥ 4.5:1** contra o fundo.
- **Texto grande** (≥ 18px normal ou ≥ 14px bold): **≥ 3:1**.
- **Componentes de UI e ícones informativos** (bordas de input, ícone de ação, handle de slider): **≥ 3:1** contra vizinhos relevantes.
- **Foco visível**: contraste do anel de foco ≥ 3:1 contra **o fundo imediato** E ≥ 3:1 contra **o estado não-focado** do próprio elemento.
- **Sem exceções** por motivo estético. Se algo falha, ajusta-se o token ou o componente.

Ver `tokens.md` seção 1.6 para os pares validados.

## 2. Teclado

- Todo elemento interativo é acessível via `Tab`.
- Ordem de tab segue **ordem visual de leitura** (top-down, left-to-right).
- **Nenhum trap de foco**, exceto em modais abertos — onde é obrigatório (foco fica preso no modal até fechar).
- **Escape fecha** qualquer overlay: modal, popover, dropdown.
- **Enter e Space** ativam botões e elementos `role="button"`.
- **Arrow keys** navegam dentro de listas, menus, radiogroups, tabs.
- Skip-link "Pular para o conteúdo principal" disponível no primeiro `Tab` de cada tela.

## 3. Foco visível

- `focus-visible` **obrigatório e distinto** em todo elemento interativo.
- **Nunca** depende só de cor — sempre há outline, box-shadow ou border além da mudança cromática.
- Token de referência: `color-focus-ring` (`#60A5FA` dark, `#2563EB` light), aplicado como `outline: 2px solid color-focus-ring; outline-offset: 2px` ou equivalente `box-shadow: 0 0 0 3px rgba(96,165,250,0.55)`.
- **Proibido** `outline: none` sem substituto visível equivalente.
- Ring de foco permanece visível mesmo em `:active`.

## 4. ARIA

- **Uso mínimo de ARIA.** HTML semântico resolve 90% dos casos. `<button>` > `<div role="button">`.
- **Roles** são declaradas apenas quando o HTML semântico não alcança.
- `aria-label` / `aria-labelledby` obrigatório em elementos interativos **sem texto visível** (ícone-botão).
- `aria-describedby` aponta para mensagem de erro ou ajuda.
- `aria-invalid="true"` em inputs com erro.
- `aria-busy="true"` em container que está carregando ou em botão em estado loading.
- `aria-live="polite"` em regiões que recebem feedback assíncrono (toast, mensagens de erro de form após submit).
- `aria-live="assertive"` reservado para alertas críticos (ex.: sessão expirada). Usar com moderação.
- `aria-expanded` em disclosure widgets (dropdown, menu, accordion).
- `aria-current="page"` no item de navegação que representa a rota atual.

## 5. Imagens e ícones

- `alt` **significativo** para imagens com conteúdo. Descreve o que a imagem transmite, não o fato de ser uma imagem.
- `alt=""` (vazio) ou `aria-hidden="true"` para ícones **decorativos**.
- **Proibido:** `alt="imagem"`, `alt="ícone"`, `alt="logo"` (sem qualificação).
- Exemplo correto: `alt="Logo MVDS Cookie"` (quando o logo é o link para home), ou `aria-hidden="true"` quando o logo é decorativo ao lado de um título textual.
- SVGs inline com `role="img"` + `<title>` quando informativos; `aria-hidden="true"` quando decorativos.

## 6. Formulários

- **Toda input tem label associada** via `<label for="...">` ou `aria-labelledby`.
- Labels **visíveis por default**. Placeholder **não substitui** label.
- Campos obrigatórios marcados com indicador visual (`*` com `aria-label="obrigatório"`) **e** `required` no HTML.
- Mensagens de erro:
  - Aparecem **inline**, próximas ao campo.
  - Associadas via `aria-describedby` apontando para o elemento da mensagem.
  - Campo com erro tem `aria-invalid="true"`.
  - Texto do erro **não é decorativo** — descreve o problema e, quando possível, a ação ("Informe seu e-mail" em vez de "Campo obrigatório").
  - Erros **não dependem só de cor** — acompanham ícone e texto.
- Após submit com erro, foco vai para o primeiro campo inválido.
- **Preserva dados** digitados pelo usuário quando a tela recarrega com erro (exceto senha).

## 7. Hierarquia de headings

- Um `<h1>` por tela, descrevendo o propósito da tela.
- Headings em **ordem sem pular nível** (`h1` → `h2` → `h3`; não `h1` → `h3`).
- Hierarquia de headings define a estrutura semântica — não é decorativa.
- Um heading escondido visualmente ainda precisa existir para leitores de tela se a seção exigir.

## 8. Landmarks

Cada tela declara landmarks:

- `<header>` (ou `role="banner"`) — topbar/cabeçalho global.
- `<nav>` (ou `role="navigation"`) — navegação principal.
- `<main>` (ou `role="main"`) — conteúdo principal. **Um por tela**.
- `<footer>` (ou `role="contentinfo"`) — rodapé global.
- `<aside>` (ou `role="complementary"`) — conteúdo auxiliar.

## 9. Cor não-exclusiva

Nenhuma informação é transmitida apenas por cor:

- Erro = **ícone + texto + cor**.
- Sucesso = **ícone + texto + cor**.
- Item selecionado = **ícone (check) ou borda + texto ou aria-selected + cor**.
- Gráficos usam **padrões, shapes ou rótulos** além de cor.

## 10. Motion e reduced-motion

- Toda animação respeita `prefers-reduced-motion: reduce`.
- Fallback global definido em `motion.md` seção 5.
- Nenhum conteúdo pisca mais que **3 vezes por segundo** (evita convulsões por epilepsia fotossensível — WCAG 2.3.1).

## 11. Zoom e reflow

- Layout funciona em **zoom 200%** sem perda de conteúdo e sem scroll horizontal.
- Acima de 400%, comportamento mobile-like aceitável.
- Texto é redimensionado proporcionalmente — nunca em `px` fixo não-escalável.

## 12. Target size (WCAG 2.2 — novo)

- Alvos de toque/clique **≥ 24×24 CSS px** (AA).
- Recomendado ≥ 44×44 para alvos primários em mobile.

## 13. Live regions e feedback assíncrono

- Toast usa `role="status"` + `aria-live="polite"` por default.
- Erros após submit de form usam `role="alert"` + `aria-live="assertive"`.
- Loading assíncrono com `aria-busy="true"` no container.

## 14. Leitura dinâmica (AJAX)

- Mudança de rota anunciada para leitor de tela (foco vai ao heading principal da nova rota, ou `aria-live` anuncia "Página carregada: {título}").
- Estado de carregamento anunciado, não silencioso.

## 15. Checklist do `audit-accessibility`

Cada spec (componente ou tela) inclui esta seção marcada. Itens:

- [ ] **1. Contraste** de texto e UI validado contra tokens.
- [ ] **2. Navegação por teclado** funciona — ordem lógica, sem trap (exceto modal).
- [ ] **3. Foco visível** distinto em todo interativo.
- [ ] **4. ARIA** correta — role, labels, describedby, live.
- [ ] **5. Imagens/ícones** com alt significativo ou aria-hidden.
- [ ] **6. Formulários** — label, erro associado, aria-invalid.
- [ ] **7. Hierarquia de headings** sem pulo.
- [ ] **8. Landmarks** declarados.
- [ ] **9. Cor não-exclusiva** — erro tem ícone+texto.
- [ ] **10. Motion** respeita reduced-motion.
- [ ] **11. Zoom 200%** sem scroll horizontal.
- [ ] **12. Target size** ≥ 24×24.
- [ ] **13. Live regions** para feedback assíncrono.
- [ ] **14. Mudança de rota** anunciada.

Cada item é marcado ✅ (OK), ⚠️ (mitigado com observação) ou ❌ (pendente). **Nenhuma spec vai pronta com ❌ aberto.**
