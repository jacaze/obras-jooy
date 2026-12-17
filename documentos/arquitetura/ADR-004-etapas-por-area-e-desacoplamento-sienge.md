---
numero: 4
titulo: Controle por Etapas de Area com Trava de Encerramento e Desacoplamento do Codigo SIENGE
status: aceito
data: 2026-11-06
autores: ["Equipe Obras Jooy"]
aplica_a: ["backend/prisma/schema.prisma", "backend/src/modules/area-obra/**", "backend/src/modules/material/**", "backend/src/modules/requisicao/**"]
tags: ["dominio", "engenharia", "sienge", "etapas"]
---

# ADR-004 — Controle por Etapas de Área com Trava de Encerramento e Desacoplamento do Código SIENGE

## Contexto

Duas dores reais foram levantadas junto à Engenharia da construtora durante a evolução do MVP:
1. O cadastro de insumos ficava travado quando um novo material chegava à obra antes de possuir código cadastrado no ERP corporativo (**SIENGE**).
2. A equipe precisava impedir que novos pedidos continuassem sendo lançados em frentes de serviço já concluídas (por exemplo, pedir material para *Fundação* de um pavimento que já está em *Acabamento*), além de conseguir auditar o consumo por fase construtiva.

## Decisão

1. **Desacoplamento do Código SIENGE (`F03`):** todo material passa a ter um `codigo` interno próprio obrigatório e único (`MAT-001`, etc.) e um campo `codigo_sienge` **opcional e editável** a qualquer momento. Quando o código ERP é preenchido, ele passa a integrar automaticamente as exportações CSV do SIENGE e da Engenharia.
2. **Etapas por Área/Pavimento com Trava de Encerramento (`F02`):** criada a entidade `etapa_area` vinculada à `area_obra`, com enum `StatusEtapa` (`EM_ANDAMENTO`, `ENCERRADA`) e data `encerrada_em`. Toda requisição referencia obrigatoriamente uma etapa. Quando a Engenharia ou Admin altera o status da etapa para `ENCERRADA`, tanto a interface quanto o endpoint `POST /api/requisicoes` bloqueiam novos pedidos para aquela etapa (HTTP `422 Unprocessable Entity`).
3. **Exportação Analítica para Engenharia (`F04`):** criado o endpoint `POST /api/requisicoes/exportar-analitico` gerando CSV filtrado por obra, área, etapa, período de datas, status e busca por insumo/solicitante.

**Opções descartadas:**
- *Exigir código SIENGE obrigatório no cadastro:* paralisava o recebimento de materiais urgentes no canteiro.
- *Usar apenas texto livre para fase da obra na observação:* impossibilitava bloqueio sistêmico e agregação analítica confiável.

## Consequências

### Positivas
- Autonomia imediata do almoxarifado para catalogar insumos sem esperar sincronismo com o escritório central.
- Governança real de campo: etapas concluídas não recebem novos débitos acidentais de material.
- Planilhas analíticas da Engenharia saem prontas para auditoria por pavimento e etapa.

### Negativas
- Exige que a Engenharia ou Admin cadastre ao menos uma etapa ativa por área antes do início dos pedidos naquele pavimento.
