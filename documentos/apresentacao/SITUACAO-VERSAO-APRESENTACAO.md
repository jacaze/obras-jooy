# Situação do Projeto — Versão de Apresentação (v1.0)

**Projeto:** Obras Jooy — Sistema de Gestão de Almoxarifado, Ferramentas e Requisições de Canteiro  
**Instituição / Parceria:** JOOY Construtora + SENAI  
**Equipe:** Guilherme da Silva Garcia, João Vitor Braun, Kelven Ribas Pedroso, Brummel Lucas da Cunha e Lucas Cauã Ortiz Coxeo  
**Data de Consolidação:** Dezembro de 2026  
**Status Consolidado:** Versão de Apresentação e Operação em Nuvem Homologada (`v1.0.0` · 30 PRs integrados · 227 testes automatizados 100% verdes)

---

## 1. Visão Geral

Este documento sintetiza o estado atual das entregas, o escopo concluído, a evolução dos requisitos junto à construtora e aos professores, as decisões arquiteturais formais (ADRs), os riscos aceitos e as recomendações de continuidade para implantação definitiva na rotina de obras da JOOY Construtora.

O **Obras Jooy** elimina o controle informal de materiais em papel ou planilhas desconectadas, conectando o **encarregado no canteiro (celular PWA offline-first)**, o **almoxarife no balcão (PC ou celular)**, a **engenharia** e a **administração** sobre um livro-razão de estoque imutável em PostgreSQL.

---

## 2. Entregas Concluídas (PRs #1 a #30)

### Infraestrutura, Segurança e Autenticação (`T01`–`T04`)
- **Docker Compose e Banco Relacional (`T01`):** PostgreSQL 16 isolado na porta `5433`, migrations SQL versionadas via Prisma Migrate (13 migrations) e proteção de segredos em `.env`.
- **API Fastify Endurecida (`T02`):** Headers de segurança (`@fastify/helmet`), CORS restrito por origem, Rate Limit global (`100 req/min`) e por rota sensível (`/auth/login`), validação estrita com **Zod**, Swagger/OpenAPI e tratamento global de erros sem vazamento de stack trace.
- **Autenticação JWT e RBAC (`T04`):** Controle de acesso baseado em 5 perfis (`ADMIN`, `ALMOXARIFE`, `ENCARREGADO`, `ENGENHARIA`, `ADMINISTRACAO`), gestão completa de usuários e cargos, hash de senhas com `bcryptjs` e bloqueio de exclusão para usuários com histórico.

### Estrutura de Obras, Catálogo e Estoque (`T05`, `T07`, `T08`, `F01`–`F03`)
- **Obras, Áreas/Pavimentos e Etapas (`T05`, `F02`):** Hierarquia `Obra -> Área/Pavimento -> Etapa de Execução`. Quando a Engenharia encerra uma etapa (`ENCERRADA`), o sistema bloqueia automaticamente novas requisições para aquela fase.
- **Vínculo Usuário ↔ Obra (`F01`):** Encarregados e Almoxarifes possuem obra de lotação fixa, eliminando erros de seleção manual de canteiro.
- **Catálogo de Materiais Desacoplado do SIENGE (`T07`, `F03`):** Código interno próprio obrigatório + `codigoSienge` opcional e editável, unidades de medida com fator de conversão opcional e gestão completa de categorias.
- **Carga de Catálogo Real (`PR #29`):** 49 insumos reais importados da planilha `estoque.xlsx` vinculados às suas respectivas categorias e unidades, com limpeza única de saldos e requisições de demonstração em produção.
- **Estoque Físico e Livro-Razão Imutável (`T08`):** Saldo consolidado por local de estoque (`estoque_saldo`) com trava otimista (`versao`), histórico imutável de movimentações (`movimentacao_estoque` — Kardex) e busca pesquisável dinâmica (`PR #18`).

### Fluxo de Requisições, Atendimento, Cautela e Exportações (`T11`, `T12`, `T13`, `F04`, `F06`)
- **Requisições e Baixa Atômica (`T11`, `T12`):** Criação com validação em tempo real de saldo disponível e chave de idempotência (`Idempotency-Key`), atendimento no balcão com entrega total ou parcial, identificação nominal de quem retirou o material e débito atômico em transação PostgreSQL.
- **Exportação SIENGE e Relatório Analítico da Engenharia (`T12`, `F04`):** Exportação CSV compatível com conferência ERP SIENGE (com marcação de `exportadaSienge`) e exportação analítica com filtros por período, obra, área, etapa, status e insumo.
- **Cautela Digital de Ferramentas (`F06`):** Rastreabilidade individual de patrimônio (`DISPONIVEL`, `EMPRESTADO`, `COM_DEFEITO`), registro de cautela com checklist obrigatório de **teste na saída** e devolução exclusiva pelo almoxarife com **teste obrigatório no retorno** e apontamento de avaria.
- **Orçamento de Obra Isolado por Feature Flag (`T13`, `PR #21`):** Painel de limites orçamentários implementado e testado, porém desativado em produção via `FEATURE_ORCAMENTO_ENABLED=false` e `VITE_FEATURE_ORCAMENTO=false` atendendo à solicitação de simplificação da construtora.

### PWA Mobile, Modo Offline Avançado e UX de Canteiro (`F05`, `F07`, `F08`, `PR #16`–`#30`)
- **PWA Instalável e Identidade Visual (`F05`, `PR #23`–`#25`):** Manifesto PWA completo, ícones oficiais (SVG + PNG rasterizados para iOS e maskable para Android), ajuste de safe-area (`pt-safe`) para Dynamic Island/Notch e interface adaptada para encarregados (`PR #20`) e modais responsivos no celular (`PR #30`).
- **Autenticação Local Offline (`PR #19`):** Credenciais salvas com hash SHA-256 + salt exclusivo por dispositivo via Web Crypto API, permitindo login mesmo sem internet após o primeiro acesso online.
- **Background Sync Nativo e Sincronização Periódica (`F07`, `PR #26`):** Service Worker customizado (`sw-background-sync.js`) integrado ao Workbox lendo diretamente do `IndexedDB` (`obras_jooy_offline_db`), enviando pedidos pendentes via `SyncManager` (`obras-sync-requisicoes`) mesmo com o app fechado no Android/Chrome, fallback automático via `online`/`visibilitychange` no iOS, e atualização silenciosa do catálogo a cada 5 minutos em uso.
- **Banner Inteligente de Instalação Mobile (`F08`, `PR #27`–`#28`):** Detecção via `User-Agent` (Android/iOS/Desktop) e `display-mode: standalone`, exibindo card flutuante compacto fora do modo instalado com botão de instalação direta (`beforeinstallprompt` no Android) ou passo a passo de compartilhamento (Safari no iOS).

---

## 3. Métricas Reais de Qualidade (Verificadas no HEAD)

| Camada | Framework | Arquivos de Teste | Testes Verdes | Status Build |
|---|---|---:|---:|---|
| **Back-end (Fastify + Prisma)** | Vitest + Fastify Inject | 12 | **129** | `tsc` OK (0 erros) |
| **Front-end (React + Vite PWA)** | Vitest + Testing Library | 17 | **98** | `tsc -b && vite build` OK |
| **Total Consolidado** | **Vitest** | **29** | **227** | **100% Verde** |

---

## 4. Decisões Arquiteturais Fundamentais (Resumo dos ADRs)

- **ADR-001:** Monorepo TypeScript desacoplado (`Fastify + Prisma + PostgreSQL` e `React + Vite + Tailwind`).
- **ADR-002:** Estoque governado por Livro-Razão imutável (Kardex) com transações atômicas e trava otimista.
- **ADR-003:** Controle de acesso RBAC em 5 perfis e vinculação fixa Usuário ↔ Obra para operação de campo.
- **ADR-004:** Controle por Etapas de Área com trava de encerramento e desacoplamento do código SIENGE.
- **ADR-005:** Arquitetura PWA Offline-First com IndexedDB, Background Sync nativo e autenticação local SHA-256.
- **ADR-006:** Cautela de ferramentas com rastreabilidade individual e teste obrigatório na saída e no retorno.
- **ADR-007:** Isolamento do módulo de Orçamento de Obra (`T13`) via Feature Flags sem remoção de código.
- **ADR-008:** Implantação em nuvem via Render Blueprint (`render.yaml`) com migrations e seeds idempotentes.

---

## 5. Riscos Aceitos e Pendências para Produção Definitiva

1. **Plano Gratuito do Render (Hibernação / Cold Start):** O ambiente de apresentação utiliza o plano *Free* do Render, que hiberna o Web Service após 15 minutos de inatividade (causando atraso de ~30–50 s na primeira requisição) e possui expiração periódica do banco PostgreSQL gratuito. Para operação contínua em obra real, recomenda-se migrar para o plano pago do Render ou VPS institucional com backup diário automatizado.
2. **Restrição do Safari/iOS ao Background Sync com App Fechado:** Por política da Apple, o iOS não executa `SyncManager` quando o aplicativo está totalmente suspenso. Mitigado via gatilhos imediatos de foco (`visibilitychange`) e retorno de rede (`online`) assim que o encarregado abre ou desbloqueia o aparelho.
3. **Fechamento do Gate de Segurança e LGPD:** Antes de cadastrar colaboradores e dados operacionais reais em larga escala, concluir os 12 itens do documento [`seguranca/GATE-SEGURANCA-E-LGPD.md`](../seguranca/GATE-SEGURANCA-E-LGPD.md) (troca de senhas padrão, rotação de `JWT_SECRET`, backup automático e definição do responsável administrativo).
