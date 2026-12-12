---
numero: 8
titulo: Implantacao em Nuvem via Render Blueprint com Migrations Deterministicas e Seed Idempotente
status: aceito
data: 2026-11-18
autores: ["Equipe Obras Jooy"]
aplica_a: ["render.yaml", "backend/prisma/migrations/**", "backend/prisma/seed.ts"]
tags: ["deploy", "infraestrutura", "render", "migrations", "seed"]
---

# ADR-008 — Implantação em Nuvem via Render Blueprint com Migrations Determinísticas e Seed Idempotente

## Contexto

O projeto precisa operar acessível pela internet para validação em smartphones reais (Android e iOS) no canteiro e na banca de apresentação, utilizando infraestrutura sem custo mensal de servidor para a etapa acadêmica. No plano gratuito do Render, não há acesso interativo ao Shell de produção, e o container Web Service pode hibernar e reiniciar periodicamente.

## Decisão

1. **Infrastructure as Code (`render.yaml`):** todo o provisionamento de nuvem é versionado na raiz do repositório em `render.yaml`, declarando 3 serviços integrados:
   - `obras-jooy-db`: PostgreSQL gerenciado.
   - `obras-jooy-backend`: Web Service Node.js com `buildCommand: npm install && npx prisma generate && npm run build` e `startCommand: npx prisma migrate deploy && npx prisma db seed && npm run start`.
   - `obras-jooy`: Static Site Vite React PWA com regra de *rewrite* `/* -> /index.html` para suporte a rotas SPA.
2. **Separação Estrita entre Migrations (execução única) e Seed (execução idempotente):**
   - Operações estruturais ou limpezas pontuais de produção (como `20261111220000_add_cautela_ferramenta` e `20261118210000_limpar_estoque_e_requisicoes_producao`) são versionadas como **migrations SQL**, executadas uma única vez pelo `prisma migrate deploy` e rastreadas em `_prisma_migrations`.
   - O `backend/prisma/seed.ts` opera exclusivamente com `upsert` e **`update: {}`** (não destrutivo), preservando categorias criadas pelo usuário, alterações de materiais e dados operacionais criados em produção mesmo após reinícios do container.
   - O seed pré-popula os **49 materiais reais da planilha `estoque.xlsx`** vinculados às 15 categorias e 12 unidades de medida, sem criar saldos de estoque ou requisições fictícias.

## Consequências

### Positivas
- Deploy 100% automatizado a cada merge aprovado na branch `main`, sem dependência de acesso manual ao Shell.
- Categorias e registros criados pelos usuários no site nunca são apagados nem sobrescritos em novos deploys.

### Negativas
- No plano gratuito do Render, após 15 minutos de ociosidade o back-end entra em hibernação (*cold start* de ~30–50 segundos na primeira chamada).

### Riscos Mitigados
- Risco de esquema desatualizado em produção mitigado pela execução obrigatória de `prisma migrate deploy` antes do `npm run start`.
- Risco de quebra em compilação TypeScript estrita no servidor mitigado pela validação prévia de `npm run build` em todo PR.
