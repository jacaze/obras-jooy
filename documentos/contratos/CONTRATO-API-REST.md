# Contrato da API REST — Obras Jooy v1.0

Este documento formaliza o contrato HTTP entre o cliente front-end (`frontend/src/api/client.ts`), o Service Worker (`sw-background-sync.js`) e o servidor Fastify (`backend/src/modules/`).

**Base URL Local:** `http://localhost:8080/api`  
**Base URL Produção (Render):** `https://obras-jooy-backend.onrender.com/api`  
**Documentação OpenAPI / Swagger:** `/api/docs`

---

## 1. Padrões Globais de Requisição e Resposta

### Cabeçalhos Suportados (CORS)
- `Content-Type: application/json`
- `Authorization: Bearer <token_jwt>` (obrigatório em todas as rotas exceto `/health` e `/auth/login`)
- `Idempotency-Key: <chave_unica>` (usado em criação de requisições e movimentações para evitar duplicidade em retentativas offline)

### Formato Padronizado de Erro (`errorHandler.ts`)
- **Erro de Validação (Zod — HTTP 400):**
  ```json
  {
    "erro": "Dados invalidos",
    "campos": {
      "campo": "Mensagem de validacao"
    }
  }
  ```
- **Erros de Domínio / Segurança (`AppError` — HTTP 401, 403, 404, 409, 422):**
  ```json
  {
    "erro": "Mensagem descritiva da regra violada"
  }
  ```
- **Erro Interno Inesperado (HTTP 500):**
  ```json
  {
    "erro": "Erro interno do servidor"
  }
  ```
  *(Stack traces nunca são vazados na resposta HTTP.)*

---

## 2. Catálogo Completo de Endpoints (57 Rotas)

### Saúde do Serviço
| Método | Rota | Acesso | Descrição |
|---|---|---|---|
| `GET` | `/api/health` | Público | Verifica disponibilidade da API e versão ativa |

### Autenticação, Cargos e Usuários
| Método | Rota | Perfis Permitidos | Descrição |
|---|---|---|---|
| `POST` | `/api/auth/login` | Público (Rate Limited) | Autentica usuário (`login`, `senha`) e retorna JWT HS256 + dados do usuário (sem `senhaHash`) |
| `GET` | `/api/auth/me` | Autenticado | Retorna perfil, cargo e obra vinculada do usuário logado |
| `GET` | `/api/cargos` | Autenticado | Lista cargos cadastrados (`?somenteAtivos=true`) |
| `POST` | `/api/cargos` | `ADMIN` | Cadastra novo cargo |
| `PATCH` | `/api/cargos/:id/situacao` | `ADMIN` | Ativa ou inativa cargo |
| `GET` | `/api/usuarios/opcoes` | Autenticado | Lista simplificada de colaboradores ativos para seleção de cautela |
| `GET` | `/api/usuarios` | `ADMIN` | Lista todos os usuários com cargo e obra vinculada |
| `POST` | `/api/usuarios` | `ADMIN` | Cria novo usuário com hash bcrypt e vínculo opcional `obraId` |
| `PATCH` | `/api/usuarios/:id` | `ADMIN` | Atualiza nome, login, perfil, cargo e obra vinculada |
| `PATCH` | `/api/usuarios/:id/situacao` | `ADMIN` | Ativa ou inativa usuário (revoga login sem perder histórico) |
| `PATCH` | `/api/usuarios/:id/senha` | `ADMIN` | Redefine senha de um usuário |
| `DELETE` | `/api/usuarios/:id` | `ADMIN` | Exclui usuário sem histórico (retorna `409 Conflict` se houver vínculos) |

### Obras, Áreas / Pavimentos e Etapas de Execução
| Método | Rota | Perfis Permitidos | Descrição |
|---|---|---|---|
| `GET` | `/api/obras` | Autenticado | Lista empreendimentos (`?somenteAtivas=true`) |
| `GET` | `/api/obras/:id` | Autenticado | Detalha obra e áreas vinculadas |
| `POST` | `/api/obras` | `ADMIN`, `ENGENHARIA` | Cadastra nova obra com código único |
| `PATCH` | `/api/obras/:id` | `ADMIN`, `ENGENHARIA` | Atualiza dados da obra |
| `PATCH` | `/api/obras/:id/situacao` | `ADMIN`, `ENGENHARIA` | Ativa ou inativa obra |
| `GET` | `/api/obras/:obraId/areas` | Autenticado | Lista áreas/pavimentos ordenados com etapas |
| `POST` | `/api/obras/:obraId/areas` | `ADMIN`, `ENGENHARIA` | Cria nova área/pavimento na obra |
| `PATCH` | `/api/areas/:id` | `ADMIN`, `ENGENHARIA` | Edita nome ou ordem da área |
| `PATCH` | `/api/areas/:id/situacao` | `ADMIN`, `ENGENHARIA` | Ativa ou inativa área |
| `DELETE` | `/api/areas/:id` | `ADMIN`, `ENGENHARIA` | Exclui área sem requisições vinculadas |
| `GET` | `/api/areas/:areaId/etapas` | Autenticado | Lista etapas da área (`?status=EM_ANDAMENTO\|ENCERRADA`) |
| `POST` | `/api/areas/:areaId/etapas` | `ADMIN`, `ENGENHARIA` | Cria etapa de execução na área |
| `PATCH` | `/api/etapas/:id` | `ADMIN`, `ENGENHARIA` | Edita nome ou ordem da etapa |
| `PATCH` | `/api/etapas/:id/status` | `ADMIN`, `ENGENHARIA` | Altera status (`EM_ANDAMENTO` ↔ `ENCERRADA`, travando novos pedidos) |
| `DELETE` | `/api/etapas/:id` | `ADMIN`, `ENGENHARIA` | Exclui etapa sem requisições vinculadas |

### Catálogo de Materiais, Categorias e Unidades
| Método | Rota | Perfis Permitidos | Descrição |
|---|---|---|---|
| `GET` | `/api/unidades-medida` | Autenticado | Lista unidades com contagem de materiais vinculados |
| `POST` | `/api/unidades-medida` | `ADMIN`, `ENGENHARIA`, `ALMOXARIFE` | Cria unidade de medida (`sigla`, `descricao`) |
| `PATCH` | `/api/unidades-medida/:id` | `ADMIN`, `ENGENHARIA`, `ALMOXARIFE` | Atualiza descrição da unidade |
| `DELETE` | `/api/unidades-medida/:id` | `ADMIN`, `ENGENHARIA`, `ALMOXARIFE` | Exclui unidade sem materiais vinculados (`409` se vinculada) |
| `GET` | `/api/categorias-material` | Autenticado | Lista categorias com contagem de materiais |
| `POST` | `/api/categorias-material` | `ADMIN`, `ENGENHARIA`, `ALMOXARIFE` | Cria nova categoria de material |
| `PATCH` | `/api/categorias-material/:id` | `ADMIN`, `ENGENHARIA`, `ALMOXARIFE` | Renomeia categoria |
| `DELETE` | `/api/categorias-material/:id` | `ADMIN`, `ENGENHARIA`, `ALMOXARIFE` | Exclui categoria sem materiais vinculados |
| `GET` | `/api/materiais` | Autenticado | Lista materiais com filtros (`?busca=`, `?categoriaId=`, `?somenteAtivos=`) |
| `GET` | `/api/materiais/:id` | Autenticado | Detalha material, categoria e unidades |
| `POST` | `/api/materiais` | `ADMIN`, `ENGENHARIA`, `ALMOXARIFE` | Cadastra insumo (`codigo` obrigatório, `codigoSienge` e conversão opcionais) |
| `PATCH` | `/api/materiais/:id` | `ADMIN`, `ENGENHARIA`, `ALMOXARIFE` | Atualiza cadastro do material |
| `PATCH` | `/api/materiais/:id/situacao` | `ADMIN`, `ENGENHARIA`, `ALMOXARIFE` | Ativa ou desativa material |

### Estoque Físico e Livro-Razão (Kardex)
| Método | Rota | Perfis Permitidos | Descrição |
|---|---|---|---|
| `GET` | `/api/locais-estoque` | Autenticado (exceto `ENCARREGADO`) | Lista almoxarifados/locações por obra |
| `POST` | `/api/locais-estoque` | `ADMIN`, `ALMOXARIFE`, `ENGENHARIA` | Cria local de estoque vinculado à obra |
| `PATCH` | `/api/locais-estoque/:id` | `ADMIN`, `ALMOXARIFE`, `ENGENHARIA` | Atualiza nome do local |
| `PATCH` | `/api/locais-estoque/:id/situacao` | `ADMIN`, `ALMOXARIFE`, `ENGENHARIA` | Ativa ou inativa local de estoque |
| `DELETE` | `/api/locais-estoque/:id` | `ADMIN`, `ALMOXARIFE`, `ENGENHARIA` | Exclui local sem saldos ou movimentações |
| `GET` | `/api/estoque/saldos` | Autenticado | Consulta saldos disponíveis por obra/local/material |
| `GET` | `/api/estoque/movimentacoes` | Autenticado (exceto `ENCARREGADO`) | Consulta extrato imutável (Kardex) com filtros |
| `POST` | `/api/estoque/movimentacoes` | `ADMIN`, `ALMOXARIFE` | Registra entrada, devolução, ajuste ou estorno com atualização atômica de saldo |

### Requisições de Obra e Exportações
| Método | Rota | Perfis Permitidos | Descrição |
|---|---|---|---|
| `GET` | `/api/requisicoes` | Autenticado | Lista requisições (`ENCARREGADO` visualiza apenas suas próprias) |
| `GET` | `/api/requisicoes/:id` | Autenticado | Detalha itens, status e histórico da requisição |
| `POST` | `/api/requisicoes` | Autenticado | Cria pedido validando etapa ativa, saldo disponível e `chaveIdempotencia` |
| `PATCH` | `/api/requisicoes/:id/atender` | `ADMIN`, `ALMOXARIFE` | Confirma entrega total/parcial, baixa estoque atomicamente e gera cautela de ferramenta |
| `PATCH` | `/api/requisicoes/:id/cancelar` | Solicitante, `ADMIN`, `ALMOXARIFE` | Cancela requisição pendente |
| `POST` | `/api/requisicoes/exportar-sienge` | `ADMIN`, `ALMOXARIFE`, `ENGENHARIA`, `ADMINISTRACAO` | Gera CSV de baixas para o SIENGE e marca `exportadaSienge = true` |
| `POST` | `/api/requisicoes/exportar-analitico` | `ADMIN`, `ALMOXARIFE`, `ENGENHARIA`, `ADMINISTRACAO` | Gera relatório analítico CSV com filtros por período, obra, área, etapa, status e insumo |

### Ferramentas e Cautela Digital
| Método | Rota | Perfis Permitidos | Descrição |
|---|---|---|---|
| `GET` | `/api/ferramentas` | Autenticado | Lista ferramentas (`?status=`, `?somenteAtivas=`) |
| `GET` | `/api/ferramentas/:id` | Autenticado | Detalha ferramenta e cautela ativa |
| `GET` | `/api/ferramentas/:id/cautelas` | Autenticado | Lista histórico completo de cautelas do equipamento |
| `POST` | `/api/ferramentas` | `ADMIN`, `ALMOXARIFE`, `ENGENHARIA` | Cadastra ferramenta com código patrimonial único |
| `PATCH` | `/api/ferramentas/:id` | `ADMIN`, `ALMOXARIFE`, `ENGENHARIA` | Atualiza dados ou situação da ferramenta |
| `POST` | `/api/ferramentas/:id/emprestimo` | `ADMIN`, `ALMOXARIFE` | Registra empréstimo com `testadoNaSaida` obrigatório |
| `POST` | `/api/ferramentas/:id/devolucao` | `ADMIN`, `ALMOXARIFE` | Registra devolução exclusiva do almoxarife com `testadoNoRetorno` obrigatório e flag `comDefeito` |

### Orçamento de Obra *(Isolado via `FEATURE_ORCAMENTO_ENABLED`)*
| Método | Rota | Perfis Permitidos | Descrição |
|---|---|---|---|
| `GET` | `/api/orcamentos-obra/limites` | Autenticado | Consulta limites orçados por obra |
| `GET` | `/api/orcamentos-obra` | `ADMIN`, `ENGENHARIA`, `ADMINISTRACAO` | Painel consolidado orçado vs. consumido |
| `POST` | `/api/orcamentos-obra` | `ADMIN`, `ENGENHARIA`, `ADMINISTRACAO` | Cadastra limite de material por obra |
| `PATCH` | `/api/orcamentos-obra/:id` | `ADMIN`, `ENGENHARIA`, `ADMINISTRACAO` | Atualiza teto orçado |
| `DELETE` | `/api/orcamentos-obra/:id` | `ADMIN`, `ENGENHARIA`, `ADMINISTRACAO` | Remove limite orçado |
