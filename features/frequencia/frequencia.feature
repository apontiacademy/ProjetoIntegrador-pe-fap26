# language: pt
@frequencia
Funcionalidade: Registro, consulta, persistência e edição de frequência
  Como professor
  Quero registrar, consultar e atualizar a frequência dos alunos nas aulas
  Para manter o histórico de presenças e faltas íntegro e atualizado

  Contexto:
    Dado que o usuário está autenticado na plataforma com perfil "Professor"
    E acessou a tela de chamada de uma turma vinculada com alunos matriculados

  @CT-05 @smoke @bloqueado @BUG-03
  Cenário: Registrar presença e falta dos alunos na chamada
    Quando o professor marca a presença ou falta dos alunos listados
    E salva a chamada
    Então o sistema deve confirmar o salvamento dos registros de frequência

  @CT-06 @regressao @bloqueado @BUG-03
  Cenário: Consultar histórico de frequência da turma
    Dado que existem registros de frequência salvos para a turma
    Quando o professor acessa o histórico de frequência da turma
    Então o sistema deve exibir o histórico consolidado de presenças e faltas

  @CT-15 @negativo @bloqueado @BUG-03
  Cenário: Tentar salvar chamada sem marcações
    Dado que existem alunos na sessão de aula sem marcação de presença ou falta
    Quando o professor salva a chamada sem preencher as marcações
    Então o sistema deve tratar a chamada não preenchida conforme as regras de negócio

  @CT-16 @regressao @bloqueado @BUG-03
  Cenário: Verificar persistência da frequência após atualizar a página
    Quando o professor marca a presença ou falta dos alunos listados
    E salva a chamada
    E atualiza a página no navegador
    Então os registros de frequência salvos devem permanecer exibidos

  @CT-17 @regressao @bloqueado @BUG-03
  Cenário: Alterar registro de frequência já realizado
    Dado que existem registros de frequência salvos para a turma
    Quando o professor altera o status de presença ou falta de um aluno
    E salva a chamada
    Então o sistema deve confirmar a atualização dos registros de frequência