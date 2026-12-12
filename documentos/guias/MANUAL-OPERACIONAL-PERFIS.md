# Manual Operacional por Perfil — Obras Jooy v1.0

Guia rápido e não-técnico de operação diária para as equipes da **JOOY Construtora** (Canteiro, Almoxarifado, Engenharia e Administração).

---

## 1. Acesso e Instalação no Celular

1. Acesse o endereço oficial do sistema (`https://obras-jooy.onrender.com`) e entre com seu **Login** e **Senha**.
2. **Para instalar como aplicativo no celular:**
   - **Android (Chrome):** toque em **Instalar Aplicativo** no banner superior (ou menu de 3 pontos -> *Adicionar à tela inicial*).
   - **iPhone (Safari):** toque em **Como instalar** no banner superior, depois toque no ícone **Compartilhar** na barra do Safari e selecione **Adicionar à Tela de Início**.
3. **Uso sem internet (subsolo / sem sinal):** após realizar login online ao menos uma vez no aparelho, você pode abrir o app e enviar pedidos mesmo sem internet. Os pedidos ficam guardados com segurança e sobem automaticamente assim que o celular recuperar sinal.

---

## 2. Encarregado de Obras (Canteiro — Mobile)

- **Tela Inicial:** visualize rapidamente quantos pedidos estão *Aguardando Almoxarifado*, quantos foram *Atendidos* e o histórico dos seus pedidos recentes.
- **Criar Novo Pedido:**
  1. Toque em **Novo Pedido de Obra** (sua obra já vem preenchida e travada automaticamente).
  2. Escolha a **Área / Pavimento** e a **Etapa de Execução** em andamento.
  3. Adicione os **Materiais** (buscando por código ou nome) ou **Ferramentas** necessários e informe a quantidade.
  4. Toque em **Enviar Requisição**. Se a etapa estiver *Encerrada* pela Engenharia, o sistema avisará que não é possível solicitar novos itens para aquela fase.

---

## 3. Almoxarife (Balcão e Controle Físico)

- **Atender Requisições:**
  1. Acesse **Requisições** e localize pedidos com status `SOLICITADA`.
  2. Clique em **Atender / Entregar Material**.
  3. Confira ou ajuste a **Quantidade Entregue** (aceita entrega parcial), informe o nome de **quem está retirando** e, se houver ferramenta, marque que foi **testada no balcão**.
  4. Clique em **Confirmar Entrega e Baixar Estoque** — o saldo é debitado na hora e gravado no Kardex.
- **Dar Entrada de Materiais:**
  1. Acesse **Estoque -> Inserir Saldo / Movimentação**.
  2. Busque o insumo no campo pesquisável, selecione o local de estoque, informe quantidade e nota fiscal/observação.
- **Emprestar e Receber Ferramentas:**
  1. Acesse **Ferramentas**.
  2. No empréstimo, confirme obrigatoriamente o **teste na saída**.
  3. Na devolução (exclusiva do almoxarife/admin), confirme obrigatoriamente o **teste no retorno** e sinalize se o equipamento voltou em perfeito estado ou **Com Defeito** (bloqueando novos empréstimos até reparo).

---

## 4. Engenharia e Administração

- **Obras, Áreas e Etapas (`Gestão -> Obras & Áreas`):** cadastre pavimentos/setores e gerencie as etapas de execução. Ao concluir uma fase construtiva, marque a etapa como **Encerrada** para impedir novos pedidos de material para ela.
- **Catálogo de Materiais (`Gestão -> Catálogo de Materiais`):** cadastre insumos com código interno próprio, gerencie categorias (inclusive via atalho `+ Nova categoria`) e preencha o **Código SIENGE** quando disponível.
- **Relatórios e Exportação ERP:** na tela de **Requisições**, utilize **Exportar SIENGE (CSV)** para baixas contábeis e **Relatório Analítico (Engenharia)** para cruzar consumo por período, pavimento, etapa e insumo.

---

## 5. Administrador do Sistema (`ADMIN`)

- Possui acesso completo a todos os módulos acima e ao painel **Gestão -> Usuários**:
  - Cadastrar novos colaboradores definindo **Cargo**, **Perfil** e **Obra Vinculada** (para Encarregados e Almoxarifes).
  - Redefinir senhas em caso de esquecimento.
  - **Inativar** colaboradores desligados (revoga o acesso imediatamente preservando todo o histórico de auditoria das obras).
