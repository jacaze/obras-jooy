---
numero: 3
titulo: Controle de Acesso RBAC em 5 Perfis e Vinculo Fixo Usuario-Obra
status: aceito
data: 2026-11-05
autores: ["Equipe Obras Jooy"]
aplica_a: ["backend/src/shared/middlewares/auth.ts", "backend/src/modules/usuario/**", "frontend/src/components/ProtectedRoute.tsx", "frontend/src/components/Navbar.tsx"]
tags: ["seguranca", "rbac", "usabilidade", "canteiro"]
---

# ADR-003 — Controle de Acesso RBAC em 5 Perfis e Vínculo Fixo Usuário-Obra

## Contexto

Durante a validação com a JOOY Construtora, ficou evidente que cada perfil possui necessidades e níveis de sigilo distintos. Em particular, o **Encarregado de Obras** opera pelo celular no meio do canteiro e não deve visualizar informações administrativas, dados de estoque global, ferramentas de terceiros ou escolher manualmente entre obras que não pertencem à sua lotação — o que gerava erros operacionais e poluição visual.

## Decisão

1. **RBAC Estrito no Back-end e Front-end:** todas as rotas da API exigem JWT válido (`authenticate`) e validação explícita de perfil (`requireRole([...])`) dentre os 5 perfis do enum `PerfilUsuario`: `ADMIN`, `ALMOXARIFE`, `ENGENHARIA`, `ADMINISTRACAO` e `ENCARREGADO`. No front-end, `ProtectedRoute` e `Navbar` espelham essas restrições, ocultando menus não autorizados (como Estoque, Ferramentas e Gestão para `ENCARREGADO`).
2. **Vínculo Fixo Usuário ↔ Obra (`F01`):** adicionada a coluna opcional `obra_id` na tabela `usuario`. Quando um `ENCARREGADO` ou `ALMOXARIFE` possui `obraId` vinculado, o sistema trava automaticamente a obra na criação de requisições e consultas de estoque, removendo a seleção manual.
3. **Tela Inicial Adaptada para Encarregado (`PR #20`):** o dashboard do encarregado exibe exclusivamente um resumo enxuto dos seus pedidos (`Aguardando Almoxarifado`, `Pedidos Atendidos`, `Total`) e acesso rápido de 1 toque para **Novo Pedido de Obra**.
4. **Integridade Histórica na Gestão de Usuários:** usuários que já participaram de requisições ou movimentações não podem ser excluídos fisicamente (HTTP `409 Conflict`), devendo ser inativados (`ativo = false`) para revogar login mantendo a rastreabilidade histórica.

**Opções descartadas:**
- *Controle de permissão apenas no front-end:* vulnerável a chamadas diretas via API.
- *Permitir seleção livre de obra para encarregados:* alto risco de lançar consumo de material na obra errada.

## Consequências

### Positivas
- Menor privilégio garantido na camada de API (mesmo que alguém manipule o navegador, o back-end retorna `403 Forbidden`).
- Redução drástica de toques e erros humanos na abertura de pedidos no canteiro.

### Negativas
- Caso um encarregado seja transferido de canteiro, o Administrador precisa atualizar o campo `obraId` no cadastro do usuário.

### Riscos Mitigados
- Vazamento de visão gerencial para perfis operacionais bloqueado tanto em tela quanto nas rotas da API.
