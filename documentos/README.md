# Documentação Técnica e Arquitetura do Sistema — Obras Jooy v1.0

Este documento descreve detalhadamente a arquitetura técnica, os módulos de negócio, os fluxos de dados, o modelo relacional, o funcionamento offline PWA e as camadas de segurança do sistema **Obras Jooy — Gestão de Almoxarifado e Canteiro de Obras**.

> **Entrega e continuidade:** se você está recebendo este projeto para implantar, operar ou evoluir, comece por **[LEIA-PRIMEIRO.md](LEIA-PRIMEIRO.md)** e pelo **[Guia de Passagem de Bastão](guias/PASSAGEM-DE-BASTAO-JOOY-SENAI.md)**. Para operação diária em canteiro, utilize o **[Manual Operacional por Perfil](guias/MANUAL-OPERACIONAL-PERFIS.md)**.

---

## 1. Visão Geral da Arquitetura

O sistema segue uma arquitetura cliente-servidor desacoplada em monorepo TypeScript, preparada para operar com alta disponibilidade na web e resiliência offline em dispositivos móveis:

1. **Front-end Web / PWA (`frontend/`):** Aplicação SPA/PWA em React 18, TypeScript, Vite, TanStack Query e Tailwind CSS (Design System Obras — alto contraste `#09090B` + `#CFFF04` com tema claro para sol em canteiro e tema escuro para escritório). Inclui Service Worker (`Workbox + sw-background-sync.js`), armazenamento offline híbrido (`IndexedDB + localStorage`) e detecção de instalação mobile (`User-Agent` + `display-mode: standalone`).
2. **API REST Back-end (`backend/`):** Servidor Node.js 20+ com Fastify, Prisma ORM, Zod, JWT HS256, Helmet, CORS restritivo e Rate Limiting. Organizado de forma modular por domínio de negócio (`usuario`, `cargo`, `obra`, `area-obra`, `material`, `ferramenta`, `estoque`, `requisicao`, `orcamento-obra`, `health`).
3. **Persistência Relacional (`PostgreSQL 16`):** Esquema normalizado com 15 modelos Prisma, chaves estrangeiras restritivas, integridade transacional ACID e 13 migrations SQL versionadas.

```mermaid
flowchart TD
    subgraph Dispositivo["Dispositivo do Usuario (PC / Celular PWA)"]
        UI["Interface React + Tailwind<br/>(Perfis RBAC + Design System Obras)"]
        TQ["TanStack Query + Axios Client<br/>(Bearer JWT + Idempotency-Key)"]
        IDB[("IndexedDB + localStorage<br/>(Fila Offline + Catalogo + Auth SHA-256)")]
        SW["Service Worker<br/>(Workbox + sw-background-sync.js)"]
    end

    subgraph Nuvem["Infraestrutura Backend (Render / Node.js 20)"]
        SEC["Camada de Seguranca<br/>(Helmet, CORS, Rate Limit, JWT, Zod)"]
        API["Modulos Fastify (/api/*)<br/>(Obras, Materiais, Estoque, Requisicoes, Ferramentas)"]
        PRISMA["Prisma ORM<br/>(Transacoes ACID + Lock Otimista)"]
    end

    subgraph Dados["Persistencia e Integracao"]
        PG[("PostgreSQL 16<br/>(15 Tabelas + Livro-Razao Imutavel)")]
        CSV["Exportacao CSV<br/>(SIENGE ERP + Relatorio Analitico Engenharia)"]
    end

    UI --> TQ
    UI --> IDB
    IDB <--> SW
    TQ -->|HTTPS JSON| SEC
    SW -->|Background Sync POST| SEC
    SEC --> API
    API --> PRISMA
    PRISMA --> PG
    API --> CSV
```

---

## 2. Modelo de Dados Relacional (15 Entidades Prisma)

O esquema em `backend/prisma/schema.prisma` modela integralmente a operação de canteiro e almoxarifado:

| Domínio | Tabela (`@@map`) | Responsabilidade Principal |
|---|---|---|
| **Acesso e Perfis** | `cargo`, `usuario` | Cargos operacionais e usuários com perfil RBAC (`PerfilUsuario`), `senhaHash` bcrypt e vínculo opcional `obra_id` (lotação fixa). |
| **Estrutura da Obra** | `obra`, `area_obra`, `etapa_area` | Empreendimentos, pavimentos/setores ordenados e etapas de execução (`EM_ANDAMENTO` / `ENCERRADA` com trava de requisição). |
| **Catálogo** | `unidade_medida`, `categoria_material`, `material` | Insumos com código interno obrigatório, `codigo_sienge` opcional, unidade de consumo e conversão opcional de compra (`fator_conversao`). |
| **Ferramentas** | `ferramenta`, `cautela_ferramenta` | Ativos individuais rastreáveis (`DISPONIVEL`, `EMPRESTADO`, `COM_DEFEITO`) e histórico auditável de empréstimo/devolução com teste obrigatório. |
| **Estoque** | `local_estoque`, `estoque_saldo`, `movimentacao_estoque` | Almoxarifados por obra, saldo consolidado com trava otimista (`versao`) e livro-razão estritamente imutável (Kardex). |
| **Requisições** | `requisicao`, `requisicao_item` | Pedidos numerados sequencialmente, status do ciclo de vida, chave de idempotência, controle de retirada e flag `exportada_sienge`. |
| **Orçamento (Flag)** | `orcamento_obra_material` | Limite orçado de material por obra (`T13`), isolado em produção via `FEATURE_ORCAMENTO_ENABLED=false`. |

---

## 3. Perfis de Acesso (RBAC) e Matriz de Permissões

| Módulo / Ação | ADMIN | ALMOXARIFE | ENGENHARIA | ADMINISTRACAO | ENCARREGADO |
|---|:---:|:---:|:---:|:---:|:---:|
| Autenticação (`/auth/login`, `/auth/me`) | Sim | Sim | Sim | Sim | Sim |
| Gestão de Usuários e Cargos | Total | Leitura opções | Leitura opções | Leitura opções | Não |
| Obras, Áreas e Etapas (criar/encerrar) | Total | Leitura | Total | Leitura | Leitura (obra fixa) |
| Catálogo (Materiais, Categorias, Unidades) | Total | Total | Total | Leitura | Leitura |
| Estoque (Saldos, Locais, Entradas/Ajustes) | Total | Total | Leitura | Leitura | Não |
| Criar Requisição de Obra | Sim | Sim | Sim | Sim | Sim (obra fixa) |
| Atender / Dar Baixa em Requisição | Sim | Sim | Não | Não | Não |
| Exportar CSV SIENGE / Analítico Engenharia | Sim | Sim | Sim | Sim | Não |
| Cautela e Devolução de Ferramentas | Total | Total | Leitura | Leitura | Não |
| Orçamento de Obra *(quando flag ativa)* | Total | Leitura | Total | Total | Não |

---

## 4. Fluxos Operacionais Críticos

### 4.1 Fluxo de Requisição e Baixa Atômica no Estoque
1. O **Encarregado** seleciona Área/Pavimento e Etapa (`EM_ANDAMENTO`) na sua obra vinculada e adiciona materiais (filtrados pelo saldo disponível) ou ferramentas.
2. O front-end gera uma `chaveIdempotencia` única. Caso haja queda de rede durante o envio, o pedido não é perdido: entra na fila offline (`IndexedDB + localStorage`) e agenda Background Sync.
3. Ao chegar no servidor, o back-end valida se a obra e a área estão ativas, se a etapa não está `ENCERRADA`, se há saldo físico suficiente e previne duplicidade via `chaveIdempotencia`.
4. No balcão, o **Almoxarife** abre o modal de atendimento, confirma as quantidades entregues (total ou parcial), marca o teste obrigatório se houver ferramenta e informa o nome de quem retirou o insumo.
5. Dentro de uma única transação `prisma.$transaction`:
   - Deduz `estoque_saldo` verificando concorrência;
   - Registra saída imutável `SAIDA_REQ` em `movimentacao_estoque`;
   - Se houver ferramenta, atualiza o status para `EMPRESTADO` e cria registro em `cautela_ferramenta`;
   - Atualiza a requisição para `ATENDIDA` com data, atendente e recebedor.

### 4.2 Operação Offline-First e Sincronização em Segundo Plano (F05, F07, F08)
- **Autenticação Offline:** No primeiro login online bem-sucedido, o app deriva um hash `SHA-256` com `salt` exclusivo por aparelho via Web Crypto API e persiste no storage local. Em subsolos sem sinal, o colaborador autentica localmente sem depender da API.
- **Upload em Segundo Plano (Background Sync):** Ao criar um pedido sem sinal, o app espelha o payload no banco `IndexedDB` (`obras_jooy_offline_db`) e registra a tag `obras-sync-requisicoes` no `SyncManager`. No Chrome/Android, assim que o sinal retorna, `sw-background-sync.js` acorda em background (mesmo com o app fechado), envia `POST /api/requisicoes` com `Idempotency-Key` e reconcilia o estado com o cliente.
- **Fallback Universal (iOS / Safari):** Como o Safari restringe `SyncManager` em background, `useOfflineSync` dispara sincronização imediata nos eventos `online` e `visibilitychange` (ao desbloquear ou focar o app).
- **Download Periódico de Catálogo:** Obras, materiais e ferramentas são atualizados ao focar a tela (se expirado) e a cada **5 minutos** (`INTERVALO_SYNC_CATALOGO_MS`) enquanto o app está aberto, além de registrar `PeriodicSyncManager` (`obras-periodic-catalog-sync`, intervalo mínimo de 12 h) quando autorizado.
- **Instalação Mobile (`F08`):** `usePwaInstallPrompt` analisa `navigator.userAgent` e `display-mode: standalone`, exibindo o card flutuante `PwaInstallBanner` somente em navegadores móveis fora do modo instalado.

---

## 5. Mapa de Documentos Complementares

- **Situação Atual e Apresentação:** [`apresentacao/SITUACAO-VERSAO-APRESENTACAO.md`](apresentacao/SITUACAO-VERSAO-APRESENTACAO.md)
- **Decisões Arquiteturais (ADRs 001–008):** pasta [`arquitetura/`](arquitetura/)
- **Contratos Técnicos (API, PWA Offline, Exportação CSV):** pasta [`contratos/`](contratos/)
- **Guias de Passagem de Bastão, Operação e Homologação:** pasta [`guias/`](guias/)
- **Segurança e Conformidade LGPD:** pasta [`seguranca/`](seguranca/)
- **Processo de Engenharia e Equipe:** pasta [`processo/`](processo/)
- **Levantamento de Requisitos e Evolução:** pasta [`requisitos/`](requisitos/)
