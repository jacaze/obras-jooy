---
numero: 1
titulo: Arquitetura Monorepo TypeScript com Fastify, Prisma ORM, PostgreSQL e React PWA
status: aceito
data: 2026-10-27
autores: ["Equipe Obras Jooy"]
aplica_a: ["backend/**", "frontend/**", "docker-compose.yml"]
tags: ["arquitetura", "monorepo", "stack", "typescript"]
---

# ADR-001 — Arquitetura Monorepo TypeScript com Fastify, Prisma ORM, PostgreSQL e React PWA

## Contexto

O sistema de almoxarifado e controle de canteiro da JOOY Construtora precisa atender dois perfis distintos de uso: operação intensiva em desktop/tablet no almoxarifado e escritório de engenharia, e operação móvel em celular pelos encarregados de obra em campo. A equipe necessita de alta produtividade, tipagem forte ponta a ponta, facilidade de testes automatizados e custo zero de hospedagem para homologação e apresentação.

## Decisão

Adotamos um repositório monorepo dividido em `backend/` e `frontend/`, utilizando **TypeScript estrito** em toda a stack:

- **Back-end:** Node.js 20+ com **Fastify** (baixo overhead de memória e validação nativa), **Zod** para contratos de entrada, **Prisma ORM** sobre **PostgreSQL 16** com migrations SQL versionadas e **Swagger/OpenAPI 3.0** integrado.
- **Front-end:** **React 18** com **Vite**, **TanStack Query** (cache reativo), **Axios** (interceptors JWT), **Tailwind CSS** com Design System próprio (*Obras*) e **vite-plugin-pwa** (Workbox) para instalação mobile sem necessidade de lojas de aplicativos (App Store / Play Store).
- **Testes:** **Vitest** unificado no back-end (Fastify Inject) e no front-end (Testing Library + jsdom).

**Opções descartadas:**
- *Aplicativo nativo separado (Android/iOS):* dobraria o custo de manutenção e exigiria contas pagas de publicação na Apple Developer e Google Play.
- *Stack heterogênea (Java/Spring no back-end + JS no front-end):* maior consumo de memória RAM (inviável no plano gratuito do Render de 512 MB) e menor compartilhamento de cultura de tipagem e testes.

## Consequências

### Positivas
- Unificação de linguagem (TypeScript) reduz atrito entre back-end, front-end e testes automatizados.
- Baixo consumo de memória do Fastify permite operação estável em ambientes enxutos de nuvem.
- PWA garante acesso imediato em Android, iOS e Desktop a partir de uma única base de código.

### Negativas
- O ecossistema PWA no iOS possui restrições impostas pela Apple (como ausência de `Background Sync` com app totalmente fechado), exigindo estratégias de fallback documentadas no ADR-005.

### Riscos Mitigados
- Risco de regressão mitigado pela suíte unificada de 227 testes automatizados (`129 backend + 98 frontend`).
- Risco de deriva de banco mitigado por 13 migrations SQL determinísticas gerenciadas pelo Prisma Migrate.
