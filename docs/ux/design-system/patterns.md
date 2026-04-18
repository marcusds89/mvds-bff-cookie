# Patterns — Design System mvds-cookie

> Status: Stable · Última atualização: 2026-04-15

Padrões de interação canônicos. Toda tela assíncrona documenta os **5 estados** (loading/empty/error/success/partial). Este arquivo define como cada um se manifesta.

## 1. Os 5 estados canônicos

### 1.1 Loading

Estado entre "usuário iniciou ação" e "sistema entregou resultado". Nunca é silêncio.

**Variantes:**

1. **Skeleton** — para conteúdo que vai aparecer no lugar exato.
   - Usar em: listagens, cards, áreas de detalhe conhecidas.
   - Forma: blocos cinzas com `color-surface-raised`, animação de shimmer sutil (ver `motion.md` 4.6).
   - Duração típica: até ~1.5s. Se passar disso, considerar progressive disclosure ou mensagem.

2. **Spinner** — para ações pontuais (botão submetendo, modal carregando).
   - Usar em: botões em estado loading, containers pequenos.
   - Forma: spinner rotativo (`duration` 800ms linear) com `color-accent-primary-soft`.
   - Reduced-motion: três pontos estáticos (•••) ou texto "Processando…".

3. **Progress determinístico** — para operações com progresso conhecido.
   - Usar em: uploads, importações, long-running explícitos.
   - Forma: barra com `color-accent-primary` preenchendo de 0→100%.

4. **Splash / tela inteira** — apenas para bootstrap inicial do app e rota protegida aguardando auth.
   - Usar em: `AuthCallback`, `RequireAuth` antes de decidir rota.
   - Forma: logo centralizado + spinner ou pulsação sutil.

**Regra:** o estado loading **nunca** deixa a tela em branco. Sempre há indicação visual do que está acontecendo.

### 1.2 Empty

Estado "não há nada ainda" — listagem sem itens, busca sem resultado, primeira visita a uma feature. **Nunca é tela cega.**

**Anatomia:**

- Ilustração ou ícone (opcional).
- Título curto — "Nenhum contrato encontrado", "Você ainda não cadastrou nenhuma empresa".
- Descrição — 1 frase explicando o contexto.
- **CTA de próximo passo** — botão para ação que resolve o empty ("Cadastrar primeiro contrato").

**Variantes:**

- **Primeiro uso (first-run):** empty é educacional, ensina o que a feature faz.
- **Busca sem resultado:** sugere ajustar filtro ou limpar busca.
- **Dado externo indisponível:** trata como error, não empty.

**Regra:** toda empty tem um **próximo passo** explícito. Se não tem, a tela não existe — é um bug de produto.

### 1.3 Error

Falha no sistema ou falha na ação do usuário. **Mensagem em linguagem humana**, sem jargão técnico vazado.

**Anatomia:**

- Ícone de erro (ex.: alerta triangular) — decorativo, acompanha texto.
- Título curto — "Não foi possível salvar".
- Descrição — o que aconteceu e, quando possível, o que fazer.
- **Ação de retry** quando aplicável — botão "Tentar novamente".
- **Preserva dados** que o usuário digitou (form não limpa em erro, exceto senha).

**Variantes:**

1. **Erro inline** — erro ligado a um campo ou ação específica.
   - Usar em: validação de form, 422 (unprocessable entity).
   - Forma: texto vermelho (`color-state-danger-soft`) abaixo do campo com ícone de alerta, `aria-describedby` no input.

2. **Erro bloqueante de tela** — a tela inteira falhou.
   - Usar em: 500, 503, falha de carregamento inicial.
   - Forma: card centralizado com ícone grande, título, descrição e CTA "Tentar novamente".

3. **Erro em toast** — erro não-crítico em ação pontual.
   - Usar em: falha de ação secundária (copiar link, etc.).
   - Forma: toast `role="alert"` com texto curto. Duração: 5-8s.

**Regra:** mensagens de erro **nunca** expõem:
- Stack trace.
- Nome de exceção interna.
- Código HTTP cru como texto principal ("Error 500" → não).
- SQL, nome de tabela, nome de campo técnico.

Tradução: "Error 500" → "Tivemos um problema no servidor. Tente novamente em alguns instantes."

### 1.4 Success

Feedback positivo de ação concluída.

**Variantes:**

1. **Toast não-bloqueante** — ação secundária, confirmação discreta.
   - Usar em: "Alterações salvas", "Item copiado".
   - Forma: toast verde (`color-state-success` + ícone check) no canto inferior direito, `role="status"`. Duração: 4s.
   - **Dismissível** a qualquer momento.

2. **Inline success** — confirmação no próprio contexto.
   - Usar em: form que salvou, estado de ação concluída.
   - Forma: mensagem verde abaixo do form, ou redirect para tela de detalhe.

3. **Navegação como sucesso** — após ação concluída, levar o usuário para a próxima tela natural.
   - Usar em: criação de item (vai para o detalhe), autenticação (vai para home).
   - Se for para navegar, **não** duplicar com toast — um feedback só.

**Regra:** feedback de sucesso é **breve**. Não toma a tela. Não bloqueia o próximo passo.

### 1.5 Partial / stale

Estado "tem dados anteriores visíveis, mas estamos atualizando". Default do TanStack Query.

**Forma:**

- Dados antigos permanecem visíveis.
- Indicador sutil de "atualizando" — pode ser opacidade reduzida (85%), ou spinner pequeno no canto, ou barra de progresso fina no topo.
- **Nunca** esconde dados antigos para mostrar loading do zero em refetch.

**Regra:** refetch em background **nunca** quebra a experiência. O usuário vê o conteúdo anterior e uma dica de que está chegando atualização.

## 2. Padrões de formulário

### 2.1 Layout

- **Um campo por linha** em layouts verticais. Exceção: campos relacionados curtos (CEP + número).
- Label **acima** do input, não ao lado.
- Campo obrigatório marcado com `*` próximo ao label.
- Botões primários à **direita** no final do form (desktop). Em mobile, abaixo do form ocupando full-width.
- Botão "Cancelar" (ghost/secondary) à **esquerda** do primário.
- Espaçamento entre campos: `space-4` (16px). Entre grupos de campos: `space-6` (24px).

### 2.2 Validação

- **Validação no blur** — valida ao sair do campo, não a cada tecla (reduz ruído).
- **Validação no submit** — revalida todos os campos, foco vai ao primeiro inválido.
- **Não valida antes do primeiro blur** — dar chance para o usuário terminar de digitar.
- **Não mostra erro de "campo obrigatório" antes da tentativa de submit**.

### 2.3 Feedback visual de erro

- Borda do input vira `color-state-danger`.
- Ícone de alerta no lado direito do input (antes do `rightIcon`, se houver).
- Mensagem de texto em `color-state-danger-soft` abaixo do input, com ícone.
- `aria-invalid="true"` e `aria-describedby="{id}-error"`.

### 2.4 Estados de submit

- Botão de submit em `loading` (spinner + texto "Entrando…", "Salvando…").
- Botão `disabled` durante submit — evita duplo envio.
- Se erro de servidor, mensagem inline acima do form (`aria-live="assertive"`) + preservação dos dados.

## 3. Confirmação destrutiva

Ações irreversíveis (excluir, desvincular, sair sem salvar) exigem confirmação **explícita**, nunca toast desfazível silencioso.

**Anatomia do diálogo:**

- Modal com scrim.
- Ícone de alerta grande no topo.
- Título claro — "Excluir contrato?"
- Descrição — explica o que vai acontecer e o que é irreversível.
- Dois botões:
  - **Cancelar** (ghost) — foco inicial.
  - **Excluir** (destructive) — ação confirmatória.
- **Foco inicial** em "Cancelar" para evitar confirmação acidental.

**Exceções:** apenas ações não-destrutivas podem usar "undo em toast" (ex.: arquivar item — undoável).

## 4. Feedback: toast vs inline

Decisão rápida:

| Caso                                                  | Usar            |
|-------------------------------------------------------|-----------------|
| Ação secundária concluída (copiar, compartilhar)      | Toast           |
| Ação principal concluída com navegação                | Navegação (sem toast) |
| Ação principal concluída sem navegação                | Inline success  |
| Erro de validação de campo                            | Inline (por campo) |
| Erro de submit de form                                | Inline (topo do form) |
| Erro de ação pontual (ex.: falha de cópia)            | Toast           |
| Erro crítico de tela                                  | Bloqueante (substitui conteúdo) |
| Sessão expirada                                       | Redirect + mensagem neutra na tela de login |

## 5. Padrão de confirmação de estado autenticado

Usado na `AuthenticatedHome` e em qualquer tela pós-login que queira reforçar "você está logado".

- Nome ou e-mail do usuário visível na topbar (right slot).
- Botão "Sair" sempre acessível.
- Heading principal acolhe o usuário ("Bem-vindo, {nome}").

## 6. Anti-patterns

- **"Something went wrong"** como única mensagem de erro. Proibido — sempre traduzido e específico quando possível.
- **Toast que vira o único caminho de undo.** Ações destrutivas exigem confirmação explícita.
- **Loading infinito sem aviso.** Após 5s de loading visível, considerar oferecer escape (botão "Cancelar", mensagem "Está levando mais tempo que o normal…").
- **Placeholder como label.** Nunca.
- **Validação ansiosa** — não validar enquanto o usuário está digitando.
- **Esconder dados em refetch.** Estado partial é obrigatório.

## 7. Breaking changes

Nenhuma. Primeira versão estável — checkpoint 3.
