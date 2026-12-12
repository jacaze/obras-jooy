# Guia de Passagem de Bastão e Continuidade — JOOY Construtora / SENAI (Obras Jooy v1.0)

Este documento é o **ponto de entrada único** para a equipe de TI da **JOOY Construtora** ou docentes/alunos do **SENAI** assumirem a operação, a infraestrutura em nuvem, a manutenção e a evolução do sistema **Obras Jooy v1.0** com total autonomia.

---

## 1. Trilha de Leitura por Perfil

| Perfil | Leia primeiro | Objetivo |
|---|---|---|
| **Diretoria / Coordenação / Banca** | [Situação do Projeto](../apresentacao/SITUACAO-VERSAO-APRESENTACAO.md) e `MANUAL_DE_ENGENHARIA_E_EXECUCAO_OBRAS_JOOY.pdf` | Visão geral da entrega, decisões arquiteturais, testes e riscos aceitos. |
| **TI / Desenvolvimento** | [Documentação Técnica](../README.md), `GUIA_DIDATICO_BASE_DE_CODIGO_OBRAS_JOOY.pdf`, [ADRs](../arquitetura/ADR-001-arquitetura-monorepo-fastify-prisma-react.md) e [Contrato API](../contratos/CONTRATO-API-REST.md) | Entender arquitetura, rotas, livro-razão, Service Worker e testes automatizados. |
| **Implantação / Homologação** | [Roteiro de Homologação e Demo](ROTEIRO-HOMOLOGACAO-E-DEMO.md) e `GUIA_OPERACIONAL_E_ONBOARDING_OBRAS_JOOY.pdf` | Validar fluxos online, offline no celular (Android/iOS), cautela e exportação CSV. |
| **Segurança / DPO (LGPD)** | [Gate de Segurança e LGPD (12 itens)](../seguranca/GATE-SEGURANCA-E-LGPD.md) e [Aviso de Privacidade](../seguranca/AVISO-PRIVACIDADE-E-USO-INTERNO.md) | Fechar os requisitos de produção antes de operar com colaboradores reais em larga escala. |
| **Almoxarifado / Engenharia / Canteiro** | [Manual Operacional por Perfil](MANUAL-OPERACIONAL-PERFIS.md) | Operação diária de pedidos, baixas, entradas, ferramentas e relatórios. |

---

## 2. Itens Fora do Git (Segredos e Variáveis de Produção)

Por segurança, **nenhum segredo é versionado no Git**. Ao migrar para a conta institucional da construtora, provisione:

1. **`backend/.env` (ou Variáveis do Web Service no Render):**
   - `DATABASE_URL`: string de conexão PostgreSQL 16 (SSL habilitado em nuvem).
   - `JWT_SECRET`: segredo aleatório forte com mínimo de 32 caracteres (no `render.yaml`, `generateValue: true` gera automaticamente).
   - `CORS_ORIGIN`: URL exata do front-end em produção (ex.: `https://obras-jooy.onrender.com`), nunca `*`.
   - `ADMIN_LOGIN`, `ADMIN_PASSWORD`, `ADMIN_NOME`: credencial inicial do administrador.
   - `FEATURE_ORCAMENTO_ENABLED`: `"false"` (ou `"true"` caso a construtora deseje reativar o módulo `T13`).
2. **`frontend/.env` (ou Variáveis do Static Site no Render):**
   - `VITE_API_URL`: URL completa da API terminando em `/api` (ex.: `https://obras-jooy-backend.onrender.com/api` — atenção para não duplicar `https://`).
   - `VITE_FEATURE_ORCAMENTO`: `"false"` (sincronizado com o back-end).
   - `VITE_EXIBIR_ACESSO_RAPIDO_TESTE`: `"false"` em produção (mantém botões de demonstração ocultos na tela de login).

---

## 3. Implantação do Zero na Nuvem (Render Blueprint)

O arquivo [`render.yaml`](../../render.yaml) na raiz do repositório automatiza a criação de toda a infraestrutura:

### Passo 1 — Provisionamento via Blueprint
1. Crie uma conta institucional no [Render](https://render.com) conectada ao repositório GitHub da construtora.
2. Clique em **New -> Blueprint** e selecione o repositório `obras-jooy`.
3. O Render lerá `render.yaml` e criará automaticamente:
   - Banco de Dados PostgreSQL (`obras-jooy-db`);
   - Web Service Back-end (`obras-jooy-backend`) com build `npm install && npx prisma generate && npm run build` e start `npx prisma migrate deploy && npx prisma db seed && npm run start`;
   - Static Site Front-end (`obras-jooy`) com build `npm install && npm run build`, pasta `./dist` e rewrite SPA `/* -> /index.html`.

### Passo 2 — Verificação de Variáveis de Ambiente
1. Confirme no serviço `obras-jooy-backend` que `CORS_ORIGIN` aponta exatamente para a URL pública do Static Site.
2. Confirme no serviço `obras-jooy` que `VITE_API_URL` aponta para `<url-do-backend>/api`.
3. No primeiro deploy, as 13 migrations Prisma serão aplicadas automaticamente e o `seed.ts` cadastrará cargos, obra base, unidades de medida, 15 categorias e os **49 materiais iniciais da planilha `estoque.xlsx`** (com estoque zerado pronto para inventário real).

### Passo 3 — Migração para Plano Pago / Backup (Produção Real)
- No plano gratuito do Render, o Web Service hiberna após 15 min de ociosidade e o banco gratuito tem validade limitada.
- Para uso diário em canteiro real, promova `obras-jooy-db` e `obras-jooy-backend` para plano pago (Starter ou superior) com **backups automáticos diários habilitados** (ou hospede em VPS/Docker institucional com `pg_dump` agendado).

---

## 4. Implantação Local (Desenvolvimento e Apresentação)

```bash
# 1. Subir PostgreSQL 16 (porta 5433)
docker compose up -d

# 2. Configurar e subir Back-end (porta 8080)
cd backend
cp .env.example .env
npm ci
npx prisma migrate deploy
npx prisma db seed
npm run dev

# 3. Em outro terminal, configurar e subir Front-end (porta 5173)
cd frontend
cp .env.example .env
npm ci
npm run dev
```

- **Aplicação Web:** `http://localhost:5173`
- **Health Check API:** `http://localhost:8080/api/health`
- **Swagger OpenAPI:** `http://localhost:8080/api/docs`

---

## 5. Como Evoluir o Catálogo, Migrations e Feature Flags

| Alteração Desejada | Procedimento Seguro |
|---|---|
| **Alterar tabela no banco** | Editar `backend/prisma/schema.prisma` -> gerar migration via `npx prisma migrate dev --name descricao` -> nunca editar migrations já aplicadas em produção. |
| **Adicionar/editar categorias ou materiais em produção** | Fazer diretamente pela tela **Gestão -> Catálogo de Materiais** no site. O `seed.ts` usa `upsert` com `update: {}`, preservando integralmente tudo o que for criado no site. |
| **Reativar módulo de Orçamento de Obra (`T13`)** | Alterar `FEATURE_ORCAMENTO_ENABLED=true` (back-end) e `VITE_FEATURE_ORCAMENTO=true` (front-end) e disparar novo deploy. |
| **Atualizar ícones ou identidade visual PWA** | Atualizar `frontend/public/logo-icon.png`, `favicon.png`, `favicon.svg` e `pwa-icon.svg` (mantendo PNG rasterizado para `apple-touch-icon` no iOS). |

---

## 6. Regras Inegociáveis de Manutenção

1. **Nunca permitir alteração ou exclusão direta na tabela `movimentacao_estoque`** — correções contábeis devem sempre gerar lançamento do tipo `ESTORNO` (ADR-002).
2. **Nunca expor `senhaHash` em respostas HTTP ou logs** e nunca commitar arquivos `.env` no repositório.
3. **Nunca fazer push direto na `main`** — trabalhar sempre em branch dedicada (`feature/...` ou `fix/...`), rodar `npm --prefix backend test`, `npm --prefix frontend test`, `npm --prefix backend run build` e `npm --prefix frontend run build`, e submeter Pull Request para revisão.
4. **Manter `pt-safe` no `<header>` da `Navbar` e `apple-touch-icon` em PNG** para compatibilidade visual em iPhones com Notch / Dynamic Island.
5. **Validar sempre `testadoNaSaida` e `testadoNoRetorno`** no ciclo de cautela de ferramentas (ADR-006).
