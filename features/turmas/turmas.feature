# language: pt
@turmas
Funcionalidade: Consulta e gestão de turmas
  Como usuário da plataforma FAP
  Quero consultar turmas e gerenciar o vínculo de professores
  Para garantir o acesso correto ao módulo de frequência

  @CT-03 @smoke @bloqueado @BUG-03
  Cenário: Professor acessar turmas vinculadas
    Dado que o usuário está autenticado na plataforma com perfil "Professor"
    E possui uma turma vinculada ao seu perfil
    Quando o professor acessa a área de turmas
    Então o sistema deve exibir as turmas associadas ao seu perfil

  @CT-07 @bloqueado @BUG-03
  Cenário: Adicionar professor à turma como Gestor da Unidade
    Dado que o usuário está autenticado na plataforma com perfil "Gestor da Unidade"
    Quando o gestor seleciona uma turma e tenta associar um professor
    Então o professor deve ser associado à turma com sucesso

  @CT-08 @regressao @bloqueado @BUG-03
  Cenário: Visualizar detalhes da turma como Gestor da Unidade
    Dado que o usuário está autenticado na plataforma com perfil "Gestor da Unidade"
    Quando o gestor acessa os detalhes de uma turma
    Então deve visualizar as informações do professor associado
    E deve disponibilizar a opção de associação docente quando necessário