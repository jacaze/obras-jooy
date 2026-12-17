# Contrato de Exportação CSV — Integração SIENGE e Relatório Analítico da Engenharia

Este documento especifica os contratos de entrada, regras de negócio, proteções e formato de saída dos dois módulos de exportação de dados do sistema **Obras Jooy**.

---

## 1. Exportação de Baixas para o ERP SIENGE (`T12`)

- **Endpoint:** `POST /api/requisicoes/exportar-sienge`
- **Perfis Autorizados:** `ADMIN`, `ALMOXARIFE`, `ENGENHARIA`, `ADMINISTRACAO`
- **Finalidade:** Gerar lote CSV de requisições já `ATENDIDA` e ainda não exportadas (`exportadaSienge = false`), permitindo conferência e lançamento em lote no ERP SIENGE.

### Regras de Negócio
1. Seleciona requisições com `status = 'ATENDIDA'` e `exportadaSienge = false` (opcionalmente filtradas por `obraId` ou lista específica de `requisicaoIds`).
2. Inclui tanto o **código interno Jooy** (`material.codigo`) quanto o **código SIENGE** (`material.codigoSienge`, preenchido quando cadastrado conforme ADR-004).
3. Marca atomicamente as requisições exportadas com `exportadaSienge = true`, `exportadaEm = now()` e `exportadaPorId = usuarioLogado.id`, evitando duplicidade de lançamento contábil em exportações futuras.
4. Retorna no payload JSON o nome sugerido do arquivo, a quantidade de requisições exportadas e o conteúdo CSV pronto para download no navegador.

---

## 2. Exportação Analítica para Engenharia (`F04`)

- **Endpoint:** `POST /api/requisicoes/exportar-analitico`
- **Perfis Autorizados:** `ADMIN`, `ALMOXARIFE`, `ENGENHARIA`, `ADMINISTRACAO`
- **Finalidade:** Extrair visão analítica sob demanda para conferência de consumo por obra, pavimento, etapa de execução e período — **sem alterar** a flag `exportadaSienge`.

### Filtros Aceitos no Body JSON
```json
{
  "obraId": "uuid-opcional",
  "areaId": "uuid-opcional",
  "etapaId": "uuid-opcional",
  "dataInicio": "2026-11-01",
  "dataFim": "2026-11-30",
  "status": "ATENDIDA",
  "busca": "Cimento"
}
```

### Colunas do Arquivo CSV Analítico
- Identificação da requisição (`numeroSequencial`, `status`, data de solicitação e data de atendimento)
- Localização (`codigoObra`, `nomeObra`, `area/pavimento`, `etapaExecucao`)
- Responsáveis (`solicitante`, `atendidoPor`, `retiradoPor`)
- Insumo (`codigoInterno`, `codigoSienge`, `descricao`, `unidade`, `quantidadeSolicitada`, `quantidadeEntregue`)
- Observações da requisição

### Proteção contra Injeção de Fórmulas e Codificação
- Separador padronizado compatível com Microsoft Excel em português (UTF-8 com BOM no download do front-end para preservar acentuação).
- Campos textuais são escapados corretamente com aspas duplas para impedir quebra de colunas por vírgulas ou quebras de linha.
