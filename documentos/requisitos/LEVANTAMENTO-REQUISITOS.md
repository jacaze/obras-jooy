# Levantamento de Requisitos e Evolução de Escopo — Obras Jooy v1.0

**Projeto:** Obras Jooy — Sistema de Gestão de Almoxarifado, Ferramentas e Canteiro  
**Parceiro / Cliente:** JOOY Construtora  
**Status:** Consolidado e Entregue (`v1.0.0`)

---

## 1. Problema de Negócio e Objetivo

Em obras verticais e horizontais, o fluxo de pedidos de materiais entre encarregados de campo e o almoxarifado frequentemente depende de anotações em papel, mensagens informais ou planilhas manuais, causando:
- Divergência entre o estoque físico e o saldo registrado;
- Dificuldade para auditar quanto material foi aplicado em cada pavimento e etapa construtiva;
- Perda ou avaria de ferramentas elétricas sem histórico de quem retirou ou em qual condição o equipamento saiu;
- Falhas de operação em subsolos e áreas sem cobertura de internet 4G/Wi-Fi.

O **Obras Jooy** resolve esse ciclo integrando canteiro, almoxarifado, engenharia e administração em um PWA resiliente com banco relacional auditável.

---

## 2. Requisitos Funcionais Consolidados

| ID | Requisito Funcional | Status |
|---|---|---|
| **RF-01** | Autenticação via login e senha com controle de acesso por 5 perfis (`ADMIN`, `ALMOXARIFE`, `ENGENHARIA`, `ADMINISTRACAO`, `ENCARREGADO`) e gestão de usuários/cargos | Concluído |
| **RF-02** | Cadastro hierárquico de Obras, Áreas/Pavimentos ordenados e Etapas de Execução (`EM_ANDAMENTO` / `ENCERRADA`) com bloqueio automático de pedidos para etapas encerradas | Concluído |
| **RF-03** | Vínculo fixo Usuário ↔ Obra para Encarregados e Almoxarifes, eliminando seleção manual de obra | Concluído |
| **RF-04** | Catálogo de Materiais com código interno obrigatório, código SIENGE opcional/editável, gestão de categorias, unidades de medida e conversão opcional de compra | Concluído |
| **RF-05** | Gestão de Estoque por local/almoxarifado com saldo consolidado, busca pesquisável dinâmica e Livro-Razão imutável (Kardex) | Concluído |
| **RF-06** | Requisições de obra com validação de saldo físico, suporte a entrega total ou parcial, identificação de quem retirou e baixa atômica transacional | Concluído |
| **RF-07** | Cautela digital de ferramentas individuais com teste obrigatório na entrega e devolução exclusiva do almoxarife com teste no retorno e registro de defeito | Concluído |
| **RF-08** | Exportação CSV formatada para conferência no ERP SIENGE (com marcação de lote exportado) e Relatório Analítico da Engenharia com filtros combinados | Concluído |
| **RF-09** | Operação Offline-First em PWA: login local seguro (SHA-256 + salt), fila offline em IndexedDB + localStorage, Background Sync nativo em segundo plano e sincronização periódica de catálogo (5 min) | Concluído |
| **RF-10** | Banner inteligente de instalação mobile via detecção de `User-Agent` e modo `standalone`, adaptado para Android e iOS | Concluído |
| **RF-11** | Módulo de Orçamento e Limites de Material por Obra preservado e isolado por Feature Flag (`FEATURE_ORCAMENTO_ENABLED=false`) conforme alinhamento com a construtora | Concluído (Isolado por Flag) |

---

## 3. Requisitos Não-Funcionais Consolidados

| ID | Requisito Não-Funcional | Como Foi Atendido |
|---|---|---|
| **RNF-01** | **Segurança da API** | JWT HS256, senhas com `bcryptjs`, validação Zod, Helmet, CORS restrito, Rate Limit global e por rota sensível, 100% Prisma ORM parametrizado. |
| **RNF-02** | **Integridade e Concorrência** | Transações ACID (`prisma.$transaction`), trava otimista (`versao` em `estoque_saldo`) e idempotência (`Idempotency-Key` com índice único). |
| **RNF-03** | **Usabilidade em Canteiro (Mobile-First)** | Design System Obras de alto contraste (tema claro sob sol / escuro em escritório), alvos de toque confortáveis, `pt-safe` no iOS e botões responsivos nos modais. |
| **RNF-04** | **Qualidade Verificável** | 227 testes automatizados (`129 backend + 98 frontend`) passando 100% via Vitest + validação de build estrito TypeScript. |
| **RNF-05** | **Portabilidade e Implantação Contínua** | Docker Compose para desenvolvimento local e Render Blueprint (`render.yaml`) para deploy automatizado em nuvem. |
