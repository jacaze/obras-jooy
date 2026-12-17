# Pacote de Entrega — Obras Jooy · Almoxarifado & Canteiro v1.0 (JOOY Construtora + SENAI)

Este pacote reúne **toda a documentação técnica, arquitetural, operacional, de segurança e de implantação** necessária para consultar o projeto, homologar o aplicativo no computador e celular (Android e iOS), assumir a infraestrutura em nuvem (Render + PostgreSQL) e continuar a evolução do sistema **Obras Jooy v1.0**.

---

## Equipe do Projeto

- **Guilherme da Silva Garcia**
- **João Vitor Braun**
- **Kelven Ribas Pedroso**
- **Brummel Lucas da Cunha**
- **Lucas Cauã Ortiz Coxeo**

---

## Estrutura das Pastas do Pacote de Entrega

| Pasta / Arquivo | Para quem | O que contém |
|---|---|---|
| **`01-apresentacao-e-manuais-pdf/`** | Coordenação / Banca / Gestão | 3 manuais técnicos e didáticos em **PDF** prontos para leitura e impressão + resumo executivo consolidado (`SITUACAO-VERSAO-APRESENTACAO.md`). |
| **`02-documentacao-tecnica-e-seguranca/`** | TI, Engenharia, Almoxarifado e Auditoria | Documentação completa: **Documentação Técnica (`README.md`)**, **Guia de Passagem de Bastão**, **Manual Operacional por Perfil**, **Roteiro de Homologação e Demonstração**, **Gate de Segurança e LGPD (12 itens)**, **Aviso de Privacidade e Uso Interno**, **8 ADRs (`001`–`008`)**, **3 Contratos Técnicos**, **Requisitos** e **Processo/Equipe**. |
| **`03-identidade-visual-e-deploy/`** | Infraestrutura / Comunicação | Logotipos oficiais do sistema (`logo-icon.png`, `logo-completa.jpg`, `favicon.svg`, `pwa-icon.svg`), Blueprint de infraestrutura em nuvem (`render.yaml`) e `docker-compose.yml` para ambiente local. |
| **`04-codigo-fonte-completo/`** | Equipe de Desenvolvimento | Repositório completo e limpo (`backend/` + `frontend/` + `documentos/`), pronto para instalar, rodar todos os **227 testes automatizados** (`129 backend + 98 frontend`) e gerar build de produção. |

---

## Por Onde Começar (Trilha por Perfil)

1. **Gestão / Coordenação / Banca Avaliadora:** comece por `apresentacao/SITUACAO-VERSAO-APRESENTACAO.md` e pelo PDF `MANUAL_DE_ENGENHARIA_E_EXECUCAO_OBRAS_JOOY.pdf`.
2. **TI / Desenvolvedores:** abra `README.md` (documentação técnica completa), o PDF `GUIA_DIDATICO_BASE_DE_CODIGO_OBRAS_JOOY.pdf` e `guias/PASSAGEM-DE-BASTAO-JOOY-SENAI.md`.
3. **Homologação / Testes em Campo (PC e Celular):** siga `guias/ROTEIRO-HOMOLOGACAO-E-DEMO.md` e o PDF `GUIA_OPERACIONAL_E_ONBOARDING_OBRAS_JOOY.pdf`.
4. **Segurança / Privacidade (LGPD):** revise `seguranca/GATE-SEGURANCA-E-LGPD.md` (12 itens de homologação antes da operação oficial) e `seguranca/AVISO-PRIVACIDADE-E-USO-INTERNO.md`.
5. **Almoxarifado, Engenharia e Encarregados:** consulte `guias/MANUAL-OPERACIONAL-PERFIS.md` (guia direto por função no canteiro).

---

## Início Rápido para Desenvolvedores

Pré-requisitos: **Node.js 20+**, **npm 10+** e **Docker / Docker Compose** (PostgreSQL 16).

```bash
# 1. Subir PostgreSQL 16 local (porta 5433)
docker compose up -d

# 2. Instalar dependencias, aplicar migrations, popular catalogo e testar o Backend (129 testes)
cd backend
cp .env.example .env
npm ci
npx prisma migrate deploy
npx prisma db seed
npm test

# 3. Instalar dependencias, testar (98 testes) e compilar o Frontend PWA
cd ../frontend
cp .env.example .env
npm ci
npm test
npm run build
```

---

## Ambientes de Produção (Render)

| Serviço | URL / Recurso | Tecnologia |
|---|---|---|
| **Aplicação Web / PWA (Front-end)** | `https://obras-jooy.onrender.com` | React 18 + Vite + Tailwind + Workbox PWA |
| **API REST (Back-end)** | `https://obras-jooy-backend.onrender.com/api` | Node.js 20 + Fastify + Prisma ORM + Zod |
| **Banco de Dados** | `obras-jooy-db` (Render Managed PostgreSQL) | PostgreSQL 16 com 13 migrations versionadas |

---

## Avisos Importantes de Segurança

- **Nenhum segredo ou credencial real acompanha este pacote.** Arquivos `.env` são ignorados pelo `.gitignore`; configure `JWT_SECRET` (32+ caracteres), `DATABASE_URL` e senhas de produção diretamente nas variáveis de ambiente do Render ou servidor institucional.
- **Troca obrigatória de senhas padrão:** o seed inicial cria contas de demonstração (`admin`, `almoxarife`, `encarregado`, `engenharia`, `administracao`) com senha padrão apenas para ambiente de apresentação. Antes de liberar para obra real, execute o checklist em `seguranca/GATE-SEGURANCA-E-LGPD.md`.
- **Módulo de Orçamento isolado por Feature Flag:** o módulo `T13` (Orçamento de Obra) permanece preservado no código-fonte, mas desabilitado em produção (`FEATURE_ORCAMENTO_ENABLED=false` e `VITE_FEATURE_ORCAMENTO=false`) conforme alinhamento com a construtora.
