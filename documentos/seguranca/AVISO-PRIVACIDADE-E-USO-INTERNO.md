# Aviso de Privacidade e Uso Interno (LGPD) — Obras Jooy v1.0

**Versão:** v1.0  
**Aplicação:** Sistema Obras Jooy — Gestão de Almoxarifado, Ferramentas e Requisições de Obra  
**Controlador dos Dados:** JOOY Construtora (`[A DEFINIR PELA CONSTRUTORA — Razão Social e CNPJ]`)  
**Encarregado (DPO) / Canal de Direitos:** `[A DEFINIR PELA CONSTRUTORA — Nome e E-mail]`

---

## 1. Finalidade do Tratamento de Dados

O sistema **Obras Jooy** é uma ferramenta corporativa de uso interno destinada exclusivamente ao controle operacional de estoque, requisições de materiais, cautela de ferramentas patrimoniais e auditoria de consumo nas obras da **JOOY Construtora**.

## 2. Dados Pessoais Tratados (Princípio da Minimização)

O sistema coleta **apenas os dados estritamente necessários** para identificação funcional e rastreabilidade contábil no canteiro:

| Dado | Finalidade | Onde é armazenado |
|---|---|---|
| **Nome completo, login, cargo, perfil e obra vinculada** | Identificação do solicitante, almoxarife, engenheiro ou administrador em cada movimentação | Banco PostgreSQL (`usuario`) |
| **Hash criptográfico da senha (`bcryptjs`)** | Autenticação segura na API (a senha em texto claro nunca é salva no banco) | Banco PostgreSQL (`usuario.senha_hash`) |
| **Hash local `SHA-256 + salt` + token JWT** | Permitir autenticação offline temporária no aparelho do colaborador em áreas sem sinal | Armazenamento local do navegador do próprio dispositivo |
| **Nome textual de quem retirou o material (`retirado_por`)** | Comprovação física da entrega de insumos no balcão do almoxarifado | Banco PostgreSQL (`requisicao.retirado_por`) |

> **Não coletamos:** CPF, RG, dados biométricos, câmera, geolocalização GPS, dados bancários ou dados sensíveis (art. 5º, II da LGPD).

## 3. Base Legal (Lei nº 13.709/2018 — LGPD)

- **Execução de contrato de trabalho / prestação de serviços** (art. 7º, V);
- **Cumprimento de obrigação legal ou regulatória e controle contábil/patrimonial** (art. 7º, II);
- **Legítimo interesse do controlador** para auditoria de almoxarifado e prevenção de perdas de insumos e ferramentas (art. 7º, IX).

## 4. Segurança e Armazenamento

- Comunicação criptografada em trânsito via **HTTPS/TLS**.
- Controle de acesso por menor privilégio (**RBAC** em 5 perfis).
- Livro-razão de movimentações imutável para rastreabilidade contábil.
- Em caso de desligamento de colaborador, o administrador deve **inativar imediatamente** a conta (`ativo = false`), revogando o acesso sem comprometer a integridade dos registros históricos de obra.

## 5. Operadores de Infraestrutura

- **Hospedagem e Banco de Dados:** Render (ou infraestrutura própria definida pela construtora no fechamento do `GATE-SEGURANCA-E-LGPD.md`).
- **Integração ERP:** exportações manuais em CSV para o sistema SIENGE sob controle exclusivo dos perfis autorizados (`ADMIN`, `ALMOXARIFE`, `ENGENHARIA`, `ADMINISTRACAO`).

## 6. Direitos do Titular (Art. 18 da LGPD)

Os colaboradores podem solicitar confirmação de tratamento, correção de dados cadastrais (nome, cargo, lotação) ou esclarecimentos diretamente junto ao administrador do sistema ou ao canal do Encarregado (DPO) definido pela construtora.
