---
numero: 2
titulo: Estoque Governado por Livro-Razao Imutavel (Kardex) e Transacoes Atomicas
status: aceito
data: 2026-10-31
autores: ["Equipe Obras Jooy"]
aplica_a: ["backend/prisma/schema.prisma", "backend/src/modules/estoque/**", "backend/src/modules/requisicao/**"]
tags: ["estoque", "banco-de-dados", "concorrencia", "auditoria"]
---

# ADR-002 — Estoque Governado por Livro-Razão Imutável (Kardex) e Transações Atômicas

## Contexto

Em canteiros de obras, desvios e divergências de estoque frequentemente ocorrem quando operadores editam diretamente um campo numérico de "quantidade em estoque" sem rastreabilidade de quem alterou, quando e por qual motivo. Além disso, múltiplas requisições simultâneas para o mesmo insumo podem gerar condição de corrida (*race condition*) e saldo negativo indevido.

## Decisão

Implementamos um modelo contábil de dupla camada no PostgreSQL:

1. **Livro-Razão Imutável (`movimentacao_estoque`):** toda alteração de estoque gera obrigatoriamente um registro append-only tipado (`ENTRADA_RECEB`, `SAIDA_REQ`, `ENTRADA_DEVOL`, `SAIDA_TRANSF`, `ENTRADA_TRANSF`, `AJUSTE_INV`, `ESTORNO`), vinculado ao usuário autor, local de estoque, material, obra/área/requisição e carimbo temporal. Registros no livro-razão **nunca são editados ou excluídos**; correções exigem lançamento de estorno.
2. **Saldo Consolidado com Trava Otimista (`estoque_saldo`):** chave primária composta `(local_id, material_id)` com colunas `quantidade`, `reservado` e `versao` (incrementada a cada atualização).
3. **Baixa Atômica e Idempotência:** o atendimento de requisição (`PATCH /api/requisicoes/:id/atender`) executa validação de saldo, débito em `estoque_saldo`, inserção em `movimentacao_estoque`, atualização de cautela de ferramentas e mudança de status da requisição dentro de uma única transação `prisma.$transaction`. A criação de requisições aceita `chaveIdempotencia` (`Idempotency-Key`) com índice único no banco para evitar duplicação em retentativas de rede.

**Opções descartadas:**
- *Edição direta de saldo sem histórico:* impede auditoria pela Engenharia e Administração.
- *Cálculo de saldo em tempo real via `SUM()` a cada consulta sem tabela de saldo:* degrada desempenho com o crescimento histórico da obra.

## Consequências

### Positivas
- Invariante auditável preservada: o saldo atual corresponde exatamente ao somatório das movimentações registradas no Kardex.
- Elimina duplicação de requisições em quedas de internet no canteiro graças à `chaveIdempotencia`.
- Permite entrega parcial de materiais sem perda de rastreabilidade entre `quantidade` solicitada e `quantidadeEntregue`.

### Negativas
- Maior rigor na modelagem de testes de integração e nas regras de estorno.

### Riscos Mitigados
- Saldo negativo e sobrevenda de insumos mitigados pela verificação transacional dentro do PostgreSQL.
