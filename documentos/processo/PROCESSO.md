# Processo de Engenharia e Histórico de Desenvolvimento — Obras Jooy

Este documento registra a metodologia de engenharia aplicada no desenvolvimento do sistema **Obras Jooy**, a linha do tempo real de entregas (PRs #1 a #30) e a consolidação das decisões técnicas que moldaram a versão `v1.0`.

---

## 1. Metodologia de Engenharia e Diretrizes de Qualidade

O projeto foi desenvolvido sob disciplina rigorosa de engenharia de software:

1. **Levantamento e Evolução Contínua de Requisitos:**
   - Requisitos iniciais alinhados com a realidade da obra e refinados continuamente a partir de feedbacks reais da JOOY Construtora e da orientação docente (`documentos/requisitos/LEVANTAMENTO-REQUISITOS.md`).
2. **Registro Arquitetural Formal em ADRs (`documentos/arquitetura/`):**
   - Cada escolha estrutural relevante foi formalizada em um *Architecture Decision Record* (`ADR-001` a `ADR-008`), documentando contexto, alternativas descartadas e consequências.
3. **Fluxo Git Estruturado por Branch e Pull Requests:**
   - Política de ramificação isolada por feature ou correção (`feature/...`, `fix/...`, `docs/...`), commits no padrão *Conventional Commits* sem emojis e integração exclusivamente via Pull Request revisado e aprovado.
4. **Desenvolvimento Guiado por Testes (Vitest):**
   - Cobertura automatizada de back-end (129 testes com Fastify Inject) e front-end (98 testes com Testing Library), validando caminho feliz, casos de borda, controle de acesso (`401`/`403`), conflitos (`409`) e regras de negócio (`422`).
5. **Auditoria de Segurança Contínua:**
   - Validação de parametrização Prisma ORM (anti-SQLi), validação estrita de payloads com Zod, proteção contra DoS (`rate-limit` e `bodyLimit`), headers seguros (`helmet`) e ausência de segredos ou `senhaHash` em logs e respostas.
6. **Grafo de Conhecimento Sincronizado (`Graphify` + `Obsidian`):**
   - Manutenção contínua da topologia do código-fonte e da documentação para análise de impacto e rastreabilidade arquitetural.

---

## 2. Linha do Tempo Real das Entregas (PRs #1 a #30)

### Fase 1: Fundações, Segurança e Cadastros Base (27/10 a 30/10/2026)
- **PR #1 (`T01`):** Docker Compose PostgreSQL 16 (porta 5433), `.env.example` e `.gitignore`.
- **PR #2 (`T02`):** Setup do back-end Fastify, Prisma ORM, Zod, Helmet, CORS, Rate Limit, Health Check e Swagger.
- **PR #3 (`T03`):** Setup do front-end React + Vite + TypeScript, TanStack Query, Axios e proxy `/api`.
- **PR #4 (`T04`):** Autenticação JWT HS256, tabela de cargos, gestão de usuários e RBAC em 5 perfis.
- **PR #5 (`T05`):** Cadastro de obras, cidades e áreas/pavimentos ordenados.
- **PR #6 (`T07`):** Catálogo de materiais, unidades de medida com fator de conversão opcional e categorias.
- **PR #7 (`AJUSTE-USER`):** Edição e exclusão segura de usuários com bloqueio por integridade histórica (`409`).

### Fase 2: Núcleo Operacional de Estoque, Requisições e Orçamento (30/10 a 04/11/2026)
- **PR #8 (`T11`):** Módulo de requisições de obra e isolamento operacional do perfil Encarregado.
- **PR #9 (`T08`):** Estoque físico por local, saldos com trava otimista e livro-razão imutável (Kardex).
- **PR #10 (`T12`):** Validação de saldo na requisição, atendimento com baixa atômica transacional e exportação CSV SIENGE.
- **PR #11 (`T13`):** Orçamento e limites de material por obra com painel gráfico para Engenharia/Administração.

### Fase 3: Adequação ao Feedback Real da Construtora (05/11 a 10/11/2026)
- **PR #12 (`F01`):** Vínculo fixo Usuário ↔ Obra eliminando seleção manual para Encarregado e Almoxarife.
- **PR #13 (`F03`):** Desacoplamento do código SIENGE (código interno obrigatório + `codigoSienge` opcional e editável).
- **PR #14 (`F02`):** Etapas de execução por área/pavimento com bloqueio automático de requisições quando `ENCERRADA`.
- **PR #15 (`F04`):** Relatório analítico e exportação CSV para Engenharia com filtros combinados.
- **PR #16 (`F05`):** Modo Offline PWA base para requisições sem conexão e sincronização automática.
- **PR #17 (`F06`):** Cautela digital de ferramentas com teste obrigatório na saída e devolução exclusiva do almoxarife com teste no retorno.
- **PR #18 (`UI-EST`):** Seletor pesquisável dinâmico para inserção rápida de insumos no estoque.
- **PR #19 (`PWA-AUTH`):** Autenticação offline local com hash `SHA-256 + salt` via Web Crypto API.
- **PR #20 (`UI-ENC`):** Adaptação da tela inicial e navegação para Encarregado e remoção de rodapé de debug.

### Fase 4: Release v1.0, Deploy em Nuvem (Render) e Evoluções PWA (10/11 a 22/11/2026)
- **PR #21 (`REL-1.0`):** Isolamento do módulo de orçamento e logins rápidos por feature flags, `render.yaml`, `README.md` e Manual do Usuário.
- **PR #22 + Migration `cautela_ferramenta`:** Correção do build estrito TypeScript no Render e inclusão da migration SQL da tabela `cautela_ferramenta`.
- **PR #23, #24 e #25 (`UI/PWA`):** Integração da identidade visual oficial (logo na navbar, login, favicon e PWA), ícones maskable/PNG para iOS e ajuste de safe-area (`pt-safe`) para Dynamic Island/Notch.
- **PR #26 (`F07`):** Sincronização em segundo plano nativa no Service Worker (`sw-background-sync.js`, `IndexedDB`, `SyncManager`, `PeriodicSyncManager` e sync de catálogo a cada 5 min).
- **PR #27 e #28 (`F08`):** Banner inteligente de instalação mobile via `User-Agent` e `display-mode: standalone` em formato flutuante compacto.
- **PR #29 (`Catálogo Real`):** Carga dos 49 materiais reais da planilha `estoque.xlsx`, preservação de categorias criadas no site e limpeza única de produção via migration.
- **PR #30 (`Mobile UX`):** Enquadramento responsivo dos botões de confirmação de baixa e cancelamento nos modais em telas de celular.

---

## 3. Quadro Resumo de Decisões Registradas

| Data | Decisão | Motivo Principal | Referência |
|---|---|---|---|
| 27/10/2026 | Monorepo TypeScript (Fastify + Prisma + React PWA) | Tipagem ponta a ponta, baixo consumo de RAM e acesso multiplataforma sem loja de apps | [ADR-001](../arquitetura/ADR-001-arquitetura-monorepo-fastify-prisma-react.md) |
| 31/10/2026 | Livro-Razão imutável (Kardex) + transação atômica | Auditoria contábil rigorosa e eliminação de saldo negativo por concorrência | [ADR-002](../arquitetura/ADR-002-estoque-livro-razao-imutavel-e-lock-transacional.md) |
| 05/11/2026 | RBAC em 5 perfis + lotação fixa Usuário ↔ Obra | Menor privilégio e redução de erro humano no canteiro | [ADR-003](../arquitetura/ADR-003-controle-acesso-rbac-e-vinculo-usuario-obra.md) |
| 06/11/2026 | Etapas por área com trava + SIENGE opcional | Controle real de avanço físico e autonomia do almoxarifado no cadastro | [ADR-004](../arquitetura/ADR-004-etapas-por-area-e-desacoplamento-sienge.md) |
| 07/11/2026 | Cautela de ferramentas com teste obrigatório | Proteção patrimonial e rastreabilidade de avarias na saída e no retorno | [ADR-006](../arquitetura/ADR-006-cautela-ferramentas-com-teste-obrigatorio.md) |
| 10/11/2026 | Feature Flags para Orçamento (`T13`) e Demo Login | Alinhamento com escopo da construtora preservando código e testes intactos | [ADR-007](../arquitetura/ADR-007-isolamento-orcamento-por-feature-flag.md) |
| 16/11/2026 | Background Sync nativo + Banner Mobile `User-Agent` | Operação resiliente em subsolos sem sinal e adoção guiada do PWA no celular | [ADR-005](../arquitetura/ADR-005-pwa-offline-first-background-sync-e-auth-local.md) |
| 18/11/2026 | Render Blueprint + Migrations únicas + Seed idempotente | Deploy contínuo sem Shell pago e proteção de dados cadastrados em produção | [ADR-008](../arquitetura/ADR-008-implantacao-nuvem-render-e-migrations-idempotentes.md) |
