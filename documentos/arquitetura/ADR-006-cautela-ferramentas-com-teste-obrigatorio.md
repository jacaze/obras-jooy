---
numero: 6
titulo: Cautela Digital de Ferramentas com Teste Obrigatorio e Devolucao Exclusiva pelo Almoxarife
status: aceito
data: 2026-11-07
autores: ["Equipe Obras Jooy"]
aplica_a: ["backend/prisma/schema.prisma", "backend/src/modules/ferramenta/**", "frontend/src/pages/FerramentasPage.tsx", "frontend/src/pages/RequisicoesPage.tsx"]
tags: ["ferramentas", "cautela", "patrimonio", "auditoria"]
---

# ADR-006 — Cautela Digital de Ferramentas com Teste Obrigatório e Devolução Exclusiva pelo Almoxarife

## Contexto

Diferente de insumos consumíveis (cimento, areia, parafusos), ferramentas elétricas e equipamentos de medição (marteletes, serras circulares, níveis a laser, furadeiras) são **ativos patrimoniais retornáveis** de alto valor. Sem controle individual e conferência de estado, ferramentas quebram ou desaparecem na obra sem que se saiba quem retirou ou se já saíram com defeito.

## Decisão

1. **Separação de Entidades (`ferramenta` ≠ `material`):** ferramentas possuem tabela própria com `codigo` patrimonial único, `status` tipado (`DISPONIVEL`, `EMPRESTADO`, `COM_DEFEITO`) e vínculo `emprestado_para_id`.
2. **Histórico Auditável de Cautela (`cautela_ferramenta`):** cada ciclo de empréstimo gera um registro completo contendo responsável (`usuario_id`), área de aplicação (`area_id`), almoxarife que entregou (`entregue_por_id`), flag obrigatória `testado_na_saida`, previsão/data de retirada, almoxarife recebedor (`recebido_por_id`), flag obrigatória `testado_no_retorno`, indicador `com_defeito` e observações de saída/devolução.
3. **Regra de Teste Obrigatório e Devolução Exclusiva:**
   - Tanto no empréstimo direto (`POST /api/ferramentas/:id/emprestimo`) quanto no atendimento de uma requisição contendo ferramenta (`PATCH /api/requisicoes/:id/atender`), o sistema exige confirmação explícita de que o equipamento foi testado no balcão antes da entrega (`testadoNaSaida = true`).
   - Apenas perfis autorizados de balcão (`ALMOXARIFE` e `ADMIN`) podem registrar a devolução (`POST /api/ferramentas/:id/devolucao`), mediante confirmação obrigatória de teste no retorno (`testadoNoRetorno = true`). Se marcada como `comDefeito = true`, o status muda automaticamente para `COM_DEFEITO`, bloqueando novos empréstimos até manutenção.

## Consequências

### Positivas
- Responsabilização clara por patrimônio e eliminação de disputas sobre avarias em campo.
- Histórico completo de cautelas consultável por equipamento (`GET /api/ferramentas/:id/cautelas`).

### Negativas
- Exige atenção operacional do almoxarife ao realizar o checklist físico na bancada no momento da retirada e devolução.
