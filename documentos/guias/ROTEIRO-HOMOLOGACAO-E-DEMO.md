# Roteiro de Homologação e Demonstração Ponta a Ponta — Obras Jooy v1.0

Este roteiro passo a passo permite validar todas as funcionalidades críticas do sistema em computador e smartphone (Android e iOS), tanto para homologação técnica quanto para apresentação à banca / diretoria da JOOY Construtora.

---

## 1. Pré-Check do Ambiente

1. Confirmar que o serviço no Render está online: acessar `https://obras-jooy-backend.onrender.com/api/health` e verificar retorno `{"status":"UP", ...}`. *(No plano gratuito, aguarde ~30s se o container estava hibernando).*
2. Abrir o aplicativo em `https://obras-jooy.onrender.com` no computador (perfil `admin` ou `almoxarife`) e no celular (perfil `encarregado`).
3. Confirmar localmente (opcional na banca) que toda a suíte automatizada está 100% verde:
   ```bash
   npm --prefix backend test    # 129 testes verdes
   npm --prefix frontend test   # 98 testes verdes
   ```

---

## 2. Roteiro de Demonstração (10 Passos)

### Passo 1 — Detecção Mobile e Instalação PWA (`F08`)
- Abrir `https://obras-jooy.onrender.com` pelo navegador do celular (Safari no iPhone ou Chrome no Android).
- **Verificação esperada:** o banner flutuante compacto **"Instale o aplicativo Obras Jooy"** aparece no topo sem esticar a tela de Login.
  - No **Android**, tocar em **Instalar Aplicativo** (ou menu -> *Adicionar à tela inicial*).
  - No **iPhone**, tocar em **Como instalar** -> seguir *Compartilhar -> Adicionar à Tela de Início*.
- Abrir o app pelo ícone recém-criado na Tela de Início: o banner desaparece automaticamente (`display-mode: standalone`) e o cabeçalho respeita o topo da tela (`pt-safe`).

### Passo 2 — Cadastro e Entrada de Material no Estoque (`T07`, `T08`, `F03`)
- Entrar como **Administrador** (`admin`) ou **Almoxarife** (`almoxarife`).
- Acessar **Gestão -> Catálogo de Materiais**: mostrar os 49 insumos importados da planilha `estoque.xlsx` e as categorias criadas (demonstrar que `codigoSienge` é opcional).
- Acessar **Estoque -> Inserir Saldo / Movimentação**: usar o seletor com busca pesquisável (`PR #18`) para localizar um material (ex.: `MAT-034 - Sika AnchorFix` ou `MAT-035 - Selante PU`), dar entrada de `50 UN` no *Almoxarifado Central - JOOY-01* com documento `NF-1001`.
- **Verificação esperada:** saldo aparece imediatamente na aba **Saldos** e a entrada imutável aparece na aba **Extrato (Kardex)**.

### Passo 3 — Governança por Etapas de Execução (`F02`)
- Acessar **Gestão -> Obras & Áreas -> Residencial Jooy Reserva -> Térreo / Acesso**.
- Mostrar que a etapa **Fundação e Baldrames** está marcada como `ENCERRADA` e **Alvenaria Estrutural** está `EM_ANDAMENTO`.

### Passo 4 — Operação do Encarregado no Celular (`F01`, `PR #20`)
- No celular, entrar como **Encarregado** (`encarregado`).
- **Verificação esperada:**
  - Menu enxuto sem abas de Estoque, Ferramentas ou Gestão.
  - Tela inicial exibe apenas **Resumo dos Meus Pedidos** e botão **Novo Pedido de Obra**.
  - Ao abrir **Novo Pedido**, a obra já vem travada em `JOOY-01 - Residencial Jooy Reserva (Fixa)`.
  - Ao tentar selecionar a etapa `Fundacao e Baldrames (Encerrada - Bloqueada)`, o sistema exibe o aviso de bloqueio e desabilita o envio.
  - Selecionar `Alvenaria Estrutural`, adicionar `10 UN` do material inserido no Passo 2 e enviar.

### Passo 5 — Modo Offline e Sincronização em Segundo Plano (`F05`, `F07`, `PR #19`)
- Ainda no celular (já autenticado), ativar o **Modo Avião** (sem Wi-Fi e sem 4G).
- **Teste de Login Offline (opcional):** sair e entrar novamente com `encarregado` e a mesma senha — o login autentica localmente via hash `SHA-256` exibindo a faixa **Modo Offline**.
- Criar uma nova requisição offline de `5 UN` do mesmo material.
- **Verificação esperada:** o pedido é salvo instantaneamente no aparelho com status `PENDENTE_SINCRONIZACAO`, gravado no `IndexedDB` e agendado na tag `obras-sync-requisicoes`.
- Desativar o **Modo Avião**:
  - No **Android/Chrome**, o Service Worker envia em segundo plano mesmo minimizando/fechando o app.
  - No **iOS/Safari**, ao focar o app ou recuperar sinal, o envio dispara automaticamente sem duplicação (`Idempotency-Key`).

### Passo 6 — Atendimento no Balcão e Baixa Atômica (`T12`, `PR #30`)
- Como **Almoxarife** (no PC ou celular), abrir **Requisições** e clicar em **Atender / Entregar Material** na requisição pendente.
- Confirmar a quantidade entregue (ex.: entrega parcial de `8 UN` dos `10 UN` solicitados), preencher **Retirado por** (ex.: *João Pereira - Pedreiro*) e clicar em **Confirmar Entrega e Baixar Estoque**.
- **Verificação esperada:** botões bem enquadrados no mobile; status muda para `ATENDIDA`; saldo de estoque é debitado atomicamente (`50 -> 42 UN`) e uma movimentação `SAIDA_REQ` imutável é gravada no Kardex.

### Passo 7 — Cautela e Devolução de Ferramentas com Teste Obrigatório (`F06`)
- Acessar **Ferramentas** como **Almoxarife**.
- Selecionar uma ferramenta `DISPONIVEL` (ex.: `FER-001 - Martelete Perfurador`) e clicar em **Emprestar**.
- Tentar confirmar sem marcar **Ferramenta testada na entrega** (o botão permanece bloqueado). Marcar o checklist, selecionar o responsável e confirmar.
- Em seguida, clicar em **Devolver**: marcar **Ferramenta testada no retorno**, testar a opção *Devolvida em perfeito estado* ou *Com defeito* e abrir **Histórico de Cautelas** para comprovar a auditoria completa.

### Passo 8 — Exportação CSV SIENGE e Relatório Analítico da Engenharia (`T12`, `F04`)
- Na aba **Requisições**, clicar em **Exportar SIENGE (CSV)** para baixar as baixas pendentes e comprovar que passam a constar como `Exportada SIENGE`.
- Clicar em **Relatório Analítico (Engenharia)**, aplicar filtro por etapa/período e baixar o CSV consolidado.

---

## 3. Troubleshooting Rápido durante a Demonstração

| Sintoma | Causa Provável | Solução Imediata |
|---|---|---|
| Primeira tela demora ~35s no Render | Hibernação (*cold start*) do plano gratuito após 15 min ocioso | Aguardar o despertar do container e recarregar; depois as respostas ficam < 200ms. |
| Banner de instalação não aparece no celular | Você abriu pelo atalho já instalado (`standalone`) ou clicou em fechar nesta sessão | Abrir pela URL direta no Safari/Chrome em aba anônima ou nova sessão. |
| Material não aparece no seletor de Nova Requisição | O material está no catálogo, mas ainda com saldo `0` na obra | Dar entrada de saldo em **Estoque -> Inserir Saldo / Movimentação**. |
| Botão de enviar requisição desabilitado | Etapa selecionada está `ENCERRADA` pela Engenharia | Selecionar uma etapa `EM_ANDAMENTO` ou reabrir a etapa em **Gestão -> Obras & Áreas**. |
