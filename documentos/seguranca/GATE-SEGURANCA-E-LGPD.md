# Gate de Segurança e Conformidade LGPD — Checklist de Produção (12 Itens)

> **CONDIÇÃO PARA OPERAÇÃO OFICIAL EM PRODUÇÃO:**  
> Antes de liberar o sistema **Obras Jooy** para uso oficial diário com dados reais de colaboradores e obras da JOOY Construtora, todos os 12 itens deste gate devem ser revisados e concluídos pelo responsável técnico / administrativo.

---

## Tabela Consolidada de Verificação

| # | Item do Gate | Camada / Origem | Status Atual | Evidência / Responsável |
|---|---|---|---|---|
| **1** | Hospedagem e banco PostgreSQL sob conta institucional dedicada da construtora com 2FA e backups automáticos diários | Infraestrutura (`render.yaml`) | **pendente: Construtora** | Ambiente atual opera em conta de apresentação (Render Free). Migrar para plano pago ou VPS institucional com backup diário. |
| **2** | Rotação de `JWT_SECRET` forte (32+ bytes aleatórios) e proibição de `.env` versionado no Git | Segurança (`backend/src/config/env.ts`) | **feito no código** / **validar na migração** | `.gitignore` protege `.env`; validação Zod exige `JWT_SECRET >= 32 chars`; `render.yaml` usa `generateValue: true`. |
| **3** | Substituição obrigatória de todas as senhas padrão de demonstração (`admin123456`) e remoção de contas fictícias | Acesso (`backend/prisma/seed.ts`) | **pendente: Construtora** | Alterar senhas via painel **Gestão -> Usuários** e definir `ADMIN_PASSWORD` forte no ambiente de produção. |
| **4** | CORS restrito exclusivamente ao domínio oficial do front-end (nunca `*`) e headers Helmet ativos | Segurança (`backend/src/app.ts`) | **feito no código** | `@fastify/cors` restrito a `env.CORS_ORIGIN`; `@fastify/helmet` ativo com CSP em produção. |
| **5** | Proteção contra força bruta e DoS (Rate Limit global 100 req/min, limite restrito em `/auth/login`, `bodyLimit` 1 MB) | Segurança (`backend/src/app.ts`, `usuario.routes.ts`) | **feito no código** | Validado por testes automatizados e auditoria em `VERIFICACAO_SEGURANCA.md`. |
| **6** | Proteção contra SQL Injection e exposição de dados sensíveis (`senhaHash` nunca retornado; queries parametrizadas Prisma) | Segurança (`backend/src/modules/**`) | **feito no código** | 100% Prisma ORM sem `$queryRawUnsafe`; testes em `usuario.spec.ts` garantem ausência de `senhaHash`. |
| **7** | Controle de acesso RBAC validado no servidor em todas as rotas + vínculo fixo Usuário ↔ Obra | Segurança (`auth.ts`, `ADR-003`) | **feito no código** | 129 testes de back-end validam status `401`/`403` para cada perfil. |
| **8** | Autenticação offline segura sem armazenamento de senha em texto claro (hash `SHA-256` + `salt` exclusivo por aparelho) | Segurança PWA (`offlineStorage.ts`) | **feito no código** | Implementado com Web Crypto API e validado em `offlineStorage.spec.ts`. |
| **9** | Desativação dos botões de login rápido de teste (`VITE_EXIBIR_ACESSO_RAPIDO_TESTE=false`) e isolamento do módulo de orçamento (`false`) | Release (`features.ts`, `render.yaml`) | **feito no código** | Configurado como `false` por padrão em `render.yaml` e validado em `LoginPage.spec.tsx`. |
| **10** | Aviso de Privacidade e Uso Interno revisado e aprovado pela administração (base legal: execução de contrato / legítimo interesse operacional) | LGPD (`AVISO-PRIVACIDADE-E-USO-INTERNO.md`) | **feito no documento** / **pendente: Construtora** | Minuta estruturada pronta em `documentos/seguranca/AVISO-PRIVACIDADE-E-USO-INTERNO.md`. |
| **11** | Política de desligamento de colaboradores: inativação imediata (`ativo = false`) revogando acesso sem apagar histórico contábil | LGPD / Auditoria (`usuario.routes.ts`) | **feito no código** / **procedimento interno** | Bloqueio físico de exclusão com histórico (`409`) e bloqueio imediato de login para usuário inativo (`401`). |
| **12** | Homologação final presencial em campo (PC do almoxarifado + celulares Android e iOS em área sem sinal) | QA / Campo (`ROTEIRO-HOMOLOGACAO-E-DEMO.md`) | **pronto para execução** | Seguir o roteiro de 8 passos em `documentos/guias/ROTEIRO-HOMOLOGACAO-E-DEMO.md`. |

---

## Critério para Liberação em Obra Real

1. Concluir os itens pendentes de responsabilidade da construtora (Itens 1, 3, 10 e 12).
2. Confirmar que `npm --prefix backend test` e `npm --prefix frontend test` permanecem 100% verdes.
3. Registrar data e responsável pela homologação antes do início da operação oficial no canteiro.
