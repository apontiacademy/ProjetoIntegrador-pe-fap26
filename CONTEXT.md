# CONTEXT.md — Projeto Integrador de Testes de Software (Aponti FAP) | Grupo 01 (Matrícula)

> **Propósito deste arquivo:** Fornecer contexto técnico, funcional, operacional e de governança para agentes de IA atuando na IDE no suporte ao **Grupo 01 – Matrícula** na **Plataforma de Formação FAP (Aponti)**.

## 1. REGRAS IMUTÁVEIS E RESTRIÇÕES ANTI-ALUCINAÇÃO (LEITURA OBRIGATÓRIA)

As diretrizes abaixo são **absolutas e invioláveis**. O agente de IA **NUNCA** deve contorná-las sob nenhuma justificativa:

1. **Regra Zero — Proibição de Decisões Sem Base Documental:**

   * Se uma decisão, implementação de script de teste, edição de documento, regra de negócio, seletor DOM ou comportamento esperado exigir qualquer informação que **NÃO** esteja explicitamente documentada neste arquivo `CONTEXT.md`, o agente **DEVE PARAR IMEDIATAMENTE**, listar objetivamente as dúvidas encontradas e **aguardar o esclarecimento explícito do usuário** antes de prosseguir.

   * **É estritamente proibido** assumir, inferir ou inventar regras de negócio, fluxos de tela, mensagens de erro ou comportamentos do sistema.

2. **Anti-Alucinação Técnica (Rotas, Seletores e APIs):**

   * **NUNCA** inventar endpoints, rotas, IDs HTML, classes CSS, atributos `data-*`, payloads de API ou nomes de colunas/status que não constem na Seção 3 ou em arquivos reais do repositório lidos diretamente pelo agente.

   * Quando um seletor ou comportamento de tela não estiver mapeado, marcar explicitamente como `[A CONFIRMAR COM O USUÁRIO / INSPECIONAR NO DOM]`.

3. **Respeito Estrito aos Pontos de Validação em Aberto (`PV-*`):**

   * Os cenários vinculados a dúvidas em aberto (`PV-07`, `PV-08`, `PV-09`, `PV-10` e regras de exceção de `MAT-12`, `MAT-14`, `MAT-16`) **NÃO** podem ter suas regras presumidas pelo agente. Qualquer artefato gerado para eles deve sinalizar claramente a pendência de validação do PO/Coordenação.

4. **Isolamento de Ambiente e Proteção de Dados:**

   * **NUNCA** gerar comandos, scripts ou URLs apontando para ambiente de produção. O único ambiente permitido é `https://test-fap.softexpe.org.br/`.

   * **NUNCA** utilizar dados reais de pessoas (CPF, e-mail, nome, telefone). Utilizar **exclusivamente dados fictícios/mockados** com o prefixo **`G01`** para evitar colisão com outras equipes.

   * **Confidencialidade:** Não expor credenciais, tokens, senhas ou capturas confidenciais em código, logs, commits ou relatórios públicos.

5. **Respeito ao Escopo do Grupo 01:**

   * Não criar, alterar ou propor testes para módulos pertencentes a outros grupos (Inscrição – G05, Frequência – G02, Residência – G03, Integração ponta a ponta – G04), exceto quando explicitamente solicitado pelo usuário para fins de interface/fronteira.

6. **Terminologia Oficial Obrigatória:**

   * No escopo do Grupo 01 (Matrícula), **NÃO** utilizar os termos *"Candidato"* ou *"Aluno"* para descrever a operação interna do módulo. Utilizar sempre **usuário inscrito** e **usuário matriculado**.

## 2. IDENTIFICAÇÃO DO PROJETO E EQUIPES

* **Projeto:** Projeto Integrador de Testes de Software (Aponti)

* **Sistema:** Plataforma de Formação FAP (`2.19.0 tes` observada no rodapé)

* **Professor / Coordenação:** Breno Cunha (Aponti)

* **Documento de Referência:** Plano de Testes Consolidado FAP (Versão 1.0 – 24/11/2026) + Atualização Grupo 01 (14/12/2026)

* **Status do Plano do Grupo 01:** Em Aprovação pelo PO

### Equipe Grupo 01 – Matrícula

| Integrante | Papel | Responsabilidade Principal | 
| ----- | ----- | ----- | 
| **João Marcos** | Líder | Organização do plano, interlocução com PO/coordenação e pedidos de chamadas e massa de dados ao Admin. | 
| **Paulo Ricardo** | Analista | Detalhamento e execução dos testes funcionais de transição de status e remanejamento manual de reserva. | 
| **Erivan Junior** | Analista | Configuração e padronização do ambiente de apoio da equipe (evolução para Docker Compose). | 
| **Alex Clarindo** | Relator de bugs | Registro no Jira, triagem, padronização de evidências e acompanhamento de inconsistências de vagas. | 
| **Everson** | Analista | Testes exploratórios, validação de filtros avançados e controle de permissões. | 

### Fronteira com os Demais Grupos da Jornada FAP

Ordem da jornada na plataforma: **Inscrição (G05)** $\rightarrow$ **Matrícula (G01)** $\rightarrow$ **Frequência (G02)** $\rightarrow$ **Avaliação/Bootcamp** $\rightarrow$ **Residência (G03)**.

* **Grupo 05 (Inscrição):** Formulário de inscrição, validações de entrada, BDD (`INS-01` a `INS-12`).

* **Grupo 02 (Frequência):** Vínculo professor-turma, chamada de presença/falta, criação de aulas, Ata de Frequência (`FRE-01` a `FRE-19`).

* **Grupo 03 (Residência):** Cadastro de empresas/residências, alocação, migração de PI (`RES-01` a `RES-12`).

* **Grupo 04 (Integração):** Jornada ponta a ponta Bootcamp, passagem de dados entre módulos (`INT-001` a `INT-007`), cancelamento em cascata (`INT-032` a `INT-034`) e batimento de contagens entre módulos (`INT-043`).

## 3. ARQUITETURA, ROTAS E ELEMENTOS DE INTERFACE (DOM MAPEADO)

* **URL Base (Testes):** `https://test-fap.softexpe.org.br/`

* **Stack visual observada:** Bootstrap 5 + Vue (`#vueApp`, `data-v-app`) + Bootstrap Icons.

### Rotas Principais do Escopo de Matrícula

1. **Listagem de Chamadas de Inscrição:**

   * URL: `https://test-fap.softexpe.org.br/inscription_calls`

   * Elementos: Filtro por *Status*, campo *Pesquisar por chamada de inscrição*, botão *Buscar*, botão *Entenda o Fluxo* (abre modal com linha do tempo dos fluxos Tradicional e Bootcamp), tabela de chamadas (ID, Período, Início, Término, Inscritos, Status, Tipo de Fluxo).

   * Ação para abrir detalhe da chamada (ícone de olho):

     ```
     <a class="btn-icon" data-bs-toggle="tooltip" data-bs-placement="top" data-bs-html="true" href="/inscription_calls/{id}" aria-label="Visualizar" data-bs-original-title="Visualizar">
       <i class="bi bi-own-eye icon-animation"></i>
     </a>
     
     ```

2. **Detalhe da Chamada:**

   * URL: `https://test-fap.softexpe.org.br/inscription_calls/{id}`

   * Elementos: Botão *Controle de Status* (`data-bs-target="#statusControlModal"`), indicadores de *Formulários e acessos* (Inscrições, Resultado, Proj. Integrador, Ranking PI), painel *Informações* dividido em:

     * *Visão Geral:* Inscrições, Turmas, **Alocados/Vagas** (ex.: `0/30`), Pesquisas sem/com Resposta, Classificados, Em Reserva, Reprovados.

     * *Estudantes:* Ranking final, **Aguardando Documentação**, **Aguardando Assinatura**, **Matriculados**, **Matrículas Canceladas**, Aptos/Inaptos para Residência *(estes dois últimos fora de escopo)*.

   * Dropdown **Ver mais**:

     ```
     <a class="nav-link dropdown-toggle" href="#" id="dropdown05" data-bs-toggle="dropdown" aria-expanded="false">
       <span>Ver mais</span>
     </a>
     
     ```

     * Opções no dropdown: *Projetos Integradores*, *Residências da Chamada*, **Inscrições da Chamada** (foco do G01) e, quando em *Período de Residência Iniciado*, surge *Aulas e Frequências* (fora de escopo).

   * Link para **Inscrições da Chamada**:

     ```
     <a class="dropdown-item radius-6 py-2 px-3 d-flex align-items-center font-dm-sans size-14px text-grey-2" href="/inscription_calls/{id}/inscriptions">
       <i class="bi bi-own-inscriptions text-secondary-1 size-16px me-2"></i> Inscrições da Chamada
     </a>
     
     ```

3. **Lista de Inscritos da Chamada (Tela Central de Operação do G01):**

   * URL: `https://test-fap.softexpe.org.br/inscription_calls/{id}/inscriptions`

   * Abas: **Chamada** *(escopo G01)* | **Residência** *(fora de escopo)*.

   * Botão superior direito: **`+ Adicionar Inscrição`** *(usado pelo G01 para inserir usuários mockados)*.

   * Cards totalizadores superiores:

     * *Situação no Processo:* Aprovados, Reprovados, Em Andamento.

     * *Classificação no Ranking:* Classificados, Em Reserva, Reprovados no ranking, Sem classificação.

     * *Matrícula:* **Aguardando Documentação**, **Aguardando Assinatura**, **Matriculados**, **Matrículas Canceladas**.

   * Filtros básicos: *Turma*, *Status Inscrito*, *Pesquisar por inscrito*, botão *Buscar*.

   * Filtros avançados (expansível via botão `Filtros avançados`): *Curso*, *Unidade de Ensino*, *Situação*, *Classificação*, **Status da Matrícula**, *Pesquisa de conclusão*.

   * Tabela de inscritos: Colunas Nome/Email, CPF, Curso e Unidade, Status Inscrito, Situação, Classificação e **5 ícones de ação por linha** (funil, avião de papel, olho, lápis e lixeira). *Nota: a função exata dos ícones de funil e avião de papel ainda requer confirmação.*

4. **DevTools da Plataforma (Apoio – Exclusivo Admin):**

   * URL: `https://test-fap.softexpe.org.br/dev_tools`

   * Usado pelo Admin para gerar massa de dados fictícia e preparar chamadas. O Grupo 01 **não** possui acesso direto a esta rota.

## 4. MÁQUINA DE ESTADOS E REGRAS DE NEGÓCIO

### Tipos de Fluxo da Chamada

1. **Fluxo Tradicional (15 etapas — condicionado a `PV-07`):**
   `Criado` $\rightarrow$ `Aberto para Inscrição` $\rightarrow$ `Fechado para Inscrição` $\rightarrow$ `Teste de Lógica Gerado` $\rightarrow$ `Teste de Lógica Iniciado` $\rightarrow$ `Teste de Lógica Finalizado` $\rightarrow$ `Classificação Gerada` $\rightarrow$ `Envio de Vídeo Iniciado` $\rightarrow$ `Envio de Vídeo Finalizado` $\rightarrow$ `Análise de Vídeo Iniciada` $\rightarrow$ `Análise de Vídeo Finalizada` $\rightarrow$ `Classificação Final Gerada` $\rightarrow$ **`Período de Matrícula Iniciado`** $\rightarrow$ **`Período de Matrícula Finalizado`** $\rightarrow$ `Período de Residência Iniciado`.

2. **Fluxo Bootcamp (13 etapas — pula a etapa de vídeos):**
   `Criado` $\rightarrow$ `Aberto para Inscrição` $\rightarrow$ `Fechado para Inscrição` $\rightarrow$ `Bootcamp Iniciado` $\rightarrow$ `Bootcamp Finalizado` $\rightarrow$ `Teste de Acesso Gerado` $\rightarrow$ `Teste de Acesso Iniciado` $\rightarrow$ `Teste de Lógica Finalizado` $\rightarrow$ `Classificação Final Gerada` $\rightarrow$ `Resultado do Bootcamp Publicado` $\rightarrow$ **`Período de Matrícula Iniciado`** $\rightarrow$ **`Período de Matrícula Finalizado`** $\rightarrow$ `Período de Residência Iniciado`.

### Ciclo de Vida da Matrícula (Individual)

* **Progressão esperada:** `Aguardando Documentação` $\rightarrow$ `Aguardando Assinatura` $\rightarrow$ `Matriculado`.

* **Cancelamento:** `Matrícula Cancelada` (deve liberar a vaga imediatamente no contador `Alocados/Vagas`).

* **Remanejamento da Reserva:** Processo **manual**, executado exclusivamente por **Gestor da Unidade** ou **Admin**, movendo um usuário `Em Reserva` para ocupar uma vaga liberada, respeitando o limite máximo da turma.

## 5. PERFIS DE USUÁRIO E CREDENCIAIS DO GRUPO 01

| Perfil | Acesso no G01 | Permissões no Módulo de Matrícula | Restrições | 
| ----- | ----- | ----- | ----- | 
| **Gestor da Unidade** | **Sim (ativo)** | Visão das chamadas, `+ Adicionar Inscrição`, edição de dados, alteração de status de matrícula, cancelamento e remanejamento manual de reserva. | Não pode criar chamadas/residências, nem acessar `/dev_tools`; não remove histórico nem cancela processo dos módulos. | 
| **Admin** | **Não (via gerente)** | Mesmas permissões de matrícula do Gestor + exclusividade para criar chamadas, residências e operar `/dev_tools`. | Nenhuma restrição mapeada. | 
| **Supervisor** | **Sim (ativo)** | Acesso restrito apenas a *Dashboard*, *Projeto Integrador* e *Dúvidas Frequentes*. | **Bloqueado** para visualizar ou editar Chamadas de Inscrição e matrículas (inclusive via URL direta). | 
| **Avaliador** | **Não** | Editar avaliações de inscrição. | Sem acesso à gestão de matrículas ou edição de inscritos (`PV-18`). | 

*Observação:* O perfil **Professor** não participa do fluxo de Matrícula.

## 6. ESCOPO, FORA DE ESCOPO E BUGS CONHECIDOS

### Fora do Escopo do Grupo 01

* Ambiente de produção; testes de carga/estresse/invasão.

* Criação de chamadas/fluxos, cadastro de residências e operação do `/dev_tools`.

* Testes positivos com perfil *Admin* e jornada externa na *landing page*.

* Opção *Aulas e Frequências* (Grupo 02) e aba *Residência* / indicadores *Aptos/Inaptos para Residência* (Grupo 03).

* Inscrição (Grupo 05) e testes de integração/efeito cascata entre módulos (Grupo 04).

### Bugs Prévios e Anomalias Observadas

* **Bug aberto que impacta o Smoke Test do G01:** `BUG-FRE-02` (Severidade Alta) — *Dashboard da tela principal não funcional* para perfis Gestor e Professor. **Contorno:** navegar diretamente pelo menu lateral.

* **Anomalias observadas pelo G01 fora de escopo (não registradas como bug pelo G01):**

  1. Exposição de página de endpoints ao informar URLs inválidas.

  2. Bootcamps com data de término expirada ainda constando como abertos.

  3. Erro `"user não encontrado"` ao clicar em editar perfil no canto superior direito.

  4. Falhas na criação de Projeto Integrador (PI): opção *"Usar os mesmos dados do responsável da gestão da empresa"* não funciona e salvar PI incompleto apaga todos os dados preenchidos.

## 7. CATÁLOGO COMPLETO DE CENÁRIOS DE TESTE (MAT-01 A MAT-20)

| ID | Cenário | Tipo | Prioridade | Riscos | Dependência / Nota | 
| ----- | ----- | ----- | ----- | ----- | ----- | 
| `MAT-01` | Inserir usuário fictício por `+ Adicionar Inscrição` e conferir na aba Chamada | Positivo | Média | — | Usar prefixo `G01` | 
| `MAT-02` | Progressão completa de status no fluxo Tradicional | Positivo | Alta | `RP-04` | Depende de `PV-07`, `PV-09`, `PV-10` | 
| `MAT-03` | Progressão completa de status no fluxo Bootcamp | Positivo | Alta | `RP-04` | Depende de `PV-09`, `PV-10` | 
| `MAT-04` | Cancelar matrícula ativa e conferir contador *Alocados/Vagas* | Positivo | Alta | `RP-04` | Vaga liberada imediatamente | 
| `MAT-05` | Remanejar usuário *Em Reserva* para vaga liberada | Positivo | Alta | `RP-04` | Operação manual via Gestor | 
| `MAT-06` | Editar dados cadastrais e de matrícula de um inscrito | Positivo | Média | — | Validar persistência após F5 | 
| `MAT-07` | Acessar rotas de Chamadas de Inscrição por URL com perfil *Supervisor* | Negativo | Alta | `RP-03` | Bloqueio total sem vazamento | 
| `MAT-08` | Matricular ou remanejar quando a turma já atingiu o limite de vagas | Limite | Alta | `RP-04` | Respeitar teto da turma | 
| `MAT-09` | Salvar edição da matrícula com campos obrigatórios vazios ou inválidos | Negativo | Média | `RP-01`, `RP-18` | Mensagem clara no campo | 
| `MAT-10` | Filtrar por *Status da Matrícula* e comparar com os cards totalizadores | Positivo | Média | `RP-04`, `RP-16`, `RP-18` | Totais devem bater 100% | 
| `MAT-11` | Tentar pular etapa na progressão (*Aguardando Documentação* $\rightarrow$ *Matriculado*) | Negativo | Alta | `RP-04` | Impedir salto de etapa | 
| `MAT-12` | Tentar efetivar matrícula ou remanejar fora da janela (*Período de Matrícula Finalizado* ou anterior) | Negativo | Alta | `RP-04` | Confirmar regra de exceção com PO | 
| `MAT-13` | Cancelar matrícula em status intermediário (*Aguardando Documentação* ou *Assinatura*) | Positivo | Alta | `RP-04` | Deve liberar vaga reservada | 
| `MAT-14` | Tentar reativar *Matrícula Cancelada* ou regredir status de *Matriculado* | Negativo | Média | `RP-04` | Confirmar regra de exceção com PO | 
| `MAT-15` | Inserir usuário via `+ Adicionar Inscrição` com CPF duplicado na mesma chamada ou dados inválidos | Negativo | Alta | `RP-01`, `RP-02` | Bloquear duplicidade | 
| `MAT-16` | Excluir registro de usuário já *Matriculado* pelo ícone de lixeira na Lista de Inscritos | Negativo / Limite | Alta | `RP-04` | Confirmar regra de exceção com PO | 
| `MAT-17` | Acionar duplo clique rápido ao efetivar ou cancelar uma matrícula | Limite | Média | `RP-02`, `RP-04` | Atualizar contador apenas 1 vez | 
| `MAT-18` | Alterar a turma de um usuário matriculado em chamada com múltiplas turmas | Positivo / Limite | Média | `RP-04`, `RP-16` | Liberar origem e ocupar destino | 
| `MAT-19` | Tentar matricular usuário com classificação *Reprovado no ranking* ou *Sem classificação* | Negativo | Alta | `RP-04` | Bloquear ação na interface | 
| `MAT-20` | Combinar filtros avançados (*Turma* + *Status da Matrícula* + busca) e navegar na paginação | Positivo | Baixa | `RP-16`, `RP-18` | Manter filtros entre páginas | 

## 8. AMBIENTE, FERRAMENTAS E PADRÃO DE EVIDÊNCIAS

* **Navegador obrigatório:** Google Chrome (desktop). **Testes livres:** Vivaldi, Brave e Opera.

* **Infraestrutura de apoio (Local e Docker Compose):**

  * Execução local com Node.js + Playwright (`npm test`, `npm run test:auth`, `npm run test:list`, `npm run report`) e execução padronizada em container via `Dockerfile` (`mcr.microsoft.com/playwright:v1.66.1-noble`), `compose.yaml` (serviço `e2e`) e `.dockerignore` (commit `0efd6dd`).

  * O container **não hospeda a Plataforma FAP**; executa a suíte Playwright (Chromium) contra `https://test-fap.softexpe.org.br/`, injeta `.env` apenas em tempo de execução (excluído da imagem via `.dockerignore`), mantém `ALLOW_MUTATION_TESTS` em `false` por padrão, monta os volumes `./playwright-report` e `./test-results` e expõe a porta `9323` para visualização do relatório HTML (`--service-ports`).

* **Integração Contínua (CI — GitHub Actions):**

  * Workflow `.github/workflows/ci.yml` (`Testes E2E (Playwright)`) documentado em `docs/CI.md` (commit `5721603`).

  * Gatilhos: `push` nas branches `main` e `Matricula`, `pull_request` para `main` e acionamento manual (`workflow_dispatch`).

  * Ambiente: `ubuntu-latest`, Node.js `20` (cache npm), `timeout-minutes: 60`, `npm ci`, `npx playwright install --with-deps chromium` e `npx playwright test` com `CI=true` (2 retentativas, `forbidOnly`, `trace: 'on-first-retry'` e execução sequencial com 1 worker).

  * Segurança e credenciais: `EMAIL` e `PASSWORD` via GitHub Secrets, `TEST_CALL_ID` opcional via GitHub Variables (`vars.TEST_CALL_ID`) e `ALLOW_MUTATION_TESTS` fixado em `'false'` no workflow (somente leitura no CI).

  * Evidências no CI: upload automático da pasta `playwright-report/` como artefato `playwright-report` com retenção de 14 dias (`if: ${{ !cancelled() }}`).

* **Gestão de Defeitos:** **Jira**.

* **Padrão de Evidência Obrigatório:** Print ou vídeo + data/horário + navegador + perfil utilizado + saída do Console do DevTools (se houver erro).

* **Severidade de Bugs:**

  * `Crítica`: Bloqueia fluxo principal sem contorno, causa perda/corrupção de dados ou falha de segurança.

  * `Alta`: Funcionalidade importante falha, com contorno difícil ou inexistente.

  * `Média`: Falha com contorno viável ou função secundária afetada.

  * `Baixa`: Problema visual, de texto ou conforto sem impacto operacional.

## 9. DÚVIDAS EM ABERTO (PONTOS DE VALIDAÇÃO)

O agente **deve** considerar os itens abaixo como pendentes de resposta oficial:

* **`PV-07`:** O fluxo Tradicional está dentro do escopo de Matrícula? (G04 trata como descontinuado; G01 incluiu em `MAT-02`).

* **`PV-08`:** Confirmação do uso de prefixo `G01` nos registros e chamadas reservadas por equipe.

* **`PV-09`:** A transição de *Aguardando Documentação* para *Aguardando Assinatura* é manual pelo Gestor ou depende de gatilho externo? (Inclui confirmar a função dos ícones de funil e avião de papel na tabela).

* **`PV-10`:** Existe regra diferente na efetivação da matrícula entre os fluxos Tradicional e Bootcamp?

* **Regras de exceção (`MAT-12`, `MAT-14`, `MAT-16`):** O Gestor da Unidade pode forçar exceções (matricular fora da janela, reativar matrícula cancelada ou excluir matriculado) ou o sistema deve bloquear rigidamente?