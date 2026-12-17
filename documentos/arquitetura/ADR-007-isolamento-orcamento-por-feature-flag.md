---
numero: 7
titulo: Isolamento do Modulo de Orcamento de Obra e Logins Rapidos via Feature Flags
status: aceito
data: 2026-11-10
autores: ["Equipe Obras Jooy"]
aplica_a: ["backend/src/config/env.ts", "backend/src/app.ts", "frontend/src/config/features.ts", "frontend/src/App.tsx", "frontend/src/components/Navbar.tsx", "frontend/src/pages/LoginPage.tsx", "frontend/src/pages/RequisicoesPage.tsx"]
tags: ["feature-flags", "escopo", "orcamento", "producao"]
---

# ADR-007 — Isolamento do Módulo de Orçamento de Obra e Logins Rápidos via Feature Flags

## Contexto

Durante o projeto, foi desenvolvido o módulo completo de **Orçamento e Limites de Material por Obra (`T13`)**, com tabela `orcamento_obra_material`, painel gráfico de consumo vs. orçado e alertas de estouro nas requisições. Posteriormente, em alinhamento com a construtora, decidiu-se simplificar a entrega inicial priorizando o controle por **Etapas de Execução (`F02`)** e retirando a exposição visual do orçamento. De forma semelhante, os botões de "Acesso Rápido de Demonstração" na tela de login não devem aparecer no ambiente de produção.

## Decisão

Em vez de deletar o código já desenvolvido e testado, adotamos **Feature Flags controladas por variáveis de ambiente**:

- **Back-end (`backend/src/config/env.ts` e `app.ts`):** variável `FEATURE_ORCAMENTO_ENABLED` (padrão `false` em produção). As rotas `/api/orcamentos-obra/*` só são registradas se a flag for `true` (ou em ambiente `NODE_ENV=test` para manter a cobertura de testes íntegra).
- **Front-end (`frontend/src/config/features.ts`):**
  - `FEATURE_ORCAMENTO_ATIVO` (`VITE_FEATURE_ORCAMENTO === 'true'`): controla rotas `/orcamento` e `/orcamento-obra`, links na `Navbar`, cards na `HomePage` e badges de "Excede Limite Orçado" na `RequisicoesPage`.
  - `EXIBIR_ACESSO_RAPIDO_TESTE` (`VITE_EXIBIR_ACESSO_RAPIDO_TESTE === 'true'`): oculta os botões de login rápido de demonstração na `LoginPage` em produção.

**Opções descartadas:**
- *Excluir o módulo de orçamento do código:* desperdiçaria código auditado e dificultaria uma eventual reativação futura pela construtora.

## Consequências

### Positivas
- Interface de produção limpa, fiel ao escopo acordado com a construtora, sem perder nenhum teste automatizado ou histórico técnico.
- Reativação do módulo de orçamento requer apenas alterar duas variáveis de ambiente, sem escrever código novo.

### Negativas
- Necessidade de manter os testes automatizados cobrindo o comportamento com a flag ligada e desligada.
